'use strict';
// Characters. y = 0 is the ground, up is negative, everybody faces right.
const TAU = Math.PI * 2, { sin, cos, abs, min, max, floor, PI } = Math;
const clamp = (v, a = 0, b = 1) => max(a, min(b, v));
function rng(seed) { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const from = (list, r) => list[floor(r() * list.length)];

// sh('#rrggbb', k): lighter for k > 0; darker and a little bluer for k < 0, like real shade.
const shCache = {};
function sh(hex, k) {
  k = Math.round(k * 50) / 50; const id = hex + k; if (shCache[id]) return shCache[id];
  if (hex.length === 4) hex = hex.replace(/[^#]/g, '$&$&');
  const v = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)), to = k > 0 ? [255, 246, 214] : [26, 14, 66], a = min(1, abs(k));
  return (shCache[id] = '#' + v.map((c, i) => Math.round(c + (to[i] - c) * a).toString(16).padStart(2, '0')).join(''));
}
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, max(0, r), 0, TAU); }
function oval(c, x, y, a, b, rot = 0) { c.beginPath(); c.ellipse(x, y, a, b, rot, 0, TAU); }
function poly(c, pts) { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); }
// Closed smooth shape through the midpoints of its control points.
function soft(c, pts) { c.beginPath(); const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = pts.length; c.moveTo(...m(pts[n - 1], pts[0])); pts.forEach((p, i) => c.quadraticCurveTo(...p, ...m(p, pts[(i + 1) % n]))); c.closePath(); }
function fill(c, col) { c.fillStyle = col; c.fill(); }
// Paint the current path: light from the top left, a shaded far side and a tinted outline.
function paint(c, col, x, y, w, h, lw = 2) {
  const g = c.createLinearGradient(x, y, x + w * .5, y + h);
  g.addColorStop(0, sh(col, .3)); g.addColorStop(.42, col); g.addColorStop(1, sh(col, -.32));
  c.fillStyle = g; c.fill(); if (lw) { c.strokeStyle = sh(col, -.68); c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); }
}
function line(c, col, w, pts) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => (i ? (p.length === 4 ? c.quadraticCurveTo(...p) : c.lineTo(...p)) : c.moveTo(...p))); c.stroke(); }
function star(c, x, y, r, rot = 0, k = .45) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = rot + i * PI / 5, q = i % 2 ? r * k : r; c.lineTo(x + sin(a) * q, y - cos(a) * q); } c.closePath(); }
function ribbon(c, x, y, s, col) {
  c.save(); c.translate(x, y); c.scale(s, s);
  for (const k of [-1, 1]) { soft(c, [[0, 0], [k * 9, -9], [k * 15, -5], [k * 14, 6], [k * 8, 7]]); paint(c, col, -14, -9, 28, 16, 1.6); poly(c, [[k * 1, 2], [k * 9, 14], [k * 4, 14], [k * 0, 7]]); paint(c, col, -9, 2, 18, 12, 1.4); }
  circ(c, 0, 0, 3.8); paint(c, sh(col, .15), -4, -4, 8, 8, 1.6); c.restore();
}

const SKINS = ['#ffe2cc', '#f8c9a2', '#e0a673', '#b97a4c', '#875638', '#5c3a28'];
const HAIR_COLS = ['#2f2433', '#6b4028', '#a0692c', '#b8672f', '#f2c14e', '#e45b3c', '#e8e4f2', '#ff86bd', '#54a8ff', '#72d39a'];
const CLOTHES = ['#ff5f6d', '#ff9a4a', '#ffd04a', '#58c96f', '#2cbcb4', '#4d8dff', '#9a6cff', '#ff84c4', '#f5efe6', '#4c4a6e'];
const EYES = ['#5a3a24', '#3b7dd8', '#3fa566', '#8a5cd6'];
const HAIRS = ['short', 'spiky', 'curly', 'bob', 'long', 'ponytail', 'buns'];
const HATS = ['none', 'cap', 'beanie', 'crown', 'bow', 'glasses'];

/* ---------- poses ---------- */
const walkPose = (p, k = 1) => ({ la: [sin(p) * .85 * k, sin(p) * .85 * k + .6], ra: [-sin(p) * .85 * k, -sin(p) * .85 * k + .6], ll: [-sin(p) * .9 * k, -sin(p) * .9 * k - max(0, cos(p)) * .9 * k], rl: [sin(p) * .9 * k, sin(p) * .9 * k - max(0, -cos(p)) * .9 * k], bob: abs(cos(p)) * 3.5 * k, tilt: .05 * k, sway: sin(p) * 2 });
const idlePose = t => ({ la: [-.3, .15], ra: [.25, .55], ll: [-.1, -.08], rl: [.12, .1], bob: sin(t * 2.6) * 1.2, tilt: sin(t * 1.3) * .03, sway: sin(t * 1.6) });
const jumpPose = v => ({ la: [-2.2, -2.7], ra: [2.1, 2.6], ll: [-.7, -1.4], rl: [1, -.3], bob: 0, tilt: v > 0 ? .1 : -.1, sway: -4 });
const scaredPose = t => ({ la: [2, 3.6], ra: [2.3, 3.9], ll: [.2, -.35], rl: [-.12, -.4], bob: -1.5 + sin(t * 44) * .8, shake: sin(t * 50) * 1.2, tilt: .08, mood: 'scared' });
const cheerPose = t => ({ la: [-2.6 + sin(t * 9) * .3, -2.9], ra: [2.6 + sin(t * 9) * .3, 2.9], ll: [-.2, -.1], rl: [.2, .1], bob: abs(sin(t * 6)) * 11, mood: 'happy', sway: sin(t * 6) * 2 });
const zombiePose = (p, t) => ({ la: [1.25 + sin(t * 3) * .14, 1.7], ra: [1.55 + cos(t * 2.6) * .16, 1.35], ll: [-sin(p) * .55, -sin(p) * .55 - .25], rl: [sin(p) * .55, sin(p) * .55 - .12], bob: abs(sin(p)) * 2.5, tilt: sin(t * 2) * .17, sway: sin(t * 2) * 2 });
const KO_POSES = [
  { rot: PI, dy: -94, la: [2.4, 3], ra: [-2.4, -3], ll: [.9, 1.4], rl: [-.9, -.2] }, // headstand
  { dy: 21, la: [-2.4, -2.9], ra: [2.4, 2.9], ll: [-1.5, -1.5], rl: [1.5, 1.5] }, // splits
  { rot: -1.57, dx: 44, dy: -13, la: [-1.9, -1.9], ra: [1.9, 1.9], ll: [-.8, -.8], rl: [.8, .8] }, // starfish
  { tilt: .35, la: [-2.7, -3.6], ra: [2.7, 3.6], ll: [0, 0], rl: [1.5, -1.2] }, // ballet
  { rot: 1.95, dx: -26, dy: -34, la: [.6, 1.4], ra: [1.3, .5], ll: [-.9, .8], rl: [-.4, 1.1] }, // bottom up
  { tilt: -.3, la: [-.9, .9], ra: [2.6, 2.6], ll: [-.6, -.3], rl: [.7, .1] }, // disco
  { rot: -.5, dy: 4, la: [1.9, -2.5], ra: [-1.9, 2.5], ll: [1.4, -1.5], rl: [-1.2, 1.7] }, // pretzel
].map(p => ({ bob: 0, mood: 'dizzy', ...p }));

