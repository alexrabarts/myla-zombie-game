// Everything that draws. No game state lives here: callers pass in what to show.
// World convention: y = 0 is the ground and up is negative. Figures face right.
const INK = '#2a1836';
const TAU = Math.PI * 2;

function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, TAU); }
function oval(c, x, y, a, b, rot = 0) { c.beginPath(); c.ellipse(x, y, a, b, rot, 0, TAU); }
function poly(c, pts) { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); }
function ink(c, fill, lw = 3) {
  c.fillStyle = fill; c.fill();
  c.strokeStyle = INK; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke();
}
function rand(seed) { const v = Math.sin(seed * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); }
function pick(list, seed) { return list[Math.floor(rand(seed) * list.length)]; }

const SKINS = ['#ffe0c7', '#f6c49a', '#dc9f6c', '#b27445', '#80502f', '#573420'];
const HAIR_COLS = ['#33222b', '#6e4024', '#b5652d', '#f3c14b', '#e2573d', '#e9e4ee', '#ff7fb6', '#4aa8ff', '#7ad06d'];
const CLOTHES = ['#ff5d5d', '#ff9f43', '#ffd23f', '#5ec962', '#2bb9b0', '#4a8cff', '#9b6bff', '#ff7fc0', '#f7f3ea', '#4b4560'];
const HAIRS = ['short', 'long', 'bun', 'spiky', 'curly', 'ponytail', 'bald'];
const HATS = ['none', 'cap', 'beanie', 'crown', 'bow', 'party', 'glasses'];

/* ---------- people ---------- */

// Limb angles: 0 hangs straight down, positive swings forward.
function limb(c, x, y, [a, b], len, w, col, tip, foot) {
  const x1 = x + Math.sin(a) * len, y1 = y + Math.cos(a) * len;
  const x2 = x1 + Math.sin(b) * len, y2 = y1 + Math.cos(b) * len;
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (const [sw, sc] of [[w + 5, INK], [w, col]]) {
    c.strokeStyle = sc; c.lineWidth = sw;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  }
  if (foot) oval(c, x2 + Math.cos(b) * 3, y2 - Math.sin(b) * 3, 7.5, 4.8, -b); else circ(c, x2, y2, 4.6);
  ink(c, tip, 2.5);
}

const walkPose = (ph, k = 1) => ({
  la: [Math.sin(ph) * .8 * k, Math.sin(ph) * .8 * k + .5], ra: [-Math.sin(ph) * .8 * k, -Math.sin(ph) * .8 * k + .5],
  ll: [-Math.sin(ph) * .8 * k, -Math.sin(ph) * .8 * k - .35 * k], rl: [Math.sin(ph) * .8 * k, Math.sin(ph) * .8 * k - .35 * k],
  bob: Math.abs(Math.cos(ph)) * 3 * k,
});
const idlePose = t => ({ la: [-.25, .1], ra: [.2, .45], ll: [-.1, -.1], rl: [.12, .1], bob: Math.sin(t * 3) * 1.2 });
const jumpPose = () => ({ la: [-2.3, -2.6], ra: [2.2, 2.5], ll: [-.6, -1.1], rl: [.9, -.2], bob: 0 });
const scaredPose = t => ({ la: [-2.4, -3.3], ra: [1.9, 3.2], ll: [.15, -.25], rl: [-.1, -.3], bob: Math.sin(t * 42) * 1, shake: Math.sin(t * 47) * 1.4, mood: 'scared' });
const cheerPose = t => ({ la: [-2.6 + Math.sin(t * 9) * .3, -2.8], ra: [2.6 + Math.sin(t * 9) * .3, 2.8], ll: [-.2, -.1], rl: [.2, .1], bob: Math.abs(Math.sin(t * 7)) * 7, mood: 'happy' });
const zombiePose = (ph, t) => ({
  la: [1.35 + Math.sin(t * 3) * .12, 1.6], ra: [1.6 + Math.cos(t * 2.6) * .14, 1.4],
  ll: [-Math.sin(ph) * .5, -Math.sin(ph) * .5 - .2], rl: [Math.sin(ph) * .5, Math.sin(ph) * .5 - .1],
  bob: Math.abs(Math.sin(ph)) * 2, tilt: Math.sin(t * 2) * .16, mood: 'zombie',
});
const dancePose = t => ({ la: [Math.sin(t * 8) * 2.6, Math.sin(t * 8) * 3], ra: [-Math.sin(t * 8) * 2.6, -Math.sin(t * 8) * 3], ll: [Math.sin(t * 8) * .5, -.3], rl: [-Math.sin(t * 8) * .5, .3], bob: Math.abs(Math.sin(t * 8)) * 6, tilt: Math.sin(t * 8) * .3, mood: 'dizzy' });

