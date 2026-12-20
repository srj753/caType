# Revamp progress log

Merged to main on Dec 20, 2026.

## Done

- **Code:** the old single 8,500-line `game.js` is gone. The game is now ~25 small ES modules under `src/` (see README for the layout). Still a static site, no build step, works on Vercel as before.
- **Art:** every sprite redrawn by hand as pixel grids. The cat (the first version you approved, with 4 faces: idle, blink, hurt, happy), 9 breeds, 6 keyboards, 9 cosmetics, 11 enemy types, 7 bosses, power-up icons, floor and rug. Built-in pixel font, so nothing loads from Google Fonts.
- **Typing fixes:**
  - One typing system owns all word progress. A wrong key always resets the word you're on (your green bar bug), including boss words, minions, spells, dodges.
  - No two different words on screen share a first letter, so the first key always picks the right target and boss words can't steal minion progress.
  - Backspace drops your word for free.
- **Kept and improved:** same-word groups (sometimes, one word kills them all) and freeze (typed frozen enemies shatter together).
- **Words:** about 9,000 words in 8 difficulty tiers from SCOWL (was about 20 per tier), plus themed word lists per boss and the old phrase list for spells.
- **Bosses:** 7 total. The 4 old ones reworked (Shadow Typer, Spell Weaver, Word Demon, The Imposter / old Ultimate Boss) plus 3 new (Rat King, The Vacuum, The Dog). Each has one clear mechanic.
  - Boss name, HP bar and word are pinned to a top bar so they never overlap and are always readable.
- **Beatable:** bot playtests clear every boss at 30 WPM with 5% typos (lowest HP during fights 30-98). A 50 WPM bot playing from wave 1 reaches about wave 14.
- **Other:** reward pick (1 of 3) after every wave, combo multiplier, WPM and accuracy, screen shake, particles, local leaderboard with name entry, shop with live preview, help screen, pause (Esc), mute (Tab), old save migrated (coins, unlocks).
- **Feel:** typing sparks fly from the keyboard to your target, a reticle marks the locked enemy, red edges pulse at low HP, boss intros show a one-line tip, power-ups sometimes drop from kills, a second help page lists every boss.
- **iPad / phones:** tap the game to open the on-screen keyboard; the game resizes to stay above it. Tap controls for everything that needed a key: menu items, shop tabs and items (tap again to buy), back buttons, a pause button, power-up icons, reward picks. No zooming or scrolling on double-tap. Works with a Magic Keyboard too.
- **Extra content:** armored beetle enemy (first word cracks the shell, second kills it), boss trophies on the title screen with a +100 coin bonus for each first win.
- **Pacing (bot tests from wave 1):** 35 WPM beats 2 bosses and reaches wave 9; 50 WPM beats 3 and reaches wave 13. All 7 bosses re-verified beatable at 30 WPM with 5% typos after tuning.
- **Bugs fixed while testing:** waves stalling after a boss, negative frame time crashing the tail animation, typing on an empty screen counting as a miss.

## Ideas for later

- Mobile on-screen keyboard
- Online leaderboard
- More enemy types / boss phases
