'use strict';
// The run home: a giant monster lands, the camera swings 90 degrees, and the flat world becomes a 3D road.
// The road is a chain of straight stretches with a corner after each. A place on it is (stretch, s, lat):
// s along the road, lat to the right of its middle. Heights are positive upwards here, unlike the flat world.
const LANE = 140, HALF = 225, HOME_LEGS = ['beach', 'beach', 'village', 'village', 'grave', 'grave', 'woods', 'woods', 'garden', 'garden'], LEG = 6400;
const RUN_V0 = 800, RUN_V1 = 1130, SLIDE = .72, INTRO = 4.4, SWING = 2.1, GIANT = '#b0408f';
const WALL = { low: 62, arch: 96, block: 150, zom: 88, stream: 6 };

/* ---------- the road, the same every time so two players run the same one ---------- */
// trip: a journey between two places. It is shorter, has things to collect, and has zombies only at night.
const FINDS = { beach: ['shell'], village: ['apple', 'nails'], grave: ['crystal', 'mushroom'], woods: ['berries', 'mushroom', 'wood'], garden: ['apple', 'carrot', 'pumpkin'] };
function makeRoute(places, seed, LEG, trip) {
  const legs = []; let ox = 0, oz = 0, q = 0;
  places.forEach((place, i) => {
    const r = rng(seed + i), turn = i === places.length - 1 ? 0 : i % 2 ? -1 : 1, ca = Math.round(cos(q * PI / 2)), sa = Math.round(sin(q * PI / 2)), leg = { i, place, turn, len: LEG, ox, oz, ca, sa, yaw: q * PI / 2, things: [], scenery: [] };
    const add = (k, s, lat, w, more = {}) => leg.things.push({ id: leg.things.length, k, s, lat, w, h: WALL[k] || 0, y: k === 'arch' ? 78 : 0, l: k === 'block' ? 60 : k === 'stream' ? 100 : 16, ...more });
    const low = place === 'beach' ? 'castle' : place === 'grave' ? 'grave' : place === 'woods' ? 'log' : 'jack', gap = 1190 - i * 14, first = ['zom', 'low', 'arch', 'blocks'], kinds = ['low', 'arch', 'blocks', 'zoms', 'mix', 'stream', 'zom', 'log'];
    let was = '', free = 0;
    for (let s = 1550, n = 0; s < LEG - 1150; s += gap, n++) {
      let kind = i ? was : first[n % 4]; while (i && kind === was) kind = from(kinds, r); was = kind; if (trip && !trip.foes && place !== 'grave' && ['zom', 'zoms', 'mix'].includes(kind)) kind = kind === 'mix' ? 'blocks' : 'low'; const lanes = [-1, 0, 1].sort(() => r() - .5), foe = () => ({ look: floor(r() * (i > 3 ? 8 : 5)), flip: r() < .5 ? -1 : 1, ...(trip && !trip.foes ? { look: 5 + floor(r() * 3) } : {}) }); let arc = 0, next = lanes[0];
      if (kind === 'low') { for (const l of [-1, 0, 1]) add('low', s, l * LANE, 58, { pic: low, v: floor(r() * 4) }); arc = 1; } else if (kind === 'log') { add('low', s, 0, HALF, { pic: 'log' }); arc = 1; } else if (kind === 'stream') { add('stream', s, 0, HALF + 20); arc = 1; }
      else if (kind === 'arch') add('arch', s, 0, HALF + 20); else if (kind === 'blocks') for (const l of lanes.slice(1)) add('block', s, l * LANE, 62, { v: floor(r() * 3) });
      else if (kind === 'mix') { add('block', s, lanes[1] * LANE, 62, { v: floor(r() * 3) }); add('low', s, lanes[2] * LANE, 58, { pic: low, v: floor(r() * 4) }); add('zom', s + 90, next * LANE, 40, foe()); }
      else if (kind === 'zoms') for (const l of [-1, 0, 1]) add('zom', s + abs(l) * 70, l * LANE, 40, foe()); else add('zom', s, (next = free) * LANE, 40, foe());
      // coins show the way: along the free lane, and over the things you jump
      if (arc) { next = free; for (let j = -3; j <= 3; j++) add('coin', s + j * 95, next * LANE, 46, { y: 40 + (1 - j * j / 9.500) * 132, ...(trip && j === 0 ? { item: from(FINDS[place], r) } : {}) }); } else for (let j = 0; j < 6; j++) add('coin', s - 330 + j * 90 + (kind === 'arch' ? 480 : 0), next * LANE, 46, { y: 40, ...(trip && j === 5 ? { item: from(FINDS[place], r) } : {}) }); free = next;
    }
    // scenery: nothing stands near a corner, where the camera swings round
    const prop = (type, v, s, lat, k = 1, ax = 0) => leg.scenery.push({ type, v, s, lat, k, ax }), sea = place === 'beach' ? -turn : 0, both = (step, f, a = 760, b = LEG - 760) => { for (let s = a; s < b; s += step) for (const k of [-1, 1]) if (k !== sea) f(s + r() * step * .4, k); };
    leg.sea = sea; leg.seaFrom = i ? 900 : -4200;
    if (place === 'beach') { both(430, (s, k) => prop('palm', 0, s, k * (440 + r() * 560), .9 + r() * .35)); both(520, (s, k) => prop(r() > .5 ? 'rock' : 'bush', floor(r() * 2), s, k * (330 + r() * 420))); for (let s = 900; s < LEG; s += 1150) { prop('lamp', 0, s, sea * 300, 1.25); prop('raftpic', 0, s + 500, sea * (800 + r() * 700), 1.5); } prop('light', 0, LEG - 1500, sea * 1250, 1.5); }
    if (place === 'village') { both(470, (s, k) => prop('shop', floor(r() * 3), s, k * 545, 1.05, k)); both(780, (s, k) => prop('lamp', 0, s, k * 285, 1.3)); both(900, (s, k) => prop(r() > .5 ? 'jack' : 'barrow', 0, s, k * 335)); }
    if (place === 'grave') { for (const k of [-1, 1]) for (let s = 700; s < LEG - 620; s += 214) prop('fence', 0, s, k * 300, 1, 9); both(210, (s, k) => prop('grave', floor(r() * 4), s, k * (380 + r() * 560), 1.25)); both(640, (s, k) => prop('dead', floor(r() * 2), s, k * (560 + r() * 500))); both(1900, (s, k) => prop('crypt', 0, s, k * 620, 1.3)); both(1000, (s, k) => prop('jack', 0, s, k * 262, 1.1)); }
    if (place === 'woods') { both(250, (s, k) => prop(r() > .45 ? 'pine' : 'oak', floor(r() * 3), s, k * (430 + r() * 900), 1 + r() * .35)); both(330, (s, k) => prop('shrooms', floor(r() * 2), s, k * (285 + r() * 90), 1 + r() * .6)); both(1300, (s, k) => prop('stump', 0, s, k * 400, 1.2)); }
    if (place === 'garden') { both(620, (s, k) => prop('oak', floor(r() * 3), s, k * (540 + r() * 700))); both(250, (s, k) => prop('flowers', floor(r() * 3), s, k * (270 + r() * 240), 1.2)); both(480, (s, k) => prop('bush', floor(r() * 2), s, k * (330 + r() * 260), 1.1)); both(1000, (s, k) => prop('lamp', 0, s, k * 285, 1.25)); }
    if (turn) for (let j = -3; j <= 3; j++) prop(place === 'beach' ? 'palm' : place === 'grave' ? 'dead' : place === 'village' ? 'oak' : 'pine', j & 1, LEG + 800 + r() * 260, j * 210, 1);
    legs.push(leg); [ox, oz] = spotOn(leg, LEG, 0); q += turn;
  });
  return legs;
}
const HOME_ROUTE = makeRoute(HOME_LEGS, 910, LEG); let LEGS = HOME_LEGS, ROUTE = HOME_ROUTE;
const TRIP_LEG = 4900, tripSeed = (a, b) => 40 + Object.keys(AREAS).indexOf(a) * 70 + Object.keys(AREAS).indexOf(b) * 10;
function spotOn(leg, s, lat) { return [leg.ox + leg.ca * s - leg.sa * lat, leg.oz + leg.sa * s + leg.ca * lat]; }

