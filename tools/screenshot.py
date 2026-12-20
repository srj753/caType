import sys, asyncio, subprocess, socket, time
from playwright.async_api import async_playwright
# usage: shot.py path out.png [js] [wait_ms]   (path relative to the repo, e.g. /dev/sprites.html)
import os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def ensure_server():
    s = socket.socket()
    try:
        s.connect(("127.0.0.1", 8123)); s.close(); return None
    except OSError:
        p = subprocess.Popen([sys.executable, "-m", "http.server", "8123"], cwd=ROOT,
                             stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        time.sleep(0.6); return p
async def main():
    url, out = sys.argv[1], sys.argv[2]
    if url.startswith("/"): url = "http://localhost:8123" + url
    js = sys.argv[3] if len(sys.argv) > 3 else ""
    wait = int(sys.argv[4]) if len(sys.argv) > 4 else 1500
    srv = ensure_server()
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"])
            pg = await b.new_page(viewport={"width":1000,"height":800})
            logs=[]
            pg.on("console", lambda m: logs.append(m.text) if m.type in ("error","warning") or m.text.startswith("[t]") else None)
            pg.on("pageerror", lambda e: logs.append("PAGEERROR "+(e.stack or str(e))[:600]))
            await pg.goto(url)
            await pg.wait_for_timeout(700)
            if js:
                r = await pg.evaluate(js)
                if r is not None: print("JS:", r)
            await pg.wait_for_timeout(wait)
            await pg.screenshot(path=out)
            for l in logs[:30]:
                if "ERR_TUNNEL" not in l: print(l)
            await b.close()
    finally:
        if srv: srv.terminate()
asyncio.run(main())
