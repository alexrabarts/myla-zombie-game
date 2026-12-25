'use strict';
// The market, the inside of the house, the sleepover and the window scene that opens chapter two.
// bit: 1 food, 2 drink. fill: how much less hungry you are. The second half grows in the world and is not at the market.
const FOODS = {
  apple: { name: 'Apple', cost: 3, bit: 1, fill: 20 }, pizza: { name: 'Pizza', cost: 8, bit: 1, fill: 45 }, pancakes: { name: 'Pancakes', cost: 10, bit: 1, fill: 50 }, cake: { name: 'Cake', cost: 12, bit: 1, fill: 55 },
  water: { name: 'Water', cost: 2, bit: 2, fill: 8 }, juice: { name: 'Orange juice', cost: 6, bit: 2, fill: 15 }, cocoa: { name: 'Hot chocolate', cost: 8, bit: 2, fill: 20 }, shake: { name: 'Milkshake', cost: 10, bit: 2, fill: 25 },
  berries: { name: 'Berries', cost: 5, bit: 1, fill: 15 }, mushroom: { name: 'Mushroom', cost: 5, bit: 1, fill: 12 }, carrot: { name: 'Carrot', cost: 6, bit: 1, fill: 20 }, pumpkin: { name: 'Pumpkin', cost: 9, bit: 1, fill: 30 }, honey: { name: 'Honey', cost: 14, bit: 1, fill: 30 }, elfbread: { name: 'Elf bread', cost: 11, bit: 1, fill: 70 },
};
const ALL_FOOD = Object.keys(FOODS), FOOD_KEYS = ALL_FOOD.slice(0, 8), MARKET = 165;
const ROOM = 1560, DOOR = 110, BED = 1430, WINDOWS = [330, 800, 1190], spot = id => 215 + id * 112;
const wants = id => [FOOD_KEYS[id % 4], FOOD_KEYS[4 + (id * 3 + 1) % 4]];