/* ---------- starting and ending ---------- */
// Pictures are painted a few at a time during the fight before the run, so the camera swing does not stutter.
const RUN_JOBS = [...new Set(LEGS)].flatMap(k => [() => turfSprite(k), () => roadSprite(k)]).concat([seaSprite, streamSprite, barkSprite, crateSprite, archSprite, turnSprite, coinSprite, blobShadow, castleSprite], Array.from({ length: 8 * STEPS_N }, (_, i) => () => crowdSprite(floor(i / STEPS_N), i % STEPS_N)), Array.from({ length: 60 }, (_, i) => () => cheerSprite(PEOPLE[floor(i / 6)], i % 6)));
let jobN = 0, placeN = 0; const runJob = () => { if (jobN < RUN_JOBS.length) RUN_JOBS[jobN++](); }, idleJob = () => { if (placeN < PLACE_JOBS.length) PLACE_JOBS[placeN++](); else runJob(); };
const uploaded = [], live = {}; // sprites with a picture on the graphics card; canvases painted every frame
function picture(o, how) { const cv = o.cv || o; if (!cv.tx) { cv.tx = post.picture(cv, how); uploaded.push(cv); } return cv.tx; }
function paintLive(name, f, res = 2.4) { const w = 200, h = 200, l = live[name] ||= { cv: layer(), w, h, ox: 100, oy: 170, lights: [] }, c = l.c ||= l.cv.getContext('2d'); if (l.cv.width !== w * res) { l.cv.width = w * res; l.cv.height = h * res; } c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, l.cv.width, l.cv.height); c.setTransform(res, 0, 0, res, l.ox * res, l.oy * res); f(c); if (l.cv.tx) post.repaint(l.cv.tx, l.cv); else picture(l, 'live'); return l; }

// Every picture goes to the graphics card during the opening scene, one or two a frame.
let r0 = [];
function* ROUTE_PICS() {
  for (const k of new Set(LEGS)) { yield [turfSprite(k), 'tile']; yield [roadSprite(k), 'tile']; } yield [seaSprite(), 'tile']; for (const s of [streamSprite(), barkSprite(), crateSprite(), archSprite(), turnSprite(), coinSprite(), castleSprite(), padSprite('raft', 124), houseSprite(G.house)]) yield [s]; for (let i = 0; i < 3; i++) yield [layerSprite(i, 1)];
  for (let i = 0; i < 8 * STEPS_N; i++) yield [crowdSprite(floor(i / STEPS_N), i % STEPS_N)]; const seen = new Set(); for (const g of ROUTE) for (const o of g.scenery) { if (o.type === 'raftpic') continue; const s = propSprite(o.type, o.v); if (!seen.has(s)) { seen.add(s); yield [s]; } } for (let v = 0; v < 4; v++) { yield [propSprite('grave', v)]; yield [propSprite('jack', v)]; }
  if (G.run?.to) { for (const k of new Set(LEGS.flatMap(k => FINDS[k]))) yield [itemSprite(k)]; for (const h of AREAS[G.run.to].homes.slice(0, 2)) yield [homeSprite(h)]; return; } for (const p of G.people) for (let i = 0; i < 6; i++) yield [cheerSprite(p, i)];
}
function startRun(quick, to = null) {
  if (mode !== 'play') setMode('play'); while (jobN < (to ? 67 : RUN_JOBS.length)) runJob();
  if (to) { LEGS = [AREAS[G.area].place, 'garden', AREAS[to].place]; if (LEGS[0] === LEGS[2]) LEGS[1] = LEGS[0] === 'garden' ? 'woods' : 'garden'; ROUTE = makeRoute(LEGS, tripSeed(G.area, to), TRIP_LEG, { foes: phase() === 'night' }); } else { LEGS = HOME_LEGS; ROUTE = HOME_ROUTE; }
  const leg = to ? 0 : clamp(G.lap | 0, 0, LEGS.length - 1), h = G.hero, p = G.petE;
  if (!to) { G.step = 'run'; for (const q of G.people) q.state = 'home'; h.hp = maxHp(); p.hp = PET_LIVES; } G.boss = null; G.bolts = []; G.inside = false; G.scene = G.cine = G.act = null; G.shots = []; G.drops = []; G.bits = []; G.words = []; G.zombies = []; Object.assign(h, { down: 0, inv: 0, atk: 0, cd: 0, eat: null });
  G.run = { to, leg, first: leg, s: -600, lat: 0, lane: 0, y: 0, vy: 0, v: 0, ground: true, twice: false, spin: 0, slide: 0, slow: 0, near: to ? 0 : 1, t: quick ? 1.5 : 0, turnOk: false, shift: [0, 0], yaw: ROUTE[leg].yaw, ph: 0, petCd: 3, petLat: -80, petAtk: 0, coins: 0, gone: new Set(), foes: new Map(), bits: [], words: [], told: {}, step: 0 };
  r0 = [...ROUTE_PICS()]; dawn = quick && !to ? .42 : dawn; store(); $('toasts').innerHTML = ''; if (!quick) { flash = .5; G.shake = 16; }
}
function endRun() { G.run = null; r0 = []; for (const cv of uploaded.splice(0)) { post.forget(cv.tx); cv.tx = null; } }
function finishRun() {
  const to = G.run.to; endRun(); if (to) { enterArea(to); cam.x = G.hero.x; toast(`Welcome to ${AREAS[to].name}!`, 4); return; }
  G.lap = 0; G.step = 'peace'; if (G.clock > DAY_T) { nightOver(); G.day++; G.clock = 24; G.got = {}; } enterArea('town', HOME); win(); G.zombies = [Object.assign(makeZombie({ x: HOME + 500, kind: 'beast' }, 0), { state: 'ko', t: 3, face: -1 })]; } // the giant fell over your party

