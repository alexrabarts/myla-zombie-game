'use strict';
// Your house at night: how the zombies damage it, how you mend it, and what protects it. The armour is here too.

/* ---------- tuning ---------- */
// Each night costs NIGHT_HURT percent, less what the guards block and what you save by fighting, but never less than NIGHT_LEAST.
const NIGHT_HURT = 25, NIGHT_LEAST = 3, HELD_MAX = 12, WEAR_MAX = 90, FIX = { wood: 1, nails: 1 }, FIX_UP = 20;
const GUARDS = {
  shutters: { names: ['Wooden shutters', 'Iron shutters', 'Magic shutters'], text: 'They close every night and cover the windows.', costs: [40, 120, 300], block: 4 },
  door: { names: ['Strong door', 'Castle door'], text: 'The zombies cannot kick it in.', costs: [60, 180], block: 3 },
  fence: { names: ['Spiky fence', 'Golden fence'], text: 'Zombies who bang on your house bounce off it. Ouch!', costs: [80, 220], block: 3 },
  cannon: { names: ['Star cannon', 'Super star cannon'], text: 'It sits on the roof and shoots stars at zombies.', costs: [160, 380], block: 2 },
};
const ARMOUR = {
  none: { name: 'Just clothes', cost: 0, n: 0, text: 'No armour.' },
  padded: { name: 'Padded jacket', cost: 45, n: 1, text: '1 blue shield. It takes a hit for you.' },
  knight: { name: 'Knight armour', cost: 150, n: 2, text: '2 blue shields, and a shiny helmet.' },
  star: { name: 'Star armour', cost: 360, n: 4, text: '4 blue shields. It glows in the dark!' },
};
const SHIELD_T = 15; // seconds without a hit until one shield comes back

/* ---------- the house ---------- */
const noGuards = () => ({ shutters: 0, door: 0, fence: 0, cannon: 0 }), calmNight = () => ({ hit: 0, held: 0 });
const cleanGuard = g => Object.fromEntries(Object.keys(GUARDS).map(k => [k, floor(clamp(Number(g?.[k]) || 0, 0, GUARDS[k].costs.length))]));
const bestGuard = (a, b) => { a = cleanGuard(a); b = cleanGuard(b); for (const k in a) a[k] = max(a[k], b[k]); return a; };
const strength = () => 100 - G.wear, keeper = () => !(net.guest && mate); // the host keeps the count of the damage
const nightHurt = () => max(NIGHT_LEAST, NIGHT_HURT - Object.keys(GUARDS).reduce((n, k) => n + G.guard[k] * GUARDS[k].block, 0) - (done('soup') ? SOUP_HELPS : 0) - G.night.held);
const wallX = () => HOME + HOUSES[G.house - 1].w / 2 + (HOUSES[G.house - 1].towers ? 40 : 0) + 24, fixX = () => HOME + HOUSES[G.house - 1].w / 2 - 6;
// k is how much of the night is over. The damage comes in a few bangs, and the morning brings the rest.
function wearNight(k, quiet) { const n = Math.round(nightHurt() * k) - G.night.hit; if (n < (k === 1 ? 1 : 5)) return; G.night.hit += n; G.wear = min(WEAR_MAX, G.wear + n); if (!quiet) thump(); }
function nightOver() { if (!keeper()) return 0; wearNight(1, true); const n = G.night.hit; G.night = calmNight(); share({ k: 'dawn', n, w: G.wear }); return n; }
const holdNight = () => { G.night.held = min(HELD_MAX, G.night.held + 2); }; // every zombie you beat in the town at night saves the house a little
const hurtText = () => `The zombies damaged your house: ${strength()}% is left. ${G.guard.shutters ? 'Mend it with wood and nails.' : 'Mend it, and buy shutters!'}`;
function thump() {
  if (G.area !== 'town' || G.run || mode === 'title') return; G.thud = .5; beep(120, 45, .3, 'square', .07); beep(90, 40, .3, 'sawtooth', .06, .12); G.shake = max(G.shake, 6);
  if (G.inside === 'home') { word(G.hero.x + 90, -170, 'BANG!', '#ff9ec0'); return once('thud', 'The zombies are banging on your house! Go out and fight them, or sleep until morning.', 6); }
  if (!G.inside) { burst(fixX(), -60, 22, ['#c98f58', '#8a5a3e', '#e8c79a'], 300, false); word(fixX(), -150, 'CRUNCH!', '#ff9ec0'); once('thud', 'The zombies are breaking your house! Beat them to save it.', 6); }
}
function fixed(n) { G.wear = max(0, G.wear - n); if (G.area === 'town' && !G.inside && !G.run) burst(fixX(), -70, 40, [...GOLD, '#c98f58'], 340); sfx.build(); }
function mendHome(n) { fixed(n); net.fixT = performance.now(); share({ k: 'fix', n }); toast(G.wear ? `Your house is stronger: ${strength()}%.` : 'Your house is as good as new!', 4); store(); }
function mendAct() { const k = lacks(FIX); if (k) return toast(`To mend your house you need 1 wood and 1 nail. You still need: ${itemName(k).toLowerCase()}. Or pay a builder! Press Q.`, 6); useItems(FIX); mendHome(FIX_UP); }

