'use strict';
const $ = id => document.getElementById(id);
const canvas = $('view'), ctx = canvas.getContext('2d');

/* ---------- tuning ---------- */
const WORLD = 8000, HX = 3800, GARDEN = 900;
const DAY = 90, NIGHT = 50;
const GRAV = 2200, JUMP = 830, WALK = 235, RUN = 410;
const HERO_LIVES = 5, PET_LIVES = 3, DEATH_COST = 10;
const TRILLION = 1e12, CREW_PRICE = 10 * TRILLION;
// Coins per zombie multiply with the house, so each house costs roughly a night or two of play.
const MULT = [1, 5, 30, 200, 1500, 12e3, 1e5, 1e6, 1e7, 6e7];
const HOUSE_COST = [0, 60, 800, 8e3, 8e4, 9e5, 9e6, 1e8, 1.2e9, 1.5e10];
const WEAPONS = [
  { name: 'Tomato Blaster', dmg: 2, cd: .42, cost: 0, col: '#ff5d5d', r: 7 },
  { name: 'Banana Blaster', dmg: 4, cd: .34, cost: 400, col: '#ffd23f', r: 8 },
  { name: 'Melon Launcher', dmg: 8, cd: .4, cost: 6e4, col: '#5ec962', r: 11 },
  { name: 'Rainbow Ray', dmg: 14, cd: .22, cost: 5e7, col: 'rainbow', r: 9 },
];
const PETS = {
  bunny: { name: 'Bunny', perk: 'You jump higher' }, cat: { name: 'Cat', perk: '25% more coins' },
  dog: { name: 'Dog', perk: 'Bites twice as hard' }, seal: { name: 'Seal', perk: 'Every perk, and 3x coins!' },
};
const SEAL_CHANCE = .01; // each morning
const PEOPLE = [
  { name: 'Ben', x: 4760, on: 'bus', fem: 0 }, { name: 'Karin', x: 5210, on: 'shop', fem: 1 }, { name: 'Omar', x: 5905, on: 'car', fem: 0 },
  { name: 'Lucy', x: 6400, on: 'frame', fem: 1 }, { name: 'Leo', x: 7120, on: 'tower', fem: 0 }, { name: 'Rosa', x: 7480, on: 'umbrella', fem: 1 },
  { name: 'Kenji', x: 2560, on: 'tree', fem: 0 }, { name: 'Ada', x: 1960, on: 'deadtree', fem: 1 }, { name: 'Grandpa Joe', x: 1010, on: 'crypt', fem: 0 }, { name: 'Priya', x: 330, on: 'rock', fem: 1 },
].map((p, i) => ({ ...p, id: i, look: { ...randomLook(i * 7 + 3, !!p.fem), beard: p.name === 'Grandpa Joe', ...(p.name === 'Grandpa Joe' ? { hairCol: '#e9e4ee' } : {}) } }));
const PROPS = [
  ...PEOPLE.map(p => ({ type: p.on, x: p.x, seed: p.id + 2, sign: 'BAKERY' })),
  ...[[5420, 'TOYS'], [5640, 'PIZZA'], [4990, 'BOOKS']].map(([x, sign], i) => ({ type: 'shop', x, sign, seed: i + 5 })),
  ...[5090, 5320, 5750, 7000, 1130].map(x => ({ type: 'crate', x })), { type: 'car', x: 4880, seed: 4 },
  ...[620, 1480, 6800, 7300].map((x, i) => ({ type: 'rock', x, seed: i })), ...[1700, 2250, 6620].map(x => ({ type: 'log', x })),
  ...[1330, 1600, 2120].map(x => ({ type: 'deadtree', x })), ...[2400, 2780, 6120, 6680].map(x => ({ type: 'tree', x })),
  ...[120, 220, 480, 560, 720, 800, 880, 1200].map(x => ({ type: 'grave', x, seed: x })), ...[2690, 4620, 6250, 6540].map(x => ({ type: 'bush', x })),
  ...[4680, 5540, 6010].map(x => ({ type: 'lamp', x })), ...[6930, 7230, 7620].map(x => ({ type: 'palm', x })), ...[2880, 2980, 4540, 6320, 6480].map(x => ({ type: 'flowers', x, seed: x })),
];
const LEDGE_RECTS = PROPS.filter(p => LEDGES[p.type]).map(p => ({ x: p.x - LEDGES[p.type].w / 2, w: LEDGES[p.type].w, y: -LEDGES[p.type].h }));
const ledgeUnder = x => Math.min(0, ...LEDGE_RECTS.filter(l => x > l.x && x < l.x + l.w).map(l => l.y));

/* ---------- state ---------- */
const SAVE_KEY = 'zombie-mansion-save-v1';
let mode = 'title', time = 0, muted = false;
const keys = {};
let look = { ...randomLook(4, true), hat: 'none', dress: false, beard: false };
let heroName = '', petChoice = 'bunny';
let G = newGame();
const cam = { x: HX, z: 1 };

function newGame(s = {}) {
  const g = {
    coins: 0, level: 1, weapon: 0, snacks: 2, disco: 1, day: 1, deaths: 0, clock: 0, pet: petChoice, owned: [petChoice], rescued: [], crew50: false,
    look: { ...look }, name: heroName || 'You', ...s,
    hero: { x: HX, y: 0, vx: 0, vy: 0, face: 1, hp: HERO_LIVES, ground: true, w: 26, h: 70, inv: 0, punch: 0, ph: 0 },
    petE: { x: HX - 50, y: 0, vx: 0, vy: 0, face: 1, hp: PET_LIVES, ground: true, w: 26, h: 34, inv: 0, punch: 0, ph: 0, bite: 0 },
    zombies: [], shots: [], drops: [], bits: [], words: [], blocks: [], cage: null, blockStock: 20, slot: 1, cd: 0, squash: 0,
    raidLeft: 0, raidT: 0, spawnT: 0, heal: 0, strays: [], seal: null, nightOn: false, told: {},
  };
  // Followers that were on their way home when you saved are home already.
  g.people = PEOPLE.map(p => ({ ...p, state: g.rescued.includes(p.id) ? 'home' : 'hiding', hx: p.x, y: ledgeUnder(p.x), hy: ledgeUnder(p.x), vy: 0, face: 1, ph: 0 }));
  g.doors = makeDoors(g.level);
  placeStray(g);
  return g;
}
function makeDoors(l) { const max = 12 + l * 3; return [-1, 1].map(side => ({ side, hp: max, max, shake: 0 })); }
function placeStray(g) {
  const lost = ['bunny', 'cat', 'dog'].filter(k => !g.owned.includes(k));
  g.strays = lost.length ? [{ kind: lost[0], x: [2300, 6200, 1500, 6700][(g.day + g.owned.length) % 4] }] : [];
}
const dims = () => houseDims(G.level);
const ctl = () => (G.hero.hp > 0 ? G.hero : G.petE); // when the hero is out, you play as the pet
const inHouse = x => Math.abs(x - HX) < dims().hw;
const isNight = () => G.clock >= DAY;
const intruders = () => G.zombies.filter(z => z.inside && z.state !== 'ko');
const crewCount = () => (G.crew50 ? 50 : G.rescued.length);
const EXTRA_CREW = Array.from({ length: 50 }, (_, i) => randomLook(i * 13 + 91, i % 2 === 1));
function crewLooks() { const l = G.rescued.map(i => PEOPLE[i].look); return G.crew50 ? l.concat(EXTRA_CREW).slice(0, 50) : l; }
const hasPerk = k => G.petE.hp > 0 && (G.pet === k || G.pet === 'seal');
function unit() { return 5 * MULT[G.level - 1] * (1 + .2 * Math.min(10, G.rescued.length)) * (G.crew50 ? 3 : 1) * (G.petE.hp > 0 && G.pet === 'seal' ? 3 : hasPerk('cat') ? 1.25 : 1); }
const snackCost = () => 15 * MULT[G.level - 1], discoCost = () => 30 * MULT[G.level - 1];