/* ---------- people and zombies ---------- */
function limb(c, x, y, [a, b], len, w, col, end, foot) {
  const x1 = x + sin(a) * len, y1 = y + cos(a) * len, x2 = x1 + sin(b) * len, y2 = y1 + cos(b) * len, P = [[x, y], [x1, y1, x2, y2]];
  P[1] = [x1 + (x1 - (x + x2) / 2) * .6, y1 + (y1 - (y + y2) / 2) * .6, x2, y2];
  line(c, sh(col, -.68), w + 3.6, P); line(c, sh(col, -.12), w, P);
  c.save(); c.translate(-w * .16, -w * .1); line(c, sh(col, .22), w * .34, P); c.restore();
  if (foot) { c.save(); c.translate(x2, y2); c.rotate(-b * .8); soft(c, [[-6, -5], [3, -6], [12, 0], [11, 5], [-6, 5], [-8, 0]]); paint(c, end, -7, -5, 18, 10); line(c, 'rgba(255,255,255,.75)', 1.8, [[-5, 4], [9, 4]]); c.restore(); }
  else { circ(c, x2, y2, 4.9); paint(c, end, x2 - 5, y2 - 5, 10, 10, 1.8); }
}
function shine(c, x, y, r, a0, a1, w = 2.6) { c.strokeStyle = 'rgba(255,255,255,.42)'; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, r, a0, a1); c.stroke(); }
// One corkscrew curl: tilted loops stacked from the tip up, so each loop hangs over the one below it.
function ringlet(c, col, x, y, len, w, lean = 0, sw = 0) {
  const n = max(2, Math.round(len / 4.8)), g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, sh(col, .3)); g.addColorStop(.45, col); g.addColorStop(1, sh(col, -.32));
  for (let i = n; i >= 0; i--) {
    const t = i / n, r = w / 2 * (1 - .42 * t * t), px = x + lean * t + sw * t * t * 1.5 + (i % 2 ? .9 : -.9), py = y + len * t;
    oval(c, px, py, r, 4.1 - t, -.42); c.fillStyle = g; c.fill(); c.strokeStyle = sh(col, -.6); c.lineWidth = 1.5; c.stroke();
    line(c, 'rgba(255,255,255,.3)', 1.3, [[px - r * .55, py + .4], [px - r * .1, py - 1.6, px + r * .35, py - 2]]);
  }
}
function hairBack(c, L, sw) {
  const h = L.hairCol, P = (x, y, w, q) => paint(c, sh(h, -.14), x, y, w, q);
  if (L.hair === 'long') { soft(c, [[-14, -92], [12, -90], [17, -66], [11 - sw, -42], [-4 - sw, -38], [-25 - sw, -40], [-25, -66]]); P(-24, -92, 40, 52); }
  if (L.hair === 'bob') { soft(c, [[-14, -92], [14, -90], [22, -66], [14, -54], [-20, -53], [-27, -68]]); P(-24, -92, 44, 40); }
  if (L.hair === 'ponytail') { soft(c, [[-16, -84], [-34 - sw, -84], [-41 - sw * 2, -60], [-32 - sw * 2.5, -42], [-27 - sw, -60]]); P(-40, -84, 24, 44); circ(c, -19, -80, 4); paint(c, '#ff84c4', -23, -84, 8, 8); }
  if (L.hair === 'buns') for (const x of [-16, 13]) { circ(c, x, -93, 9.5); P(x - 9, -102, 18, 18); }
  if (L.hair === 'curly') {
    soft(c, [[-20, -94], [0, -98], [20, -94], [31, -76], [24, -56], [-24, -54], [-35, -74]]); P(-34, -106, 60, 54);
    for (const [x, y, len, lean] of [[-13, -62, 25, -1], [15, -62, 21, 2], [-22, -72, 34, -4], [24, -74, 28, 3], [-29, -80, 34, -4]]) ringlet(c, sh(h, -.12), x, y, len, 11.5, lean, sw);
  }
}
function hairFront(c, L, sw = 0) {
  const h = L.hairCol, P = () => paint(c, h, -22, -95, 40, 32);
  if (L.hair === 'spiky') { poly(c, [[-21, -66], [-30, -80], [-20, -82], [-23, -97], [-9, -92], [-4, -106], [6, -94], [18, -102], [19, -87], [27, -84], [20, -72], [12, -80], [6, -75], [0, -82], [-7, -76], [-12, -78]]); return P(); }
  if (L.hair === 'curly') {
    const tight = L.hat === 'cap' || L.hat === 'beanie'; // a hat presses the crown flat
    if (!tight) for (let i = 0; i < 9; i++) { const a = PI * (1.04 + i * .115), x = cos(a) * 24, y = -84 + sin(a) * 19; oval(c, x, y, 7.6, 6.2, a + PI / 2 - .4); paint(c, h, x - 8, y - 7, 16, 14, 1.6); }
    c.beginPath(); c.moveTo(-25, -74); c.bezierCurveTo(-30, tight ? -92 : -98, -14, tight ? -97 : -104, 1, tight ? -97 : -104); c.bezierCurveTo(16, tight ? -97 : -104, 30, tight ? -90 : -94, 25, -77); c.quadraticCurveTo(18, -87, 6, -88); c.quadraticCurveTo(-10, -88, -25, -74); paint(c, h, -22, -104, 44, 32, tight ? 2 : 0);
    if (!tight) for (const [x, y, len, lean] of [[10, -102, 8, 7], [-1, -103, 8, 0], [-11, -101, 9, -6]]) ringlet(c, h, x, y, len, 11, lean, 0);
    for (const [x, y, len, w, lean] of [[24, -86, 26, 9, 2], [15, -93, 10, 10, 4], [5, -94, 11, 10.5, 2], [-6, -94, 13, 11, -2], [-15, -91, 19, 11, -5], [-23, -86, 38, 11.5, -2]]) ringlet(c, h, x, y, len, w, lean, sw * .5);
    return;
  }
  c.beginPath(); c.moveTo(-22, -64); c.bezierCurveTo(-28, -90, -10, -98, 2, -97); c.bezierCurveTo(16, -96, 24, -84, 21, -70);
  if (L.hair === 'short') { c.quadraticCurveTo(17, -82, 6, -82); c.quadraticCurveTo(-6, -80, -14, -84); c.quadraticCurveTo(-16, -74, -22, -64); }
  else { c.quadraticCurveTo(18, -82, 9, -86); c.quadraticCurveTo(4, -76, -8, -75); c.quadraticCurveTo(-16, -74, -18, -64); c.quadraticCurveTo(-20, -61, -22, -64); }
  P(); shine(c, -1, -72, 20.5, PI * 1.16, PI * 1.46, 3.2);
}
function drawHat(c, k) {
  if (k === 'cap') { c.beginPath(); c.arc(0, -79, 20, PI, 0); c.closePath(); paint(c, '#ff5f6d', -20, -99, 40, 20); soft(c, [[6, -83], [28, -84], [36, -77], [26, -74], [6, -76]]); paint(c, '#d63e58', 8, -84, 26, 10); circ(c, 0, -99, 2.6); paint(c, '#fff0d0', -3, -102, 6, 6); }
  if (k === 'beanie') { c.beginPath(); c.arc(0, -80, 20.5, PI, 0); c.closePath(); paint(c, '#2cbcb4', -20, -100, 40, 20); rr(c, -23, -85, 46, 10, 5); paint(c, '#f5efe6', -23, -85, 46, 10); circ(c, 0, -103, 6.5); paint(c, '#f5efe6', -6, -110, 13, 13); }
  if (k === 'crown') { poly(c, [[-15, -89], [-20, -110], [-8, -100], [0, -115], [8, -100], [20, -110], [15, -89]]); paint(c, '#ffc93a', -20, -115, 40, 26); for (const [x, y, q] of [[-20, -110, '#54a8ff'], [0, -115, '#ff5f6d'], [20, -110, '#54a8ff'], [0, -95, '#ff5f6d']]) { circ(c, x, y, 2.8); paint(c, q, x - 3, y - 3, 6, 6, 1); } }
  if (k === 'bow') ribbon(c, -7, -95, 1.05, '#ff5fa8');
  if (k === 'glasses') { for (const x of [-1, 15]) { rr(c, x - 8, -77, 15, 14, 6); c.strokeStyle = '#3c2f63'; c.lineWidth = 2.4; c.stroke(); c.fillStyle = 'rgba(190,230,255,.22)'; c.fill(); } }
}
function eye(c, x, y, r, iris, look = 1.4) {
  oval(c, x, y, r * .86, r * 1.12); fill(c, '#fff'); c.strokeStyle = '#2b1c46'; c.lineWidth = 1.5; c.stroke();
  oval(c, x + look, y + .6, r * .62, r * .84); const g = c.createLinearGradient(x, y - r, x, y + r); g.addColorStop(0, sh(iris, -.5)); g.addColorStop(1, sh(iris, .35)); c.fillStyle = g; c.fill();
  oval(c, x + look + .2, y + .6, r * .32, r * .46); fill(c, '#160d28'); circ(c, x + look - r * .2, y - r * .38, r * .24); fill(c, '#fff'); circ(c, x + look + r * .28, y + r * .4, r * .13); fill(c, 'rgba(255,255,255,.85)');
}
function face(c, L, mood, blink) {
  const d = '#2b1c46';
  if (mood === 'dizzy') {
    for (const x of [-1, 14]) { c.strokeStyle = d; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); for (let a = 0; a < 11; a += .5) c.lineTo(x + cos(a) * a * .55, -69 + sin(a) * a * .55); c.stroke(); }
    line(c, d, 2, [[1, -58], [13, -58]]); soft(c, [[5, -58], [12, -58], [12, -48], [6, -48]]); paint(c, '#ff7f9c', 5, -58, 7, 10, 1.4); return;
  }
  if (L.zombie) {
    circ(c, -2, -70, 8.6); fill(c, sh(L.skin, -.45)); circ(c, 14, -69, 6.6); fill(c, sh(L.skin, -.45));
    circ(c, -2, -70, 7); paint(c, '#fff3a0', -8, -77, 14, 14, 1.4); circ(c, 14, -69, 5); paint(c, '#ffe27a', 9, -74, 10, 10, 1.4);
    circ(c, 0, -69, 2.3); fill(c, d); circ(c, 14.6, -69, 1.7); fill(c, d);
    soft(c, [[-3, -58], [6, -61], [17, -57], [13, -51], [5, -50], [-1, -52]]); paint(c, '#5a1f4a', -3, -60, 20, 10, 1.6);
    for (const [x, y, q] of [[1, -58.5, 5], [10, -59, 4]]) { rr(c, x, y, 3.8, q, 1); fill(c, '#fff6d0'); } rr(c, 5, -54.5, 3.6, 4, 1); fill(c, '#fff6d0');
    line(c, d, 1.5, [[-19, -80], [-8, -86]]); for (const i of [0, 1, 2]) line(c, d, 1.3, [[-18 + i * 3.6, -84.5 - i * 1.9], [-15.6 + i * 3.6, -79.4 - i * 1.9]]);
    line(c, sh(L.skin, -.68), 3, [[-9, -80], [3, -77]]); line(c, sh(L.skin, -.68), 3, [[19, -78], [11, -76]]); return;
  }
  c.save(); c.globalAlpha *= .42; for (const x of [-8.5, 17]) { oval(c, x, -60.5, x < 0 ? 4.6 : 3, 3); fill(c, '#ff5a7a'); } c.restore();
  if (mood === 'happy' || blink) for (const x of [-1, 14]) line(c, d, 2.4, mood === 'happy' ? [[x - 4.5, -67], [x, -74, x + 4.5, -67]] : [[x - 4.5, -69], [x, -66.5, x + 4.5, -69]]);
  else { const big = mood === 'scared' ? 1.16 : 1; eye(c, -1, -69, 7.2 * big, L.eye || EYES[0], mood === 'scared' ? .5 : 1.4); eye(c, 14, -69, 6.6 * big, L.eye || EYES[0], mood === 'scared' ? 0 : 1.2); if (L.girl) { line(c, d, 1.8, [[-7, -73], [-10.5, -76]]); line(c, d, 1.8, [[-5, -76], [-7, -79.5]]); line(c, d, 1.7, [[19, -73], [22, -76]]); } }
  const b = sh(L.hairCol, -.4);
  if (mood === 'scared') { line(c, b, 2.4, [[-8, -79], [1, -82.5]]); line(c, b, 2.4, [[19, -79], [12, -82.5]]); oval(c, 7.5, -56, 4, 4.6 + sin(performance.now() / 60) * .5); paint(c, '#7a2545', 3, -60, 8, 9, 1.6); for (const [x, y] of [[-17, -78], [23, -74]]) { soft(c, [[x, y - 5], [x + 3, y + 2], [x, y + 4], [x - 3, y + 2]]); fill(c, '#9fe4ff'); } }
  else { line(c, b, 2.2, [[-6, -80], [-1, -82, 4, -80]]); line(c, b, 2.2, [[11, -80], [15, -82, 19, -79]]);
    if (mood === 'happy') { c.beginPath(); c.moveTo(1, -60.5); c.quadraticCurveTo(8, -58.5, 15, -60.5); c.quadraticCurveTo(13, -49, 8, -49); c.quadraticCurveTo(2, -49, 1, -60.5); paint(c, '#a32a52', 1, -60, 14, 11, 1.6); oval(c, 8, -52, 4, 2.4); fill(c, '#ff8ba6'); } else line(c, d, 2, [[3, -58.5], [8, -54.5, 13, -58.8]]); }
  line(c, sh(L.skin, -.35), 1.8, [[7, -65], [9.4, -63, 7, -62]]);
}
function drawPerson(c, L, p, held) {
  const z = L.zombie, sw = p.sway || 0, shoe = z ? '#5a4a66' : L.shoe || '#6a4bd0';
  c.save(); c.translate((p.dx || 0) + (p.shake || 0), (p.dy || 0) - (p.bob || 0)); if (p.rot) c.rotate(p.rot); const now = performance.now() / 1000; if (L.wings) drawWings(c, L, now); if (L.animal) drawTail(c, L, now);
  limb(c, -5, -47, p.la, 11.5, 7, L.top, L.skin); limb(c, -5.5, -25, p.ll, 10.5, 8.6, L.bottom, shoe, true); limb(c, 5.5, -25, p.rl, 10.5, 8.6, L.bottom, shoe, true);
  if (L.dress) soft(c, [[-8, -53], [8, -53], [12, -40], [21 + sw, -18], [8 + sw, -15], [-8 + sw, -15], [-21 + sw, -18], [-12, -40]]); else soft(c, [[-10, -54], [10, -54], [14, -42], [13, -22], [-13, -22], [-14, -42]]);
  paint(c, L.top, -14, -53, 28, 32);
  if (z) { for (const x of [-9, -2, 5]) { poly(c, [[x, -21], [x + 3.5, -30], [x + 7, -21]]); fill(c, sh(L.skin, -.2)); } line(c, sh(L.top, -.6), 1.6, [[3, -46], [9, -36]]); rr(c, -9, -42, 8, 8, 1); paint(c, sh(L.top, .3), -9, -42, 8, 8, 1.2); }
  else { if (!L.dress) { line(c, sh(L.top, .5), 2, [[-10, -28], [0, -26, 10, -28]]); star(c, 2, -37, 6, 0); fill(c, sh(L.top, .6)); } else { line(c, sh(L.top, .55), 2, [[-17 + sw, -20], [0 + sw, -15, 17 + sw, -20]]); line(c, sh(L.top, -.4), 2.4, [[-9, -40], [0, -37, 9, -40]]); } line(c, '#fff4e0', 3, [[-6, -50], [1, -46, 8, -50]]); }
  if (L.armour) drawArmour(c, L.armour);
  c.save(); c.translate(0, -52); c.rotate(p.tilt || 0); c.translate(0, 52);
  if (L.animal) animalHead(c, L, p.mood || 'ok', p.blink); else { hairBack(c, L, sw); if (L.elf) elfEar(c, L);
  if (!L.elf) for (const x of z ? [-21] : [-20]) { circ(c, x, -66, 5); paint(c, L.skin, x - 5, -71, 10, 10, 1.8); }
  if (z) soft(c, [[-14, -94], [8, -95], [23, -82], [20, -60], [12, -48], [-6, -48], [-22, -58], [-25, -80]]); else soft(c, [[-13, -95], [13, -95], [25, -78], [20, -55], [6, -48], [-8, -49], [-22, -56], [-26, -78]]);
  const g = c.createRadialGradient(-6, -82, 3, 0, -70, 32); g.addColorStop(0, sh(L.skin, .28)); g.addColorStop(.55, L.skin); g.addColorStop(1, sh(L.skin, -.3)); c.fillStyle = g; c.fill(); c.strokeStyle = sh(L.skin, -.66); c.lineWidth = 2; c.stroke();
  if (z) for (const [x, y, r] of [[-15, -62, 3.4], [18, -85, 2.6], [-10, -90, 2.2]]) { circ(c, x, y, r); fill(c, sh(L.skin, -.25)); }
  face(c, L, p.mood || 'ok', p.blink);
  if (L.hair !== 'none') { if (z) c.globalAlpha *= .98; hairFront(c, L, sw); } if (L.beard) beard(c, L.beard); }
  if (L.armour && L.armour !== 'padded') drawHelmet(c, L.armour); else if (L.hat) { drawHat(c, L.hat); drawFolkHat(c, L.hat); } if (L.king) { drawHat(c, 'crown'); }
  c.restore();
  if (held) { c.save(); c.translate(6 + sin(p.ra[0]) * 11.5 + sin(p.ra[1]) * 11.5, -47 + cos(p.ra[0]) * 11.5 + cos(p.ra[1]) * 11.5); held(c); c.restore(); }
  limb(c, 6, -47, p.ra, p.reach || 11.5, 7, L.top, L.skin); c.restore();
}
function makeLook(seed, girl) {
  const r = rng(seed);
  return { girl, skin: from(SKINS, r), hair: from(girl ? ['bob', 'long', 'ponytail', 'buns', 'curly'] : ['short', 'spiky', 'curly', 'short'], r), hairCol: from(HAIR_COLS, r), top: from(CLOTHES, r), bottom: from(['#4c4a6e', '#4d6db5', '#7a5a48', '#3f7f86'], r), eye: from(EYES, r), shoe: from(CLOTHES, r), hat: r() > .7 ? from(['cap', 'beanie', 'glasses'], r) : 'none', dress: girl && r() > .4 };
}
function zombieLook(seed, king) {
  const r = rng(seed + 400);
  return { zombie: true, king, skin: king ? '#a7e052' : from(['#94d06a', '#74c792', '#b3cf5a', '#86b5c9', '#a796d6'], r), hair: king ? 'none' : from(['short', 'spiky', 'none', 'curly', 'bob', 'none'], r), hairCol: from(['#4b3a5e', '#6d4a3a', '#59687a', '#c25a48'], r), top: king ? '#8a3fc4' : from(['#b3608c', '#6f64b8', '#c98548', '#4f8fae', '#c9b98f', '#b84f52'], r), bottom: from(['#4e4570', '#655447', '#3e566e'], r), hat: king ? 'none' : from(['none', 'none', 'none', 'cap', 'beanie', 'bow'], r), dress: !king && r() > .8 };
}

