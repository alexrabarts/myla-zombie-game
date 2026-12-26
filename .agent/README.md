# Agent notes

The design comes from a spoken brief, transcribed by machine. The second brief replaced the first. Rules that must survive changes:

- Cartoony, and it must look stunning. 2D in the places, 3D on the roads. You start with an old bungalow in the town.
- Character design comes first (boy or girl, then a pet). C finishes it.
- Bunny: white, rosy cheeks, holds a carrot, gigantic sharp carrot behind it. Cat: grey and white, top hat, ribbon, magic wand. Dog: brown, ribbon, bone. Seal: a pup with a bow and a gigantic fish, offered only if you are lucky.
- Every zombie pays 5 coins; upgrades raise that.
- 5 girls and 5 boys to save, some of them across water. Then comes the third brief, below.
- If you die, your pet revives you. If both are out, lose 10 coins and start again.
- Keys: J, P, C, X (save, and unpause), 2 held for 20 seconds of talking, G, Z, N, Q. Ours: E, B, T, M.

The magical world (25 December 2026) replaced the order of the older story. The brief, verbatim: "the universe is a magical multi creature universe. there are people who are villagers, there are zombies, there are monsters good and bad, deer people, elves, faries, talking aniamls. each type of people live in their own types of houses, afiries live in tree houses, elves live in the woodland with grass domed houses, villagers live in a town. zombies come out at night. there can be a timer for how long until nightfall. you can collect resources in the day time and do missions, talk to people explore, then it starts getting dusk, its a pretty sky like pinks etc. villagers start getting scared and shutting shops and hiding. you can do tasks to help them like fix their houses with wood or nails and hammer. you can collect wood from the forrest. have an inventory and items you collect along the way. you can trade fairy items with elves and elves items with villagers etc. you need to find the wizard who is making the zombies on the edge of the mountains. shops can be enetred, you collect coins from doing jobs for people, trades / selling. you need to eat also you can find furit vegetables or buy snacks". Two answers settled the rest: 2D places with the 3D runner for travel, and the older chapters become missions in one story.

- `AREAS`, `FOLK`, `QUESTS`, `SHOPS` and `ITEMS` in `js/world.js` are plain data. A new mission or shop needs no code when it uses an existing kind (`bring`, `beat`, `to`, `find`, `mend`).
- `setArea()` swaps the globals of the place (`REGIONS`, `STATIC`, `PADS`, `WORLD`...). `G.area` is the saved place; `G.inside` is `false`, `'home'` or a shop id.
- `tickClock()` runs the day: 240 s of day, 60 s of dusk, 120 s of night. `frozen()` stops it during the window scene, the big fight, the wizard and the final run. `clockDawn()` turns the time into light.
- `nextIn(area)` opens one mission at a time in each place, in the order of `QUESTS`: `m1`, then `m2`, then every place starts. The long missions in `LONG` do not block a place. Jobs on the board also open one after the other.
- Resources, shop stock and jobs come back each morning. The daily stock is what stops a trade that pays (cake for crystals) from giving endless coins; keep a limit on every swap.
- A journey uses the run with `G.run.to` set. It never costs a heart: a bump costs one coin. The final run has `to` null and does cost hearts.
- Old saves (before `v: 3`) keep the character, coins, house, upgrades and weapons, and start the new story.

Third brief (24 December 2026): a small market sells food and drinks for the people you saved; feed them and eat; go inside the house, see the people and have a sleepover. The day after opens with "You had the best sleepover ever!"; you look out of the window, see more zombies and monsters, and shout "THERE IS MORE ZOMBIES AND MONSTERS!" (keep that wording); everyone else screams and runs to the windows. The brief stops there.

`G.step` drives the party part of the story: `''` (exploring), `feed`, `bed`, `look`, `fight`, `free` (exploring again), `run`, `peace`. Missions live in `G.q`. `goalSpot()` feeds the arrow and `findAct()` the E button; `test/story.js` follows only those two, so it also proves the guidance.

Two players (24 December 2026): two devices and a room code, 2 players at most. Each device runs its own hero, pet, coins, shop and save. The host runs the clock. While both are in one place the host also runs the zombies (`slave()` is the guest then); apart, each device runs its own: the guest sends hits, the host answers with `ko`, and tells the guest when a zombie hurts them. Missions, mended houses, sleep, rescues, feeding and scenes travel as events, and positions 20 times a second. With a friend connected, a menu does not stop the game (`running()`), and a player in a menu cannot be hurt. Losing sends you home and does not reset the fight. Every incoming value is checked in `HEAR`, because anybody can type a code. Keep names of people out of `ROOM_ID`: it goes to a public service.