function money(n) {
  n = Math.floor(n);
  for (const [v, s] of [[1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million']]) if (n >= v) return `${(Math.floor(n / v * 100) / 100).toLocaleString('en')} ${s}`;
  return n.toLocaleString('en');
}

/* ---------- sound ---------- */
let ac;
function beep(f, f2, dur = .12, type = 'square', vol = .05, delay = 0) {
  if (muted || !ac) return;
  const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur);
}
const sfx = {
  jump: () => beep(260, 620, .16), punch: () => beep(190, 70, .1, 'sawtooth', .07), shoot: () => beep(720, 260, .1, 'triangle', .08), splat: () => beep(240, 60, .12, 'sawtooth', .05),
  ko: () => { beep(520, 90, .35, 'triangle', .1); beep(880, 1300, .1, 'square', .03, .32); }, coin: () => beep(980, 1480, .07, 'square', .025), hurt: () => beep(330, 90, .3, 'sawtooth', .08),
  save: () => [523, 659, 784].forEach((f, i) => beep(f, f, .13, 'triangle', .1, i * .1)), happy: () => [523, 659, 784, 1047].forEach((f, i) => beep(f, f, .14, 'square', .05, i * .09)),
  bang: () => beep(130, 70, .08, 'square', .05), build: () => [200, 260, 320].forEach((f, i) => beep(f, f, .06, 'square', .06, i * .07)), night: () => beep(330, 110, .9, 'triangle', .1), alarm: () => [700, 500, 700, 500].forEach((f, i) => beep(f, f, .12, 'square', .05, i * .14)),
};

/* ---------- feedback ---------- */
function toast(msg, secs = 3.5) {
  const d = document.createElement('div'); d.textContent = msg; $('toasts').append(d);
  while ($('toasts').children.length > 3) $('toasts').firstChild.remove();
  setTimeout(() => d.remove(), secs * 1000);
}
function once(id, msg, secs = 6) { if (!G.told[id]) { G.told[id] = 1; toast(msg, secs); } }
function say(x, y, text, col = '#fff6e2') { G.words.push({ x, y, text, col, t: 1.3 }); }
function burst(x, y, n, cols, power = 260) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = power * (.3 + Math.random()); G.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - power * .5, r: 3 + Math.random() * 5, col: cols[i % cols.length], t: .5 + Math.random() * .7 }); } if (G.bits.length > 500) G.bits.splice(0, G.bits.length - 500); }
function payOut(x, y, amount) { for (let i = 0; i < 5; i++) G.drops.push({ x, y: y - 20, vx: (Math.random() - .5) * 320, vy: -260 - Math.random() * 260, val: amount / 5, t: 0 }); }

/* ---------- saving ---------- */
function save() {
  const s = { v: 1 };
  for (const k of ['coins', 'level', 'weapon', 'snacks', 'disco', 'day', 'deaths', 'clock', 'pet', 'owned', 'crew50', 'look', 'name', 'told']) s[k] = G[k];
  s.rescued = G.people.filter(p => p.state !== 'hiding').map(p => p.id);
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); toast('Progress saved!', 2); sfx.save(); }
  catch { toast('This browser would not let me save.'); }
}
function loadSave() { try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); return s && s.v === 1 ? s : null; } catch { return null; } }

/* ---------- screens ---------- */
function setMode(m) {
  mode = m;
  for (const id of ['title', 'create', 'pause', 'shop', 'dead']) $(id).hidden = id !== m;
  const playing = !['title', 'create'].includes(m);
  $('hud').hidden = $('hotbar').hidden = !playing;
  $('touch').hidden = !(m === 'play' && matchMedia('(pointer:coarse)').matches);
  if (m !== 'play') { $('alarm').hidden = true; for (const k in keys) keys[k] = false; }
  if (document.activeElement) document.activeElement.blur();
}
function startPlay(s) {
  G = newGame(s || {}); if (s) G.told = s.told || {};
  cam.x = HX; setMode('play'); hudCache = {};
  // A save made at night comes back in the morning, never half way through a raid.
  if (isNight()) { G.clock = 0; G.day++; placeStray(G); }
  toast(s ? `Welcome back, ${G.name}!` : `This little bungalow is yours, ${G.name}. Go and find people to save!`, 6);
}

function buildCreator() {
  $('petPick').innerHTML = '';
  const form = $('options'); form.innerHTML = '<h2>Make your character</h2><input id="nameBox" maxlength="12" placeholder="Name" aria-label="Name">';
  $('nameBox').value = heroName; $('nameBox').oninput = e => { heroName = e.target.value.trim(); };
  const group = (label, list, get, set, swatch, home = form) => {
    const f = document.createElement('fieldset'); f.innerHTML = `<legend>${label}</legend>`;
    list.forEach((v, i) => {
      const b = document.createElement('button'); b.type = 'button';
      if (swatch) { b.className = 'sw'; b.style.background = v; b.ariaLabel = `${label} ${i + 1}`; } else b.textContent = PETS[v] ? PETS[v].name : v[0].toUpperCase() + v.slice(1);
      b.classList.toggle('on', get() === v); b.ariaPressed = get() === v;
      b.onclick = () => { set(v); [...f.querySelectorAll('button')].forEach(o => { o.classList.toggle('on', o === b); o.ariaPressed = o === b; }); };
      f.append(b);
    });
    home.append(f);
  };
  const part = k => [() => look[k], v => { look[k] = v; }];
  group('Skin', SKINS, ...part('skin'), true); group('Hair', HAIRS, ...part('hair')); group('Hair colour', HAIR_COLS, ...part('hairCol'), true);
  group('Top', CLOTHES, ...part('top'), true); group('Trousers', CLOTHES, ...part('bottom'), true); group('Extra', HATS, ...part('hat'));
  group('Outfit', ['top', 'dress'], () => (look.dress ? 'dress' : 'top'), v => { look.dress = v === 'dress'; });
  group('First pet', ['bunny', 'cat', 'dog'], () => petChoice, v => { petChoice = v; }, false, $('petPick'));
  form.onsubmit = e => { e.preventDefault(); startPlay(); };
}
function drawPreview() {
  const c = $('preview').getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = '#8fd9f2'; c.fillRect(0, 0, 640, 760); c.fillStyle = '#7ccf6b'; c.fillRect(0, 610, 640, 150);
  c.save(); c.translate(270, 660); c.scale(5.6, 5.6); drawPerson(c, look, time % 5 < 1.2 ? cheerPose(time) : { ...idlePose(time), mood: time % 5 > 3 ? 'happy' : 'ok' }); c.restore();
  c.save(); c.translate(500, 700); c.scale(3.4, 3.4); drawPet(c, petChoice, time * 7, time % 4 < 1.5); c.restore();
}