/* ---------- weapons ---------- */
function drawWeapon(c, k) {
  if (k === 'knife') { c.rotate(.25); soft(c, [[4, -3], [30, -5], [40, 3], [26, 6], [4, 5]]); paint(c, '#dfe9ff', 4, -5, 36, 11, 1.8); line(c, '#fff', 1.6, [[8, -1], [30, -1]]); rr(c, -9, -4, 14, 9, 3); paint(c, '#a5552f', -9, -4, 14, 9); rr(c, 3, -7, 4, 15, 2); paint(c, '#ffc93a', 3, -7, 4, 15, 1.4); }
  if (k === 'slinger') { rr(c, -4, -9, 28, 14, 6); paint(c, '#7a5cff', -4, -9, 28, 14); rr(c, 20, -11, 9, 18, 4); paint(c, '#ffc93a', 20, -11, 9, 18); star(c, 9, -2, 6); fill(c, '#fff3a0'); }
  if (k === 'hammer') { c.rotate(.35); rr(c, -3, -44, 7, 52, 3); paint(c, '#a5552f', -3, -44, 7, 52); rr(c, -20, -66, 42, 27, 8); paint(c, '#ff6fae', -20, -66, 42, 27); for (const [i, q] of ['#ffd04a', '#58c96f', '#4d8dff'].entries()) { c.fillStyle = q; c.fillRect(-11 + i * 9, -65, 6, 25); } }
  if (k === 'pan') { rr(c, -9, -4, 32, 8, 4); paint(c, '#a5552f', -9, -4, 32, 8, 1.8); circ(c, 38, 0, 18); paint(c, '#5b6480', 20, -18, 36, 36, 2.4); circ(c, 38, 0, 12); fill(c, '#3e4560'); shine(c, 38, 0, 15, PI * 1.1, PI * 1.5, 2.6); }
  if (k === 'sword') { poly(c, [[6, -5], [54, -4], [66, 1], [54, 6], [6, 6]]); paint(c, '#d4e4ff', 6, -5, 60, 11, 2); line(c, '#fff', 1.8, [[12, 0], [54, 0]]); rr(c, -12, -4, 16, 9, 4); paint(c, '#5a3fb8', -12, -4, 16, 9, 1.6); rr(c, 3, -13, 6, 27, 3); paint(c, '#ffc93a', 3, -13, 6, 27, 1.8); circ(c, -13, .5, 4.5); paint(c, '#ff5f8f', -18, -4, 9, 9, 1.4); }
  if (k === 'bubbles') { rr(c, -4, 2, 9, 14, 3); paint(c, '#ff9a4a', -4, 2, 9, 14, 1.8); rr(c, -7, -11, 32, 16, 7); paint(c, '#2cbcb4', -7, -11, 32, 16); rr(c, 1, -23, 14, 13, 5); paint(c, '#9fe8ff', 1, -23, 14, 13, 1.8); c.strokeStyle = '#ff84c4'; c.lineWidth = 4; oval(c, 31, -3, 5, 10); c.stroke(); }
  if (k === 'boomerang') drawBoomerang(c, 14, -4);
  if (k === 'wand') { line(c, '#3a2170', 8, [[-8, 2], [34, -2]]); line(c, '#8f6bff', 5, [[-8, 2], [34, -2]]); for (const [i, q] of ['#ff5f6d', '#ffd04a', '#58c96f'].entries()) line(c, q, 5, [[4 + i * 8, 1 - i], [8 + i * 8, .4 - i]]); star(c, 42, -3, 14); paint(c, '#ffe27a', 28, -17, 28, 28, 1.8); }
}
function drawBoomerang(c, x = 0, y = 0) { soft(c, [[x - 20, y + 12], [x - 14, y - 8], [x, y - 18], [x + 14, y - 8], [x + 20, y + 12], [x + 11, y + 12], [x, y - 3], [x - 11, y + 12]]); paint(c, '#ff9a4a', x - 20, y - 18, 40, 30, 2.2); for (const k of [-1, 1]) line(c, '#fff3a0', 3, [[x + k * 13, y + 1], [x + k * 17, y - 2]]); }
function drawBubble(c, r) { circ(c, 0, 0, r); c.fillStyle = 'rgba(150,230,255,.34)'; c.fill(); c.strokeStyle = '#d8f8ff'; c.lineWidth = max(1.6, r * .06); c.stroke(); shine(c, 0, 0, r * .74, PI * 1.1, PI * 1.45, max(2, r * .1)); }