// Zombies with nobody to chase go to the house and bang on it.
function bangWall(z, dt) {
  const x = wallX() + z.id % 4 * 22; z.hx = x; if (abs(z.x - x) > 14) return false; z.face = -1; z.vx = 0; z.bang = (z.bang ?? .4) - dt; if (z.bang > 0) return true;
  z.bang = 1 + z.id % 5 * .12; z.vy = -190; G.thud = max(G.thud || 0, .22); beep(130, 60, .12, 'square', .03); if (done('soup') && Math.random() < .5) { word(z.x, -120 * z.size, 'Yum!', '#a8ff6a'); return true; }
  burst(wallX() - 14, -40 - Math.random() * 50, 4, ['#c98f58', '#8a5a3e'], 180, false);
  if (G.guard.fence) { word(z.x, -120 * z.size, 'BOING!', '#7df0c0'); hit(z, G.guard.fence, 1); } return true;
}
let cannonT = 0;
const cannonAt = () => [HOME + HOUSES[G.house - 1].w * .11, -HOUSES[G.house - 1].floors * 104 - HOUSES[G.house - 1].rh - 18];
function updateDefence(dt) {
  G.thud = max(0, (G.thud || 0) - dt); const l = G.guard.cannon; if (!l || G.area !== 'town' || slave() || (G.inside && !net.on) || (phase() !== 'night' && G.step !== 'fight') || (cannonT -= dt) > 0) return;
  const [x, y] = cannonAt(), z = G.zombies.filter(z => z.state !== 'ko' && abs(z.x - x) < 720).sort((a, b) => abs(a.x - x) - abs(b.x - x))[0]; if (!z) return;
  cannonT = 2.6 - l * .6; const a = Math.atan2(z.y - 45 * z.size - y, z.x - x); sfx.shoot(); shoot({ x: x + cos(a) * 30, y: y + sin(a) * 30, vx: cos(a) * 760, vy: sin(a) * 760, kind: 'star', dmg: l * 1.5, t: 1.2 });
}