function openShop() {
  if (!inHouse(ctl().x)) return toast('Go inside your house to build and shop.');
  setMode('shop'); fillShop();
}
function fillShop() {
  $('shopCoins').textContent = `${money(G.coins)} coins`;
  const list = $('shopList'); list.innerHTML = '';
  const card = (title, text, label, ok, act, star) => {
    const d = document.createElement('div'); d.className = 'card' + (star ? ' star' : ''); d.innerHTML = '<h3></h3><p></p>'; d.children[0].textContent = title; d.children[1].textContent = text;
    const b = document.createElement('button'); b.textContent = label; b.disabled = !ok; b.onclick = () => { act(); if (mode === 'shop') fillShop(); }; d.append(b); list.append(d);
  };
  const buy = (cost, f) => () => { if (G.coins >= cost) { G.coins -= cost; f(); } };
  if (G.level < 10) { const cost = HOUSE_COST[G.level]; card(HOUSE_NAMES[G.level], `Make your house bigger. Zombies drop ${Math.round(MULT[G.level] / MULT[G.level - 1])}x more coins.`, `${money(cost)} coins`, G.coins >= cost, buy(cost, upgradeHouse)); }
  else card('Gigantic Mansion', 'Your house is as big as a house can be!', 'Finished', false, () => {});
  const w = WEAPONS[G.weapon + 1];
  if (w) card(w.name, `A stronger blaster. It hits for ${w.dmg}; yours hits for ${WEAPONS[G.weapon].dmg}.`, `${money(w.cost)} coins`, G.coins >= w.cost, buy(w.cost, () => { G.weapon++; sfx.happy(); }));
  card('Sandwich', `Gives back 2 lives. You have ${G.snacks}.`, `${money(snackCost())} coins`, G.coins >= snackCost() && G.snacks < 9, buy(snackCost(), () => { G.snacks++; sfx.coin(); }));
  card('Disco Ball', `Makes every zombie near you dance. You have ${G.disco}.`, `${money(discoCost())} coins`, G.coins >= discoCost() && G.disco < 9, buy(discoCost(), () => { G.disco++; sfx.coin(); }));
  for (const k of ['bunny', 'cat', 'dog', 'seal']) {
    const own = G.owned.includes(k), on = G.pet === k;
    card(PETS[k].name, own || k !== 'seal' ? PETS[k].perk + '.' : 'Very, very, very rare. Watch the beach...', on ? 'With you now' : own ? 'Take with you' : 'Not found yet', own && !on, () => { G.pet = k; sfx.happy(); });
  }
  card('50 crew members', G.crew50 ? 'All 50 live in your house. You did it!' : 'Fill the whole house with a crew of 50. This is super duper hard.', G.crew50 ? 'Yours!' : '10 trillion coins', !G.crew50 && G.coins >= CREW_PRICE, buy(CREW_PRICE, () => { G.crew50 = true; setMode('play'); toast('50 CREW MEMBERS! You beat the whole game!', 12); party(); }), true);
}
function upgradeHouse() {
  G.level++; G.doors = makeDoors(G.level); G.squash = 1; setMode('play'); sfx.build(); sfx.happy();
  toast(`You built the ${HOUSE_NAMES[G.level - 1]}!`, 4);
  const d = dims(); for (let i = 0; i < 14; i++) burst(HX - d.hw + d.w * i / 13, -10, 6, ['#fff6e2', '#e8d8c0'], 240);
  for (const z of G.zombies) z.inside = z.state !== 'ko' && inHouse(z.x);
}
function party() { sfx.happy(); const d = dims(); for (let i = 0; i < 16; i++) burst(HX - d.hw + Math.random() * d.w, -Math.random() * d.top, 18, CLOTHES, 420); }

/* ---------- physics ---------- */
// Doors only stop zombies; cage blocks stop everybody.
function solids(zombie) {
  const s = G.blocks.map(b => ({ x: b.x, y: b.y, w: 32, h: 32, ref: b }));
  if (zombie) for (const d of G.doors) if (d.hp > 0) s.push({ x: HX + d.side * dims().hw - 8, y: -92, w: 16, h: 92, ref: d });
  return s;
}
function move(e, dt, sol, drop) {
  let hit = null;
  const over = s => e.x + e.w / 2 > s.x && e.x - e.w / 2 < s.x + s.w && e.y > s.y && e.y - e.h < s.y + s.h;
  const px = e.x; e.x = Math.max(20, Math.min(WORLD - 20, e.x + e.vx * dt));
  for (const s of sol) if (over(s)) { const mid = s.x + s.w / 2; e.x = px < mid ? s.x - e.w / 2 - .01 : s.x + s.w + e.w / 2 + .01; hit = s.ref; }
  const py = e.y; e.vy += GRAV * dt; e.y += e.vy * dt; e.ground = false;
  for (const s of sol) if (over(s)) { if (e.vy > 0) { e.y = s.y; e.ground = true; } else e.y = s.y + s.h + e.h + .01; e.vy = 0; }
  if (e.vy >= 0 && !drop) for (const l of LEDGE_RECTS) if (e.x > l.x && e.x < l.x + l.w && py <= l.y + .5 && e.y >= l.y) { e.y = l.y; e.vy = 0; e.ground = true; }
  if (e.y >= 0) { e.y = 0; e.vy = 0; e.ground = true; }
  return hit;
}

/* ---------- items ---------- */
const ITEMS = [
  () => [WEAPONS[G.weapon].name, ''], () => (G.cage ? ['Pack up cage', ''] : ['Build cage', `${Math.floor(G.blockStock)}/20 blocks`]), () => ['Hammer', 'break or fix'],
  () => ['Sandwich', `x${G.snacks}`], () => ['Disco Ball', `x${G.disco}`],
];
const inCage = () => G.cage !== null && Math.abs(ctl().x - G.cage) < 34 && ctl().y > -90;
function useItem() {
  const me = ctl();
  if (G.slot === 1) return shoot();
  if (G.slot === 2) return G.cage !== null ? packCage() : buildCage();
  if (G.slot === 3) return hammer();
  if (G.slot === 4) {
    if (!G.snacks) return toast('No sandwiches left. Buy more at home.', 2);
    if (G.hero.hp >= HERO_LIVES && G.petE.hp >= PET_LIVES) return toast('Nobody is hurt.', 2);
    G.snacks--; G.hero.hp = Math.min(HERO_LIVES, G.hero.hp + 2); G.petE.hp = Math.min(PET_LIVES, G.petE.hp + 2); sfx.happy(); say(me.x, me.y - 90, 'Yum!');
  }
  if (G.slot === 5) {
    if (!G.disco) return toast('No disco balls left. Buy more at home.', 2);
    G.disco--; sfx.happy(); burst(me.x, me.y - 120, 40, CLOTHES, 420);
    for (const z of G.zombies) if (z.state !== 'ko' && Math.abs(z.x - me.x) < 480) { z.state = 'dance'; z.t = 6; }
  }
}
function shoot() {
  if (G.cd > 0) return;
  const w = WEAPONS[G.weapon], me = ctl(); G.cd = w.cd; me.shootT = .18; sfx.shoot();
  G.shots.push({ x: me.x + me.face * 12, y: me.y - 48, vx: me.face * 820, w, t: 1.1, cage: inCage() });
}
function buildCage() {
  const me = ctl();
  if (!me.ground || me.y < 0) return toast('Stand on the ground to build a cage.', 2);
  if (G.blockStock < 10) return toast('You need 10 blocks. They come back slowly.', 2);
  G.blockStock -= 10; G.cage = me.x; sfx.build();
  for (let r = 0; r < 3; r++) for (const x of [-64, 32]) G.blocks.push({ x: me.x + x, y: -32 * (r + 1), hp: 12, row: r });
  for (let i = 0; i < 4; i++) G.blocks.push({ x: me.x - 64 + i * 32, y: -128, hp: 12, row: 3 });
  for (const z of G.zombies) if (z.state !== 'ko' && Math.abs(z.x - me.x) < 64 + z.w / 2) z.x = me.x + (z.x < me.x ? -1 : 1) * (66 + z.w / 2);
  if (G.petE.hp > 0) G.petE.x = me.x;
  once('cage', 'Now press 3, then T, to break one block. Then press 1, then T, to shoot through the hole!', 8);
}
function packCage() { G.blockStock = Math.min(20, G.blockStock + G.blocks.length); G.blocks = []; G.cage = null; sfx.build(); }
function hammer() {
  const me = ctl(); me.punch = .25;
  const order = [1, 0, 2, 3];
  const b = G.blocks.filter(b => Math.abs(b.x + 16 - me.x) < 100 && (b.x + 16 - me.x) * me.face > 0).sort((a, b) => order.indexOf(a.row) - order.indexOf(b.row))[0];
  if (b) { smash(b); G.blockStock = Math.min(20, G.blockStock + 1); return; }
  const d = G.doors.find(d => Math.abs(HX + d.side * dims().hw - me.x) < 110);
  if (d && d.hp < d.max) { d.hp = Math.min(d.max, Math.max(0, d.hp) + 5); sfx.build(); return say(me.x, me.y - 90, 'Fixed!'); }
  sfx.bang();
}
function smash(b) { G.blocks.splice(G.blocks.indexOf(b), 1); burst(b.x + 16, b.y + 16, 10, ['#e8b061', '#b87a38'], 220); sfx.bang(); if (!G.blocks.length) G.cage = null; }