/* ---------- pets: each one brings its own weapon ---------- */
const PETS = {
  bunny: { name: 'Bunny', weapon: 'a gigantic sharp carrot' }, cat: { name: 'Cat', weapon: 'a magic wand' }, dog: { name: 'Dog', weapon: 'a bone it throws' },
  horse: { name: 'Horse', weapon: 'golden horseshoes' }, seal: { name: 'Seal pup', weapon: 'a gigantic fish' },
};
function drawBone(c, s = 1) { c.save(); c.scale(s, s); for (const [x, y] of [[-13, -4], [-13, 4], [13, -4], [13, 4]]) { circ(c, x, y, 5.4); paint(c, '#fff3da', x - 5, y - 5, 10, 10); } rr(c, -13, -4, 26, 8, 3); fill(c, '#fbe8c8'); line(c, '#fff', 2, [[-11, -2], [11, -2]]); c.restore(); }
function drawShoe(c) { c.lineCap = 'round'; for (const [w, q] of [[9, '#7d4a10'], [5.5, '#ffc93a']]) { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); c.arc(0, 0, 9, .8, PI * 2 - .8); c.stroke(); } }
function bigCarrot(c) { // points right
  soft(c, [[-34, -13], [-10, -17], [30, -9], [78, 0], [78, 0], [30, 9], [-10, 17], [-34, 13], [-42, 0]]); paint(c, '#ff8a2b', -40, -16, 110, 32, 2.4);
  for (const [x, h] of [[-18, 8], [2, 10], [22, 6], [40, 4]]) line(c, '#c95a12', 2, [[x, -h], [x + 4, 0, x + 1, h * .4]]); line(c, 'rgba(255,255,255,.55)', 3, [[-26, -9], [22, -6]]);
  for (const a of [-.55, 0, .55]) { c.save(); c.translate(-38, 0); c.rotate(PI + a); oval(c, 15, 0, 17, 6); paint(c, '#4fbf5b', 0, -6, 32, 12); c.restore(); }
}
function bigFish(c) { // held by the tail, head to the right
  poly(c, [[-4, 0], [-26, -17], [-18, 0], [-26, 17]]); paint(c, '#3f8fd6', -26, -17, 24, 34); soft(c, [[-8, -6], [22, -27], [62, -22], [82, 0], [62, 21], [22, 24], [-8, 6]]); paint(c, '#58b7f0', -6, -26, 86, 50, 2.4);
  soft(c, [[4, 8], [30, 20], [62, 17], [74, 6], [40, 10]]); fill(c, 'rgba(255,255,255,.55)'); c.strokeStyle = 'rgba(20,60,130,.4)'; c.lineWidth = 1.6; for (let i = 0; i < 4; i++) for (const y of [-9, 1]) { c.beginPath(); c.arc(16 + i * 10, y, 6, -1.2, 1.2); c.stroke(); }
  poly(c, [[26, -23], [40, -38], [48, -22]]); paint(c, '#3f8fd6', 26, -36, 22, 16); eye(c, 64, -5, 6, '#2b1c46', 1); line(c, '#1d3b73', 2.2, [[70, 9], [76, 7, 79, 3]]);
}
// atk runs from 1 to 0 while the pet attacks.
function drawPet(c, kind, ph, moving, mood, atk = 0, t = 0) {
  const s = moving ? sin(ph) : 0, hop = moving ? abs(sin(ph)) : 0, br = sin(t * 2.6) * .8, hit = sin(atk * PI), happy = mood === 'happy';
  const E = (x, y, r, col) => (mood === 'dizzy' ? line(c, '#2b1c46', 2, [[x - 4, y], [x, y + 3, x + 4, y]]) : happy || t % 4 > 3.86 ? line(c, '#2b1c46', 2.2, [[x - 4, y + 1], [x, y - 5, x + 4, y + 1]]) : eye(c, x, y, r, col, 1));
  const cheek = (x, y) => { c.save(); c.globalAlpha *= .6; oval(c, x, y, 5, 3.4); fill(c, '#ff7f9c'); c.restore(); };
  const leg = (x, k, w, h, col, foot) => { c.save(); c.translate(x, -h); c.rotate(k * .5); rr(c, -w / 2, -2, w, h + 2, w / 2); paint(c, col, -w / 2, -2, w, h); if (foot) { rr(c, -w / 2 - .5, h - 5, w + 3, 6, 3); paint(c, foot, -w / 2, h - 5, w + 2, 6, 1.6); } c.restore(); };
  c.save();
  if (kind === 'bunny') {
    const W = '#fbf7f4';
    c.save(); c.translate(-12 + hit * 46, -44 - hop * 6 + br - hit * -14); c.rotate(-.95 + hit * .95); bigCarrot(c); c.restore();
    c.translate(0, -hop * 13); circ(c, -15, -15, 8); paint(c, W, -23, -23, 16, 16);
    for (const x of [-7, 7]) { oval(c, x + s * 3, -3, 9, 5); paint(c, W, x - 9, -8, 18, 10); }
    soft(c, [[-10, -36], [10, -36], [16, -14], [10, -2], [-10, -2], [-16, -14]]); paint(c, W, -15, -36, 30, 34); oval(c, 3, -15, 8, 10); fill(c, '#fff');
    for (const [x, a] of [[-6, -.22 - hop * .4], [7, .1 - hop * .4]]) { c.save(); c.translate(x, -60); c.rotate(a + sin(t * 2 + x) * .04); oval(c, 0, -17, 6.6, 20); paint(c, W, -6, -37, 13, 40); oval(c, .5, -16, 3.2, 14); fill(c, '#ffb3c6'); c.restore(); }
    soft(c, [[-13, -68], [13, -68], [23, -51], [15, -35], [-15, -35], [-23, -51]]); paint(c, W, -20, -67, 40, 32); E(-3, -52, 6, '#7a3a5a'); E(12, -52, 5.6, '#7a3a5a'); cheek(-10, -44); cheek(17, -44);
    soft(c, [[3, -47], [8, -47], [5.5, -43]]); fill(c, '#ff7f9c'); line(c, '#2b1c46', 1.6, [[1, -41], [3.5, -39, 5.5, -42], [8, -39, 10, -41]]);
    c.save(); c.translate(15, -23); c.rotate(-.9); c.scale(.34, .34); bigCarrot(c); c.restore(); for (const x of [6, 17]) { circ(c, x, -23, 4.8); paint(c, W, x - 5, -28, 10, 10, 1.8); }
  } else if (kind === 'cat') {
    const G = '#9aa0b4', W = '#fbf7f4'; c.translate(0, -hop * 4);
    line(c, sh(G, -.68), 11, [[-10, -12], [-32, -8 + s * 3, -27, -36 + sin(t * 2) * 4]]); line(c, G, 7.5, [[-10, -12], [-32, -8 + s * 3, -27, -36 + sin(t * 2) * 4]]); circ(c, -27, -36 + sin(t * 2) * 4, 4.4); fill(c, W);
    leg(-6, s, 9, 15, G, W); leg(6, -s, 9, 15, G, W); soft(c, [[-9, -40], [10, -40], [15, -18], [9, -8], [-10, -8], [-15, -18]]); paint(c, G, -14, -40, 28, 32); oval(c, 3, -21, 7.5, 11); fill(c, W);
    for (const [x, k] of [[-13, -1], [13, 1]]) { poly(c, [[x - 8, -64], [x + k * 4, -82], [x + 8, -62]]); paint(c, G, x - 8, -80, 16, 18); poly(c, [[x - 4, -65], [x + k * 3, -76], [x + 4, -64]]); fill(c, '#ffb3c6'); }
    soft(c, [[-14, -72], [14, -72], [25, -54], [16, -38], [-15, -38], [-25, -54]]); paint(c, G, -22, -71, 44, 33); soft(c, [[0, -62], [6, -66], [11, -58], [18, -48], [10, -39], [-2, -39], [-6, -48]]); fill(c, W);
    E(-5, -55, 6.2, '#3fa566'); E(13, -55, 5.8, '#3fa566'); soft(c, [[3, -49], [8, -49], [5.5, -45.5]]); fill(c, '#ff7f9c'); line(c, '#2b1c46', 1.6, [[1, -43], [3.5, -41, 5.5, -44], [8, -41, 10, -43]]); for (const y of [-47, -43]) { line(c, 'rgba(255,255,255,.8)', 1.2, [[-9, y], [-22, y - 2]]); line(c, 'rgba(255,255,255,.8)', 1.2, [[18, y], [30, y - 2]]); }
    c.save(); c.translate(1, -70); c.rotate(-.12); oval(c, 0, 0, 18, 5); paint(c, '#372a5c', -18, -5, 36, 10); rr(c, -11, -25, 22, 25, [3, 3, 1, 1]); paint(c, '#43336f', -11, -25, 22, 25); c.fillStyle = '#ff5f8f'; c.fillRect(-11, -8, 22, 5); line(c, 'rgba(255,255,255,.4)', 2.2, [[-7, -21], [-7, -10]]); c.restore(); ribbon(c, 3, -36, .72, '#ff5f8f');
    c.save(); c.translate(17, -27); c.rotate(.5 - hit * 1.1); line(c, '#1b1430', 5.5, [[0, 4], [0, -26]]); line(c, '#5b4a92', 2.6, [[0, 3], [0, -25]]); line(c, '#fff', 4, [[0, -23], [0, -27]]); star(c, 0, -33, 8 + hit * 4, t * 2); paint(c, '#ffe27a', -8, -41, 16, 16, 1.4); circ(c, 0, 2, 5); paint(c, W, -5, -3, 10, 10, 1.8); c.restore();
  } else if (kind === 'dog') {
    const B = '#a8683a', M = '#f0cfa4'; c.translate(hit * 8, -hop * 5);
    c.save(); c.translate(-20, -30); c.rotate(-.6 + sin(t * 14) * .4); soft(c, [[0, 4], [-4, -6], [-10, -19], [-3, -21], [5, -6]]); paint(c, B, -9, -20, 14, 24); c.restore();
    leg(-14, -s, 9, 16, sh(B, -.18), M); leg(12, s, 9, 16, sh(B, -.18), M); soft(c, [[-20, -36], [6, -38], [20, -34], [20, -14], [4, -12], [-20, -12], [-25, -24]]); paint(c, B, -22, -37, 42, 25); leg(-17, s, 9, 16, B, M); leg(9, -s, 9, 16, B, M);
    soft(c, [[2, -64], [22, -66], [32, -50], [24, -34], [6, -34], [-3, -48]]); paint(c, B, 0, -65, 32, 32); soft(c, [[16, -50], [30, -52], [40, -44], [36, -35], [20, -34], [14, -42]]); paint(c, M, 14, -51, 26, 17); soft(c, [[34, -51], [42, -50], [40, -44], [35, -44]]); fill(c, '#2b1c46'); circ(c, 37, -49, 1.2); fill(c, '#fff');
    soft(c, [[1, -64], [8, -60], [5, -36], [-6, -32], [-9, -46]]); paint(c, sh(B, -.25), -8, -63, 15, 30); oval(c, 20, -56, 7.5, 8.5); fill(c, M); E(20, -55, 5.6, '#5a3a24'); line(c, '#2b1c46', 1.7, [[24, -38], [30, -36, 35, -40]]); ribbon(c, 8, -31, .85, '#4d8dff'); if (atk < .1) { c.save(); c.translate(32, -36); c.rotate(-.12); drawBone(c, .95); c.restore(); }
  } else if (kind === 'horse') {
    const B = '#d99a63', M = '#8a6cff', F = '#6a4a86'; c.translate(0, -hop * 6); c.rotate(-hit * .32);
    for (const [i, q] of [M, '#ff84c4', '#ffd04a'].entries()) line(c, q, 6, [[-25, -40], [-44 - i * 2, -36 + i * 5 + s * 3, -37 + i * 3, -10 + i * 3]]);
    leg(-16, -s, 9, 26, sh(B, -.2), F); leg(14, s - hit * 2.4, 9, 26, sh(B, -.2), F); soft(c, [[-24, -48], [4, -48], [24, -50], [22, -26], [2, -22], [-24, -22], [-29, -36]]); paint(c, B, -26, -48, 48, 27); leg(-20, s, 9.5, 26, B, F); leg(10, -s - hit * 2.8, 9.5, 26, B, F);
    soft(c, [[6, -46], [14, -72], [28, -74], [30, -54], [24, -36]]); paint(c, B, 8, -74, 22, 36); poly(c, [[17, -78], [20, -92], [27, -78]]); paint(c, B, 17, -92, 10, 14); soft(c, [[14, -80], [32, -82], [50, -66], [52, -54], [40, -51], [26, -58], [14, -62]]); paint(c, B, 14, -81, 36, 28); soft(c, [[40, -66], [51, -64], [53, -53], [40, -51]]); fill(c, '#f7dcc0'); circ(c, 48, -60, 1.4); fill(c, F); E(29, -69, 5.6, '#5a3a24'); cheek(35, -59); line(c, '#2b1c46', 1.6, [[41, -54], [46, -53]]);
    for (const [i, q] of [M, '#ff84c4', '#ffd04a', M].entries()) { soft(c, [[21 - i * 4, -86 + i * 10], [10 - i * 4, -82 + i * 10], [2 - i * 2 - s * 2, -62 + i * 9], [15 - i * 3, -70 + i * 9]]); paint(c, q, 2, -86, 20, 40, 1.4); } star(c, 34, -78, 4); fill(c, '#fff');
  } else {
    const W = '#eef3fb', D = '#a9bcd6';
    c.save(); c.translate(-6, -26); c.rotate(-1.9 + hit * 2.4); bigFish(c); c.restore();
    c.translate(0, -hop * 6); c.rotate(s * .05); soft(c, [[-26, -10], [-44, -18], [-41, -5], [-46, 2], [-26, -2]]); paint(c, D, -45, -17, 22, 19); soft(c, [[-32, -8], [-12, -26], [4, -36], [24, -34], [27, -12], [14, 0], [-14, 0], [-32, -2]]); paint(c, W, -30, -36, 56, 36); for (const [x, y] of [[-16, -13], [-8, -20], [-20, -7]]) { oval(c, x, y, 3, 2); fill(c, D); }
    soft(c, [[-4, -64], [22, -65], [36, -48], [28, -30], [2, -30], [-10, -46]]); paint(c, W, -7, -64, 42, 34); soft(c, [[10, -46], [24, -48], [32, -40], [24, -32], [10, -33]]); fill(c, '#fff'); E(6, -48, 7.4, '#2b1c46'); E(25, -48, 6.8, '#2b1c46'); cheek(-1, -39); cheek(31, -39); soft(c, [[14, -43], [21, -43], [17.5, -38]]); fill(c, '#2b1c46'); line(c, '#2b1c46', 1.6, [[13, -36], [15.5, -34, 17.5, -37], [20, -34, 22, -36]]);
    for (const y of [-40, -37]) { line(c, '#8795b5', 1.1, [[9, y], [-1, y + 2]]); line(c, '#8795b5', 1.1, [[26, y], [36, y + 2]]); } ribbon(c, 4, -64, 1, '#ff5fa8'); oval(c, 14, -3, 14, 5.4, .3 + s * .3); paint(c, D, 0, -8, 28, 11);
  }
  c.restore();
}