/* ---------- pictures ---------- */
function drawFood(c, k) { // about 40 wide, centred
  const P = (col, x, y, w, h, lw) => paint(c, col, x, y, w, h, lw);
  const cup = (col, top) => { poly(c, [[-11, -14], [11, -14], [8, 17], [-8, 17]]); P('#e8f6ff', -11, -14, 22, 31); poly(c, [[-9.4, -8], [9.4, -8], [7, 15], [-7, 15]]); fill(c, col); line(c, 'rgba(255,255,255,.75)', 2, [[-6, -4], [-4.6, 11]]); if (top) top(); };
  const plate = () => { oval(c, 0, 13, 23, 5.5); P('#f4f0ff', -22, 8, 44, 11, 1.8); };
  if (k === 'apple') { soft(c, [[0, -9], [11, -14], [18, -2], [11, 15], [0, 13], [-11, 15], [-18, -2], [-11, -14]]); P('#ff4f5e', -16, -12, 32, 27); line(c, '#6b4028', 3, [[0, -9], [1, -15, 4, -18]]); oval(c, 9, -16, 7, 3.4, -.4); P('#58c96f', 3, -19, 12, 6, 1.4); shine(c, 0, 1, 11, PI, PI * 1.4, 3); }
  if (k === 'pizza') { poly(c, [[-19, -10], [19, -10], [0, 19]]); P('#ffd35a', -19, -10, 38, 29); rr(c, -22, -17, 44, 9, 4.5); P('#d98a45', -22, -17, 44, 9); for (const [x, y] of [[-8, -3], [7, -4], [0, 7]]) { circ(c, x, y, 4); P('#e8434f', x - 4, y - 4, 8, 8, 1.2); } }
  if (k === 'pancakes') { plate(); for (const y of [8, 2, -4]) { oval(c, 0, y, 17, 5.5); P('#e0a050', -17, y - 5, 34, 11, 1.8); } soft(c, [[-12, -8], [10, -9], [15, -3], [12, 5], [7, -2], [-6, -1], [-10, 7], [-14, -3]]); fill(c, '#a8541c'); rr(c, -5, -12, 10, 6, 2); P('#fff3a0', -5, -12, 10, 6, 1.4); }
  if (k === 'cake') { plate(); poly(c, [[-15, -6], [13, -12], [17, -4], [17, 11], [-15, 11]]); P('#ffe0b0', -15, -10, 32, 21); line(c, '#ff84c4', 4, [[-13, 3], [15, 2]]); soft(c, [[-17, -8], [12, -16], [20, -6], [16, 0], [8, -3], [0, 1], [-8, -3], [-16, 1]]); P('#ff9ccf', -16, -14, 34, 14, 1.8); circ(c, 2, -14, 4.6); P('#ff4f5e', -2, -18, 9, 9, 1.4); }
  if (k === 'water') cup('#8fd8ff');
  if (k === 'juice') cup('#ffa52e', () => { circ(c, 11, -14, 7); P('#ffb84a', 4, -21, 14, 14, 1.5); line(c, '#ff5f6d', 3, [[-1, 6], [-6, -23]]); });
  if (k === 'cocoa') { rr(c, 8, -5, 13, 14, 6); c.strokeStyle = '#a8324a'; c.lineWidth = 4; c.stroke(); rr(c, -14, -11, 26, 27, 6); P('#ff5f7a', -14, -11, 26, 27); oval(c, -1, -10, 12, 4); P('#6b3a20', -13, -14, 24, 8, 1.4); for (const x of [-6, 1]) { rr(c, x, -14, 6, 5, 2); fill(c, '#fff'); } }
  if (k === 'shake') cup('#ff9ccf', () => { for (const [x, y, r] of [[-6, -15, 6], [6, -15, 6], [0, -20, 6.5]]) { circ(c, x, y, r); P('#fffaf0', x - r, y - r, r * 2, r * 2, 1.2); } circ(c, 1, -28, 3.6); P('#ff4f5e', -3, -32, 8, 8, 1.2); });
}
PROP.market = { w: 330, h: 270, ox: 165, v: 1, f(c, r) {
  for (const x of [-104, 104]) { rr(c, x - 6, -178, 12, 178, 3); paint(c, '#8a5a3e', x - 6, -178, 12, 178); }
  rr(c, -118, -58, 236, 58, 5); paint(c, '#b5754a', -118, -58, 236, 58, 2.4); for (let x = -100; x < 110; x += 26) line(c, 'rgba(70,30,30,.35)', 1.8, [[x, -46], [x, -4]]); rr(c, -126, -66, 252, 12, 4); paint(c, '#d99a63', -126, -66, 252, 12);
  for (const [x, col] of [[-84, '#ff4f5e'], [-34, '#ffa52e'], [84, '#8fd84a']]) { for (let i = 0; i < 9; i++) { const a = x - 16 + (i % 4) * 11 + (i > 3 ? 5 : 0), b = -72 - floor(i / 4) * 9; circ(c, a, b, 6.4); paint(c, sh(col, (r() - .5) * .3), a - 6, b - 6, 13, 13, 1.3); } poly(c, [[x - 25, -78], [x + 25, -78], [x + 21, -62], [x - 21, -62]]); paint(c, '#c98a55', x - 25, -78, 50, 16, 1.8); }
  c.save(); c.translate(36, -83); c.scale(.85, .85); drawFood(c, 'cake'); c.restore();
  for (let i = 0; i < 8; i++) { const x = -132 + i * 33; c.beginPath(); c.moveTo(x + 12 - i * 3.4, -214); c.lineTo(x + 41 - i * 3.4, -214); c.lineTo(x + 33, -166); c.arc(x + 16.5, -166, 16.5, 0, PI); c.closePath(); paint(c, i % 2 ? '#fff4dc' : '#ff5f6d', x, -214, 33, 62, 1.8); }
  rr(c, -62, -246, 124, 36, 9); paint(c, '#6b4634', -62, -246, 124, 36, 2.4); c.fillStyle = '#ffe6a8'; c.font = '800 23px "Arial Rounded MT Bold", sans-serif'; c.textAlign = 'center'; c.fillText('MARKET', 0, -220);
  const out = []; for (const x of [-88, 88]) { lantern(c, x, -128, 1.1); out.push([x, -126, 150, WARM]); } return out;
} };
const roomSprite = l => sprite('room' + l, ROOM + 40, 370, 20, 320, c => {
  const H = HOUSES[l - 1], r = rng(l + 60), g = c.createLinearGradient(0, -310, 0, 0), wood = l > 3 ? '#a8623f' : '#94603f', wall = sh(H.wall, -.06); g.addColorStop(0, sh(wall, -.3)); g.addColorStop(.4, wall); g.addColorStop(1, sh(wall, .1)); c.fillStyle = g; c.fillRect(-20, -320, ROOM + 40, 330);
  for (let x = 0; x < ROOM; x += 44) { c.fillStyle = sh(H.roof, .2) + '2c'; c.fillRect(x, -300, 22, 240); for (let y = -280; y < -80; y += 46) { star(c, x + 33, y + (x / 44 % 2) * 23, 4.5); fill(c, sh(H.roof, .25) + '88'); } }
  rr(c, -20, -66, ROOM + 40, 60, 0); paint(c, wood, 0, -66, ROOM, 60, 0); for (let x = 4; x < ROOM; x += 62) { rr(c, x, -54, 52, 36, 4); paint(c, sh(wood, .1), x, -54, 52, 36, 1.6); } rr(c, -20, -72, ROOM + 40, 9, 2); paint(c, sh(wood, .25), 0, -72, ROOM, 9, 1.6);
  for (let y = -10, k = 0; y < 50; y += 12, k++) for (let x = -20 - k * 37 % 90; x < ROOM + 20; x += 92) { rr(c, x, y, 91, 12, 1); fill(c, sh('#c98d5a', (r() - .5) * .3 - k * .05)); c.strokeStyle = 'rgba(70,30,30,.5)'; c.lineWidth = 1.2; c.stroke(); }
  for (const [x, w, col] of [[565, 170, '#ff7f9c'], [1000, 150, '#6a9cff']]) { oval(c, x, 14, w, 13); paint(c, col, x - w, 0, w * 2, 28); oval(c, x, 14, w * .82, 9); c.strokeStyle = sh(col, .6); c.lineWidth = 3; c.stroke(); }
  rr(c, -20, -320, ROOM + 40, 22, 0); paint(c, sh(wood, -.1), 0, -320, ROOM, 22, 2); if (l < 4) for (let x = 60; x < ROOM; x += 240) { rr(c, x, -316, 26, 32, 3); paint(c, sh(wood, -.15), x, -316, 26, 32); } for (const x of [-20, ROOM]) { rr(c, x, -320, 20, 370, 0); paint(c, sh(wood, -.2), x, -320, 20, 370); }
  // the windows are real holes: the sky, the hills and the monsters outside show through
  for (const x of WINDOWS) {
    c.clearRect(x - 66, -232, 132, 134); const F = (a, b, w, h) => { rr(c, a, b, w, h, 3); paint(c, '#fff0d8', a, b, w, h, 1.8); }; F(x - 74, -240, 148, 11); F(x - 74, -240, 11, 146); F(x + 63, -240, 11, 146); F(x - 3, -232, 6, 134); F(x - 66, -168, 132, 6); F(x - 84, -100, 168, 13);
    const col = H.roof; line(c, '#ffcf4d', 6, [[x - 104, -250], [x + 104, -250]]); for (const k of [-1, 1]) { circ(c, x + k * 106, -250, 6); paint(c, '#ffcf4d', x + k * 106 - 6, -256, 12, 12); soft(c, [[x + k * 100, -250], [x + k * 38, -250], [x + k * 46, -200], [x + k * 74, -168], [x + k * 78, -90], [x + k * 104, -88]]); paint(c, col, x + k * 70 - 32, -250, 64, 160); for (const q of [58, 72, 88]) line(c, sh(col, -.35), 1.8, [[x + k * q, -244], [x + k * (q + 12), -190, x + k * (82 + (q - 58) * .4), -160]]); line(c, '#ffcf4d', 5, [[x + k * 72, -166], [x + k * 104, -160]]); }
  }
  rr(c, DOOR - 46, -148, 92, 150, [46, 46, 0, 0]); paint(c, '#fff0d8', DOOR - 46, -148, 92, 150); rr(c, DOOR - 37, -138, 74, 140, [37, 37, 0, 0]); paint(c, '#c2553f', DOOR - 37, -138, 74, 140); for (const x of [-18, 0, 18]) line(c, 'rgba(50,10,40,.35)', 1.8, [[DOOR + x, -128], [DOOR + x, 0]]); circ(c, DOOR + 25, -62, 5); paint(c, '#ffcf4d', DOOR + 20, -67, 10, 10); rr(c, DOOR - 40, 2, 80, 10, 5); paint(c, '#58a86f', DOOR - 40, 2, 80, 10);
  // fireplace
  for (let y = 0; y < 6; y++) for (let x = 0; x < 7; x++) { rr(c, 482 + x * 24, -24 - y * 21, 23, 20, 3); paint(c, from(['#a4644f', '#b5725a', '#8f5546'], r), 482 + x * 24, -24 - y * 21, 23, 20, 1.3); } rr(c, 470, -142, 192, 14, 3); paint(c, sh(wood, .1), 470, -142, 192, 14); rr(c, 522, -84, 88, 84, [44, 44, 0, 0]); paint(c, '#2a1430', 522, -84, 88, 84);
  for (const [x, k] of [[545, .3], [585, -.3]]) { c.save(); c.translate(x, -8); c.rotate(k); rr(c, -24, -5, 48, 11, 5); paint(c, '#7a4b36', -24, -5, 48, 11); c.restore(); } for (const [x, col] of [[494, '#ffd04a'], [638, '#54a8ff']]) { rr(c, x - 9, -164, 18, 22, 5); paint(c, col, x - 9, -164, 18, 22, 1.6); for (const q of [-7, 0, 7]) { circ(c, x + q, -172 - abs(q % 7 ? 0 : 5), 5); fill(c, from(['#ff84c4', '#fff', '#ff9a4a'], r)); } }
  const art = (x, y, w, h, f) => { rr(c, x - w / 2 - 6, y - h / 2 - 6, w + 12, h + 12, 3); paint(c, '#ffcf4d', x - w / 2 - 6, y - h / 2 - 6, w + 12, h + 12); rr(c, x - w / 2, y - h / 2, w, h, 1); paint(c, '#a8dcff', x - w / 2, y - h / 2, w, h, 1.4); c.save(); c.clip(); c.translate(x, y); f(); c.restore(); };
  art(566, -212, 96, 62, () => { c.translate(-8, 38); c.scale(.72, .72); drawPet(c, 'bunny', 0, false, 'happy'); }); art(210, -200, 50, 62, () => { c.translate(-2, 70); c.scale(.8, .8); drawPerson(c, makeLook(9, true), { ...idlePose(0), mood: 'happy' }); }); art(1330, -196, 54, 54, () => { c.scale(1.2, 1.2); drawFood(c, 'cake'); });
  // bookshelf
  rr(c, 945, -186, 124, 186, 4); paint(c, wood, 945, -186, 124, 186); for (let s = 0; s < 4; s++) { c.fillStyle = sh(wood, -.5); c.fillRect(953, -178 + s * 44, 108, 38); for (let x = 956; x < 1048;) { const w = 7 + r() * 7, h = 24 + r() * 11; rr(c, x, -140 + s * 44 - h, w, h, 1); paint(c, from(CLOTHES, r), x, -140 + s * 44 - h, w, h, 1); x += w + (r() > .85 ? 9 : 1); } }
  // your bed
  rr(c, BED - 92, -104, 16, 104, 6); paint(c, wood, BED - 92, -104, 16, 104); rr(c, BED + 78, -66, 14, 66, 6); paint(c, wood, BED + 78, -66, 14, 66); rr(c, BED - 80, -36, 162, 24, 5); paint(c, '#fff4e6', BED - 80, -36, 162, 24); rr(c, BED - 80, -16, 162, 9, 2); paint(c, wood, BED - 80, -16, 162, 9); rr(c, BED - 76, -50, 48, 18, 9); paint(c, '#fff', BED - 76, -50, 48, 18);
  line(c, '#4a3f73', 5, [[1308, 0], [1308, -132]]); oval(c, 1308, -2, 17, 5); paint(c, '#4a3f73', 1292, -7, 34, 10); poly(c, [[1290, -128], [1326, -128], [1340, -96], [1276, -96]]); paint(c, '#ffd27a', 1276, -128, 64, 32); return [[1308, -106, 210, WARM]];
}, 1.75);
const BULBS = Array.from({ length: 27 }, (_, i) => [20 + i * 58, -284 + abs(sin(i * PI / 4)) * 16]);