/* ---------- fighting ---------- */
function punch() {
  const me = ctl(); if (me.punch > 0) return;
  me.punch = .28; sfx.punch();
  for (const z of G.zombies) {
    const dx = (z.x - me.x) * me.face;
    if (z.state === 'ko' || dx < -14 || dx > 78 || Math.abs(z.y - me.y) > 60) continue;
    if (G.blocks.some(b => (b.x + 16 - me.x) * (b.x + 16 - z.x) < 0)) continue; // a cage wall is in the way
    hit(z, 1.5 + G.level * .35, me.face, 'punch');
  }
}
function hit(z, dmg, dir, how) {
  // Zombies in the house shrug off fists: that fight is what the cage is for.
  if (z.inside && how !== 'cage') {
    z.vx = dir * 260; z.state = 'stun'; z.t = .3;
    if (how !== 'bite') { say(z.x, z.y - 95, how === 'shot' ? 'Shoot from a cage!' : 'Boing!', '#ffd23f'); once('boing', 'Zombies in the house are too angry to punch. Build a cage: press 2, then T.', 7); }
    return;
  }
  z.hp -= dmg; z.flash = .12;
  burst(z.x, z.y - 45, 5, ['#fff', '#ffd23f'], 180);
  if (z.hp > 0) { z.vx = dir * 300; z.vy = -160; z.state = 'stun'; z.t = .28; return; }
  z.state = 'ko'; z.t = 2.8; z.pose = KO_POSES[Math.floor(Math.random() * KO_POSES.length)]; z.vx = dir * 120; z.vy = -520; z.spin = dir;
  sfx.ko(); say(z.x, z.y - 100, pick(['POW!', 'BONK!', 'SPLAT!', 'WHOOPS!', 'BOP!'], time + z.x), '#ffd23f');
  payOut(z.x, z.y, unit() * (z.big ? 3 : 1) * (how === 'cage' ? 3 : 1));
  z.inside = false;
}
function hurt(e, from) {
  if (e.inv > 0 || e.hp <= 0) return;
  e.hp--; e.inv = 1.3; e.vy = -300; sfx.hurt(); burst(e.x, e.y - 40, 8, ['#ff5d5d'], 200);
  if (e.hp > 0) return;
  if (e === G.hero && G.petE.hp > 0) { G.petE.x = e.x; G.petE.y = e.y; G.petE.inv = 2; toast(`You are out of lives! Now play as your ${PETS[G.pet].name.toLowerCase()}. Get home to feel better.`, 6); }
  else if (e === G.petE && G.hero.hp > 0) toast(`Your ${PETS[G.pet].name.toLowerCase()} needs a nap. Go home to wake it up.`, 4);
  if (G.hero.hp <= 0 && G.petE.hp <= 0) die();
}
function die() {
  const lost = Math.min(DEATH_COST, Math.floor(G.coins)); G.coins = Math.max(0, G.coins - DEATH_COST); G.deaths++;
  for (const p of G.people) if (p.state === 'follow') { p.state = 'hiding'; p.x = p.hx; p.y = p.hy; }
  $('deadText').textContent = `You and your pet lost all your lives. You dropped ${lost} coins.`;
  setMode('dead');
}
function rejoin() {
  Object.assign(G.hero, { x: HX, y: 0, vx: 0, vy: 0, hp: HERO_LIVES, inv: 2 }); Object.assign(G.petE, { x: HX - 40, y: 0, vx: 0, vy: 0, hp: PET_LIVES, inv: 2 });
  G.zombies = G.zombies.filter(z => Math.abs(z.x - HX) > dims().hw + 260); G.blocks = []; G.cage = null; G.blockStock = 20; G.doors = makeDoors(G.level); setMode('play');
}

/* ---------- zombies ---------- */
function spawnZombie(x, raid) {
  const seed = Math.random() * 1000, r = Math.random(), big = r > .88 && G.level > 1, quick = r < .18;
  const hp = 3 * (1 + .35 * (G.level - 1)) * (big ? 2.6 : quick ? .7 : 1);
  G.zombies.push({ x, y: 0, vx: 0, vy: 0, w: 30, h: 70, size: big ? 1.35 : quick ? .85 : 1, speed: (big ? 48 : quick ? 125 : 76) * (raid ? 1.25 : 1), big, hp, max: hp, face: 1, state: 'walk', t: 0, raid, inside: false, look: zombieLook(seed), seed, ph: seed, bang: 0, flash: 0, wander: Math.random() < .5 ? -1 : 1 });
}
function spawnDay() {
  const alive = G.zombies.filter(z => !z.raid && z.state !== 'ko').length; if (alive >= 11) return;
  const hiding = G.people.filter(p => p.state === 'hiding');
  const x = hiding.length && Math.random() < .6 ? hiding[Math.floor(Math.random() * hiding.length)].hx + (Math.random() - .5) * 520 : 100 + Math.random() * (WORLD - 200);
  if (Math.abs(x - HX) < GARDEN + 60 || x < 40 || x > WORLD - 60 || Math.abs(x - ctl().x) < 760) return;
  spawnZombie(x, false);
}
function updateZombie(z, dt) {
  z.flash = Math.max(0, z.flash - dt);
  const me = ctl(), hw = dims().hw;
  if (z.state === 'ko') { z.t -= dt; z.vy += GRAV * dt; z.y = Math.min(0, z.y + z.vy * dt); if (z.y >= 0) { z.vy = 0; z.vx = 0; } z.x += z.vx * dt; return z.t > 0; }
  if (z.state === 'stun' || z.state === 'dance') { z.t -= dt; if (z.state === 'dance') z.vx = 0; if (z.t <= 0) z.state = 'walk'; move(z, dt, solids(true)); return true; }
  const wasIn = z.inside; z.inside = inHouse(z.x);
  if (z.inside && !wasIn) { sfx.alarm(); once('inside', 'A zombie got inside! Run home and build a cage: press 2, then T.', 8); }
  const meIn = inHouse(me.x), dx = me.x - z.x, dist = Math.abs(dx);
  // The nearest thing worth biting.
  const prey = [G.hero, G.petE].filter(e => e.hp > 0 && Math.abs(e.x - z.x) < 36 * Math.max(1, z.size) && Math.abs(e.y - z.y) < 52 && e.inv <= 0);
  if (z.state === 'wind') {
    z.t -= dt; z.vx = 0;
    if (z.t <= 0) { z.state = 'walk'; z.rest = .7; for (const e of prey) hurt(e, z); }
    move(z, dt, solids(true)); return true;
  }
  z.rest = Math.max(0, (z.rest || 0) - dt);
  if (prey.length && !z.rest) { z.state = 'wind'; z.t = .38; z.face = Math.sign(prey[0].x - z.x) || 1; return true; }
  const chase = dist < 430 && (z.raid || z.inside || !meIn) && !(z.inside && !meIn);
  let dir;
  if (chase) dir = dist > 16 ? Math.sign(dx) : 0;
  else if (z.inside) { if (Math.abs(z.x - HX) > hw - 50) z.wander = Math.sign(HX - z.x); dir = z.wander; }
  else if (z.raid) dir = Math.sign(HX - z.x);
  else { if (Math.random() < dt * .25) z.wander *= -1; if (z.x < 60) z.wander = 1; if (z.x > WORLD - 60) z.wander = -1; if (Math.abs(z.x - HX) < GARDEN) z.wander = Math.sign(z.x - HX); dir = z.wander; }
  const sp = z.speed * (z.inside ? 1.2 : chase || z.raid ? 1 : .5);
  z.vx = dir * sp; if (dir) z.face = dir; z.ph += sp * dt * .1;
  const wall = move(z, dt, solids(true));
  if (wall && dir) {
    z.bang += dt;
    if (z.bang > .9) { z.bang = 0; wall.hp -= z.big ? 2 : 1; sfx.bang(); if (wall.side) { wall.shake = .25; if (wall.hp <= 0) { toast('A door broke! Fix it with the hammer: press 3, then T.', 4); burst(z.x, -40, 14, ['#a8693d'], 260); } } else if (wall.hp <= 0) smash(wall); }
  }
  return true;
}