/* ---------- armour ---------- */
const maxShield = () => ARMOUR[G.armour].n;
function shieldTick(h, dt) { if (h.ar >= maxShield()) { h.arT = 0; return; } if ((h.arT = (h.arT || 0) + dt) >= SHIELD_T) { h.arT = 0; h.ar++; beep(700, 1100, .16, 'sine', .04); } }
function shieldTakes(h) { if (!(h.ar > 0)) return false; h.ar--; h.arT = 0; beep(1500, 900, .22, 'triangle', .08); beep(2300, 1700, .3, 'sine', .04); return true; }
const dressed = (L, a) => (a && a !== 'none' ? { ...L, armour: a } : L);
const PLATE = { padded: '#a5703f', knight: '#b9c6de', star: '#6a7dff' };
function drawArmour(c, a, back) { // over the body, before the front arm
  const col = PLATE[a], x0 = back ? -15 : -14; if (a === 'padded') {
    soft(c, [[x0, -53], [-x0, -53], [-x0 + 1, -40], [-x0 - 1, -23], [x0 + 1, -23], [x0 - 1, -40]]); paint(c, col, x0, -53, -x0 * 2, 30); for (const y of [-45, -37, -29]) line(c, sh(col, -.45), 1.5, [[x0 + 1, y], [0, y + 2, -x0 - 1, y]]); for (const x of [-5, 5]) line(c, sh(col, -.45), 1.5, [[x, -52], [x, -24]]); if (!back) { rr(c, x0, -28, -x0 * 2, 5, 2); paint(c, '#5a3a2c', x0, -28, -x0 * 2, 5, 1.4); rr(c, -1, -29, 7, 7, 2); paint(c, '#ffcf4d', -1, -29, 7, 7, 1.2); } return;
  }
  soft(c, [[x0, -54], [-x0, -54], [-x0 + 2, -42], [-x0 - 3, -25], [0, -21], [x0 + 3, -25], [x0 - 2, -42]]); paint(c, col, x0, -54, -x0 * 2, 32); line(c, sh(col, .6), 2, [[x0 + 4, -49], [x0 + 3, -40, x0 + 6, -30]]); line(c, a === 'star' ? '#ffcf4d' : sh(col, -.4), 2.2, [[x0 + 1, -33], [0, -29, -x0 - 1, -33]]);
  if (a === 'star') { star(c, 1, -42, 8); paint(c, '#ffe27a', -7, -50, 16, 16, 1.4); } else if (!back) { rr(c, -2, -48, 5, 14, 1.5); fill(c, '#ff5f6d'); rr(c, -6, -44, 13, 5, 1.5); fill(c, '#ff5f6d'); }
  for (const k of [-1, 1]) { oval(c, k * (-x0 - 1), -50, 7, 6); paint(c, sh(col, .12), k * (-x0 - 1) - 7, -56, 14, 12, 1.6); }
}
function drawHelmet(c, a) { // open at the front, so you still see the face
  if (a === 'padded') return; const col = PLATE[a], gold = '#ffcf4d', s = a === 'star';
  soft(c, s ? [[-3, -103], [-14, -119], [-9, -124], [4, -114], [6, -102]] : [[-2, -102], [-10, -122], [-30, -121], [-37, -104], [-24, -110], [-12, -101]]); paint(c, s ? gold : '#ff5f6d', s ? -14 : -34, -122, s ? 20 : 34, 20, 1.8);
  c.beginPath(); c.arc(0, -79, 25, PI, 0); c.closePath(); paint(c, col, -25, -104, 50, 25); line(c, sh(col, .65), 3, [[-15, -93], [-9, -100, 0, -101]]); rr(c, -28, -84, 56, 8, 4); paint(c, s ? gold : sh(col, -.15), -28, -84, 56, 8, 1.6); rr(c, -27, -79, 9, 20, 4); paint(c, col, -27, -79, 9, 20, 1.6); if (s) { star(c, 3, -91, 7); paint(c, '#fff3a0', -4, -98, 14, 14, 1.2); }
}

