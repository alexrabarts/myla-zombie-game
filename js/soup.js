'use strict';
// The Midnight Soup: a mission that your pet writes down in its book. G.q.soup.n says how far you are (see SOUP).
// The pet carries the things in its basket, not in your bag: apples and carrots are food, and eating them would block the mission.
const SOUP = { hazel: 0, king: 1, pockets: 2, bea: 8, blobs: 9, slime: 14, scoop: 15, cook: 16 }, POCKETS = ['an old sock', 'carrot', 'carrot', 'a rubber duck', 'carrot', 'carrot'], FIRE = 566, SOUP_HELPS = 6;
const KING_X = 1230, SLIME_X = 2150, BLOB_X = [700, 1000, 1600, 1950, 2300], KING_LOOK = zombieLook(77, true);
const soupAt = () => (active('soup') ? G.q.soup.n : -1), petName = () => PETS[G.pet].name.toLowerCase(), carrots = n => POCKETS.slice(0, clamp(n - SOUP.pockets, 0, 6)).filter(k => k === 'carrot').length;
const petNews = () => !G.q.soup && !!G.q.m2 && ['', 'free', 'peace'].includes(G.step) && !G.run; // the pet has something to show you
const beaAway = () => soupAt() === SOUP.bea; // she has a picnic with Moss
const petSays = (text, options) => chat(`Your ${petName()}`, { pet: G.pet }, text, options);
function readNote() {
  petSays(`I know why the zombies break our house at night. They are HUNGRY! Grandma's book has a recipe for Midnight Soup. I wrote down what we need: 2 apples, 4 carrots, fruit and vegetables, and royal slime. Shall we cook it?`, [['Yes, let us cook!', () => accept('soup')], ['Not now']]);
}
function soupStep(n, quiet) {
  if (!active('soup') || n <= G.q.soup.n) return; const h = G.hero, wrote = t => toast(`Your ${petName()} writes: ${t}`, 7); G.q.soup.n = n; if (!quiet) share({ k: 'soup', n }); sfx.save();
  if (n === SOUP.king) { word(h.x, h.y - 130, '+2 apples', '#fff'); wrote('"2 apples: yes! Next: the Zombie King at Lighthouse Beach."'); }
  if (n === SOUP.pockets) toast('You beat the Zombie King! Now look in his pockets.', 6);
  if (n > SOUP.pockets && n <= SOUP.bea) { const got = POCKETS[n - SOUP.pockets - 1], yes = got === 'carrot'; if (G.area === 'beach') word(kingX(), -120, yes ? 'A carrot!' : `${got[0].toUpperCase()}${got.slice(1)}?!`, yes ? '#ffb04a' : '#d8cfe8'); }
  if (n === SOUP.bea) wrote('"4 carrots: yes! Next: Bea. She has a picnic in the Elf Woods."');
  if (n === SOUP.blobs) { word(h.x, h.y - 130, '+1 fruit basket', '#fff'); wrote('"Fruit and vegetables: yes! Next: every slime blob in Monster Hollow."'); }
  if (n > SOUP.blobs && n < SOUP.slime) toast(`${SOUP.slime - n} slime blob${SOUP.slime - n > 1 ? 's' : ''} left!`, 3);
  if (n === SOUP.slime) { toast('The ground shakes... The KING SLIME BLOB is here!', 6); G.shake = 16; beep(90, 40, .8, 'sawtooth', .1); }
  if (n === SOUP.scoop) toast('You beat the King Slime Blob! Take some of his royal slime.', 6);
  if (n === SOUP.cook) { if (G.area === 'hollow') word(h.x, h.y - 130, '+1 royal slime', '#a8ff6a'); wrote('"We have everything! Go home and cook the soup on the fire."'); }
  if (n === SOUP.bea && ['woods', 'town'].includes(G.area) && !G.run) placeFolk(); store();
}
// What Hazel and Bea say. True when they had something to say about the soup.
const soupFriend = n => (n.id === 'hazel' && soupAt() === SOUP.hazel) || (n.id === 'bea' && soupAt() === SOUP.bea);
function soupTalk(n) {
  if (!soupFriend(n)) return false;
  if (n.id === 'hazel') chat(n.name, n.look, 'Soup for hungry zombies? What a kind idea! Take two of my best apples. But the Zombie King stole all my carrots! He is at Lighthouse Beach. Look in his pockets, and you can keep them.', [['Thank you, Hazel!', () => soupStep(SOUP.king)]]);
  else chat(n.name, n.look, 'Hello! Moss and I are having a picnic. You need fruit and vegetables? Take my whole basket! For royal slime, go to Monster Hollow. Beat every slime blob, and their king will come.', [['Thank you, Bea!', () => soupStep(SOUP.blobs)]]);
  return true;
}
const kingX = () => G.kingX || KING_X, slimeX = () => G.slimeX || SLIME_X, foe = kind => G.zombies.find(z => z.kind === kind && z.state !== 'ko');
function soupKnock(z) { // whoever runs the zombies counts them, and tells the friend
  const n = soupAt(); if (z.kind === 'king') G.kingX = z.x; if (z.kind === 'slime') G.slimeX = z.x; if (n < 0 || slave()) return;
  if (n === SOUP.king && z.kind === 'king') soupStep(SOUP.pockets); else if (n >= SOUP.blobs && n < SOUP.slime && z.kind === 'blob') soupStep(n + 1); else if (n === SOUP.slime && z.kind === 'slime') soupStep(SOUP.scoop);
}
let soupT = 0, tired = {}; // a king who won against you is still tired when you come back, so every try helps
const bringKing = (kind, xs) => { const z = spawnZombie(xs.find(x => abs(x - G.hero.x) > 420) ?? xs[0], kind), hp = tired[G.id + kind]; if (hp) z.hp = min(z.max, hp); return z; };
function updateSoup(dt) { // brings the kings and the blobs, also after you come back later
  if (petNews() && mode === 'play' && !G.inside) once('soup', `Your ${petName()} wrote something in its little book!`, 6);
  if ((soupT -= dt) > 0) return; for (const k of ['king', 'slime']) { const z = foe(k); if (z) tired[G.id + k] = z.hp; } soupT = .5; const n = soupAt(), far = xs => xs.find(x => abs(x - G.hero.x) > 420) ?? xs[0]; if (n < 0 || slave() || G.run || G.step === 'fight') return;
  if (G.area === 'beach' && n === SOUP.king && !foe('king')) { bringKing('king', [KING_X, 900]); toast('There is the Zombie King! He has the carrots.', 5); }
  if (G.area === 'hollow' && n >= SOUP.blobs && n < SOUP.slime) for (let i = G.zombies.filter(z => z.kind === 'blob' && z.state !== 'ko').length; i < SOUP.slime - n; i++) spawnZombie(far([...BLOB_X.slice(i), ...BLOB_X]), 'blob');
  if (G.area === 'hollow' && n === SOUP.slime && !foe('slime')) { const z = bringKing('slime', [SLIME_X, 1500]); burst(z.x, -60, 40, ['#8fd84a', '#c8ff8a'], 420); }
}
function soupSpot() {
  const n = G.q.soup.n, person = id => { const f = folkOf(id), g = G.folk.find(o => o.n === f); return { area: f.area, x: g ? (g.in ? g.door : g.x) : f.x, name: f.name }; };
  if (n === SOUP.hazel) return person('hazel'); if (n === SOUP.king) return { area: 'beach', x: foe('king')?.x ?? KING_X, name: 'Zombie King' }; if (n < SOUP.bea) return { area: 'beach', x: kingX(), name: 'His pockets' }; if (n === SOUP.bea) return person('bea');
  if (n < SOUP.slime) { const z = G.zombies.filter(z => z.kind === 'blob' && z.state !== 'ko').sort((a, b) => abs(a.x - G.hero.x) - abs(b.x - G.hero.x))[0]; return { area: 'hollow', x: z?.x ?? BLOB_X[1], name: 'Slime blobs' }; }
  if (n === SOUP.slime) return { area: 'hollow', x: foe('slime')?.x ?? SLIME_X, name: 'King Slime Blob' }; if (n === SOUP.scoop) return { area: 'hollow', x: slimeX(), name: 'Royal slime' }; return { area: 'town', x: HOME, name: 'Your house' };
}
function soupText() {
  const n = soupAt(); if (n < 0) return ['Read the book of your pet', 0]; const t = n === SOUP.hazel ? 'Ask <b>Hazel</b> for 2 apples' : n === SOUP.king ? 'Beat the <b>Zombie King</b>' : n < SOUP.bea ? `Carrots in his pockets: <b>${carrots(n)} of 4</b>` : n === SOUP.bea ? 'Find <b>Bea</b> in the Elf Woods' : n < SOUP.slime ? `Slime blobs beaten: <b>${n - SOUP.blobs} of 5</b>` : n === SOUP.slime ? 'Beat the <b>King Slime Blob</b>' : n === SOUP.scoop ? 'Take some <b>royal slime</b>' : 'Cook the soup <b>on the fire at home</b>';
  return [t, n / 17];
}
const soupList = () => { const n = soupAt(), row = (ok, t) => `${ok ? '✓' : '○'} ${t}`; return [row(n > 0, '2 apples'), row(n >= SOUP.bea, `4 carrots${n >= SOUP.pockets && n < SOUP.bea ? ` (${carrots(n)})` : ''}`), row(n >= SOUP.blobs, 'fruit and vegetables'), row(n >= SOUP.cook, 'royal slime')].join('  '); };
function soupAct() { // outside
  const n = soupAt(), h = G.hero; if (G.area === 'beach' && n >= SOUP.pockets && n < SOUP.bea && !foe('king') && abs(h.x - kingX()) < 90) return { label: 'Look in his pockets', run: () => soupStep(n + 1) };
  if (G.area === 'hollow' && n === SOUP.scoop && abs(h.x - slimeX()) < 90) return { label: 'Take some royal slime', run: () => soupStep(SOUP.cook) }; return null;
}
const cookAct = () => (soupAt() === SOUP.cook && abs(G.hero.x - FIRE) < 80 ? { label: 'Cook the soup', run: cookSoup } : null);
function cookSoup() {
  petSays('Stir, stir, stir! Look how the royal slime glows! Mmm, it smells like bedtime. We will put a big pot next to the house every night. Full zombies do not break houses!', [['Midnight Soup is ready!', () => { G.food = 100; finish('soup'); G.petE.hp = PET_LIVES; burst(FIRE, -60, 50, ['#a8ff6a', '#ffe27a', '#ff8fd0'], 380); toast('The zombies eat your soup now, so they break less of your house.', 7); }]]);
}