/* ---------- main update ---------- */
function update(dt) {
  const me = ctl(), hero = G.hero, pet = G.petE;
  // clock
  const was = isNight(); G.clock += dt;
  if (!was && isNight()) { G.raidLeft = Math.min(24, Math.round(3 + G.day * 1.2 + G.level)); G.raidT = 0; G.raidGap = NIGHT * .7 / G.raidLeft; sfx.night(); toast('Night time! Zombies are coming to your house!', 5); }
  if (G.clock >= DAY + NIGHT) morning();
  if (isNight() && G.raidLeft > 0 && (G.raidT -= dt) <= 0) { G.raidT = G.raidGap; G.raidLeft--; const side = Math.random() < .5 ? -1 : 1; spawnZombie(HX + side * (dims().hw + 820 + Math.random() * 200), true); }
  if ((G.spawnT -= dt) <= 0) { G.spawnT = .5; spawnDay(); }

  // you
  const dir = (keys.arrowright || keys.d ? 1 : 0) - (keys.arrowleft || keys.a ? 1 : 0);
  const top = keys.u ? RUN : WALK; me.vx += (dir * top - me.vx) * Math.min(1, dt * 14); if (dir) me.face = dir;
  me.ph += Math.abs(me.vx) * dt * .045;
  if (keys.jumpBuf > 0) { keys.jumpBuf -= dt; if (me.ground) { me.vy = -JUMP * (hasPerk('bunny') ? 1.16 : 1); keys.jumpBuf = 0; sfx.jump(); } }
  const sol = solids(false); move(me, dt, sol, keys.arrowdown || keys.s);
  for (const e of [hero, pet]) { e.inv = Math.max(0, e.inv - dt); e.punch = Math.max(0, e.punch - dt); e.shootT = Math.max(0, (e.shootT || 0) - dt); }
  G.cd = Math.max(0, G.cd - dt); if (keys.t && G.slot === 1) shoot();
  G.blockStock = Math.min(20, G.blockStock + dt * .5); G.squash = Math.max(0, G.squash - dt * 1.4);

  // the one you are not playing tags along
  if (me === hero) {
    const inside = inCage(), want = hero.x - hero.face * (inside ? 8 : 46), dx = want - pet.x;
    if (Math.abs(dx) > 900) { pet.x = want; pet.y = hero.y; }
    pet.vx = Math.abs(dx) > 10 ? Math.sign(dx) * Math.min(460, Math.abs(dx) * 5) : 0; if (Math.abs(pet.vx) > 20) pet.face = Math.sign(pet.vx); else pet.face = hero.face;
    pet.ph += Math.abs(pet.vx) * dt * .05;
    if (pet.hp > 0) {
      if (hero.y < pet.y - 40 && pet.ground && hero.ground && Math.abs(dx) < 70) pet.vy = -880;
      move(pet, dt, sol, hero.y > pet.y + 20);
      pet.bite -= dt;
      const z = pet.bite <= 0 && G.zombies.find(z => z.state !== 'ko' && !z.inside && Math.abs(z.x - pet.x) < 62 && Math.abs(z.y - pet.y) < 50);
      if (z) { pet.bite = 1.5; pet.punch = .25; hit(z, (1 + G.level * .2) * (hasPerk('dog') ? 2 : 1), Math.sign(z.x - pet.x) || 1, 'bite'); }
    } else { pet.x += dx * Math.min(1, dt * 6); pet.y += (hero.y - pet.y) * Math.min(1, dt * 6); }
  } else { hero.x += (pet.x - pet.face * 48 - hero.x) * Math.min(1, dt * 5); hero.y += (pet.y - hero.y) * Math.min(1, dt * 5); }

  for (const d of G.doors) d.shake = Math.max(0, d.shake - dt);
  G.zombies = G.zombies.filter(z => { const ok = updateZombie(z, dt); if (!ok) burst(z.x, z.y - 25, 12, ['#fff6e2', '#d9ccee'], 160); return ok; });
  if (mode !== 'play') return;

  // shots
  G.shots = G.shots.filter(s => {
    s.t -= dt; s.x += s.vx * dt; s.y += 20 * dt;
    const cols = s.w.col === 'rainbow' ? CLOTHES : [s.w.col];
    const b = G.blocks.find(b => s.x > b.x && s.x < b.x + 32 && s.y > b.y && s.y < b.y + 32);
    if (b) { burst(s.x, s.y, 6, cols, 120); sfx.splat(); if (s.cage) once('hole', 'Make a hole first: press 3, then T, to break one block.', 5); return false; }
    const z = G.zombies.find(z => z.state !== 'ko' && Math.abs(z.x - s.x) < 18 * z.size + s.w.r && s.y > z.y - 82 * z.size && s.y < z.y);
    if (z) { burst(s.x, s.y, 10, cols, 200); sfx.splat(); hit(z, s.w.dmg * (s.cage ? 2 : 1), Math.sign(s.vx), s.cage ? 'cage' : 'shot'); return false; }
    return s.t > 0;
  });
  // coins fly to you
  G.drops = G.drops.filter(c => {
    c.t += dt;
    if (c.t < .7) { c.vy += 1500 * dt; c.x += c.vx * dt; c.y = Math.min(-6, c.y + c.vy * dt); return true; }
    const dx = me.x - c.x, dy = me.y - 40 - c.y, d = Math.hypot(dx, dy); if (d < 34) { G.coins += c.val; sfx.coin(); return false; }
    const v = Math.min(d / dt, 500 + c.t * 500); c.x += dx / d * v * dt; c.y += dy / d * v * dt; return true;
  });
  G.bits = G.bits.filter(b => { b.t -= dt; b.vy += 900 * dt; b.x += b.vx * dt; b.y = Math.min(0, b.y + b.vy * dt); return b.t > 0; });
  G.words = G.words.filter(w => { w.t -= dt; w.y -= 40 * dt; return w.t > 0; });

  updatePeople(dt, me);

  // home: lives come back and the crew earns coins, unless a zombie is loose in there
  if (!intruders().length) {
    G.coins += unit() * .04 * crewCount() * dt;
    if (inHouse(me.x) && (hero.hp < HERO_LIVES || pet.hp < PET_LIVES)) { if ((G.heal += dt) > 1.5) { G.heal = 0; const wasOut = hero.hp <= 0; if (hero.hp < HERO_LIVES) hero.hp++; if (pet.hp < PET_LIVES) pet.hp++; say(me.x, me.y - 90, '+1 life', '#ff9ec7'); if (wasOut) { hero.x = pet.x; hero.y = pet.y; hero.vx = hero.vy = 0; hero.inv = 1; toast('You are back on your feet!'); } } } else G.heal = 0;
  }
  for (const s of G.strays) if (Math.abs(s.x - me.x) < 40 && me.y > -60) adopt(s.kind);
  if (G.seal && Math.abs(G.seal - me.x) < 50 && me.y > -60) { G.seal = null; adopt('seal'); }
}
function adopt(kind) {
  G.owned.push(kind); G.pet = kind; G.petE.hp = PET_LIVES; G.strays = G.strays.filter(s => s.kind !== kind); burst(ctl().x, ctl().y - 50, 30, CLOTHES, 340); sfx.happy();
  toast(kind === 'seal' ? 'WOW! YOU FOUND THE SEAL! Almost nobody ever sees it!' : `You found a ${kind}! ${PETS[kind].perk}. Change pets in the shop at home.`, 8);
}
function morning() {
  G.clock = 0; G.day++;
  for (const z of G.zombies) if (z.raid && !z.inside && z.state !== 'ko') { burst(z.x, -40, 12, ['#fff6e2', '#d9ccee'], 180); z.gone = true; }
  G.zombies = G.zombies.filter(z => !z.gone);
  if (!intruders().length) { const bonus = unit() * 8; G.coins += bonus; toast(`Good morning! You kept the house safe: +${money(bonus)} coins.`, 5); } else toast('Good morning! There is still a zombie in the house.', 5);
  G.doors = makeDoors(G.level); toast('Press M to save your progress.', 5); placeStray(G); G.seal = null;
  if (!G.owned.includes('seal') && Math.random() < SEAL_CHANCE) { G.seal = 7700; toast('Something is splashing at the beach...', 10); }
}
function updatePeople(dt, me) {
  let lead = me, n = 0;
  for (const p of G.people) {
    if (p.state === 'hiding') {
      if (Math.abs(p.x - me.x) < 44 && Math.abs(p.y - me.y) < 50) { p.state = 'follow'; p.vy = -400; sfx.happy(); say(p.x, p.y - 105, 'Thank you!'); burst(p.x, p.y - 50, 26, CLOTHES, 320); payOut(p.x, p.y, unit() * 5); once('follow', `${p.name} is following you. Take ${p.name} home!`, 5); }
      continue;
    }
    if (p.state !== 'follow') continue;
    n++; const want = lead.x - lead.face * (n === 1 ? 80 : 40), dx = want - p.x; const sp = Math.abs(dx) > 12 ? Math.sign(dx) * Math.min(440, Math.abs(dx) * 4) : 0;
    p.x += sp * dt; p.ph += Math.abs(sp) * dt * .045; if (Math.abs(sp) > 15) p.face = Math.sign(sp); p.vy += GRAV * dt; p.y = Math.min(0, p.y + p.vy * dt); lead = p;
    if (inHouse(p.x)) {
      p.state = 'home'; G.rescued.push(p.id); payOut(p.x, p.y, unit() * 10); party();
      toast(G.rescued.length === 10 ? 'You saved all 10 people! Next: 10 trillion coins for a crew of 50!' : `${p.name} is safe at home! That is ${G.rescued.length} of 10.`, 5);
    }
  }
}

