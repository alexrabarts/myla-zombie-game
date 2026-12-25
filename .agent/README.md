# Agent notes

The design comes from a spoken brief, transcribed by machine. The second brief replaced the first. Rules that must survive changes:

- 2D and cartoony (until the run home), and it must look stunning. You start in an old bungalow; zombies are outside.
- Character design comes first (boy or girl, then a pet). C finishes it.
- Bunny: white, rosy cheeks, holds a carrot, gigantic sharp carrot behind it. Cat: grey and white, top hat, ribbon, magic wand. Dog: brown, ribbon, bone. Seal: a pup with a bow and a gigantic fish, offered only if you are lucky.
- Every zombie pays 5 coins; upgrades raise that.
- Beat every zombie first, then save 5 girls and 5 boys, crossing water to reach them. Then comes the third brief, below.
- If you die, your pet revives you. If both are out, lose 10 coins and start again.
- Keys: J, P, C, X (save, and unpause), 2 held for 20 seconds of talking, G, Z, N, Q.

Third brief (24 December 2026): a small market sells food and drinks for the people you saved; feed them and eat; go inside the house, see the people and have a sleepover. Chapter two opens with "You had the best sleepover ever!"; you look out of the window, see more zombies and monsters, and shout "THERE IS MORE ZOMBIES AND MONSTERS!" (keep that wording); everyone else screams and runs to the windows. The brief stops there.

`G.step` drives the story: `''` (fight and save), `feed`, `bed`, `look`, `fight`. `G.chapter` picks the list of enemies. `goalSpot()` feeds the arrow and `findAct()` the E button; the test bot follows only those two between fights, so it also proves the guidance.

Two players (24 December 2026): two devices and a room code, 2 players at most. Each device runs its own hero, pet, coins, shop and save. The host alone runs the zombies: the guest sends hits, the host answers with `ko`, and tells the guest when a zombie hurts them. Rescues, feeding and scenes travel as events, and positions 20 times a second. With a friend connected, a menu does not stop the game (`running()`), and a player in a menu cannot be hurt. Losing sends you home and does not reset the fight. Every incoming value is checked in `HEAR`, because anybody can type a code. Keep names of people out of `ROOM_ID`: it goes to a public service.

The run (25 December 2026): "switch it from 2D to turn 90 degrees 3D at the end of the current level so it becomes like a temple run level". It starts when the last monster of chapter two falls. `G.step` is `run`, `G.run` holds the state while it goes on, and `G.lap` is the corner you start from after losing. `render`, `update` and `press` hand over to `js/run.js` while `G.run` is set. `ROUTE` is seeded, so two players get the same road; each runs their own race and sees the other. A corner that nobody turns costs one heart and turns anyway, so a small child is never stuck. There is no depth buffer: standing things are sorted from far to near. Corners alternate right and left, so the road never crosses itself; keep that.

Choices we made: the brief says "bunny, horse, or dog" but describes a cat, so both exist. The monsters' looks, the pillow fight, the prices, the fight after the screams and the ending of chapter two are ours, not the brief's. Apples and water are free when you cannot pay, so nobody gets stuck. After losing, house, upgrades and items are kept. The night raids, cage and 10 trillion coins of the first brief are gone.

Gotcha: all scene art is lit by the light canvas in `render`, so a colour that looks wrong is often the ambient light, not the paint.
