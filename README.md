# Myla's Zombie Apocalypse

A 2D cartoon browser game. Open `index.html` in a browser with WebGL 2. There is nothing to install or build.

Beat every zombie, and the sun comes up. Then save 5 girls and 5 boys, the last of them across the water, to win.

| Key | Action |
|---|---|
| ← → (or A D) | Walk |
| J | Jump |
| P | Punch, or use what is in your hand |
| U (hold) | Go faster |
| ↓ | Drop off a ledge |
| C | Finish your character |
| Z / Q / N | Shop / upgrades / leave |
| 2 (hold) | Talk: type for up to 20 seconds, and the game says it |
| X | Save now (keep playing, while paused) |
| G | Pause |

On a tablet: slide the left thumb to walk (further to run), tap or hold Punch to hit, swipe up or tap Jump to jump, and swipe down to drop. The buttons at the top right do the rest. Touch controls turn on for any device with a touch screen, and hide when you press a real key.

- `js/gl.js`: the WebGL renderer (sky, lighting, water reflections, bloom, light rays).
- `js/art.js`: people, zombies, pets and weapons.
- `js/scenery.js`: houses, plants, ground and hills, painted once into sprites.
- `js/game.js`: rules, input and interface. The tuning numbers are at the top.
- `test/playthrough.js`: a bot that plays the whole game with every pet.

The game saves by itself every few seconds and when you leave it. Up to 6 games, the sound setting and the last character live in the browser's `localStorage`, so they stay on one device and one browser.