/* ---------- feeding everybody ---------- */
const saved = () => G.people.filter(p => p.state !== 'hiding'), needs = p => 3 & ~(G.fed[p.id] || 0), fedCount = () => saved().filter(p => !needs(p)).length + (G.ate === 3) + (mate ? mate.ate === 3 : 0), eaters = () => (mate ? 12 : 11);
const inBag = bit => ALL_FOOD.reduce((n, k) => n + (FOODS[k].bit & bit ? G.bag[k] || 0 : 0), 0);
const stillToBuy = bit => max(0, saved().filter(p => needs(p) & bit).length + (G.ate & bit ? 0 : 1) + (mate && !(mate.ate & bit) ? 1 : 0) - inBag(bit) - (mate ? mate.bag[bit - 1] : 0));
const price = k => ((k === 'apple' || k === 'water') && G.coins < FOODS[k].cost ? 0 : FOODS[k].cost); // nobody can get stuck without coins
// Takes one food and one drink out of the bag, as far as they are needed and there.
function take(need, liked = []) { const got = []; for (const bit of [1, 2]) if (need & bit) { const k = [...liked, ...ALL_FOOD].find(k => FOODS[k].bit === bit && G.bag[k] > 0); if (k) { G.bag[k]--; got.push(k); } } return got; }
const canTake = need => !!((need & 1 && inBag(1)) || (need & 2 && inBag(2)));
const eatingNow = e => e.eat.got[clamp(floor((e.eat.got.length * 1.5 - e.eat.t) / 1.5), 0, e.eat.got.length - 1)];
function munch(e, got) { e.eat = { got, t: 1.5 * got.length }; tune([392, 494, 587], .09, .05); burst(e.x, e.y - 58, 10, ['#ffe0a8', '#ff9ccf', '#fff'], 120, false); return got.reduce((b, k) => b | FOODS[k].bit, 0); }
function feed(p) { const got = take(needs(p), wants(p.id)); share({ k: 'fed', id: p.id, got }); ate(p, got); }
function ate(p, got) {
  const liked = wants(p.id); G.fed[p.id] = (G.fed[p.id] || 0) | munch(p, got); const fav = got.some(k => liked.includes(k));
  word(p.x, p.y - 118, fav ? 'My favourite!' : 'Yum!', fav ? '#ff9ec0' : '#fff'); if (fav) burst(p.x, p.y - 80, 16, ['#ff5f8f', '#ff9ec0'], 220); checkFed();
}
function eatNow() { G.food = 100; const got = take(3 & ~G.ate || 3); G.ate |= munch(G.hero, got); G.hero.hp = min(maxHp(), G.hero.hp + 1); word(G.hero.x, -118, 'Yum!', '#ffe27a'); checkFed(); }
function checkFed() {
  if (G.step !== 'feed' || (fedCount() < eaters() && mate?.step !== 'bed')) return; G.step = 'bed'; sfx.win(); flash = .3; toast('Everyone is full and happy! Now have a sleepover. Go to your bed.', 8);
}