// The weird poses zombies freeze in when they are beaten.
const KO_POSES = [
  { name: 'headstand', rot: Math.PI, dy: -78, la: [2.3, 3], ra: [-2.3, -3], ll: [.9, 1.3], rl: [-.9, -.2] },
  { name: 'splits', dy: 19, la: [-2.4, -2.9], ra: [2.4, 2.9], ll: [-1.5, -1.5], rl: [1.5, 1.5] },
  { name: 'starfish', rot: -1.57, dx: 38, dy: -11, la: [-1.9, -1.9], ra: [1.9, 1.9], ll: [-.8, -.8], rl: [.8, .8] },
  { name: 'ballet', tilt: .4, la: [-2.7, -3.6], ra: [2.7, 3.6], ll: [0, 0], rl: [1.5, -1.2] },
  { name: 'bottom-up', rot: 1.95, dx: -22, dy: -30, la: [.6, 1.4], ra: [1.3, .5], ll: [-.9, .8], rl: [-.4, 1.1] },
  { name: 'disco', tilt: -.3, la: [-.9, .9], ra: [2.6, 2.6], ll: [-.6, -.3], rl: [.7, .1] },
  { name: 'pretzel', rot: -.5, dy: 4, la: [1.9, -2.5], ra: [-1.9, 2.5], ll: [1.4, -1.5], rl: [-1.2, 1.7] },
  { name: 'aeroplane', rot: 1.25, dx: -20, dy: -14, la: [-1.6, -1.6], ra: [1.6, 1.6], ll: [0, 0], rl: [-1.2, -1.2] },
].map(p => ({ bob: 0, mood: 'dizzy', ...p }));

function hairBack(c, L) {
  if (L.hair === 'long') { rr(c, -18, -72, 30, 38, 13); ink(c, L.hairCol); }
  if (L.hair === 'ponytail') { oval(c, -19, -56, 7, 15, .35); ink(c, L.hairCol); }
  if (L.hair === 'bun') { circ(c, -9, -77, 8); ink(c, L.hairCol); }
  if (L.hair === 'curly') for (const [x, y] of [[-15, -52], [-17, -62], [-12, -72], [0, -77], [12, -73]]) { circ(c, x, y, 8.5); ink(c, L.hairCol); }
}
function hairFront(c, L) {
  if (L.hair === 'bald') return;
  if (L.hair === 'spiky') {
    poly(c, [[-18, -57], [-23, -70], [-13, -70], [-13, -83], [-3, -75], [4, -86], [9, -74], [19, -79], [17, -63], [4, -67]]);
    return ink(c, L.hairCol);
  }
  c.beginPath(); c.arc(0, -59, 17.5, Math.PI * .93, -.22);
  c.quadraticCurveTo(8, -71, 2, -65); c.quadraticCurveTo(-8, -66, -11, -56); c.closePath();
  ink(c, L.hairCol);
}
function drawHat(c, hat) {
  if (hat === 'cap') { c.beginPath(); c.arc(0, -64, 17, Math.PI, 0); c.closePath(); ink(c, '#ff5d5d'); rr(c, 8, -68, 19, 6, 3); ink(c, '#d93c4a'); }
  if (hat === 'beanie') { c.beginPath(); c.arc(0, -65, 17, Math.PI, 0); c.closePath(); ink(c, '#2bb9b0'); rr(c, -19, -69, 38, 8, 4); ink(c, '#f7f3ea'); circ(c, 0, -84, 5); ink(c, '#f7f3ea'); }
  if (hat === 'crown') { poly(c, [[-14, -71], [-17, -89], [-7, -80], [0, -93], [7, -80], [17, -89], [14, -71]]); ink(c, '#ffd23f'); circ(c, 0, -77, 2.5); c.fillStyle = '#ff5d5d'; c.fill(); }
  if (hat === 'bow') { poly(c, [[-6, -77], [-20, -86], [-20, -68]]); ink(c, '#ff7fc0'); poly(c, [[-6, -77], [8, -86], [8, -68]]); ink(c, '#ff7fc0'); circ(c, -6, -77, 4); ink(c, '#ff4fa6'); }
  if (hat === 'party') { poly(c, [[-11, -72], [1, -101], [12, -72]]); ink(c, '#9b6bff'); circ(c, 1, -101, 4.5); ink(c, '#ffd23f'); }
  if (hat === 'glasses') { c.strokeStyle = INK; c.lineWidth = 2.5; circ(c, 0, -58, 6.5); c.stroke(); circ(c, 12, -58, 6.5); c.stroke(); }
}

