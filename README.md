# Myla's Zombie Apocalypse

A cartoon browser game about a magical world. You walk and jump in 2D, and you travel between the places on 3D roads. Open `index.html` in a browser with WebGL 2. There is nothing to install or build.

**The world.** Seven places, and each kind of people has its own kind of house: villagers in the town, elves under grass domes, fairies in tree houses, deer people in lodges, talking animals in burrows, good monsters in caves, and a wizard in a tower on the edge of the mountains. Walk to a signpost and choose a place on the map.

**Day and night.** A timer shows how long it is until nightfall. By day you explore, pick fruit, chop wood, trade and do missions. At dusk the sky turns pink, the villagers run home and the shops shut. At night the zombies come: fight them, or sleep in your bed until morning.

**Your house at night.** Every night the zombies damage your house a bit. Beat zombies in the town to save some of it. Mend it outside with wood and nails, or pay a builder. Shutters, a strong door, a spiky fence and a star cannon protect it (Q). A house in bad shape is cold, and you wake up with two hearts fewer.

**Weapons and armour.** Nine weapons, from fists to a bubble blaster, a boomerang and a rainbow wand. Three kinds of armour give you blue shields, which take a hit before your hearts do and come back slowly (Z).

**Midnight Soup.** Your pet writes a mission in its little book. The zombies break your house because they are hungry, so you cook for them. Ask Hazel for apples, beat the Zombie King and look in his pockets for carrots, and find Bea at her picnic. Then beat the slime blobs and their king, and take some royal slime. After that a pot of soup stands next to your house, and the zombies break less of it.

**The story.** Mend the broken house for the mayor. Then collect 5 map pieces: from the elves, the fairies, the deer people, the good monsters, and one for finding 10 lost people. The lost people bring the old chapters with them: the market, the sleepover, the window and the big fight. The full map shows the way to the wizard who makes the zombies. Beat the wizard, run home from the giant, and the world is safe.

**Things to do.** 11 more missions, 3 new jobs each day on the notice board (one after the other), houses to mend with wood, nails and a hammer, and 7 shops. Every shop likes different things and pays more for them, so elf things sell well to fairies. You get hungry, so eat fruit or buy a snack.

Missions open one at a time in each place: finish one, and the next person there asks for help. "Missions" shows who needs help now.

Add `#run` to the address to start at the run home.

| Key | Action |
|---|---|
| ← → (or A D) | Walk |
| J | Jump. Press it again in the air to go higher |
| P | Punch, or use what is in your hand |
| U (hold) | Go faster |
| ↓ | Drop off a ledge |
| E | Talk, go in or out, chop wood, mend, travel, feed, eat, sleep (the button on the screen says which) |
| B / T / M | Bag / missions / map |
| C | Finish your character |
| Z / Q / N | Shop / upgrades / leave |
| 2 (hold) | Talk: type for up to 20 seconds, and the game says it |
| X | Save now (keep playing, while paused) |
| G | Pause |
| The roads: ← → / J / ↓ / P | Change lane and turn / jump / slide / punch |

On a tablet: slide the left thumb to walk (further to run), tap or hold Punch to hit, swipe up or tap Jump to jump (again in the air to go higher), and swipe down to drop. On the roads, swipe left or right to change lane and to turn, up to jump and down to slide. The buttons at the top right do the rest. Touch controls turn on for any device with a touch screen, and hide when you press a real key.

**Two players.** Tap "Play with a friend" on one device and open a room. On the other device, scan the QR code with the camera, or tap the same button and type the 5 letters. Each player has their own character, pet, coins and shop; the house, the missions and the clock are shared, and you can be in different places. If one player leaves, the other can carry on. The room code is matched by the free [PeerJS](https://peerjs.com) service, then the devices talk directly, or through its relay when a network blocks that. This needs the internet; playing alone does not. The QR code is made on the device by [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT).

- `js/gl.js`: the WebGL renderer (sky, lighting, water reflections, bloom, light rays).
- `js/art.js`: people, zombies, monsters, pets and weapons.
- `js/scenery.js`: houses, plants, ground and hills, painted once into sprites.
- `js/folk.js`: elves, fairies, animals and the wizard, their houses, the shops inside, and the things you carry.
- `js/world.js`: the places, the people, missions, shops, the clock, the map and the wizard's fight. Most text and prices are here.
- `js/defence.js`: the damage to your house each night, what protects it, and the armour.
- `js/soup.js`: the Midnight Soup mission.
- `js/house.js`: the market, the food, the inside of the house, the sleepover and the window scene.
- `js/run.js`: the 3D roads and the run home. `js/run-art.js`: everybody seen from behind, the roads and the things in the way.
- `js/net.js`: playing with a friend. `js/vendor/peerjs.min.js` loads only when somebody uses it.
- `js/game.js`: rules, input and interface. The tuning numbers are at the top.
- `test/story.js`: a bot that plays the whole story and every mission with every pet, by following only the arrow and the E button.
- `test/run-home.js`: a bot that runs home with every pet, each rule of the run, and every road between two places.
- `test/house-door.js`: going in and out of the house leaves the hiding people alone.
- `test/followers.js`: the pet, the people you saved and the baby bunny always come down after a jump, in every place.
- `test/double-jump.js`: a second press in the air lifts you once more, and only once.
- `test/voice.js`: the game picks a female voice on an iPad, a Mac, Windows and Android.
- `test/unlock.js`: missions open one at a time in each place, and never run out early.
- `test/speed.js`: the picture size on slow devices, and painting ahead on the title screen.
- `test/tablet.js`: typing, two-finger taps, and handing in the baby bunny by day, at dusk and at night.
- `test/home-defence.js`: the damage each night, mending, the guards, the armour and every weapon.
- `test/soup.js`: the Midnight Soup mission, step by step.
- `test/together*.js`: two copies of the game in one page, joined by a real room code.

The talking uses the best female voice on the device, so it sounds different on an iPad and on a Windows computer. It never uses an online voice, because that would send what a child types to a company.

The game saves by itself every few seconds and when you leave it. Up to 6 games, the sound setting and the last character live in the browser's `localStorage`, so they stay on one device and one browser.