/* ---------- drawing the world ---------- */
let W = 1280, H = 720, dpr = 1;
function resize() { dpr = Math.min(2, devicePixelRatio || 1); canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr; H = 720; W = Math.max(700, innerWidth / innerHeight * 720); }
const mix = (a, b, k) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const x = p(a), y = p(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * k))})`; };

function render() {
  const title = mode === 'title' || mode === 'create';
  const lvl = title ? 1 + Math.floor(time / 1.6) % 10 : G.level, d = houseDims(lvl);
  const night = title ? 0 : Math.max(0, Math.min(1, (G.clock - DAY + 8) / 12)) * Math.min(1, (DAY + NIGHT - G.clock) / 6);
  const me = ctl(), near = title ? 1 : Math.max(0, Math.min(1, 1 - (Math.abs(me.x - HX) - d.hw - 80) / 450));
  const fit = Math.min(1.2, (title ? 380 : 540) / (d.top + 30)), zt = 1.2 + (fit - 1.2) * near;
  cam.z += (zt - cam.z) * .07; const z = cam.z, half = W / 2 / z;
  const tx = title ? HX : me.x + me.face * 60; cam.x += (Math.max(half, Math.min(WORLD + 260 - half, tx)) - cam.x) * (title ? 1 : .1);
  const gy = H * .8, s = canvas.height / H, sx = canvas.width / W;

  // sky
  ctx.setTransform(sx, 0, 0, s, 0, 0);
  const g = ctx.createLinearGradient(0, 0, 0, gy); g.addColorStop(0, mix('#5cc3ee', '#1c1746', night)); g.addColorStop(.65, mix('#b8ecf5', '#51377c', night)); g.addColorStop(1, mix('#fff0c4', '#b0567d', night)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (night > 0) { ctx.fillStyle = '#fff6d8'; for (let i = 0; i < 70; i++) { ctx.globalAlpha = night * (.4 + .6 * Math.abs(Math.sin(time + i))); circ(ctx, rand(i) * W, rand(i + 99) * gy * .7, 1 + rand(i + 5) * 1.6); ctx.fill(); } ctx.globalAlpha = 1; }
  const prog = title ? .4 : isNight() ? (G.clock - DAY) / NIGHT : G.clock / DAY, ox = W * (.08 + prog * .84), oy = 210 - Math.sin(prog * Math.PI) * 110;
  if (night < .5) { circ(ctx, ox, oy, 42); ink(ctx, '#ffd23f', 4); } else { circ(ctx, ox, oy, 38); ink(ctx, '#fff6d8', 4); ctx.fillStyle = '#e4d6b8'; circ(ctx, ox - 12, oy - 6, 8); ctx.fill(); circ(ctx, ox + 12, oy + 12, 6); ctx.fill(); }
  ctx.fillStyle = mix('#ffffff', '#6c5596', night); for (let i = 0; i < 7; i++) { const x = ((rand(i) * 1800 + time * 8 - cam.x * .08) % (W + 400) + W + 400) % (W + 400) - 200, y = 90 + rand(i + 3) * 190; for (const [a, b, r] of [[0, 0, 26], [28, -10, 32], [60, 2, 24]]) { circ(ctx, x + a, y + b, r); ctx.fill(); } }
  for (const [par, amp, base, col, ncol] of [[.12, 60, 150, '#9bd8c4', '#4a3672'], [.28, 42, 80, '#7cc98d', '#3b2f60']]) { ctx.fillStyle = mix(col, ncol, night); ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W + 20; x += 20) { const w = x + cam.x * par; ctx.lineTo(x, gy - base - Math.sin(w * .006) * amp - Math.sin(w * .0137 + 2) * amp * .5); } ctx.lineTo(W + 20, H); ctx.fill(); }

  // world
  ctx.setTransform(sx * z, 0, 0, s * z, (W / 2 - cam.x * z) * sx, gy * s);
  const L = cam.x - half - 260, R = cam.x + half + 260, vis = x => x > L && x < R;
  for (const [a, b, col] of [[-900, 1260, '#8d86a3'], [1260, 2300, '#7f8f6c'], [2300, 4660, '#7ccf6b'], [4660, 6060, '#b9b3c4'], [6060, 6880, '#7ccf6b'], [6880, 7760, '#ffe0a0'], [7760, 9600, '#4fb9e8']]) if (b > L && a < R) { ctx.fillStyle = col; ctx.fillRect(a, 0, b - a, 500); ctx.fillStyle = 'rgba(42,24,54,.13)'; ctx.fillRect(a, 26, b - a, 500); }
  ctx.fillStyle = INK; ctx.fillRect(L, -1, R - L, 4);
  ctx.fillStyle = '#fff6e2'; for (let x = 4700; x < 6040; x += 90) if (vis(x)) ctx.fillRect(x, 60, 46, 7);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; for (let i = 0; i < 3; i++) { ctx.beginPath(); for (let x = 7770; x < 8400; x += 14) ctx.lineTo(x, 22 + i * 34 + Math.sin(x * .05 + time * 2 + i) * 5); ctx.stroke(); }
  for (const p of PROPS) if (vis(p.x) && !['crate', 'bush'].includes(p.type)) drawProp(ctx, p);
  for (const p of PROPS) if (vis(p.x) && ['crate', 'bush'].includes(p.type)) drawProp(ctx, p);

  const crew = title ? EXTRA_CREW.slice(0, lvl * 4) : crewLooks(), open = !title && inHouse(me.x), loose = !title && intruders().length > 0;
  render.open = (render.open || 0) + ((open || loose ? 1 : 0) - (render.open || 0)) * .15;
  ctx.save(); ctx.translate(HX, 0); if (G.squash > 0) ctx.scale(1 + Math.sin(G.squash * 14) * .05 * G.squash, 1 - Math.sin(G.squash * 14) * .09 * G.squash);
  if (title) ctx.scale(1, 1 + .06 * Math.max(0, 1 - (time % 1.6) * 5));
  drawFacade(ctx, lvl, time, crew, night > .5, render.open > .97);
  if (render.open > .02) { ctx.globalAlpha = render.open > .97 ? 1 : render.open; drawInterior(ctx, lvl, time, crew, loose); ctx.globalAlpha = 1; ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.strokeRect(-d.hw, -d.h, d.w, d.h); }
  if (lvl === 10) for (const x of [-d.hw - 130, d.hw + 130]) { rr(ctx, x - 60, -24, 120, 24, 8); ink(ctx, '#fff'); rr(ctx, x - 8, -70, 16, 48, 4); ink(ctx, '#fff'); ctx.strokeStyle = '#7fd6ff'; ctx.lineWidth = 5; for (const a of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x, -70); ctx.quadraticCurveTo(x + a * 24, -112 - Math.sin(time * 6) * 4, x + a * 44, -26); ctx.stroke(); } }
  (title ? makeDoors(lvl) : G.doors).forEach(o => drawDoor(ctx, o.side * d.hw, o, o.side));
  ctx.restore();
  if (title) return;

  for (const s of G.strays) { ctx.save(); ctx.translate(s.x, 0); drawPet(ctx, s.kind, time * 5, false); ctx.restore(); bubble(s.x, -66, 'Lost!'); }
  if (G.seal) { ctx.save(); ctx.translate(G.seal, 0); drawPet(ctx, 'seal', time * 6, true); ctx.restore(); bubble(G.seal, -76, 'Ow ow ow!'); }
  for (const p of G.people) {
    if (p.state === 'home' || !vis(p.x)) continue;
    ctx.save(); ctx.translate(p.x, p.y); ctx.scale(p.face, 1);
    drawPerson(ctx, p.look, p.state === 'hiding' ? scaredPose(time + p.id) : { ...(Math.sin(p.ph) && p.y > -2 ? walkPose(p.ph) : jumpPose()), mood: 'happy' }); ctx.restore();
    if (p.state === 'hiding' && (time + p.id) % 3 < 1.8) bubble(p.x, p.y - 100, 'Help!');
  }
  for (const zb of G.zombies) if (vis(zb.x)) drawZombie(zb);
  const petOn = me === G.petE;
  drawBuddy(G.petE, petOn); drawHero(G.hero, !petOn);
  for (const b of G.blocks) drawBlock(ctx, b);
  for (const q of G.shots) { circ(ctx, q.x, q.y, q.w.r); ink(ctx, q.w.col === 'rainbow' ? pick(CLOTHES, Math.floor(time * 20)) : q.w.col, 2.5); }
  for (const c of G.drops) { oval(ctx, c.x, c.y - 6, 8 * Math.abs(Math.cos(c.t * 6)) + 1.5, 8); ink(ctx, '#ffd23f', 2.5); }
  for (const b of G.bits) { ctx.globalAlpha = Math.min(1, b.t * 3); ctx.fillStyle = b.col; circ(ctx, b.x, b.y, b.r); ctx.fill(); } ctx.globalAlpha = 1;

  // night falls over the world, with warm light at home
  if (night > 0) {
    ctx.save(); ctx.setTransform(sx, 0, 0, s, 0, 0); ctx.fillStyle = `rgba(30,18,84,${.3 * night * (1 - .75 * render.open)})`; ctx.fillRect(0, 0, W, H); ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; for (const [x, y, r] of [[HX, -d.h / 2, d.hw + 260], [me.x, me.y - 40, 230]]) { const q = ctx.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(255,225,140,${.8 * night})`); q.addColorStop(1, 'rgba(255,225,140,0)'); ctx.fillStyle = q; ctx.fillRect(x - r, y - r, r * 2, r * 2); } ctx.restore();
  }
  ctx.textAlign = 'center'; ctx.font = '900 26px "Arial Rounded MT Bold", system-ui, sans-serif'; ctx.lineJoin = 'round';
  for (const w of G.words) { ctx.globalAlpha = Math.min(1, w.t * 2); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.strokeText(w.text, w.x, w.y); ctx.fillStyle = w.col; ctx.fillText(w.text, w.x, w.y); } ctx.globalAlpha = 1;

  // pointers at the edge of the screen
  ctx.setTransform(sx, 0, 0, s, 0, 0);
  const point = (x, label, col, row) => { const q = (x - cam.x) * z + W / 2; if (q > 40 && q < W - 40) return; const r = q > W / 2, m = Math.round(Math.abs(x - me.x) / 40), text = `${label} ${m}m`; ctx.font = '800 16px "Arial Rounded MT Bold", system-ui, sans-serif'; const w = ctx.measureText(text).width + 40, bx = r ? W - w - 12 : 12, by = gy - 210 + row * 44; rr(ctx, bx, by, w, 34, 12); ink(ctx, col); ctx.fillStyle = INK; const a = r ? bx + w - 14 : bx + 14, k = r ? 1 : -1; poly(ctx, [[a - 5 * k, by + 9], [a + 7 * k, by + 17], [a - 5 * k, by + 25]]); ctx.fill(); ctx.textAlign = r ? 'left' : 'right'; ctx.fillText(text, r ? bx + 12 : bx + w - 12, by + 23); };
  const lost = G.people.filter(p => p.state === 'hiding').sort((a, b) => Math.abs(a.x - me.x) - Math.abs(b.x - me.x))[0];
  if (lost) point(lost.x, lost.name, '#fff6e2', 0);
  point(HX, 'Home', loose ? '#ff5d5d' : '#b6ec5a', 1); if (G.seal) point(G.seal, '???', '#ffd23f', 2);
}
function bubble(x, y, text) {
  ctx.font = '800 15px "Arial Rounded MT Bold", system-ui, sans-serif'; ctx.textAlign = 'center'; const w = ctx.measureText(text).width + 20;
  y += Math.sin(time * 5) * 2; ctx.beginPath(); ctx.roundRect(x - w / 2, y - 24, w, 26, 10); ink(ctx, '#fff', 2.5); poly(ctx, [[x - 5, y + 1], [x + 5, y + 1], [x, y + 9]]); ctx.fillStyle = INK; ctx.fill(); ctx.fillText(text, x, y - 6);
}
function drawZombie(z) {
  ctx.save(); ctx.translate(z.x, z.y);
  if (z.state !== 'ko') { ctx.fillStyle = 'rgba(42,24,54,.2)'; oval(ctx, 0, 3, 20 * z.size, 5); ctx.fill(); }
  ctx.scale(z.size * z.face, z.size);
  if (z.state === 'ko') {
    const air = z.y < -1 && z.t > 2; if (air) { ctx.translate(0, -35); ctx.rotate(z.t * 18); ctx.translate(0, 35); }
    if (z.t < .4) ctx.scale(z.t / .4, z.t / .4);
    drawPerson(ctx, z.look, z.pose);
    if (!air) for (let i = 0; i < 3; i++) { const a = time * 4 + i * 2.1; ctx.save(); ctx.translate(Math.cos(a) * 30, -96 + Math.sin(a) * 8); ctx.rotate(a); poly(ctx, Array.from({ length: 10 }, (_, j) => { const r = j % 2 ? 3 : 7; return [Math.sin(j * TAU / 10) * r, -Math.cos(j * TAU / 10) * r]; })); ink(ctx, '#ffd23f', 2); ctx.restore(); }
  } else {
    const pose = z.state === 'dance' ? dancePose(time + z.seed) : zombiePose(z.ph, time + z.seed);
    if (z.state === 'wind') { pose.la = [2.4, 2.8]; pose.ra = [2.6, 3]; pose.tilt = -.35; }
    if (z.state === 'stun') { pose.tilt = -.5; pose.mood = 'dizzy'; } else if (z.inside && z.state !== 'dance') { pose.mood = 'angry'; pose.shake = Math.sin(time * 40) * 1.2; }
    if (z.flash > 0) ctx.filter = 'brightness(1.8)';
    drawPerson(ctx, z.look, pose); ctx.filter = 'none';
    if (z.hp < z.max) { rr(ctx, -20, -98, 40, 8, 4); ink(ctx, '#4b3a55', 2); ctx.fillStyle = '#ff5d5d'; ctx.fillRect(-18, -96, 36 * z.hp / z.max, 4); }
  }
  ctx.restore();
}
const inBubble = (e, h, f) => { ctx.save(); ctx.translate(e.x, e.y - 12 + Math.sin(time * 3) * 4); f(); ctx.globalAlpha = .45; circ(ctx, 0, -h, h + 12); ink(ctx, '#bfe9ff', 3); ctx.restore(); };
function drawHero(e, on) {
  if (e.hp <= 0) return inBubble(e, 38, () => drawPerson(ctx, G.look, { ...idlePose(time), mood: 'dizzy' }));
  if (e.inv > 0 && Math.floor(time * 14) % 2) return;
  const run = Math.abs(e.vx) > 30; let p = !e.ground ? jumpPose() : run ? walkPose(e.ph * 1.6, keys.u ? 1.3 : 1) : idlePose(time);
  if (e.punch > 0) { p.ra = [1.55, 1.55]; p.reach = 10 + Math.sin(e.punch / .28 * Math.PI) * 9; p.tilt = .12; }
  ctx.save(); ctx.translate(e.x, e.y); ctx.fillStyle = 'rgba(42,24,54,.2)'; oval(ctx, 0, 3, 18, 5); ctx.fill(); ctx.scale(e.face, 1);
  if (e.punch <= 0) p.ra = [1.1, 1.6];
  drawPerson(ctx, G.look, p); if (e.punch <= 0 || G.slot === 3) drawHeld(e.shootT); ctx.restore();
}
function drawHeld(kick = 0) {
  ctx.save(); ctx.translate(27 - kick * 30, -36 - (kick ? 6 : 0));
  if (G.slot === 1) { const w = WEAPONS[G.weapon]; rr(ctx, -6, -8, 24, 11, 4); ink(ctx, w.col === 'rainbow' ? pick(CLOTHES, Math.floor(time * 6)) : w.col, 2.5); rr(ctx, 14, -9, 8, 13, 3); ink(ctx, '#4b3a55', 2.5); }
  if (G.slot === 2) { rr(ctx, -6, -12, 18, 18, 3); ink(ctx, '#e8b061', 2.5); }
  if (G.slot === 3) { rr(ctx, -2, -22, 5, 30, 2); ink(ctx, '#a8693d', 2); rr(ctx, -10, -29, 21, 11, 3); ink(ctx, '#98a0b0', 2.5); }
  if (G.slot === 4) { poly(ctx, [[-8, 4], [4, -14], [16, 4]]); ink(ctx, '#ffe3b8', 2.5); ctx.fillStyle = '#62b85a'; ctx.fillRect(-4, -2, 16, 3); }
  if (G.slot === 5) { circ(ctx, 4, -6, 10); ink(ctx, pick(['#d9e6ff', '#ffd6f0', '#fff6b8'], Math.floor(time * 5)), 2.5); }
  ctx.restore();
}
function drawBuddy(e, on) {
  if (e.hp <= 0) return inBubble(e, 20, () => drawPet(ctx, G.pet, 0, false, 'dizzy'));
  if (e.inv > 0 && Math.floor(time * 14) % 2) return;
  ctx.save(); ctx.translate(e.x + (e.punch > 0 ? e.face * 12 : 0), e.y); if (on) { ctx.fillStyle = '#b6ec5a'; poly(ctx, [[-8, -66], [8, -66], [0, -54]]); ink(ctx, '#b6ec5a', 2.5); }
  ctx.scale(e.face, 1); drawPet(ctx, G.pet, e.ph * 3 + (Math.abs(e.vx) > 15 ? 0 : time), Math.abs(e.vx) > 15); ctx.restore();
}

