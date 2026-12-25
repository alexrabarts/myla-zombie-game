# Myla's Zombie Apocalypse

A 2D cartoon browser game. Open `index.html` in a browser with WebGL 2. There is nothing to install or build.

**Chapter one.** Beat every zombie, and the sun comes up. Then save 5 girls and 5 boys, the last of them across the water. They are hungry, so buy food and drinks at the market, go inside your house, feed everyone, eat too, and have a sleepover.

**Chapter two.** Look out of the window. There are more zombies, and now there are monsters. Beat them all to win.

| Key | Action |
|---|---|
| ← → (or A D) | Walk |
| J | Jump. Press it again in the air to go higher |
| P | Punch, or use what is in your hand |
| U (hold) | Go faster |
| ↓ | Drop off a ledge |
| E | Go in or out, buy food, feed someone, eat, sleep (the button on the screen says which) |
| C | Finish your character |
| Z / Q / N | Shop / upgrades / leave |
| 2 (hold) | Talk: type for up to 20 seconds, and the game says it |
| X | Save now (keep playing, while paused) |
| G | Pause |

On a tablet: slide the left thumb to walk (further to run), tap or hold Punch to hit, swipe up or tap Jump to jump (again in the air to go higher), and swipe down to drop. The buttons at the top right do the rest. Touch controls turn on for any device with a touch screen, and hide when you press a real key.

**Two players.** Tap "Play with a friend" on one device and open a room. On the other device, tap the same button and type the 5 letters. Each player has their own character, pet, coins and shop; the house and the story are shared. If one player leaves, the other can carry on. The room code is matched by the free [PeerJS](https://peerjs.com) service, then the devices talk directly, or through its relay when a network blocks that. This needs the internet; playing alone does not.

- `js/gl.js`: the WebGL renderer (sky, lighting, water reflections, bloom, light rays).
- `js/art.js`: people, zombies, monsters, pets and weapons.
- `js/scenery.js`: houses, plants, ground and hills, painted once into sprites.
- `js/house.js`: the market, the food, the inside of the house, the sleepover and the window scene.
- `js/net.js`: playing with a friend. `js/vendor/peerjs.min.js` loads only when somebody uses it.
- `js/game.js`: rules, input and interface. The tuning numbers are at the top.
- `test/playthrough.js`: a bot that plays both chapters with every pet.
- `test/house-door.js`: going in and out of the house leaves the hiding people alone.
- `test/double-jump.js`: a second press in the air lifts you once more, and only once.
- `test/voice.js`: the game picks a female voice on an iPad, a Mac, Windows and Android.
- `test/together*.js`: two copies of the game in one page, joined by a real room code.

The talking uses the best female voice on the device, so it sounds different on an iPad and on a Windows computer. It never uses an online voice, because that would send what a child types to a company.

The game saves by itself every few seconds and when you leave it. Up to 6 games, the sound setting and the last character live in the browser's `localStorage`, so they stay on one device and one browser.