/* ---------- going in and out ---------- */
function moveTo(x) { const h = G.hero, p = G.petE; h.x = x; h.y = h.vx = h.vy = 0; h.ground = true; h.safe = [x, 0]; p.x = x - 40; p.y = 0; G.trail = []; G.shots = []; for (const d of G.drops) G.coins += d.val; G.drops = []; G.bits = []; G.words = []; cam.x = x; flash = .35; beep(180, 90, .18, 'sine', .08); }
// Only the people you saved are in the house. The others stay where they hide.
function goIn(x = DOOR + 50) { G.inside = 'home'; moveTo(x); G.hero.face = 1; for (const p of saved()) { p.rx = p.x = spot(p.id); p.y = 0; p.sp = 0; p.face = p.id % 2 ? 1 : -1; } if (G.step === 'feed') once('hungry', canTake(3) ? 'Give everyone something to eat and drink. Then eat too!' : 'Everyone is hungry! Buy food and drinks at the market outside.', 7); }
function goOut() { const x = G.inside === 'home' ? HOME : HOMES[G.inside].x; G.inside = false; moveTo(x); G.hero.inv = 1.5; for (const p of G.people) if (p.state === 'follow' && !p.by) { p.x = x; p.y = 0; } }
// What the E key (or the big button) does here and now.
function findAct() {
  const h = G.hero, near = (x, r) => abs(h.x - x) < r; if (G.scene || G.cine || h.down || !h.ground) return null;
  if (!G.inside) return worldAct(); if (G.inside !== 'home') return shopAct();
  if (G.step === 'look') return WINDOWS.some(x => near(x, 85)) ? { label: 'Look out of the window', run: () => startScene('look') } : null;
  if (near(DOOR, 50)) return { label: 'Go outside', run: goOut };
  const p = saved().filter(p => near(p.x, 58) && canTake(needs(p))).sort((a, b) => abs(a.x - h.x) - abs(b.x - h.x))[0]; if (p) return { label: `Feed ${p.name}`, run: () => feed(p) };
  if (G.step === 'bed' && near(BED, 90)) return { label: 'Start the sleepover', run: () => startScene('sleep') }; if (near(BED, 90) && phase() !== 'day' && !frozen()) return { label: 'Sleep until morning', run: () => sleepNow() };
  const cook = cookAct(); if (cook) return cook;
  if (canTake(3 & ~G.ate) || (inBag(3) && h.hp < maxHp())) return { label: 'Eat and drink', run: eatNow }; return null;
}