/* ---------- HUD ---------- */
let hudCache = {};
function set(id, html) { if (hudCache[id] !== html) { hudCache[id] = html; $(id).innerHTML = html; } }
const hearts = (n, m) => '♥'.repeat(n) + `<i>${'♥'.repeat(m - n)}</i>`;
const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
function goalText() {
  const f = G.people.filter(p => p.state === 'follow').length;
  if (G.hero.hp <= 0) return 'You are the pet now! Go home to feel better.';
  if (f) return `Take ${f === 1 ? 'your new friend' : `your ${f} friends`} home!`;
  if (isNight()) return 'Protect your house until morning!';
  if (G.level < 10 && G.coins >= HOUSE_COST[G.level]) return 'You can make your house bigger! Go home and press B.';
  if (G.rescued.length < 10) return 'Find people who shout "Help!" and touch them.';
  return G.crew50 ? 'You did everything! Enjoy your mansion.' : 'Collect 10 trillion coins for a crew of 50.';
}
function hud() {
  set('hName', esc(G.name)); set('hHero', hearts(G.hero.hp, HERO_LIVES)); set('hPetName', PETS[G.pet].name); set('hPet', hearts(G.petE.hp, PET_LIVES));
  $('hHero').parentElement.classList.toggle('on', G.hero.hp > 0); $('hPet').parentElement.classList.toggle('on', G.hero.hp <= 0);
  set('coins', `${money(G.coins)} coins`); set('crew', `Crew ${crewCount()} of ${G.rescued.length === 10 || G.crew50 ? 50 : 10}`); set('goal', goalText());
  const n = isNight(); $('clock').classList.toggle('night', n); $('clockFill').style.width = `${(n ? 1 - (G.clock - DAY) / NIGHT : 1 - G.clock / DAY) * 100}%`; set('clockText', n ? `Night ${G.day}` : `Day ${G.day}`);
  const bad = intruders().length; $('alarm').hidden = !bad || mode !== 'play';
  if (bad) set('alarm', `${bad === 1 ? 'A zombie is' : `${bad} zombies are`} inside your house!<br>${!inHouse(ctl().x) ? 'Run home!' : G.cage === null ? 'Press 2, then T: build a cage around you.' : G.blocks.length === 10 ? 'Press 3, then T: break one block.' : 'Press 1, then T: shoot through the hole!'}`);
  const bar = ITEMS.map((f, i) => { const [a, b] = f(); return `<button data-tap="${i + 1}" class="${G.slot === i + 1 ? 'on' : ''}"><b>${i + 1}</b>${a}<b>${b}</b></button>`; }).join(''); set('hotbar', bar);
}