/* ---------- controls ---------- */
function runSteer(d) {
  const r = G.run, leg = ROUTE[r.leg]; if (r.t < SWING || G.hero.down > 0) return;
  if (leg.turn === d && cornerIn(r) < cornerWindow(r)) { if (!r.turnOk) { r.turnOk = true; tune([659, 988], .07, .06); } return; }
  const to = clamp(r.lane + d, -1, 1); if (to !== r.lane) { r.lane = to; beep(420, 560, .07, 'sine', .04); }
}
const cornerIn = r => ROUTE[r.leg].len - r.s, cornerWindow = r => max(820, r.v * 1.1);
function runSlide() { const r = G.run; if (r.t < SWING || G.hero.down > 0) return; r.slide = SLIDE; r.vy = min(r.vy, r.ground ? 0 : -1100); beep(500, 180, .2, 'sine', .05); }
function runPunch() {
  const r = G.run, h = G.hero, w = WEAPONS[G.weapon]; if (r.t < SWING || h.cd > 0 || h.down > 0) return; h.cd = w.cd; h.atk = 1; const reach = w.shot ? 1500 : 250 + w.reach * 2;
  if (w.reach) sfx.swing(); else { sfx.shoot(); r.bits.push({ star: 1, leg: r.leg, s: r.s + 60, lat: r.lat, y: 60, vs: r.v + 1700, vl: 0, vy: 0, r: 20, col: '#ffe27a', t: .7 }); }
  for (const o of ROUTE[r.leg].things) if (o.k === 'zom' && !r.gone.has(o.id)) { const d = foeS(r, o) - r.s; if (d > -40 && d < reach && abs(o.lat - r.lat) < (G.weapon === 'hammer' ? 400 : 96)) knockRun(o); }
}
function foeS(r, o) { return o.s - (r.foes.get(o.id) || 0); }
function knockRun(o) {
  const r = G.run, s = foeS(r, o); r.gone.add(o.id); sfx.ko(); G.shake = max(G.shake, 5); G.coins += COIN[G.house - 1]; r.bits.push({ foe: o, leg: r.leg, s, lat: o.lat, y: 10, vs: r.v + 420, vl: (o.lat - r.lat || Math.random() - .5) * 3 + (Math.random() - .5) * 700, vy: 760, r: 0, t: 1.5 });
  spray(s, o.lat, 60, 18, GOLD, 420); r.words.push({ leg: r.leg, s: s + 240, lat: o.lat, y: 150, text: from(['POW!', 'BONK!', 'SPLAT!', 'BOP!'], Math.random), t: 1 });
}
function spray(s, lat, y, n, cols, pow = 260, up = 1) { const r = G.run; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, b = Math.random(); r.bits.push({ leg: r.leg, s, lat, y, vs: r.v * .7 + sin(a) * pow * b, vl: cos(a) * pow * b, vy: pow * (.3 + Math.random() * .8) * up, r: 5 + Math.random() * 9, col: cols[i % cols.length], t: .4 + Math.random() * .6 }); } if (r.bits.length > 260) r.bits.splice(0, r.bits.length - 260); }