function drawFace(c, L, mood) {
  const z = L.zombie;
  const dot = (x, y, r, col = INK) => { circ(c, x, y, r); c.fillStyle = col; c.fill(); };
  const line = (w, f) => { c.strokeStyle = INK; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); f(); c.stroke(); };
  if (mood === 'dizzy') {
    for (const x of [0, 12]) line(2.6, () => { c.moveTo(x - 3.5, -62); c.lineTo(x + 3.5, -55); c.moveTo(x + 3.5, -62); c.lineTo(x - 3.5, -55); });
    line(2.5, () => { c.moveTo(0, -49); c.lineTo(13, -49); });
    rr(c, 6, -49, 6, 8, 3); ink(c, '#ff7f9c', 2);
    return;
  }
  const big = mood === 'scared' ? 6.6 : z ? 6 : 5;
  circ(c, 0, -58, z ? 7 : big); ink(c, z ? '#fff7b0' : '#fff', 2.2);
  circ(c, 12, -58, z ? 4.6 : big); ink(c, z ? '#fff7b0' : '#fff', 2.2);
  if (mood === 'scared') {
    dot(1, -58, 1.7); dot(12, -58, 1.7);
    line(2.4, () => { c.moveTo(-6, -68); c.lineTo(2, -71); c.moveTo(18, -68); c.lineTo(11, -71); });
    oval(c, 7, -46.5, 4.2, 3.6); ink(c, '#7a2545', 2);
    c.fillStyle = '#7fd6ff'; oval(c, -13, -63, 2.4, 4); c.fill();
    return;
  }
  dot(z ? 2 : 1.6, z ? -57 : -58, z ? 2.2 : 3); dot(z ? 12 : 13.2, -58, z ? 1.8 : 3);
  if (z) {
    line(2.4, () => { c.moveTo(-3, -47); c.quadraticCurveTo(5, -51, 14, -46); });
    c.fillStyle = '#fff'; c.fillRect(4, -48.5, 4, 5);
    line(1.8, () => { c.moveTo(-13, -66); c.lineTo(-6, -71); c.moveTo(-12, -71); c.lineTo(-8, -66); });
    if (mood === 'angry') line(3.4, () => { c.moveTo(-7, -69); c.lineTo(3, -63); c.moveTo(18, -68); c.lineTo(9, -63); });
  } else if (mood === 'happy') {
    c.beginPath(); c.moveTo(0, -51); c.quadraticCurveTo(6, -40, 13, -51); c.closePath(); ink(c, '#b03355', 2);
  } else line(2.4, () => { c.moveTo(2, -49); c.quadraticCurveTo(7, -45, 12, -49); });
  if (!z) { c.globalAlpha *= .35; dot(-6, -51, 3.5, '#ff5d7d'); dot(13.5, -51, 2.2, '#ff5d7d'); c.globalAlpha /= .35; }
}

function drawPerson(c, L, p) {
  c.save();
  c.translate((p.dx || 0) + (p.shake || 0), (p.dy || 0) - (p.bob || 0));
  if (p.rot) c.rotate(p.rot);
  const shoe = L.zombie ? '#5b4a57' : '#4b3a55';
  limb(c, -3, -39, p.la, 10, 6, L.top, L.skin);
  limb(c, -5, -22, p.ll, 9.5, 7.5, L.bottom, shoe, true);
  limb(c, 5, -22, p.rl, 9.5, 7.5, L.bottom, shoe, true);
  if (L.dress) poly(c, [[-9, -43], [9, -43], [16, -15], [-16, -15]]); else rr(c, -11.5, -44, 23, 25, 7);
  ink(c, L.top);
  if (L.zombie) { c.fillStyle = L.skin; poly(c, [[-7, -20], [-3, -29], [1, -20]]); c.fill(); c.fillStyle = INK; c.fillRect(4, -36, 5, 2); c.fillRect(3, -32, 5, 2); }
  c.save();
  c.translate(0, -44); c.rotate(p.tilt || 0); c.translate(0, 44);
  hairBack(c, L);
  circ(c, 0, -59, 17); ink(c, L.skin);
  if (L.beard) { c.beginPath(); c.arc(2, -55, 14.5, .1, Math.PI * .85); c.quadraticCurveTo(4, -52, 16, -54); ink(c, L.hairCol, 2.5); }
  drawFace(c, L, p.mood || 'ok');
  hairFront(c, L);
  if (L.hat) drawHat(c, L.hat);
  c.restore();
  limb(c, 5, -39, p.ra, p.reach || 10, 6, L.top, L.skin);
  c.restore();
}