/* ---------- input ---------- */
function press(k) {
  if (mode === 'pause') { if (k === 'h' || k === '6') setMode('play'); if (k === 'm') save(); return; }
  if (mode === 'dead') { if (k === 'h') rejoin(); return; }
  if (mode === 'shop') { if (k === 'b' || k === 'escape') setMode('play'); if (k === 'm') save(); return; }
  if (mode !== 'play') return;
  keys[k] = true;
  if (k === '6') setMode('pause'); else if (k === 'm') save(); else if (k === 'b') openShop();
  else if (k >= '1' && k <= '5') G.slot = +k; else if (k === 'j' || k === 'arrowup' || k === ' ') keys.jumpBuf = .14; else if (k === 'h') punch(); else if (k === 't') useItem();
}
const typing = e => e.target.tagName === 'INPUT';
addEventListener('keydown', e => {
  if (typing(e) || e.metaKey || e.ctrlKey || e.altKey) return;
  wake(); const k = e.key.toLowerCase(); if (mode === 'play' && (k.startsWith('arrow') || k === ' ')) e.preventDefault(); if (!e.repeat) press(k);
});
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'play') setMode('pause'); });
addEventListener('resize', resize);
function wake() { try { ac = ac || new AudioContext(); if (ac.state === 'suspended') ac.resume(); } catch { /* no sound on this device */ } }
addEventListener('pointerdown', e => {
  wake(); const b = e.target.closest('[data-tap],[data-hold]'); if (!b) return;
  e.preventDefault(); press(b.dataset.tap || b.dataset.hold); if (b.dataset.tap) keys[b.dataset.tap] = false;
});
for (const b of document.querySelectorAll('[data-hold]')) for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(ev, () => { keys[b.dataset.hold] = false; });
// Enter or Space on a focused button never sends pointerdown, so it needs its own route.
addEventListener('click', e => { const b = e.target.closest('[data-tap]'); if (b && e.detail === 0) { press(b.dataset.tap); keys[b.dataset.tap] = false; } });
$('mute').onclick = e => { muted = !muted; e.target.textContent = muted ? 'Sound off' : 'Sound on'; e.target.blur(); };
$('btnNew').onclick = () => { buildCreator(); setMode('create'); };
$('btnContinue').onclick = () => { const s = loadSave(); if (s) startPlay(s); };
$('btnRandom').onclick = () => { look = { ...randomLook(Math.random() * 999, Math.random() < .5), beard: false }; buildCreator(); };

/* ---------- loop ---------- */
let last = performance.now();
function frame(now) {
  const dt = Math.min(.033, Math.max(.001, (now - last) / 1000)); last = now;
  if (!['pause', 'shop', 'dead'].includes(mode)) time += dt;
  if (mode === 'play') update(dt);
  render(); if (mode === 'create') drawPreview(); if (!$('hud').hidden) hud();
  requestAnimationFrame(frame);
}
resize(); $('btnContinue').hidden = !loadSave(); requestAnimationFrame(frame);