/* ---------- drawing ---------- */
function drawPot(c, t, glow = true) {
  for (const x of [-20, 20]) line(c, '#2c2450', 6, [[x, -8], [x * 1.2, 2]]); soft(c, [[-34, -50], [34, -50], [40, -26], [26, -4], [-26, -4], [-40, -26]]); paint(c, '#4a4270', -38, -50, 76, 48, 2.6); shine(c, 0, -28, 30, PI * .86, PI * 1.14, 4); oval(c, 0, -50, 36, 9); paint(c, '#6a6198', -36, -59, 72, 18, 2.4); oval(c, 0, -50, 29, 6); fill(c, '#a8ff6a');
  for (const [x, col] of [[-14, '#ff8a2b'], [3, '#ff5f6d'], [16, '#ffd04a']]) { oval(c, x, -51 + sin(t * 2 + x) * 1.2, 5, 3); fill(c, col); } if (glow) for (let i = 0; i < 4; i++) { const q = (t * .4 + i / 4) % 1; c.globalAlpha = .5 * (1 - q); circ(c, sin(q * 7 + i * 2) * 12, -56 - q * 50, 4 + q * 9); fill(c, '#d8ffc0'); } c.globalAlpha = 1;
}
function drawBook(c) { c.save(); c.rotate(-.16); rr(c, -17, -13, 34, 26, 3); paint(c, '#ff84c4', -17, -13, 34, 26, 2); rr(c, -15, -11, 14.5, 22, 2); fill(c, '#fffaf0'); rr(c, .5, -11, 14.5, 22, 2); fill(c, '#fffaf0'); for (const x of [-13, 3]) for (const y of [-6, 0, 6]) line(c, '#8f7ab0', 1.3, [[x, y], [x + 10, y]]); c.rotate(.7); rr(c, 8, -20, 5, 22, 1); paint(c, '#ffd04a', 8, -20, 5, 22, 1.2); c.restore(); }
const potX = () => wallX() + 62;
function drawSoup(vis, orb, at) {
  const n = soupAt(); if (AREA === 'town' && done('soup') && vis(potX())) { at(potX(), 2, 1, 1, () => drawPot(fg, time)); orb(gw, potX(), -56, 70, '#a8ff6a', .4); orb(li, potX(), -50, 170, '#c8ff8a', .5); }
  if (petNews() && !G.inside && G.petE.hp > 0) { const e = G.petE; badge(e.x, e.y - 112 + sin(time * 4) * 4, false); }
  if (AREA === 'beach' && n >= SOUP.pockets && n < SOUP.bea && !G.zombies.some(z => z.kind === 'king') && vis(kingX())) { at(kingX(), 0, 1, 1.85, () => drawPerson(fg, KING_LOOK, { ...KO_POSES[2], mood: 'dizzy' })); for (let i = 0; i < 4; i++) { const a = time * 3 + i * PI / 2; star(fg, kingX() - 70 + cos(a) * 36, -70 + sin(a) * 9, 8, a); paint(fg, '#ffe27a', kingX() - 110, -84, 80, 28, 1.4); } }
}
function drawSlime(vis, orb, at) { // after the gravestones in front, which would hide it
  if (AREA === 'hollow' && soupAt() === SOUP.scoop && vis(slimeX())) { const x = slimeX(), k = 1 + sin(time * 3) * .04; at(x, 0, 1, k, () => { soft(fg, [[-92, 2], [-60, -14], [-22, -22], [26, -20], [66, -12], [94, 2], [40, 9], [-44, 9]]); paint(fg, '#8fd84a', -90, -22, 180, 30, 2.6); for (const [a, b, r] of [[-40, -6, 7], [8, -11, 9], [46, -4, 6]]) { circ(fg, a, b, r); fill(fg, '#c8ff8a'); } fg.translate(0, 84); drawHat(fg, 'crown'); }); orb(gw, x, -14, 90, '#a8ff6a', .16); }
}