function zombieLook(seed) {
  return {
    zombie: true, skin: pick(['#9bd65f', '#7cc77a', '#b4d94f', '#72c2a0', '#a9b8e8'], seed), hair: pick(['short', 'spiky', 'bald', 'curly', 'long', 'ponytail'], seed + 1),
    hairCol: pick(['#4d3d55', '#6e4024', '#70607c', '#d3673b'], seed + 2), top: pick(['#b86a8d', '#7b6bb0', '#c98a4b', '#5e8fae', '#d0c3a5'], seed + 3),
    bottom: pick(['#54486b', '#6b5a48', '#41566b'], seed + 4), hat: pick(['none', 'none', 'none', 'cap', 'party', 'bow'], seed + 5),
  };
}
function randomLook(seed, fem) {
  return {
    skin: pick(SKINS, seed), hair: fem ? pick(['long', 'bun', 'curly', 'ponytail', 'short'], seed + 1) : pick(['short', 'spiky', 'curly', 'bald', 'short'], seed + 1),
    hairCol: pick(HAIR_COLS, seed + 2), top: pick(CLOTHES, seed + 3), bottom: pick(CLOTHES, seed + 4),
    hat: pick(HATS, seed + 5), dress: fem && rand(seed + 6) > .5, beard: !fem && rand(seed + 7) > .6,
  };
}

/* ---------- pets ---------- */