/* ---------- the sleepover and the window ---------- */
// from: where your friend started it, if it was not you.
function startScene(kind, from) { if (from === undefined) share({ k: 'scene', s: kind, x: G.hero.x }); store(); G.act = null; G.scene = { kind, t: 0, x: from ?? G.hero.x, mine: from === undefined }; const h = G.hero; h.vx = 0; h.eat = null; h.atk = 0; for (const p of G.people) p.eat = null; $('toasts').innerHTML = ''; if (kind === 'sleep') { toast('PILLOW FIGHT!', 4); sfx.happy(); } }
const bedX = () => (net.guest ? 1322 : BED); // the host has the bed, a guest has a sleeping bag beside it
const walkTo = (e, x, v, dt) => { const d = x - e.x, s = min(abs(d), v * dt); e.x += Math.sign(d) * s; e.sp = s / dt; e.ph += s * .06; if (s > .1) e.face = Math.sign(d); };
const windowSpot = id => WINDOWS[id % 3] + (floor(id / 3) - 1) * 44;
const asleep = () => (G.scene ? (G.scene.kind === 'sleep' ? G.scene.t > 7.4 : G.scene.t < 5.2) : G.step === 'look');
function morning() { nightOver(); G.hero.ar = maxShield(); G.scene = null; G.chapter = 2; G.step = 'look'; G.beaten = []; G.day++; G.clock = 24; G.got = {}; G.stock = {}; G.jobs = makeJobs(G.day); G.zombies = FOES2.map(makeZombie); for (const f of G.folk) if (f.n.home) f.in = true; const h = G.hero; h.hp = maxHp(); G.petE.hp = PET_LIVES; h.x = BED - (net.guest ? 190 : 130); h.face = -1; G.words = []; setMode('chapter'); sfx.win(); }
function updateScene(dt) {
  const s = G.scene, h = G.hero, was = s.t, at = t => was < t && s.t >= t; s.t += dt; G.petE.sp = 0;
  if (s.kind === 'sleep') {
    if (s.t < 5) { h.x += (spot(net.guest ? 6 : 4) + 50 - h.x) * min(1, dt * 3); h.sp = 0; h.face = sin(time * 3) > 0 ? 1 : -1; for (const p of G.people) p.face = sin(time * 2.4 + p.id * 2) > 0 ? 1 : -1; if (Math.random() < dt * 26) { const x = 200 + Math.random() * 1100; burst(x, -70 - Math.random() * 60, 4, ['#ffffff', '#f4eeff'], 170, false, 90); } if (Math.random() < dt * 7) { sfx.swing(); word(230 + Math.random() * 1040, -120, from(['POOF!', 'WHUMP!', 'Ha ha!', 'BOFF!'], Math.random), '#fff'); } }
    if (at(5)) toast('Time to sleep. Good night, everyone!', 4); if (s.t > 5 && s.t < 7.4) { walkTo(h, bedX(), 640, dt); G.petE.x += (BED + 112 - G.petE.x) * min(1, dt * 4); G.petE.sp = 90; G.petE.ph += dt * 4; }
    if (at(7.4)) { h.x = bedX(); h.vx = 0; h.sp = 0; G.petE.sp = 0; tune([523, 440, 392, 330, 262], .3, .05, 'sine'); }
    if (s.t > 8 && Math.random() < dt * 3.4) word(from([BED - 40, ...G.people.map(p => p.x - 30)], Math.random), -52, from(['Z', 'Zz', 'z'], Math.random), '#bfe0ff');
    if (s.t > 14) morning();
  } else {
    if (at(1.1)) { sfx.hurt(); word(s.x, -140, '!', '#ff5f7a'); }
    if (at(2.4)) { const text = 'THERE IS MORE ZOMBIES AND MONSTERS!'; G.say = { text, t: 4, x: s.x }; speak(text, true); G.shake = 14; }
    if (s.t > 5.2) { if (at(5.2)) { G.shake = 10; for (const f of [900, 1100, 1300, 1000]) beep(f, f * 1.5, .7, 'sawtooth', .025, Math.random() * .4); toast('Everyone else screams!', 3); } if (!s.mine) { walkTo(h, WINDOWS[0] + 84, 430, dt); h.vx = h.sp > 5 ? 300 : 0; } for (const p of G.people) { walkTo(p, windowSpot(p.id), 420 + p.id * 14, dt); if (p.sp < 5) p.face = p.x < WINDOWS[p.id % 3] ? 1 : -1; } if (Math.random() < dt * 5) word(from(G.people, Math.random).x, -128, from(['AAAH!', 'EEEK!', 'OH NO!', 'HELP!'], Math.random), '#fff'); }
    if (s.t > 10.5) { G.scene = null; G.step = 'fight'; toast('The zombies are back, and they brought monsters! Go outside and beat them all!', 8); store(); }
  }
}
function updateRoom(dt) {
  for (const p of saved()) { if (p.eat && (p.eat.t -= dt) <= 0) p.eat = null; if (G.step === 'fight') { p.x = windowSpot(p.id); p.face = p.x < WINDOWS[p.id % 3] ? 1 : -1; } else if (asleep()) { p.sp = 0; p.x = spot(p.id); } else walkTo(p, spot(p.id) + sin(time * .5 + p.id * 2.1) * 16, 60, dt); }
  if (G.step === 'feed' && abs(G.hero.x - BED) < 90) once('notyet', 'You can have a sleepover when everyone has had food and a drink.', 5);
}