/* ---------- monsters (chapter two) ---------- */
const MONSTER_COLS = { blob: ['#4fd6b0', '#ff84c4', '#8fd84a'], furry: ['#7a6cff', '#ff9a4a', '#4db8e8'], slime: ['#8fd84a'], bat: ['#9a5ce0', '#e0588f', '#5a78e0'], beast: ['#b0408f'] };
// how: '' while walking, 'wind' before it strikes, 'stun' when hit, 'ko' when beaten.
function drawMonster(c, kind, col, ph, t, how = '') {
  if (kind === 'wizard') return drawWizard(c, ph, t, how); const up = how === 'wind' ? 1 : 0, d = '#2b1c46';
  const E = (x, y, r, iris) => { if (how === 'ko' || how === 'stun') { for (const k of [-1, 1]) line(c, d, 2.6, [[x - r * .6, y - r * .6 * k], [x + r * .6, y + r * .6 * k]]); } else { circ(c, x, y, r * 1.18); fill(c, sh(col, -.4)); eye(c, x, y, r, iris, r * .22); } };
  const fang = (x, y, h, w = 4) => { poly(c, [[x - w, y], [x + w, y], [x, y + h]]); fill(c, '#fff6d0'); };
  c.save();
  if (kind === 'blob' || kind === 'slime') {
    const q = sin(ph * 2) * .09; c.scale(1 + q, 1 - q); if (kind === 'slime') { c.save(); c.translate(0, 21); drawHat(c, 'crown'); c.restore(); }
    for (const [x, a] of [[-12, -.3], [14, .3]]) { line(c, sh(col, -.6), 7, [[x, -64], [x + a * 20, -84, x + a * 44 + sin(t * 5 + x) * 3, -90]]); line(c, col, 4, [[x, -64], [x + a * 20, -84, x + a * 44 + sin(t * 5 + x) * 3, -90]]); circ(c, x + a * 44 + sin(t * 5 + x) * 3, -91, 5.5); paint(c, '#ffe27a', x + a * 44 - 5, -96, 11, 11, 1.6); }
    for (const k of [-1, 1]) { const P = [[k * 24, -34], [k * 40, -34 - up * 20, k * 42, -22 - up * 44]]; line(c, sh(col, -.65), 14, P); line(c, col, 10, P); }
    soft(c, [[-34, 4], [-38, -28], [-24, -66], [0, -78], [24, -66], [38, -28], [34, 4], [18, -2], [6, 6], [-8, -2], [-20, 6]]); paint(c, col, -34, -74, 68, 76, 2.4);
    for (const [x, y, r] of [[-20, -20, 5], [-24, -36, 3], [24, -14, 4], [-14, -62, 4]]) { oval(c, x, y, r * 1.3, r); fill(c, sh(col, -.24)); } soft(c, [[-26, -42], [-18, -62], [-6, -68], [-14, -50]]); fill(c, 'rgba(255,255,255,.4)');
    E(7, -45, 14, '#e45b3c'); soft(c, [[-12, -24], [8, -27], [28, -23], [20, -8], [6, -5], [-6, -9]]); paint(c, '#5a1f4a', -10, -26, 36, 20, 1.8); fang(-1, -24, 9); fang(17, -24, 9);
  } else if (kind === 'bat') {
    const f = sin(t * 13) * .55 + (up ? -.5 : 0);
    for (const k of [-1, 1]) { c.save(); c.translate(k * 12, -46); c.scale(k, 1); c.rotate(-f * .8 - .15); c.beginPath(); c.moveTo(0, -8); c.quadraticCurveTo(24, -36, 56, -26); c.quadraticCurveTo(48, -14, 50, 2); c.quadraticCurveTo(38, -6, 33, 10); c.quadraticCurveTo(22, 0, 16, 14); c.quadraticCurveTo(8, 4, 0, 10); c.closePath(); paint(c, sh(col, -.2), 0, -32, 54, 44); for (const [x, y] of [[50, 2], [33, 10], [16, 14]]) line(c, sh(col, -.55), 1.8, [[4, -6], [x * .6, -14, x, y]]); c.restore(); }
    for (const k of [-1, 1]) { poly(c, [[k * 5, -62], [k * 17, -88], [k * 21, -56]]); paint(c, col, k * 5 - 8, -86, 24, 30); poly(c, [[k * 9, -64], [k * 16, -79], [k * 17, -60]]); fill(c, '#ffb3c6'); oval(c, k * 8, -21, 6, 4); paint(c, '#ffc93a', k * 8 - 6, -25, 12, 8, 1.6); }
    circ(c, 0, -46, 24); paint(c, col, -24, -70, 48, 48, 2.4); oval(c, 4, -36, 13, 11); fill(c, sh(col, .35)); E(-4, -52, 8, '#ffb03a'); E(14, -52, 7.4, '#ffb03a'); line(c, d, 2.2, [[-3, -38], [5, -34, 15, -39]]); fang(1, -37, 9, 3); fang(10, -37, 9, 3);
  } else {
    const big = kind === 'beast', s = sin(ph) * 5;
    for (const [x, k] of [[-13, 1], [13, -1]]) { oval(c, x + s * k, -5, 13, 7); paint(c, sh(col, -.2), x - 13 + s * k, -12, 26, 14); for (const q of [4, 9]) { oval(c, x + q + s * k, -2, 3, 2.4); fill(c, '#fff6d0'); } }
    for (const k of [-1, 1]) { const P = [[k * 24, -50], [k * 44, -44 - up * 26, k * (40 + s * .4), -20 - up * 58]]; line(c, sh(col, -.65), 17, P); line(c, sh(col, -.08), 13, P); const [, , x, y] = P[1]; for (const q of [-5, 0, 5]) { poly(c, [[x + q - 2, y], [x + q + 2, y], [x + q, y + (up ? -12 : 12)]]); fill(c, '#fff6d0'); } }
    for (const k of [-1, 1]) { soft(c, [[k * 10, -82], [k * 26, -90], [k * 30, -112], [k * 38, -96], [k * 30, -76]]); paint(c, '#fff0c8', k * 10 - 14, -112, 34, 36); }
    c.beginPath(); for (let i = 0; i < 44; i++) { const a = i / 44 * TAU, r = (i % 2 ? .87 : 1.02) + sin(i * 5.3) * .03; c.lineTo(sin(a) * 33 * r, -47 - cos(a) * 44 * r); } c.closePath(); paint(c, col, -32, -90, 64, 86, 2.4);
    for (let i = 0; i < 9; i++) { const x = -22 + (i * 17) % 46, y = -14 - (i * 23) % 60; line(c, sh(col, i % 2 ? .28 : -.3), 2, [[x, y], [x + 3, y + 5]]); } oval(c, 6, -24, 17, 15); fill(c, sh(col, .38));
    if (big) { E(-7, -62, 8, '#d23a5a'); E(8, -72, 9, '#d23a5a'); E(22, -61, 7.4, '#d23a5a'); } else { E(-3, -64, 9, '#3fa566'); E(17, -63, 8, '#3fa566'); }
    soft(c, [[-12, -48], [6, -51], [27, -47], [20, -32], [6, -29], [-6, -33]]); paint(c, '#5a1f4a', -10, -50, 36, 20, 1.8); for (const x of [-4, 6, 16]) fang(x, -48.5, 8, 3.4); fang(1, -32, -7, 3); fang(12, -32, -7, 3); if (big) drawHat(c, 'crown');
  }
  c.restore();
}