The run (25 December 2026): "switch it from 2D to turn 90 degrees 3D at the end of the current level so it becomes like a temple run level". It starts when the wizard says sorry. `G.step` is `run`, `G.run` holds the state while it goes on, and `G.lap` is the corner you start from after losing. `render`, `update` and `press` hand over to `js/run.js` while `G.run` is set. `ROUTE` (`HOME_ROUTE` for this run) is seeded, so two players get the same road; each runs their own race and sees the other. A corner that nobody turns costs one heart and turns anyway, so a small child is never stuck. There is no depth buffer: standing things are sorted from far to near. Corners alternate right and left, so the road never crosses itself; keep that.

Choices we made: the brief says "bunny, horse, or dog" but describes a cat, so both exist. The monsters' looks, the pillow fight, the prices, the fight after the screams, the map pieces, the names, the missions and the sorry wizard are ours, not the brief's. Apples and water are free when you cannot pay, so nobody gets stuck. After losing, house, upgrades and items are kept. The cage and 10 trillion coins of the first brief are gone.

Gotcha: all scene art is lit by the light canvas in `render`, so a colour that looks wrong is often the ambient light, not the paint.

iPad typing and taps (`test/tablet.js` guards these; it cannot show a real iPad keyboard):
- Give the focus back to `#view` with `dropFocus()` before a text box is hidden. Do not only call `blur()`.
- Safari sends no `click` while another finger is on the glass, so the game makes that click itself for buttons.
- A key can arrive with no name (AutoFill), or come up under another name than it went down with (Shift). Use `keyName()` and `downAs`.
- Every text box has `autocorrect="off"` and `spellcheck="false"`.

People who hide at dusk still open the door when you have a finished mission for them (`waiting()`). A found thing goes to both players (`found`), so either can hand it in. A player without a name is "You" only on their own screen; `friendName()` makes it "Friend" on the other. `#room=CODE` in the address joins a room (`fromLink()`), and the QR code holds that address.

Frame rate: every reload has to paint 291 sprites again. `frame()` does that on the title screen and in menus; in play it goes slowly. `watchSpeed()` picks the picture size, looks again later, and keeps the answer for a day. Before you blame the code for a steady 30, look at the battery: a browser can hold the rate at 30 when the battery is low.

House, weapons and armour (25 December 2026): "every night the zombies should damage your house a bit and you should be able to upgrade it with shutters etc. also add some armour and weapons to fight zombies".
- `G.wear` is the damage (0 to 90, so the house never disappears and never loses a level). `G.night` counts this night. The damage follows the clock, not the zombies you see, so it also happens while you are away or asleep. Every way to end a night must call `nightOver()`.
- `G.guard` holds the levels of the guards. Both players share the house, so the higher level wins (`bestGuard`). The host counts the damage (`keeper()`); a repair travels as `fix`.
- Even with every guard a night costs `NIGHT_LEAST`, because the brief says every night.
- `worksSprite()` keeps one picture of the damage and the guards, and paints it again when they change. Do not give each state its own sprite: a tablet runs out of memory.
- A weapon with `shot` shoots; one with `reach` swings. A new kind of shot also needs a place in the `shot` list in `js/net.js` and in the drawing of shots in `render`.

Midnight Soup (25 December 2026): "your pet in the game writes down the mission". The brief gave the steps (Hazel and two apples, the Zombie King and four carrots, Bea and fruit and vegetables, the slime blobs and their king). The hungry zombies, the soup and the pot next to the house are the added story.
- `G.q.soup.n` is the step, and the names are in `SOUP`. It only goes up (`soupStep`), so two players can never undo each other. It travels as `soup`.
- The apples, carrots and slime are never put in the bag. They are food or goods there, and a player who eats or sells one would be stuck.
- The kings and the blobs come from `updateSoup()`, on the device that runs the zombies. They come back until they are beaten. `tired` keeps the hearts a king had left, so each try helps. The first version had 60 hearts and no memory, and four of the five test games could not finish it early.
- Bea lives in the town. She is in the Elf Woods only during her step (the getters in `FOLK`), so her own mission stays in the town.
- `FOE_KINDS` in `js/net.js` is a list of positions: add a new kind at the end.

Followers (26 December 2026): "often the animal followers end up stuck in the air. make sure they all have their own physics and land". They used to copy old points of your path, height included, so they stayed in the air when you stopped.
- `follow()` takes only the direction and the reason to jump from the path (`G.trail`, `mate.trail`). `fall()` alone sets the height, so nobody can hang in the air. Every new follower must go through `fall()`.
- A follower who misses a raft floats in a swimming ring (`drawFollower`). A raft that carries you adds no footsteps, or the followers replay your last jump again and again.