/* ---------- running ---------- */
function runHurt(text) {
  const r = G.run, h = G.hero, pet = G.petE; if (h.inv > 0 || h.down > 0) return; if (r.to) { h.hp = h.hp + 1; G.coins = max(0, G.coins - 1); } else if (shieldTakes(h)) h.hp++; h.hp--; h.inv = 1.7; r.slow = 1; r.near = r.to ? 0 : 1; G.shake = 13; sfx.hurt(); beep(110, 45, .6, 'sawtooth', .08, .15); spray(r.s + 30, r.lat, 60, 16, ['#ff5f7a', '#ffb0c0', '#ffe27a'], 360); r.words.push({ leg: r.leg, s: r.s + 260, lat: r.lat, y: 150, text, t: 1, col: '#ff9ec0' });
  if (h.hp > 0) return; if (pet.hp > 0) { h.down = 1.8; sfx.revive(); toast(`Your ${PETS[G.pet].name.toLowerCase()} is bringing you back!`, 3); } else die();
}
function updateRun(dt) {
  const r = G.run, h = G.hero, pet = G.petE; updateFx(dt); let leg = ROUTE[r.leg]; const was = r.t; r.t += dt; const passed = t => was < t && r.t >= t;
  if (r.to) tickClock(dt); if (!G.run) return; if (passed(.45)) { G.shake = 26; beep(90, 32, .8, 'sawtooth', .13); beep(60, 28, .9, 'square', .08); spray(-1020, 0, 20, 40, ['#e8d4ff', '#ffd0a8'], 700); } if (passed(1)) { beep(150, 60, 1, 'sawtooth', .1); beep(230, 80, .9, 'sawtooth', .06, .1); G.shake = 18; toast('A GIANT monster! Run home!', 4); }
  h.inv = max(0, h.inv - dt); h.cd = max(0, h.cd - dt); h.atk = max(0, h.atk - dt * 3.6); r.petAtk = max(0, r.petAtk - dt * 2.6); r.near = max(0, r.near - dt * .24); r.slow = max(0, r.slow - dt * .85); r.spin = max(0, r.spin - dt * 2.2); r.slide = max(0, r.slide - dt);
  if (h.down > 0) {
    h.down -= dt; r.v = 0; r.near = min(r.near, .5); if (Math.random() < dt * 60) spray(r.s, r.lat + (Math.random() - .5) * 60, 0, 1, MAGIC, 200, 2);
    if (h.down <= 0) { h.down = 0; h.hp = maxHp(); h.inv = 3; pet.hp--; flash = .45; sfx.happy(); spray(r.s, r.lat, 60, 40, [...MAGIC, ...GOLD], 520); toast(`Your pet saved you! It has ${pet.hp} ${pet.hp === 1 ? 'heart' : 'hearts'} left.`, 4); }
  } else {
    const far = (r.leg + r.s / leg.len) / LEGS.length, want = r.t < 1.45 ? 0 : (RUN_V0 + (RUN_V1 - RUN_V0) * far) * (1 + G.ups.shoes * .02) * (1 - r.slow * .5); r.v += (want - r.v) * min(1, dt * 5);
  }
  r.s += r.v * dt; r.ph += r.v * dt * .0135; r.lat += clamp(r.lane * LANE - r.lat, -780 * dt, 780 * dt); r.petLat += ((r.lane < 0 ? 88 : -88) + r.lane * LANE - r.petLat) * min(1, dt * 5);
  if (r.ground) r.twice = false;
  if (keys.jump > 0 && h.down <= 0 && r.t > SWING) { keys.jump -= dt; const go = r.ground ? JUMP : r.twice ? 0 : JUMP2; if (go) { r.twice = !r.ground; r.vy = go; r.slide = 0; keys.jump = 0; if (r.ground) sfx.jump(); else { r.spin = 1; sfx.jump2(); spray(r.s, r.lat, r.y, 14, GOLD, 220); } r.ground = false; } }
  if (!r.ground || r.y > 0) { r.vy -= GRAV * dt; r.y += r.vy * dt; r.ground = false; if (r.y <= 0) { r.y = r.vy = 0; r.ground = true; spray(r.s, r.lat, 4, 5, ['#d8cfe8'], 120, .6); } }
  if (keys.p && (touchOn || WEAPONS[G.weapon].shot)) runPunch();
  // things on the road
  const tall = r.slide > 0 ? 44 : 90;
  for (const o of leg.things) {
    if (r.gone.has(o.id)) continue; if (o.k === 'zom') { const d = foeS(r, o) - r.s; if (d < 2300 && d > -100 && r.v > 0) r.foes.set(o.id, (r.foes.get(o.id) || 0) + 62 * dt); }
    const s = foeS(r, o), d = s - r.s; if (o.k === 'coin') { if (abs(d) < 70 && abs(o.lat - r.lat) < 75 && abs(o.y - r.y - 45) < 85) { r.gone.add(o.id); if (o.item) { addItem(o.item); r.words.push({ leg: r.leg, s: r.s + 300, lat: r.lat, y: 170, text: `+1 ${itemName(o.item)}`, t: 1 }); } else G.coins++; r.coins++; beep(1180 + r.coins % 6 * 90, 1760, .08, 'sine', .04); spray(o.s, o.lat, o.y, 4, GOLD, 160); } continue; }
    if (abs(d) > o.l + 16 || abs(o.lat - r.lat) > o.w + 20 || r.y >= o.y + o.h - 12 || r.y + tall <= o.y) continue;
    r.gone.add(o.id); if (h.inv > 0) { r.gone.delete(o.id); continue; } if (o.k === 'stream') { sfx.splash(); spray(r.s, r.lat, 5, 30, ['#d5f6ff', '#8fe0ff'], 520); } if (o.k === 'zom') { r.gone.delete(o.id); knockRun(o); } runHurt(o.k === 'stream' ? 'SPLASH!' : from(['OUCH!', 'CRASH!', 'WHOOPS!'], Math.random)); if (!G.run || mode !== 'play') return;
  }
  // the pet looks after the lane in front of you
  r.petCd -= dt; if (r.petCd <= 0 && r.t > INTRO && pet.hp > 0) { const o = leg.things.find(o => o.k === 'zom' && !r.gone.has(o.id) && abs(o.lat - r.lat) < 70 && foeS(r, o) - r.s > 260 && foeS(r, o) - r.s < 760); if (o) { r.petCd = 7 / (1 + G.ups.pet * .15); r.petAtk = 1; sfx.shoot(); spray(r.s + 40, r.petLat, 50, 8, MAGIC, 200); knockRun(o); } }
  if (r.s >= leg.len) {
    if (!leg.turn) return finishRun(); const ok = r.turnOk, from1 = focus(r); r.s = leg.turn * r.lat; r.leg++; r.lat = 0; r.lane = 0; r.petLat = -88; r.turnOk = false; r.gone = new Set(); r.foes = new Map(); if (!r.to) G.lap = r.leg; leg = ROUTE[r.leg]; const to = focus(r); r.shift = [r.shift[0] + from1[0] - to[0], r.shift[1] + from1[1] - to[1]];
    if (ok) { sfx.jump2(); r.words.push({ leg: r.leg, s: r.s + 700, lat: 0, y: 190, text: from(['NICE TURN!', 'WOW!', 'SUPER!'], Math.random), t: 1 }); } else runHurt('BUMP!');
  }
  r.bits = r.bits.filter(b => { b.t -= dt; b.s += b.vs * dt; b.lat += b.vl * dt; if (!b.star) b.vy -= (b.foe ? 1500 : 900) * dt; b.y += b.vy * dt; if (b.y < 0 && !b.foe) { b.y = 0; b.vy *= -.4; } return b.t > 0; }); r.words = r.words.filter(w => { w.y += 60 * dt; w.s += r.v * .8 * dt; return (w.t -= dt) > 0; });
}