/* ---------- drawing the damage and the guards on the house ---------- */
const housePanes = H => { const n = max(2, floor(H.w / 92)), gap = H.w / n, out = []; for (let f = 0; f < H.floors; f++) for (let i = 0; i < n; i++) { const x = -H.w / 2 + gap * (i + .5); if (f || abs(x) >= 48) out.push([x - 15, -f * 104 - 82]); } return out; };
const board = (c, x, y, w, a, col = '#b5794c') => { c.save(); c.translate(x, y); c.rotate(a); rr(c, -w / 2, -5, w, 10, 2); paint(c, col, -w / 2, -5, w, 10, 1.6); for (const k of [-1, 1]) { circ(c, k * (w / 2 - 5), 0, 1.6); fill(c, '#3b2a3a'); } c.restore(); };
function paintWorks(c, level, g, bad, closed) {
  const H = HOUSES[level - 1], hw = H.w / 2, top = H.floors * 104, r = rng(level * 7 + 2), panes = housePanes(H), order = panes.map((p, i) => [r(), i]).sort((a, b) => a[0] - b[0]).map(o => o[1]);
  c.save(); if (H.old) c.transform(1, 0, H.lean || -.03, 1, 0, 0);
  // cracks and holes: more of them the more it is broken
  const crack = (x, y, s) => { let a = 1 + r() * 1.2, p = [x, y]; const pts = [p]; for (let i = 0; i < 5; i++) { a += (r() - .5) * 1.7; p = [p[0] + cos(a) * 9 * s, p[1] + abs(sin(a)) * 10 * s]; pts.push(p); } for (let i = 1; i < pts.length; i++) line(c, '#3d2440', 3.2 - i * .4, [pts[i - 1], pts[i]]); line(c, '#3d2440', 1.4, [pts[2], [pts[2][0] + 10 * s, pts[2][1] + 7 * s]]); };
  for (let i = 0; i < bad * 2; i++) crack((i % 2 ? 1 : -1) * (58 + r() * (hw - 84)), -top + 14 + r() * (top - 70), .8 + r() * .7);
  for (let i = 0; i < bad - 1; i++) { const x = (i % 2 ? -1 : 1) * hw * (.2 + r() * .4), y = -top - H.rh * (.25 + r() * .35); soft(c, [[x - 17, y - 8], [x + 4, y - 14], [x + 19, y - 3], [x + 10, y + 12], [x - 12, y + 10]]); fill(c, '#25163a'); board(c, x, y, 46, .3 - i * .4); }
  if (bad > 3) { const x = hw - 30, y = -26; soft(c, [[x - 22, y + 20], [x - 26, y - 8], [x - 6, y - 24], [x + 16, y - 16], [x + 22, y + 20]]); fill(c, '#25163a'); board(c, x - 2, y - 4, 58, -.22); board(c, x - 1, y + 10, 56, .12, '#9a6540'); }
  // the guards
  const l = g.shutters, S = ['', '#a5683f', '#93a0bd', '#7a5cff'][l]; if (l) panes.forEach(([x, y]) => { for (const k of [0, 1]) { const w = closed ? 16 : 13, px = closed ? x - 1 + k * 16 : k ? x + 33 : x - 16; rr(c, px, y - 3, w, 48, 2); paint(c, S, px, y - 3, w, 48, 1.8); if (l === 1) for (let q = 0; q < 4; q++) line(c, sh(S, -.4), 1.4, [[px + 2.5, y + 5 + q * 10], [px + w - 2.5, y + 5 + q * 10]]); else for (const q of [6, 36]) { rr(c, px + 1, y + q, w - 2, 5, 1); fill(c, l === 2 ? '#56607a' : '#ffcf4d'); } star(c, px + w / 2, y + 21, l === 3 ? 5.5 : 4); fill(c, closed ? '#ffe27a' : sh(S, .5)); } });
  for (const i of order.slice(0, min(bad, panes.length))) { const [x, y] = panes[i]; if (!l) { soft(c, [[x + 5, y + 6], [x + 18, y + 3], [x + 26, y + 18], [x + 16, y + 34], [x + 4, y + 26]]); fill(c, '#25163a'); } board(c, x + 15, y + 13, 50, -.34); board(c, x + 15, y + 29, 50, .28, '#9a6540'); }
  if (g.door) { const col = g.door === 1 ? '#8a5a3e' : '#8794b4'; for (const y of [-58, -20]) { rr(c, -23, y, 46, 9, 2); paint(c, col, -23, y, 46, 9, 1.6); for (const x of [-17, 0, 17]) { circ(c, x, y + 4.5, 1.9); fill(c, '#2b2140'); } } if (g.door > 1) for (const x of [-15, 13]) { rr(c, x, -72, 4, 70, 1); fill(c, '#66739a'); } rr(c, -7, -43, 14, 12, 3); paint(c, '#ffcf4d', -7, -43, 14, 12, 1.6); c.strokeStyle = '#8f97b4'; c.lineWidth = 3; c.beginPath(); c.arc(0, -43, 4.5, PI, 0); c.stroke(); }
  c.restore();
  if (g.cannon) { const x = H.w * .11, y = -top - H.rh; poly(c, [[x - 20, y + 5], [x - 13, y - 14], [x + 13, y - 14], [x + 20, y + 5]]); paint(c, '#7b4c38', x - 20, y - 14, 40, 20, 2); const big = g.cannon > 1; c.save(); c.translate(x, y - 20); c.rotate(-.12); if (big) c.scale(1.2, 1.2); rr(c, -20, -11, 50, 22, 9); paint(c, big ? '#ff6fae' : '#5a4fb8', -20, -11, 50, 22, 2.2); rr(c, 25, -14, 10, 28, 4); paint(c, '#ffcf4d', 25, -14, 10, 28, 1.8); star(c, 2, 0, 7); fill(c, '#fff3a0'); c.restore(); }
  if (g.fence) { const gold = g.fence > 1, P = gold ? '#ffcf4d' : '#c98f5c', end = hw + (H.towers ? 62 : 22), run = (a, b) => { for (const y of [-14, -30]) line(c, sh(P, -.5), 5, [[a, y], [b, y]]); for (let x = a; x <= b; x += 17) { poly(c, [[x - 6, 3], [x - 6, -36], [x, -50], [x + 6, -36], [x + 6, 3]]); paint(c, P, x - 6, -50, 12, 53, 1.6); } }; run(64, end); run(-end, -64); }
  if (bad > 1) { for (let i = 0; i < bad; i++) board(c, hw - 40 + r() * 70, 2 - r() * 5, 30 + r() * 24, (r() - .5) * .5, ['#b5794c', '#9a6540'][i % 2]); }
}
let worksKey = '';
// One picture at a time, painted again when something changes, so it does not fill the memory of a tablet.
function worksSprite() { const bad = min(5, Math.ceil(G.wear / 18)), g = G.guard, closed = phase() !== 'day' || G.step === 'fight', key = [G.house, g.shutters, g.door, g.fence, g.cannon, bad, g.shutters && closed].join(); if (key === '1,0,0,0,0,0,0' || key.endsWith(',0,0,0,0,0,0')) return null; if (key !== worksKey) { worksKey = key; delete SPR.works; } return sprite('works', 1000, 760, 500, 740, c => paintWorks(c, G.house, g, bad, closed)); }
function drawStrength() { // how much of the house is left, next to the place where you mend it
  if (!G.wear || abs(G.hero.x - HOME) > 620) return; const x = fixX(), y = -112, k = strength() / 100; ui.save(); ui.textAlign = 'center'; rr(ui, x - 48, y - 15, 96, 30, 11); fill(ui, 'rgba(36,18,72,.86)'); rr(ui, x - 41, y + 4, 82, 6, 3); fill(ui, 'rgba(255,255,255,.22)'); rr(ui, x - 41, y + 4, max(6, 82 * k), 6, 3); fill(ui, k > .6 ? '#7df0c0' : k > .3 ? '#ffd45e' : '#ff7f9c'); ui.font = '800 13px "Arial Rounded MT Bold", system-ui, sans-serif'; ui.fillStyle = '#fff'; ui.fillText(`House ${strength()}%`, x, y); ui.restore();
}