function drawPet(c, kind, ph, moving, mood) {
  const s = moving ? Math.sin(ph * 1.4) : 0, hop = moving ? Math.abs(Math.sin(ph)) : 0;
  const eye = (x, y) => {
    if (mood === 'dizzy') { c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 2, y - 2); c.lineTo(x + 2, y + 2); c.moveTo(x + 2, y - 2); c.lineTo(x - 2, y + 2); c.stroke(); }
    else { circ(c, x, y, 2.8); c.fillStyle = INK; c.fill(); circ(c, x + 1, y - 1, 1); c.fillStyle = '#fff'; c.fill(); }
  };
  const legs = (col, xs) => xs.forEach((x, i) => { rr(c, x + (i % 2 ? s : -s) * 5, -10, 6, 10, 3); ink(c, col, 2.5); });
  c.save();
  if (kind === 'bunny') {
    c.translate(0, -hop * 11);
    circ(c, -15, -13, 6); ink(c, '#fff', 2.5);
    oval(c, 0, -13, 15, 12); ink(c, '#f4ece2');
    oval(c, -6, -3, 9, 4); ink(c, '#f4ece2', 2.5);
    for (const a of [-.35, .05]) { oval(c, 9 + a * 14, -39, 4.2, 13, a + .1 - hop * .4); ink(c, '#f4ece2', 2.5); }
    circ(c, 12, -23, 10); ink(c, '#f4ece2'); eye(15, -25);
    circ(c, 21.5, -22, 2); c.fillStyle = '#ff7f9c'; c.fill();
  } else if (kind === 'cat') {
    c.strokeStyle = INK; c.lineCap = 'round';
    for (const [w, col] of [[9, INK], [5, '#ff9f43']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(-14, -15); c.quadraticCurveTo(-28, -18 + s * 3, -23, -36); c.stroke(); }
    legs('#ff9f43', [-13, -6, 4, 10]);
    rr(c, -16, -23, 32, 16, 8); ink(c, '#ff9f43');
    poly(c, [[5, -32], [6, -44], [14, -36]]); ink(c, '#ff9f43', 2.5); poly(c, [[15, -36], [24, -43], [24, -30]]); ink(c, '#ff9f43', 2.5);
    circ(c, 15, -27, 11); ink(c, '#ff9f43'); eye(13, -28); eye(21, -28);
    c.strokeStyle = '#c9651a'; c.lineWidth = 3; c.beginPath(); for (const x of [-8, -1]) { c.moveTo(x, -21); c.lineTo(x, -15); } c.stroke();
    circ(c, 18, -23, 1.8); c.fillStyle = '#c23b5c'; c.fill();
  } else if (kind === 'dog') {
    c.lineCap = 'round';
    for (const [w, col] of [[9, INK], [5, '#a8693d']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(-15, -19); c.lineTo(-24, -30 + Math.sin(ph * 3) * 3); c.stroke(); }
    legs('#c98a55', [-14, -7, 5, 11]);
    rr(c, -17, -25, 34, 18, 8); ink(c, '#c98a55');
    rr(c, 14, -29, 16, 11, 5); ink(c, '#f0cfa5', 2.5);
    circ(c, 13, -30, 11); ink(c, '#c98a55'); rr(c, 1, -39, 9, 18, 5); ink(c, '#8a5430', 2.5); eye(17, -32);
    circ(c, 29, -27, 3); c.fillStyle = INK; c.fill(); rr(c, 5, -20, 12, 4, 2); ink(c, '#ff5d5d', 2);
  } else {
    c.translate(0, -hop * 5); c.rotate(s * .06);
    poly(c, [[-22, -8], [-37, -17], [-34, -5], [-38, 1]]); ink(c, '#8fa7c4', 2.5);
    c.beginPath(); c.moveTo(-26, -5); c.quadraticCurveTo(-8, -26, 6, -30); c.arc(14, -30, 12, Math.PI * 1.05, .7); c.quadraticCurveTo(22, -2, 8, -1); c.quadraticCurveTo(-12, 1, -26, -5); c.closePath(); ink(c, '#a9c0db');
    oval(c, 4, -3, 11, 4, .25 + s * .3); ink(c, '#8fa7c4', 2.5);
    eye(17, -33); circ(c, 26, -30, 3); c.fillStyle = INK; c.fill();
    c.strokeStyle = INK; c.lineWidth = 1.4; c.beginPath(); c.moveTo(20, -26); c.lineTo(30, -23); c.moveTo(20, -25); c.lineTo(28, -19); c.stroke();
    c.fillStyle = '#fff6b8'; for (let i = 0; i < 3; i++) { const a = ph * .4 + i * 2.1; circ(c, Math.cos(a) * 30, -20 + Math.sin(a) * 20, 1.8); c.fill(); }
  }
  c.restore();
}

/* ---------- scenery ---------- */

// Ledge = the part of a prop you can stand on, relative to the prop.
const LEDGES = {
  car: { w: 104, h: 62 }, crate: { w: 50, h: 48 }, bus: { w: 140, h: 112 }, shop: { w: 190, h: 122 }, tree: { w: 104, h: 118 }, deadtree: { w: 92, h: 112 },
  crypt: { w: 132, h: 100 }, rock: { w: 78, h: 44 }, frame: { w: 130, h: 108 }, tower: { w: 96, h: 124 }, umbrella: { w: 116, h: 104 }, log: { w: 110, h: 34 },
};

function drawProp(c, p) {
  const s = p.seed || 0;
  c.save(); c.translate(p.x, 0);
  const R = (x, y, w, h, r, col, lw) => { rr(c, x, y, w, h, r); ink(c, col, lw); };
  switch (p.type) {
    case 'crate': R(-25, -48, 50, 48, 4, '#d69a55'); c.strokeStyle = '#a56a32'; c.lineWidth = 5; c.beginPath(); c.moveTo(-18, -41); c.lineTo(18, -7); c.moveTo(18, -41); c.lineTo(-18, -7); c.stroke(); break;
    case 'rock': oval(c, 0, -20, 48, 26); ink(c, '#98a0b0'); c.fillStyle = 'rgba(255,255,255,.3)'; oval(c, -12, -32, 18, 7, -.2); c.fill(); break;
    case 'log': R(-58, -34, 116, 34, 16, '#9a6540'); circ(c, 45, -17, 12); ink(c, '#e2b784', 2.5); break;
    case 'car': R(-52, -62, 104, 34, 14, pick(['#ff7f6b', '#5ec4e8', '#ffd23f'], s)); R(-40, -56, 36, 22, 6, '#d5f2ff', 2.5); R(4, -56, 36, 22, 6, '#d5f2ff', 2.5); R(-78, -36, 156, 26, 10, pick(['#ff7f6b', '#5ec4e8', '#ffd23f'], s)); for (const x of [-46, 46]) { circ(c, x, -11, 14); ink(c, '#453a52'); circ(c, x, -11, 5); ink(c, '#cfc8d8', 2); } break;
    case 'bus': R(-62, -104, 8, 104, 2, '#7b8aa0'); R(54, -104, 8, 104, 2, '#7b8aa0'); c.globalAlpha = .4; R(-54, -96, 108, 70, 2, '#c9f0ff'); c.globalAlpha = 1; R(-70, -114, 140, 14, 6, '#ff9f43'); R(-46, -30, 92, 8, 3, '#d69a55'); break;
    case 'shop': {
      const col = pick(['#f7b2a0', '#a7dbc8', '#ffd98a', '#bcb8ee'], s), h = 230 + rand(s + 2) * 70;
      R(-105, -h, 210, h, 4, col);
      for (const x of [-70, -16, 38]) for (let y = -h + 24; y < -160; y += 56) R(x, y, 32, 36, 3, '#fff1b8', 2.5);
      R(-88, -96, 92, 66, 4, '#d5f2ff'); R(24, -92, 50, 92, 4, '#8a5a78'); circ(c, 65, -44, 3); c.fillStyle = '#ffd23f'; c.fill();
      for (let i = 0; i < 8; i++) { rr(c, -95 + i * 23.75, -122, 23.75, 24, [0, 0, 10, 10]); ink(c, i % 2 ? '#fff' : '#ff5d5d', 2.5); }
      R(-66, -150, 132, 24, 5, '#4b3a55', 2.5); c.fillStyle = '#ffe9a8'; c.font = '800 15px "Arial Rounded MT Bold", sans-serif'; c.textAlign = 'center'; c.fillText(p.sign || 'SHOP', 0, -133); break;
    }
    case 'tree': R(-13, -130, 26, 130, 8, '#9a6540'); for (const [x, y, r] of [[-44, -170, 42], [44, -172, 44], [0, -210, 52], [0, -160, 46]]) { circ(c, x, y, r); ink(c, '#62b85a'); } c.fillStyle = '#62b85a'; circ(c, 0, -178, 46); c.fill(); R(-52, -122, 104, 13, 6, '#9a6540'); break;
    case 'deadtree': c.lineCap = 'round'; for (const [w, col] of [[26, INK], [20, '#6d5872']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-10, -100, 6, -210); c.stroke(); c.lineWidth = w * .55; c.beginPath(); c.moveTo(0, -140); c.lineTo(-62, -200); c.moveTo(2, -165); c.lineTo(58, -228); c.stroke(); } R(-46, -114, 92, 13, 6, '#7d6683'); break;
    case 'crypt': R(-56, -92, 112, 92, 3, '#a9a5bd'); poly(c, [[-68, -92], [0, -100], [68, -92], [66, -100], [-66, -100]]); ink(c, '#c5c1d6'); R(-20, -62, 40, 62, [20, 20, 0, 0], '#4b4163'); break;
    case 'grave': R(-17, -44, 34, 44, [17, 17, 2, 2], '#b9b5ca'); c.fillStyle = INK; c.font = '800 11px sans-serif'; c.textAlign = 'center'; c.fillText(rand(s) > .5 ? 'OOPS' : 'BRB', 0, -22); break;
    case 'frame': for (const x of [-60, 52]) R(x, -108, 8, 108, 3, '#4a8cff'); R(-65, -110, 130, 11, 5, '#ffd23f'); poly(c, [[60, -104], [130, -6], [112, -2], [52, -92]]); ink(c, '#ff7fc0'); for (let y = -84; y < -8; y += 24) R(-60, y, 116, 5, 2, '#ff9f43', 2); break;
    case 'tower': for (const x of [-42, 34]) R(x, -122, 9, 122, 2, '#e2b784'); R(-48, -126, 96, 12, 4, '#ff5d5d'); R(-40, -160, 6, 36, 2, '#e2b784', 2); R(34, -160, 6, 36, 2, '#e2b784', 2); break;
    case 'umbrella': R(-4, -104, 8, 104, 3, '#f7f3ea', 2.5); c.beginPath(); c.moveTo(-64, -80); c.quadraticCurveTo(0, -132, 64, -80); c.closePath(); ink(c, pick(['#ff9f43', '#2bb9b0', '#ff7fc0'], s)); c.fillStyle = 'rgba(255,255,255,.65)'; poly(c, [[-22, -82], [0, -106], [22, -82]]); c.fill(); break;
    case 'bush': for (const [x, r] of [[-24, 20], [22, 21], [0, 27]]) { circ(c, x, -r + 4, r); ink(c, '#55a856'); } c.fillStyle = '#55a856'; rr(c, -34, -16, 66, 16, 4); c.fill(); break;
    case 'lamp': R(-4, -140, 8, 140, 3, '#5a5470', 2.5); circ(c, 0, -146, 12); ink(c, '#fff1a8'); break;
    case 'palm': c.lineCap = 'round'; for (const [w, col] of [[20, INK], [14, '#c08a55']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(6, -90, 26, -170); c.stroke(); } for (const a of [-2.8, -2.1, -1.1, -.3, .25]) { c.save(); c.translate(26, -172); c.rotate(a); oval(c, 38, 0, 40, 10); ink(c, '#4fb36a'); c.restore(); } break;
    case 'flowers': for (let i = 0; i < 5; i++) { const x = i * 13 - 26, h = 14 + rand(s + i) * 10; c.strokeStyle = '#3d8a48'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, -h); c.stroke(); circ(c, x, -h, 5); ink(c, pick(CLOTHES, s + i), 2); } break;
  }
  c.restore();
}

function drawBlock(c, b) {
  rr(c, b.x, b.y, 32, 32, 5); ink(c, '#e8b061');
  c.strokeStyle = '#b87a38'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(b.x + 5, b.y + 11); c.lineTo(b.x + 27, b.y + 11); c.moveTo(b.x + 5, b.y + 21); c.lineTo(b.x + 27, b.y + 21); c.stroke();
  if (b.hp < 8) { c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(b.x + 8, b.y + 3); c.lineTo(b.x + 15, b.y + 14); c.lineTo(b.x + 9, b.y + 20); if (b.hp < 4) { c.moveTo(b.x + 26, b.y + 6); c.lineTo(b.x + 18, b.y + 18); c.lineTo(b.x + 24, b.y + 29); } c.stroke(); }
}

/* ---------- the house: bungalow at level 1, gigantic mansion at level 10 ---------- */

const FLOORS = [1, 1, 2, 2, 3, 3, 3, 4, 4, 5];
const FH = 118;
const HOUSE_NAMES = ['Little Bungalow', 'Bigger Bungalow', 'Cosy House', 'Family House', 'Tall Townhouse', 'Manor', 'Grand Manor', 'Mansion', 'Super Mansion', 'Gigantic Mansion'];
function houseDims(l) {
  const w = 280 + 98 * (l - 1), floors = FLOORS[l - 1], roof = l < 3 ? 78 : 92;
  return { w, hw: w / 2, floors, h: floors * FH, roof, top: floors * FH + roof + (l >= 8 ? 80 : l >= 5 ? 50 : 0) };
}
const WALLS = ['#f7dba7', '#f7dba7', '#f9c9a8', '#f9c9a8', '#f5b8b0', '#e9c6e8', '#e9c6e8', '#fbe6c2', '#fff0d0', '#fff4dc'];

function drawInterior(c, l, t, crew, scared) {
  const d = houseDims(l), papers = ['#ffe3b8', '#cdeccf', '#cfe3fb', '#f6d2e6', '#e3d6fb'];
  for (let f = 0; f < d.floors; f++) {
    const y = -f * FH;
    c.fillStyle = papers[f]; c.fillRect(-d.hw, y - FH, d.w, FH);
    c.fillStyle = 'rgba(255,255,255,.35)'; for (let x = -d.hw + 14; x < d.hw - 8; x += 36) c.fillRect(x, y - FH, 13, FH);
    c.fillStyle = '#a86f43'; c.fillRect(-d.hw, y - 7, d.w, 7);
    for (let x = -d.hw + 80, i = 0; x < d.hw - 60; x += 150, i++) {
      const k = (i + f * 2) % 5;
      c.save(); c.translate(x, y - 7);
      if (k === 0) { rr(c, -34, -30, 68, 24, 8); ink(c, '#ff8a70', 2.5); rr(c, -40, -20, 80, 18, 7); ink(c, '#ff8a70', 2.5); }
      if (k === 1) { rr(c, -22, -62, 44, 62, 3); ink(c, '#b57a4a', 2.5); for (let b = 0; b < 8; b++) { c.fillStyle = pick(CLOTHES, b + i); c.fillRect(-17 + (b % 4) * 9, b < 4 ? -55 : -28, 7, 20); } }
      if (k === 2) { rr(c, -36, -22, 72, 16, 4); ink(c, '#fff', 2.5); rr(c, -14, -24, 50, 16, 5); ink(c, '#5ec4e8', 2.5); rr(c, -40, -40, 7, 40, 3); ink(c, '#b57a4a', 2.5); }
      if (k === 3) { rr(c, -28, -30, 56, 6, 2); ink(c, '#c98a55', 2.5); c.fillStyle = INK; c.fillRect(-22, -25, 4, 25); c.fillRect(18, -25, 4, 25); circ(c, 0, -37, 7); ink(c, '#ff5d5d', 2); }
      if (k === 4) { rr(c, -12, -18, 24, 18, 4); ink(c, '#e2573d', 2.5); for (const a of [-.5, 0, .5]) { oval(c, a * 22, -34, 6, 18, a); ink(c, '#4fb36a', 2.5); } }
      c.restore();
      rr(c, x + 48, y - 88, 28, 22, 2); ink(c, pick(['#ffd23f', '#7fd6ff', '#ff9ec7'], i + f), 2.5);
    }
  }
  const per = Math.ceil(crew.length / d.floors);
  crew.forEach((L, i) => {
    const f = d.floors - 1 - Math.floor(i / per), n = Math.min(per, crew.length - (d.floors - 1 - f) * per);
    const x = -d.hw + 40 + (d.w - 80) * ((i % per) + .5) / n + (scared ? 0 : Math.sin(t * .5 + i * 2) * 12);
    c.save(); c.translate(x, -f * FH - 6); c.scale(i % 2 ? 1 : -1, 1);
    drawPerson(c, L, scared ? scaredPose(t + i) : i % 3 ? { ...idlePose(t + i), mood: 'happy' } : cheerPose(t * .6 + i));
    c.restore();
  });
}

function drawFacade(c, l, t, crew, lit, seeThrough) {
  const d = houseDims(l), wall = WALLS[l - 1], roofCol = l < 5 ? '#e2624f' : l < 8 ? '#7b5bb5' : '#3f77c4', trim = l >= 8 ? '#ffd23f' : '#fff';
  const top = -d.h;
  if (l < 3) { poly(c, [[-d.hw - 26, top], [-d.hw + 50, top - d.roof], [d.hw - 50, top - d.roof], [d.hw + 26, top]]); ink(c, roofCol, 4); rr(c, d.hw - 96, top - d.roof - 22, 26, 44, 2); ink(c, '#b5644f'); }
  else {
    poly(c, [[-d.hw - 20, top], [-d.hw + 44, top - d.roof], [d.hw - 44, top - d.roof], [d.hw + 20, top]]); ink(c, roofCol, 4);
    const n = Math.max(1, Math.floor(d.w / 260));
    for (let i = 0; i < n; i++) { const x = -d.w * .3 + (n === 1 ? d.w * .3 : i * d.w * .6 / (n - 1)); rr(c, x - 22, top - 62, 44, 56, 3); ink(c, wall); poly(c, [[x - 30, top - 60], [x, top - 90], [x + 30, top - 60]]); ink(c, roofCol); circ(c, x, top - 36, 12); ink(c, lit ? '#ffe98a' : '#c9f0ff', 2.5); }
  }
  c.fillStyle = 'rgba(0,0,0,.10)'; for (let y = top - 14; y > top - d.roof + 8; y -= 16) c.fillRect(-d.hw + 8 - (y - top) * .1, y, d.w - 16, 3);
  c.beginPath(); c.rect(-d.hw, top, d.w, d.h); ink(c, wall, 4);
  const cover = !seeThrough; // the front wall is skipped while the interior covers it
  if (l >= 8) { // clock tower in the middle
    rr(c, -46, top - d.roof - 52, 92, 100, 4); ink(c, wall, 4); poly(c, [[-58, top - d.roof - 50], [0, top - d.roof - 116], [58, top - d.roof - 50]]); ink(c, roofCol, 4);
    circ(c, 0, top - d.roof - 12, 24); ink(c, '#fff'); c.lineWidth = 3; c.beginPath(); c.moveTo(0, top - d.roof - 12); c.lineTo(Math.sin(t) * 16, top - d.roof - 12 - Math.cos(t) * 16); c.stroke();
  }
  let k = 0;
  const cols = Math.max(2, Math.floor((d.w - 40) / 88)), gap = d.w / cols;
  if (cover) for (let f = 0; f < d.floors; f++) for (let i = 0; i < cols; i++) {
    const x = -d.hw + gap * (i + .5), y = -f * FH - 98;
    if (f === 0 && Math.abs(x) < 46) continue;
    rr(c, x - 21, y, 42, 54, l >= 6 ? [21, 21, 3, 3] : 4); ink(c, lit ? '#ffe98a' : '#bfe9ff');
    if (crew[k]) { c.save(); rr(c, x - 19, y + 2, 38, 50, l >= 6 ? [19, 19, 2, 2] : 3); c.clip(); c.translate(x - 4, y + 87); drawPerson(c, crew[k], k % 4 ? { ...idlePose(t + k), mood: 'happy' } : cheerPose(t * .7 + k)); c.restore(); }
    k++;
    c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 54); c.stroke();
    rr(c, x - 26, y + 52, 52, 8, 3); ink(c, trim, 2.5);
  }
  for (let f = 1; f < d.floors; f++) { rr(c, -d.hw - 5, -f * FH - 6, d.w + 10, 9, 3); ink(c, trim, 2.5); }
  if (cover) { rr(c, -28, -86, 56, 86, l >= 6 ? [28, 28, 0, 0] : 5); ink(c, l >= 8 ? '#c0394b' : '#8a5a78'); circ(c, 17, -42, 4); ink(c, '#ffd23f', 2); }
  if (cover && l >= 6) { for (const x of [-62, 50]) { rr(c, x, -112, 14, 112, 3); ink(c, '#fff'); } poly(c, [[-80, -110], [0, -150], [80, -110]]); ink(c, trim); }
  if (l >= 5) for (const sx of [-1, 1]) { // corner towers
    const x = sx * (d.hw - 34); rr(c, x - 36, top - 48, 72, 48 + FH * .8, 4); ink(c, wall, 4); poly(c, [[x - 48, top - 46], [x, top - 136], [x + 48, top - 46]]); ink(c, roofCol, 4);
    rr(c, x - 14, top - 26, 28, 44, 14); ink(c, lit ? '#ffe98a' : '#bfe9ff', 2.5);
    const w = Math.sin(t * 4 + x) * 4; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(x, top - 136); c.lineTo(x, top - 168); c.stroke(); poly(c, [[x, top - 168], [x + 28, top - 160 + w], [x, top - 150]]); ink(c, '#ffd23f', 2.5);
  }
}
function drawDoor(c, x, door, side) {
  c.save(); c.translate(x, 0);
  if (door.hp > 0) {
    if (door.shake > 0) c.translate(Math.sin(door.shake * 60) * 3, 0);
    rr(c, -8, -92, 16, 92, 3); ink(c, '#a8693d');
    const k = door.hp / door.max; if (k < 1) { rr(c, -22, -112, 44, 8, 4); ink(c, '#4b3a55', 2); c.fillStyle = k > .4 ? '#7ee06a' : '#ff5d5d'; c.fillRect(-20, -110, 40 * k, 4); }
  } else { c.rotate(side * 1.35); rr(c, -8, -86, 16, 86, 3); ink(c, '#a8693d'); }
  c.restore();
}
