# CaType

A pixel art typing game with a cat in it. Mice, bats, ghosts and worse walk at your cat. Type their words before they reach you.

Play at [typing.cat](https://typing.cat).

## How it plays

- Type a word to take out the enemy carrying it. Your first letter picks the target, and every word on screen starts with a different letter, so it's never ambiguous.
- A wrong letter resets the word you're on and costs 2 HP. Backspace drops the word for free.
- Sometimes a few enemies share one word. Type it once and they all go down.
- Fire, ice and bomb enemies take their neighbors with them. Hearts heal you.
- Power-ups on keys 1-4: shield, apocalypse, heal, freeze. Freeze stops everything; type frozen enemies and they all shatter together when it ends.
- Between waves you pick 1 of 3 rewards. Esc pauses. Tab toggles sound.

### Modes

- **Arcade:** waves that get faster and use longer words, with a boss every 4 waves.
- **Endless:** no breaks, a boss every 2 minutes. Normal, hard or insane.

### Bosses

| Boss | What to do |
| --- | --- |
| Rat King | Every hit sends rats at you. Keep the rats down while you chip at him. |
| Shadow Typer | Blinks around the room and sends packs of shadow mice. |
| The Vacuum | Rolls toward you. Every word shoves it back. If it reaches you, it hurts. |
| Spell Weaver | Casts spells. Type the spell phrase before the bar fills to counter it (and hurt him). |
| The Dog | Growls, then charges. Type the DODGE word in time and he gets dazed (double damage). |
| Word Demon | Three orbs shield him. Pop them, land hits before they come back. |
| The Imposter | Two copies. The real one casts a shadow and sways its tail. Typing the fake hurts. |

The boss's name, health and current word sit in a bar at the top of the screen, so you can always read it no matter where the boss is.

## Running it

It's a static site with no build step. Any static server works:

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

## Project layout

```
index.html, styles.css     page shell (one canvas)
src/main.js                app shell: screens, input, main loop
src/play.js                the game itself: waves, spawning, typing results, power-ups
src/typing.js              what a keypress means (targeting, progress, misses)
src/words.js               word picking (unique first letters, tiers)
src/bosses/                one file per boss + shared base class
src/entities/              cat, enemies, effects
src/screens/               title, shop, help, scores, game over
src/sprites/               every sprite as a hand-placed pixel grid
src/gfx.js, src/font.js    tiny pixel toolkit + built-in bitmap font
src/audio.js               synthesized sound effects and music (no audio files)
src/data/                  word lists (words.js is generated), boss words, spell phrases
src/config.js              tuning knobs (speeds, wave sizes, damage)
dev/                       sprite and cosmetic preview pages
tools/                     word list builder, favicon builder, headless playtests
```

## Art

Every sprite is a grid of characters in `src/sprites/`, one character per pixel, drawn by hand. Nothing is AI generated. `dev/sprites.html?mods=bosses` and `dev/cosmetics.html` show them all.

## Words

`src/data/words.js` is generated from [SCOWL](http://wordlist.aspell.net/) (via the `wordlist-english` npm package) by `tools/build-words.mjs`, with a blocklist in `tools/blocklist.txt`. To rebuild:

```sh
cd tools && npm install && node build-words.mjs
```

## Testing

There's a bot for headless playtests. URL flags: `?wave=N` starts arcade at wave N, `?bot=WPM` lets a bot play, `&err=0.05` gives it typos, `&speed=4` speeds up the clock, `?mode=endless&diff=hard` jumps into endless.

```sh
pip install playwright && python -m playwright install chromium
python tools/playtest.py 8 30 4 240 8 0.05   # Shadow Typer, 30 WPM bot, 5% typos
```