/* ---------- the cards in the shops ---------- */
function armourCards(card) {
  for (const k in ARMOUR) { const a = ARMOUR[k], own = k === 'none' || G.own.includes(k), c = card(a.name, a.text, a.cost, G.armour === k ? 'You wear this' : own ? 'Use this' : '', () => { if (!own) G.own.push(k); G.armour = k; G.hero.ar = own ? min(G.hero.ar, a.n) : a.n; G.hero.arT = 0; }); c.scale(.62, .62); c.translate(0, 52); drawPerson(c, dressed(G.look, k), { ...idlePose(0), mood: 'happy' }); }
}
function guardCards(card) {
  const all = Math.ceil(G.wear / 2), c = card('Mend your house', G.wear ? `Your house is at ${strength()}%. A builder mends all of it. Or use wood and nails outside.` : 'Your house is as good as new.', all, G.wear ? '' : 'Nothing to mend', () => mendHome(WEAR_MAX)); c.scale(1.35, 1.35); drawItem(c, 'hammer');
  for (const k in GUARDS) {
    const g = GUARDS[k], n = G.guard[k], full = n >= g.costs.length, i = min(n, g.costs.length - 1), c = card(g.names[i], g.text, full ? 0 : g.costs[n], full ? 'Finished' : '', () => { G.guard = { ...G.guard, [k]: n + 1 }; }), show = { ...noGuards(), [k]: i + 1 };
    c.beginPath(); c.rect(-44, -33, 88, 66); c.clip(); if (k === 'shutters') { c.scale(1.15, 1.15); c.translate(67.5, 61); GLASS(c, -82.5, -82, 30, 42, true, null); paintWorks(c, 1, show, 0, false); } else if (k === 'door') { c.scale(.78, .78); c.translate(0, 39); rr(c, -21, -77, 42, 78, [21, 21, 0, 0]); paint(c, '#c2553f', -21, -77, 42, 78); paintWorks(c, 1, show, 0, false); } else if (k === 'fence') { c.scale(1.1, 1.1); c.translate(-108, 24); paintWorks(c, 1, show, 0, false); } else { c.translate(-34, 220); paintWorks(c, 1, show, 0, false); }
  }
}