/* ---------- drawing ---------- */
const smooth = v => { v = clamp(v); return v * v * (3 - 2 * v); }, hexRgb = {}, rgbOf = c => (hexRgb[c] ||= [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255));
const focus = r => spotOn(ROUTE[r.leg], r.s, r.lat * .72), WHITE = [1, 1, 1, 1];
let corners = new Float32Array(11 * 6 * 2600), cornerN = 0, batches = [];
function quad(tex, A, B, C, D, uv, col = WHITE, glow = 0, kind = 0) { // bottom left, bottom right, top right, top left
  if ((cornerN + 6) * 11 > corners.length) { const more = new Float32Array(corners.length * 2); more.set(corners); corners = more; }
  const last = batches[batches.length - 1]; if (last && last[0] === tex) last[2] += 6; else batches.push([tex, cornerN, 6]);
  let i = cornerN * 11; const put = (p, u, v) => { corners[i++] = p[0]; corners[i++] = p[1]; corners[i++] = p[2]; corners[i++] = u; corners[i++] = v; corners[i++] = col[0]; corners[i++] = col[1]; corners[i++] = col[2]; corners[i++] = col[3]; corners[i++] = glow; corners[i++] = kind; };
  const [u0, v0, u1, v1] = uv; put(A, u0, v1); put(B, u1, v1); put(C, u1, v0); put(A, u0, v1); put(C, u1, v0); put(D, u0, v0); cornerN += 6;
}
function renderRun(dt) {
  const r = G.run, h = G.hero, pet = G.petE, leg = ROUTE[r.leg], far = (r.leg + clamp(r.s / leg.len)) / LEGS.length, asp = W / H; cornerN = 0; batches = []; for (let i = 0; i < 2 && r0.length; i++) picture(...r0.shift());
  const wantDawn = r.to ? clockDawn() : r.t < 1 ? dawn : far < .62 ? .47 - far * .42 : .21 + (far - .62) / .38 * .74; dawn += (wantDawn - dawn) * min(1, dt * .8); const night = 1 - clamp((dawn - .12) / .5);
  // the camera: beside you first, then a quarter of a circle to behind you
  const e = smooth((r.t - 1.5) / 1.5), k = min(1, dt * 6.500); let turnBy = leg.yaw - r.yaw; r.yaw += turnBy * k; for (const i of [0, 1]) r.shift[i] *= 1 - min(1, dt * 5);
  const mix = (a, b) => a + (b - a) * e, tv = max(.52, .56 / asp), yaw = r.yaw - PI / 2 * (1 - e), pitch = mix(0, .2), dist = mix(690, 440), eyeY = mix(205, 252) + r.y * .4, f = focus(r), jx = (Math.random() - .5) * G.shake, jy = (Math.random() - .5) * G.shake;
  const cy = cos(yaw), sy = sin(yaw), cp = cos(pitch), sp = sin(pitch), F = [cy * cp, -sp, sy * cp], U = [cy * sp, cp, sy * sp], R = [-sy, 0, cy], back = mix(-130, 0), cam3 = [f[0] + r.shift[0] - cy * dist + leg.ca * back + R[0] * jx, eyeY + jy, f[1] + r.shift[1] - sy * dist + leg.sa * back + R[2] * jx];
  const fy = 1 / tv, fx = fy / asp, bend = 1.4e-5, dot = (p, q) => (p[0] - cam3[0]) * q[0] + (p[1] - cam3[1]) * q[1] + (p[2] - cam3[2]) * q[2], depth = p => dot(p, F), onScreen = p => { const z = depth(p); return z < 60 ? null : [(1 + dot(p, R) * fx / z) * W / 2, (1 - (dot(p, U) - bend * z * z) * fy / z) * H / 2, fy / z * H / 2]; };
  const hz = .5 + .5 * fy * Math.tan(pitch - Math.atan(2 * Math.sqrt(max(60, eyeY) * bend)));
  // hills all the way round
  const day = clamp((dawn - .15) / .5); for (const [i, up] of [[0, .13], [1, .02], [2, -.05]]) for (const d of [0, 1]) { const a = d ? day : 1; if (a <= 0) continue; const w = TAU / 5 * fx, hh = w * asp * 460 / 1600 * .8, y = (hz * 2 - 1) + (up - .1) * hh; for (let x = -((((yaw / TAU * 5 + i * .37) % 1) + 1) % 1) * w - w; x < 1; x += w) if (x + w > -1) quad(picture(layerSprite(i, d)), [x, y, 0], [x + w, y, 0], [x + w, y + hh, 0], [x, y + hh, 0], [.001, 0, .999, 1], [1, 1, 1, a], 0, 2); }
  // ground, sea, road
  const flat = (tex, at, s0, s1, l0, l1, uv, col) => quad(tex, [...at(s0, l0)], [...at(s0, l1)], [...at(s1, l1)], [...at(s1, l0)], uv, col, 0, 1), on = (g, y = 0) => (s, l) => { const p = spotOn(g, s, l); return [p[0], y, p[1]]; };
  const T = 760, gx = Math.round((cam3[0] + cy * 2200) / T), gz = Math.round((cam3[2] + sy * 2200) / T), turf = (place, a) => { const tx = picture(turfSprite(place), 'tile'); for (let x = -6; x < 6; x++) for (let z = -6; z < 6; z++) { const X = (gx + x) * T, Z = (gz + z) * T, m = [X + T / 2, 0, Z + T / 2]; if (depth(m) < -T || abs(dot(m, R)) > (depth(m) + T) / fx + T) continue; const u = (gx + x) * T / 640 % 512, v = (gz + z) * T / 640 % 512; quad(tx, [X, 0, Z], [X + T, 0, Z], [X + T, 0, Z + T], [X, 0, Z + T], [u, v + T / 640, u + T / 640, v], [1, 1, 1, a], 0, 1); } };
  if (r.turfWas === undefined || r.turfNow !== leg.place) { r.turfWas = r.turfNow || leg.place; r.turfNow = leg.place; r.turfT = r.turfWas === leg.place ? 1 : 0; } r.turfT = min(1, r.turfT + dt * 1.6); if (r.turfT < 1) turf(r.turfWas, 1); turf(r.turfNow, r.turfT);
  const near = ROUTE.filter(g => abs(g.i - r.leg) < 2 && !(g.i < r.first)), start = g => (g.i === r.first ? -5200 : -HALF - 20);
  for (const g of near) if (g.sea) for (const drift of [0, 1]) { const tx = picture(seaSprite(), 'tile'), at = on(g); for (let s = max(g.seaFrom, floor((g === leg ? r.s : 0) / 600) * 600 - 1800); s < g.len + 3600; s += 600) for (let l = 460; l < 4600; l += 690) { const m = at(s + 300, g.sea * (l + 345)); if (depth(m) < -700) continue; const o = drift ? time * .05 : -time * .03, u = s / 720 + o, v = l / 720 + o * .6; flat(tx, at, s, s + 600, g.sea * l, g.sea * (l + 690), [u, v, u + .834, v + .96], drift ? [.9, 1.1, 1.15, .45] : WHITE); } }
  for (const g of near) { const tx = picture(roadSprite(g.place), 'tile'), at = on(g), hw = ROAD_W / 2 / (ROAD_W - 84) * HALF * 2; for (let s = start(g); s < g.len + (g.turn ? HALF + 20 : 500); s += 190) { const m = at(s, 0); if (depth(m) < -300 || depth(m) > 4900) continue; for (let i = 0; i < 4; i++) flat(tx, at, s, s + 190, -hw + i * hw / 2, -hw + (i + 1) * hw / 2, [i / 4, s / 520 + .366, (i + 1) / 4, s / 520]); } }
  // everything that stands is collected, then drawn from far to near
  const todo = [], lamps = [], stand = (tex, d, A, B, C, D, uv, col, glow) => todo.push([d, tex, A, B, C, D, uv, col, glow]);
  const shade = (p, w, a = 1) => { if (depth(p) > 80 && depth(p) < 3600) { const at = (x, z) => [p[0] + x, 1, p[2] + z]; quad(picture(blobShadow()), at(-w, -w), at(w, -w), at(w, w), at(-w, w), [0, 0, 1, 1], [1, 1, 1, a], 0, 1); } };
  // a picture that faces the camera, or stands along `ax`
  const card = (s, p, q = 1, o = {}) => { const z = depth(p); if (z < 70 || z > 4700 || abs(dot(p, R)) > z / fx + s.w * q) return; const ax = o.ax || R, k = q * (o.flip || 1), c = cos(o.rot || 0), n = sin(o.rot || 0), pt = (x, y) => { x *= k * (o.thin ?? 1); y = y * q - (o.mid || 0); const X = x * c - y * n, Y = x * n + y * c + (o.mid || 0); return [p[0] + ax[0] * X, p[1] + Y, p[2] + ax[2] * X]; }, l = -s.ox, t = s.oy, b = s.oy - s.h; stand(picture(s, o.how), z + (o.bias || 0), pt(l, b), pt(l + s.w, b), pt(l + s.w, t), pt(l, t), [0, 0, 1, 1], o.col || WHITE, o.glow || 0); };
  const glowAt = (p, rad, col, a) => { const z = depth(p); if (a <= 0 || z < 40 || z > 4600) return; const x = [R[0] * rad, 0, R[2] * rad]; stand(picture(glowSprite(col)), z - 6, [p[0] - x[0], p[1] - rad, p[2] - x[2]], [p[0] + x[0], p[1] - rad, p[2] + x[2]], [p[0] + x[0], p[1] + rad, p[2] + x[2]], [p[0] - x[0], p[1] + rad, p[2] - x[2]], [0, 0, 1, 1], [1, 1, 1, min(1, a)], 1); };
  const lamp = (p, rad, col, a = 1) => { const z = depth(p); if (z < -300 || z > 3400) return; lamps.push([abs(z - 500), p, rad * 2.4, col, a * (.25 + .75 * night)]); glowAt(p, rad * .55, col, a * .5 * (.2 + .8 * night)); };
  const boxAt = (g, o, s, l, w, hh, d, y0, tx, a1, uv = [0, 0, 1, 1]) => { // front, top and the side you can see
    const at = (a, b, y) => { const p = spotOn(g, a, b); return [p[0], y, p[1]]; }, a = s - d / 2, b = s + d / 2, x = l - w / 2, X = l + w / 2, z = depth(at(s, l, y0)); if (z < 90 || z > 4600) return; const side = dot(at(s, l, 0), R) > 0 ? x : X;
    stand(tx, z + 1, at(b, side, y0), at(a, side, y0), at(a, side, y0 + hh), at(b, side, y0 + hh), uv, [.72, .7, .84, a1], 0); stand(tx, z + .5, at(a, x, y0 + hh), at(a, X, y0 + hh), at(b, X, y0 + hh), at(b, x, y0 + hh), uv, [1.2, 1.15, 1.05, a1], 0); stand(tx, z - d / 2, at(a, x, y0), at(a, X, y0), at(a, X, y0 + hh), at(a, x, y0 + hh), uv, [1, 1, 1, a1], 0);
  };
  for (const g of near) {
    const at = on(g), fwd = [g.ca, 0, g.sa], right = [-g.sa, 0, g.ca];
    for (const o of g.scenery) {
      const p = at(o.s, o.lat), z = depth(p); if (z < 40 || z > 4600) continue; const s = o.type === 'raftpic' ? padSprite('raft', 124) : propSprite(o.type, o.v), slant = o.ax && o.ax < 9 ? [right[0] * .74 - fwd[0] * o.ax * .67, 0, right[2] * .74 - fwd[2] * o.ax * .67] : null;
      if (o.type !== 'fence' && o.type !== 'raftpic') shade(p, min(150, s.w * .3 * o.k), .8); card(s, p, o.k, { ax: o.ax === 9 ? fwd : slant, rot: PROP[o.type]?.sway ? sin(time * .9 + o.s) * .012 : 0 });
      for (const [x, y, rad, col] of s.lights) if (z < 3400) { const A = slant || R; lamp([p[0] + A[0] * x * o.k, -y * o.k, p[2] + A[2] * x * o.k], rad, col); }
    }
    if (g.turn) { const p = at(g.len + 330, 0); shade(p, 200, .7); card(turnSprite(), p, 1.05, { ax: right, flip: g.turn }); if (g === leg) glowAt([p[0], 175, p[2]], 330, r.turnOk ? '#7df0c0' : '#ffc85a', .3 + .25 * sin(time * 9)); }
    for (const o of g.things) {
      const mine = g === leg; if (mine && r.gone.has(o.id) && ['zom', 'coin'].includes(o.k) || g.i < r.leg) continue; const s = mine ? foeS(r, o) : o.s, p = at(s, o.lat, 0), z = depth(p); if (z < 60 || z > 4600) continue;
      const seen = mine ? clamp(1 + (s - r.s) / 90) : 1, col = [1, 1, 1, seen]; if (seen <= 0) continue; // what you have passed must not hide you
      if (o.k === 'coin') { const q = [p[0], o.y + sin(time * 4 + o.id) * 4, p[2]]; if (o.item) { card(itemSprite(o.item), q, 1.7, {}); if (z < 2200) glowAt(q, 90, '#ffe27a', .4); } else card(coinSprite(), q, 1.25, { thin: max(.16, abs(cos(time * 4.4 + o.id * .5))), glow: .15 }); if (z < 1600) glowAt(q, 42, '#ffc93a', .2); }
      else if (o.k === 'zom') { const bat = o.look === 7; shade(p, 46); card(crowdSprite(o.look, floor(time * 7 + o.id) % STEPS_N), bat ? [p[0], 26 + sin(time * 5 + o.id) * 10, p[2]] : p, 1.12, { flip: o.flip, col }); if (o.look < 5) glowAt([p[0], 80, p[2]], 34, '#fff080', .4); }
      else if (o.k === 'arch') { const a = archSprite(), c = right; card(a, p, .93, { ax: c, col }); for (const x of [-236, 0, 236]) lamp([p[0] + right[0] * x * .93, 166, p[2] + right[2] * x * .93], 90, WARM, .8); }
      else if (o.k === 'block') { boxAt(g, o, s, o.lat, 122, 122, 116, 0, picture(crateSprite()), seen); if (o.v) boxAt(g, o, s + 8, o.lat + (o.v - 1.5) * 24, 78, 78, 78, 122, picture(crateSprite()), seen); }
      else if (o.k === 'stream') quad(picture(streamSprite()), at(s - 118, -460), at(s - 118, 460), at(s + 118, 460), at(s + 118, -460), [0, 0, 1, 1], WHITE, 0, 1);
      else if (o.pic === 'log') { const n = 9, rad = 34; for (let i = 0; i < n; i++) { const a = PI * (1.12 - i / n * 1.3), b = PI * (1.12 - (i + 1) / n * 1.3), P = (q, l) => { const c = spotOn(g, s - cos(PI - q) * -rad, l); return [c[0], rad + sin(q) * rad * .98, c[1]]; }, l = .62 + .62 * max(0, sin((a + b) / 2 + .5)); stand(picture(barkSprite()), z + n - i, P(a, -HALF - 40), P(a, HALF + 40), P(b, HALF + 40), P(b, -HALF - 40), [0, i / n, 1, (i + 1) / n], [l, l, l * 1.05, seen], 0); } shade(at(s, -120), 120, .8); shade(at(s, 120), 120, .8); }
      else { const a = o.pic === 'castle' ? castleSprite() : propSprite(o.pic, o.v), q = o.pic === 'castle' ? .82 : o.pic === 'jack' ? 1.42 : 1.25; shade(p, 66); card(a, p, q, { col }); for (const [x, y, rad, col] of a.lights) lamp([p[0], -y * q, p[2]], rad * .8, col, .8); }
    }
    if (!g.turn) { const p = at(g.len + 520, 0), hs = r.to ? homeSprite(AREAS[r.to].homes[0]) : houseSprite(G.house); card(hs, p, 1.25, { ax: right }); for (const [x, y, rad, col] of hs.lights) if (depth(p) < 3400) lamp([p[0] + right[0] * x * 1.25, -y * 1.25, p[2] + right[2] * x * 1.25], rad, col, .8); if (depth(p) < 4300 && !r.to) G.people.forEach((q, i) => { const l = (i < 5 ? -1 : 1) * (300 + (i % 5) * 84), P = at(g.len + 330 + (i % 2) * 60, l); shade(P, 40); card(cheerSprite(q, floor(time * 8 + i) % 6), P, 1.1, { flip: l < 0 ? 1 : -1 }); }); }
  }
  // you, your pet, your friend and the giant
  const at = on(leg), me = at(r.s, r.lat), rel = PI / 2 * (1 - e), sideOn = sin(rel) > cos(rel), thin = max(sin(rel), cos(rel)), still = r.t < 1.45, how = h.down > 0 ? 'slide' : r.slide > 0 && r.ground ? 'slide' : r.ground ? '' : 'air', armed = G.weapon !== 'fist' ? c => drawWeapon(c, G.weapon) : null;
  const heroPic = paintLive('hero', c => (sideOn ? drawPerson(c, dressed(G.look, G.armour), still ? (r.t > .5 ? { ...scaredPose(time), la: [2, 3.4] } : idlePose(time)) : walkPose(r.ph, 1.2), null) : drawBack(c, dressed(G.look, G.armour), r.ph, how, h.atk, armed)));
  if (!(h.inv > 0 && !h.down && floor(time * 14) % 2)) card(heroPic, [me[0], r.y, me[2]], 1.06, { thin, how: 'live', rot: r.spin > 0 && !r.ground ? (1 - r.spin) * TAU : clamp((r.lane * LANE - r.lat) * -.0016, -.2, .2), mid: 52 }); shade(me, 52, clamp(1 - r.y / 420, .3));
  if (h.down > 0) for (let i = 0; i < 4; i++) glowAt([me[0], 60 + i * 130, me[2]], 130, '#ffe27a', .5);
  const petAt = at(r.s - mix(120, -14), r.petLat * e), hop = max(0, r.y - 20) * .8; if (pet.hp > 0) { card(paintLive('pet', c => { c.scale(1, 1); sideOn ? drawPet(c, G.pet, r.ph * 1.6, !still, '', 0, time) : drawPetBack(c, G.pet, r.ph * 1.25, time, r.petAtk); }), [petAt[0], hop, petAt[2]], .92, { thin, how: 'live' }); shade(petAt, 46, .9); }
  const m = mate?.run; if (net.on && m && m.to === r.to && ROUTE[m.leg] && abs(m.leg - r.leg) < 2 && m.leg >= r.first) { const g = ROUTE[m.leg], p = on(g)(m.s, m.lat); card(paintLive('mate', c => drawBack(c, dressed(mate.look, mate.hero.armour), m.s * .0135, m.slide ? 'slide' : m.y > 4 ? 'air' : '')), [p[0], m.y, p[2]], 1.06, { how: 'live' }); shade(p, 52); }
  if (r.t < 3.4 && !r.to) { const drop = clamp(r.t / .45), s = r.s - 470 - max(0, r.t - 1.6) * 330, p = at(s, 0), step = still ? 0 : r.t * 9; card(paintLive('giant', c => drawMonster(c, 'beast', GIANT, step, time, r.t > .9 && r.t < 1.9 ? 'wind' : ''), 4), [p[0], (1 - drop * drop) * 900, p[2]], 4.1, { how: 'live' }); shade(p, 230 * drop); lamp([p[0], 330, p[2]], 240, '#ff8ad0', .9); }
  for (const b of r.bits) { const p = on(ROUTE[b.leg])(b.s, b.lat); p[1] = b.y; if (b.foe) card(crowdSprite(b.foe.look, 1), p, 1.12, { rot: b.t * 13, mid: 48, flip: b.foe.flip }); else { glowAt(p, b.r * (b.star ? 4 : 2.4), b.col, min(1, b.t * 2.4)); glowAt(p, b.r, '#ffffff', min(1, b.t * 2) * .7); } }
  for (let i = 0; i < 34; i++) { const q = rng(i + 1), s = floor(r.s / 1800) * 1800 + ((q() * 1800 - r.s % 1800 + 1800) % 1800) + r.s % 1800, p = at(s + 100, (q() - .5) * 1500 + sin(time * .7 + i) * 50); p[1] = 30 + q() * 260 + sin(time * .9 + i * 2) * 24; glowAt(p, day > .5 ? 12 : 19, day > .5 ? '#ffe2a0' : i % 3 ? '#d8ff8a' : '#8affea', (.35 + .65 * abs(sin(time * (.8 + q()) + i))) * .8); }
  todo.sort((a, b) => b[0] - a[0]); for (const [, tex, A, B, C, D, uv, col, glow] of todo) quad(tex, A, B, C, D, uv, col, glow);
  // light: the same ambient and curve as the flat world
  const [a0, a1, ak] = dawn < .5 ? [AMBIENT[0], AMBIENT[1], dawn * 2] : [AMBIENT[1], AMBIENT[2], dawn * 2 - 1], lerp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), lp = new Float32Array(40).fill(1), lc = new Float32Array(30); lamps.sort((a, b) => a[0] - b[0]); lamps.length = min(9, lamps.length); lamps.push([0, [me[0] - leg.ca * 60, r.y + 90, me[2] - leg.sa * 60], 620, '#ffe2b8', .55 * night + .1]);
  lamps.forEach(([, p, rad, col, a], i) => { lp.set([...p, rad], i * 4); lc.set(rgbOf(col).map(v => v * a * 1.15), i * 3); });
  const skies = [[.40, .27, .55], [1, .62, .47], [1, .88, .7]], fog = dawn < .55 ? lerp(skies[0], skies[1], smooth((dawn - .12) / .43)) : lerp(skies[1], skies[2], smooth((dawn - .55) / .45)), rim = lerp([.55, .72, 1.2], [1.2, .8, .5], smooth((dawn - .2) / .4)), aim = (PI / 4 - yaw) * .5, sunX = .5 + .5 * Math.tan(clamp(aim, -1.2, 1.2)) * fx, sunY = .3 + .5 * clamp((dawn - .3) / .65);
  if (post) post.run(corners.subarray(0, cornerN * 11), batches, { T: time % 1000, dawn, camX: yaw * 1.2, hz, sun: [sunX, sunY], moon: [sunX, .74], rainbow: clamp((dawn - .84) / .1), flash: clamp(flash) * .85, ray: min(1, abs(dawn - .38) * 7) }, { cam: cam3, R, U, F, amb: lerp(a0, a1, ak).map(v => v / 255), f: [fx, fy], bend, lp, lc, fog, rim });
  drawRunUi(r, onScreen, on, me);
}
function drawRunUi(r, onScreen, on, me) {
  ui.setTransform(1, 0, 0, 1, 0, 0); ui.globalAlpha = 1; ui.clearRect(0, 0, uiCv.width, uiCv.height); ui.setTransform(S, 0, 0, S, 0, 0); ui.textAlign = 'center'; ui.lineJoin = 'round';
  const big = (text, x, y, size, col, rot = -.04) => { ui.save(); ui.translate(x, y); ui.rotate(rot); ui.font = `900 ${size}px "Arial Rounded MT Bold", system-ui, sans-serif`; ui.strokeStyle = '#2a1650'; ui.lineWidth = size * .24; ui.strokeText(text, 0, 0); ui.fillStyle = col; ui.fillText(text, 0, 0); ui.restore(); };
  for (const w of r.words) { const p = on(ROUTE[w.leg])(w.s, w.lat); p[1] = w.y; const q = onScreen(p); if (q) { ui.globalAlpha = min(1, w.t * 2.5); big(w.text, q[0], q[1], 40 + max(0, w.t - .85) * 120, w.col || '#ffe27a'); } } ui.globalAlpha = 1;
  // the giant's claws reach in when it is close behind you
  const n = r.t > 3 && !r.to ? smooth(r.near * 1.6) * (.86 + .14 * sin(time * 9)) : 0; if (n > .02) for (const k of [-1, 1]) { ui.save(); ui.translate(W / 2 + k * (W / 2 + 70 - n * 120), H + 150 - n * 210 + sin(time * 9 + k) * 12); ui.scale(-k * 1.5, 1.5); ui.rotate(.5 + sin(time * 5 + k) * .06); soft(ui, [[-60, 180], [-66, 40], [-50, -20], [0, -46], [48, -22], [58, 40], [60, 180]]); paint(ui, GIANT, -60, -46, 120, 200, 5); for (const [x, y, a] of [[-44, -20, -.5], [-14, -42, -.16], [18, -40, .16], [46, -14, .5]]) { ui.save(); ui.translate(x, y); ui.rotate(a); oval(ui, 0, -6, 17, 26); paint(ui, sh(GIANT, .1), -17, -30, 34, 50, 4); soft(ui, [[-9, -22], [9, -22], [5, -44], [0, -62], [-5, -44]]); paint(ui, '#fff0c8', -9, -60, 18, 40, 3); ui.restore(); } for (let i = 0; i < 12; i++) line(ui, sh(GIANT, i % 2 ? .28 : -.3), 4, [[-40 + (i * 29) % 80, 10 + i * 12], [-34 + (i * 29) % 80, 24 + i * 12]]); ui.restore(); }
  if (r.t > .9 && r.t < 1.9 && !r.to) big('ROOOAR!', W * .66, H * .36, 92 + sin(time * 40) * 5, '#ff9ad8', -.1); if (r.t > 2 && r.t < 4.2) { ui.globalAlpha = clamp((4.2 - r.t) * 2); big(r.to ? 'Off you go to' : 'Chapter Three', W / 2, H * .32, 44, '#b9ffdc', 0); big(r.to ? AREAS[r.to].name : 'RUN HOME!', W / 2, H * .32 + 92, r.to ? min(80, W / 9) : 96, '#ffd45e', -.03); ui.globalAlpha = 1; }
  const hint = runHint(r); if (hint && G.hero.down <= 0) { const s = 1 + sin(time * 12) * .05, y = H * (touchOn && innerHeight > innerWidth ? .36 : .25); big(hint[0], W / 2, y, 66 * s, r.turnOk ? '#7df0c0' : '#ffd45e', 0); if (hint[1]) big(hint[1], W / 2, y + 44, 27, '#fff4dc', 0); }
  const q = onScreen([me[0], r.y + 128, me[2]]); if (G.say && q) bubble(q[0], q[1], G.say.text, true); const m = mate?.run; if (net.on && m && m.to === r.to && ROUTE[m.leg]) { const p = on(ROUTE[m.leg])(m.s, m.lat); p[1] = m.y + 122; const v = abs(m.leg - r.leg) < 2 ? onScreen(p) : null; if (v) { big(mate.name, v[0], v[1], 20, '#b9ffdc', 0); if (mate.say) bubble(v[0], v[1] - 26, mate.say.text, true); } }
}
// What to do next, in big letters: always at a corner, and the first times for everything else.
const HINTS = { jump: ['JUMP!', 'Press J', 'Swipe up'], duck: ['SLIDE!', 'Press the down arrow', 'Swipe down'], punch: ['PUNCH!', 'Press P', 'Tap'], side: ['CHANGE LANE!', 'Press left or right', 'Swipe left or right'] };
function runHint(r) {
  const leg = ROUTE[r.leg]; if (r.t < INTRO) return null; if (leg.turn && cornerIn(r) < cornerWindow(r)) { const d = leg.turn < 0 ? 'left' : 'right', arrow = leg.turn < 0 ? '⬅' : '➡'; return r.turnOk ? ['GOOD!', ''] : [leg.turn < 0 ? `${arrow} TURN LEFT!` : `TURN RIGHT! ${arrow}`, touchOn ? `Swipe ${d}` : `Press ${d}`]; }
  const o = leg.things.filter(o => o.k !== 'coin' && !r.gone.has(o.id) && abs(o.lat - r.lat) < o.w + 20 && foeS(r, o) > r.s + 20 && foeS(r, o) - r.s < 900).sort((a, b) => foeS(r, a) - foeS(r, b))[0]; if (!o) return null;
  const k = { low: 'jump', stream: 'jump', arch: 'duck', zom: 'punch', block: 'side' }[o.k], seen = (r.told[k] ||= new Set()); if (seen.size < 2) seen.add(`${r.leg}:${o.s}`); return seen.has(`${r.leg}:${o.s}`) ? [HINTS[k][0], HINTS[k][touchOn ? 2 : 1]] : null;
}