/* ---------- drawing the inside ---------- */
let roomLight = 1; const ROOM_DARK = [50, 54, 112], ROOM_LIT = [206, 184, 168];
const roomAmbient = dt => { roomLight += ((asleep() && G.scene ? 0 : G.step === 'look' || G.scene?.kind === 'look' ? .72 : G.step === 'bed' ? .8 : 1) - roomLight) * min(1, dt * 1.4); return ROOM_DARK.map((v, i) => v + (ROOM_LIT[i] - v) * roomLight); };
// Where the camera looks: [x, zoom].
const floorAt = () => H * (touchOn ? (innerHeight > innerWidth ? .7 : .72) : .8), roomFloor = z => min(floorAt(), H / 2 + 136 * z); // a wide view sits in the middle of the screen
function roomCamera() {
  const s = G.scene, ROOM_W = G.inside === 'home' ? ROOM : SHOP_W, near = min(1.62, floorAt() / 316), wide = clamp(W / (ROOM + 30), 1.05, near); let x = G.hero.x + G.hero.face * 40, z = near;
  if (s) { z = wide; x = s.kind === 'sleep' && s.t < 5 ? spot(5) : s.kind === 'sleep' ? 1180 : s.t < 5.2 ? s.x : s.x * .4 + ROOM * .3; if (s.kind === 'look' && s.t < 5.2) z = s.t < 2.4 ? 2.5 : 2; }
  const half = W / 2 / z; return [half * 2 > ROOM_W + 40 ? ROOM_W / 2 : clamp(x, half - 20, ROOM_W + 20 - half), z];
}
function drawRoom(level, { orb, lamp, at, shadow, L, R }) {
  const s = G.scene, sleeping = asleep(), bags = G.step === 'bed' || G.step === 'look' || sleeping || (s && s.kind === 'sleep'), scary = s?.kind === 'look' || (G.step === 'fight' && left()), pillow = s?.kind === 'sleep' && s.t < 5, S = roomSprite(level);
  if (scary) WINDOWS.forEach((wx, i) => { for (let k = 0; k < 3; k++) { const x = wx + (k - 1) * 46 + sin(time * (.9 + k * .3) + i * 2 + k) * 12, y = -74 + abs(sin(time * 3 + k * 2 + i)) * -7, kind = ['furry', 'blob', 'bat'][(k + i) % 3]; if (k === 1) { at(x, y, i % 2 ? 1 : -1, .92, () => drawPerson(fg, zombieLook(i + 7), { ...zombiePose(time * 3, time + i), la: [2.6, 2.9], ra: [2.4, 2.8] })); orb(gw, x, y - 66, 34, '#fff080', .5); } else at(x, y, k ? -1 : 1, .82, () => drawMonster(fg, kind, MONSTER_COLS[kind][(i + k) % 3], time * 4, time + k, 'wind')); orb(li, x, y - 50, 90, '#a8ff9a', .5); } });
  fg.fillStyle = '#1c1236'; fg.fillRect(L, -2400, R - L, 2082); fg.fillRect(L, 48, R - L, 1400); fg.fillRect(L, -330, max(0, -19 - L), 400); fg.fillRect(ROOM + 19, -330, max(0, R - ROOM), 400); stamp(fg, S, 0);
  // morning or moonlight falls in through the windows
  for (const x of WINDOWS) { gw.globalAlpha = .1 + .12 * clamp(dawn * 1.4); const g = gw.createLinearGradient(0, -230, 0, 20); g.addColorStop(0, dawn < .3 ? '#8fb4ff' : '#ffd9a0'); g.addColorStop(1, '#ffd9a000'); gw.fillStyle = g; poly(gw, [[x - 62, -230], [x + 62, -230], [x + 130, 30], [x - 10, 30]]); gw.fill(); orb(li, x, -120, 260, dawn < .3 ? '#5a78d8' : '#ffe0b0', .35); }
  const on = .15 + .85 * roomLight; for (const [x, y, r, col] of S.lights) { orb(li, x, y, r * 1.5, col, .5 * on); orb(gw, x, y, r * .4, col, .4 * roomLight); }
  if (soupAt() === SOUP.cook) { at(FIRE, -30, 1, .8, () => drawPot(fg, time)); badge(FIRE, -170 + sin(time * 4) * 4, true); }
  for (let i = 0; i < 5; i++) { const f = sin(time * (9 + i) + i * 2), x = 540 + i * 13, h = 26 + 14 * sin(i * 1.3 + 1) + f * 6; soft(fg, [[x - 9, -8], [x - 7, -h * .6], [x + f * 3, -h - 8], [x + 8, -h * .5], [x + 9, -8]]); fill(fg, ['#ff6a2e', '#ffb03a', '#ffe27a', '#ffb03a', '#ff6a2e'][i]); } orb(li, 566, -30, 330 + sin(time * 9) * 12, '#ff9a4a', .7); orb(gw, 566, -34, 110 + sin(time * 11) * 6, '#ff8a3a', .5);
  line(fg, '#4a3f73', 1.6, BULBS.map(p => p)); BULBS.forEach(([x, y], i) => { const col = PARTY[i % 6], a = .6 + .4 * sin(time * 2 + i * 1.7); circ(fg, x, y + 5, 4); fill(fg, col); orb(gw, x, y + 5, 22, col, a * .7); orb(li, x, y + 5, 70, col, a * .35); });
  const lying = { ...KO_POSES[2], la: [-.3, -.2], ra: [.3, .2], ll: [0, 0], rl: [.1, .1], mood: 'ok', blink: true }, breathe = i => 1 + sin(time * 1.8 + i) * .05;
  const pillowIn = c => { c.rotate(-.5 + sin(time * 10) * .8); rr(c, -6, -34, 34, 26, 9); paint(c, '#fff', -6, -34, 34, 26, 1.8); };
  const bite = e => [{ ra: [1.5, 2.5 + sin(time * 9) * .22], mood: 'happy' }, c => { c.translate(4, -6); c.scale(.62, .62); drawFood(c, eatingNow(e)); }];
  for (const p of saved()) {
    const col = CLOTHES[(p.id * 3 + 1) % 9], bx = spot(p.id); if (bags) { rr(fg, bx - 52, -11, 38, 12, 6); paint(fg, '#fff', bx - 52, -11, 38, 12, 1.6); }
    const bag = () => { fg.save(); fg.translate(bx, 2); fg.scale(1, sleeping ? breathe(p.id) : .5); soft(fg, [[-20, 0], [-22, -22], [0, -30], [40, -26], [56, -16], [54, 0]]); paint(fg, col, -20, -28, 74, 28); for (const q of [-4, 14, 32]) { star(fg, q, -13, 4.5); fill(fg, sh(col, .55)); } fg.restore(); }; if (bags && !sleeping) bag();
    if (sleeping) { at(bx, -2, 1, .9, () => drawPerson(fg, { ...p.look, hat: 'none' }, lying)); bag(); continue; }
    shadow(p.x, 0, 20); const hungry = needs(p) && !p.eat, scream = s?.kind === 'look'; let pose = p.sp > 24 ? walkPose(p.ph, 1.1) : idlePose(time + p.id), held = null; pose.mood = hungry && G.step === 'feed' ? 'ok' : 'happy';
    if (pillow) { pose = { ...cheerPose(time * 1.1 + p.id), ra: [1.6 + sin(time * 9 + p.id) * 1.1, 2 + sin(time * 9 + p.id)] }; held = pillowIn; } else if (scream) pose = p.sp > 24 ? { ...walkPose(p.ph, 1.3), la: [-2.6, -2.9], ra: [2.6, 2.9], mood: 'scared' } : scaredPose(time + p.id); else if (p.eat) { const b = bite(p); Object.assign(pose, b[0]); held = b[1]; }
    at(p.x, 0, p.face, .94, () => drawPerson(fg, p.look, pose, held));
    if (hungry && G.step === 'feed') { const n = needs(p), icons = wants(p.id).filter(k => FOODS[k].bit & n), w = icons.length * 34 + 10, y = -142 + sin(time * 2 + p.id) * 3; ui.save(); rr(ui, p.x - w / 2, y - 20, w, 40, 20); fill(ui, '#fffaf0'); for (const [q, r] of [[24, 5], [33, 3]]) { circ(ui, p.x + 6, y + q, r); fill(ui, '#fffaf0'); } icons.forEach((k, i) => { ui.save(); ui.translate(p.x + (i - (icons.length - 1) / 2) * 34, y); ui.scale(.68, .68); drawFood(ui, k); ui.restore(); }); ui.restore(); }
  }
  if (G.step === 'fight' && !s) { const i = floor(time / 3) % 10, p = G.people[i]; if (time % 3 < 2.2) bubble(p.x, -118, ['Go and get them!', 'Be careful!', 'You can do it!'][i % 3]); }
  const pet = G.petE; shadow(pet.x, 0, 24); at(pet.x, 0, pet.face, .92, () => drawPet(fg, G.pet, pet.ph * 3.2, pet.sp > 24, sleeping && s?.kind === 'sleep' ? 'dizzy' : pillow ? 'happy' : '', 0, time));
  if (mate && mateHere() && mate.inside === 'home' && !(sleeping && s?.kind === 'sleep')) drawMate(at, shadow, lamp, pillow ? pillowIn : null);
  const h = G.hero, blanket = () => { fg.save(); fg.translate(BED, -34); fg.scale(1, breathe(3)); soft(fg, [[-30, 14], [-34, -16], [0, -26], [60, -20], [80, -8], [80, 14]]); paint(fg, '#8f6cff', -30, -24, 110, 38); for (const q of [-8, 18, 44]) { star(fg, q, -5, 6); fill(fg, '#ffe27a'); } fg.restore(); };
  if (sleeping && s?.kind === 'sleep') { const inBed = net.guest ? mate?.look : G.look, onFloor = net.guest ? G.look : mate?.look; if (inBed) { at(BED - 8, -38, 1, 1, () => drawPerson(fg, { ...inBed, hat: 'none' }, lying)); blanket(); } if (onFloor) { at(1322, -2, 1, 1, () => drawPerson(fg, { ...onFloor, hat: 'none' }, lying)); fg.save(); fg.translate(1322, 2); fg.scale(1, breathe(5)); soft(fg, [[-20, 0], [-22, -22], [0, -30], [40, -26], [58, -16], [56, 0]]); paint(fg, '#ff84c4', -20, -28, 76, 28); fg.restore(); } }
  else if (pillow) { shadow(h.x, 0, 21); at(h.x, 0, h.face, 1, () => drawPerson(fg, dressed(G.look, G.armour), { ...cheerPose(time), ra: [1.6 + sin(time * 10) * 1.1, 2] }, pillowIn)); }
  else if (h.eat) { const b = bite(h); shadow(h.x, 0, 21); at(h.x, 0, h.face, 1, () => drawPerson(fg, dressed(G.look, G.armour), { ...idlePose(time), ...b[0] }, b[1])); }
  else if (s?.kind === 'look' && (s.mine ? s.t > 1.1 : s.t > 5.2 && h.vx === 0)) { shadow(h.x, 0, 21); at(h.x, 0, h.face, 1, () => drawPerson(fg, dressed(G.look, G.armour), { ...scaredPose(time), ...(s.t > 2.4 && s.t < 5.2 ? { la: [-2.2, -2.7], ra: [2.2, 2.7] } : {}) })); }
  else drawHero(s && s.kind === 'sleep' ? { ...h, vx: 300, ground: true } : h, G.look, at, shadow, false, false);
  lamp(h.x, h.y - 60, 200, '#ffe2b8', .35 * on);
}
