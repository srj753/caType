# Headless playtest: a bot plays from a start wave and we log what happens.
# usage: playtest.py START_WAVE WPM SPEED MAX_SECONDS [STOP_AFTER_WAVE]
import sys, asyncio, subprocess, socket, time, json
from playwright.async_api import async_playwright
import os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def ensure_server():
    s = socket.socket()
    try:
        s.connect(("127.0.0.1", 8123)); s.close(); return None
    except OSError:
        p = subprocess.Popen([sys.executable, "-m", "http.server", "8123"], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        time.sleep(0.6); return p
STATE = """() => { const s = window.app.screen; const n = s.constructor.name;
  if (n !== 'Play') return { screen: n, score: s.score, wave: s.p ? s.p.wave : null };
  return { screen: n, wave: s.wave, hp: Math.round(s.hp), score: Math.floor(s.score), enemies: s.aliveEnemies().length,
    boss: s.boss ? { name: s.boss.name, hp: s.boss.hp, max: s.boss.maxHp, alive: s.boss.alive, state: s.boss.state || '' } : null,
    pick: !!s.pickChoices, wpm: s.wpm, acc: s.accuracy, t: Math.round(s.time), over: s.over }; }"""
async def main():
    start, wpm, speed, maxs = int(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
    stop = int(sys.argv[5]) if len(sys.argv) > 5 else start
    srv = ensure_server()
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"])
            pg = await b.new_page(viewport={"width": 900, "height": 700})
            errs = []
            pg.on("pageerror", lambda e: errs.append((e.stack or str(e))[:500]))
            err = sys.argv[6] if len(sys.argv) > 6 else "0.02"
            await pg.goto(f"http://localhost:8123/index.html?wave={start}&bot={wpm}&speed={speed}&err={err}")
            await pg.evaluate("() => localStorage.clear()")
            last = None; t0 = time.time(); minhp = 999
            while time.time() - t0 < maxs:
                await pg.wait_for_timeout(1000)
                st = await pg.evaluate(STATE)
                if st.get("hp") is not None: minhp = min(minhp, st["hp"])
                key = (st["screen"], st.get("wave"), (st.get("boss") or {}).get("hp"), st.get("pick"))
                if key != last:
                    print(json.dumps(st)); last = key
                if st["screen"] == "GameOver": print("RESULT: GAME OVER at wave", st.get("wave")); break
                if st["screen"] == "Play" and st["wave"] > stop: print(f"RESULT: CLEARED through wave {stop} (min hp {minhp}, game time {st['t']}s)"); break
            else:
                print("RESULT: TIMEOUT", json.dumps(st))
            if errs: print("ERRORS:", *errs[:5], sep="\n")
            await pg.screenshot(path=os.path.join(ROOT, "tools", f"playtest_wave{start}.png"))
            await b.close()
    finally:
        if srv: srv.terminate()
asyncio.run(main())
