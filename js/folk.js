'use strict';
// Pictures of the magical world: elves, fairies, deer people, talking animals and the wizard, their homes and the things you collect.

/* ---------- creatures: drawPerson calls these for anybody who is not a plain villager ---------- */
function drawWings(c, L, t) {
  const f = .75 + sin(t * 22) * .25; for (const [k, a] of [[-1, 1], [1, .7]]) { c.save(); c.translate(-6, -44); c.scale(k * f * (k > 0 ? .8 : 1), 1); c.globalAlpha *= .82 * a; soft(c, [[0, 0], [14, -34], [40, -48], [46, -22], [22, -2]]); paint(c, L.wing || '#bfe8ff', 0, -46, 46, 46, 1.6); soft(c, [[0, 2], [22, 2], [34, 18], [20, 30], [6, 14]]); paint(c, sh(L.wing || '#bfe8ff', .2), 0, 0, 34, 30, 1.6); line(c, 'rgba(255,255,255,.8)', 1.5, [[4, -4], [18, -24, 36, -36]]); c.restore(); }
}
function drawTail(c, L, t) {
  const w = sin(t * 5) * 4, col = L.skin;
  if (L.animal === 'fox') { soft(c, [[-10, -26], [-30, -30 + w], [-46, -46 + w], [-40, -20 + w], [-22, -14]]); paint(c, col, -44, -46, 34, 34); soft(c, [[-36, -40 + w], [-47, -48 + w], [-44, -28 + w]]); fill(c, '#fff6ea'); }
  if (L.animal === 'rabbit' || L.animal === 'deer') { circ(c, -16, -22, 6.5); paint(c, '#fffaf2', -22, -28, 13, 13, 1.6); }
  if (L.animal === 'mouse') { line(c, sh(col, -.6), 5, [[-10, -20], [-34, -8, -40, -30 + w]]); line(c, '#ffb3c6', 2.6, [[-10, -20], [-34, -8, -40, -30 + w]]); }
  if (L.animal === 'badger' || L.animal === 'otter') { soft(c, [[-9, -26], [-28, -18 + w], [-38, -8 + w], [-24, -6], [-9, -16]]); paint(c, sh(col, -.1), -36, -26, 28, 20); }
}
function animalHead(c, L, mood, blink) {
  const k = L.animal, col = L.skin, pale = L.pale || '#fff2dc', d = '#2b1c46', P = (q, x, y, w, h, lw) => paint(c, q, x, y, w, h, lw);
  const antler = (x, s) => { for (const [w, q] of [[7, sh('#b98a55', -.6)], [4, '#d9b07a']]) { line(c, q, w, [[x, -90], [x + s * 5, -108, x + s * 15, -122]]); line(c, q, w * .85, [[x + s * 4, -104], [x + s * 15, -104, x + s * 21, -112]]); line(c, q, w * .8, [[x + s * 2, -98], [x - s * 5, -106, x - s * 5, -114]]); } };
  if (k === 'deer') { if (!L.girl) { antler(-10, -1); antler(12, 1); } for (const s of [-1, 1]) { soft(c, [[s * 14, -84], [s * 32, -92], [s * 40, -84], [s * 26, -74]]); P(col, s * 28 - 12, -92, 24, 18); soft(c, [[s * 20, -83], [s * 32, -88], [s * 33, -83], [s * 25, -78]]); fill(c, '#ffc2b0'); } }
  if (k === 'fox') for (const x of [-15, 13]) { poly(c, [[x - 10, -84], [x + (x < 0 ? -4 : 4), -110], [x + 10, -84]]); P(col, x - 10, -110, 20, 26); poly(c, [[x - 4, -86], [x + (x < 0 ? -3 : 3), -101], [x + 5, -86]]); fill(c, '#4a2c3a'); }
  if (k === 'rabbit') for (const [x, a] of [[-9, -.2], [9, .14]]) { c.save(); c.translate(x, -88); c.rotate(a); oval(c, 0, -18, 7.5, 22); P(col, -7, -40, 15, 44); oval(c, .5, -17, 3.6, 15); fill(c, '#ffb3c6'); c.restore(); }
  if (k === 'mouse') for (const x of [-20, 18]) { circ(c, x, -92, 14); P(col, x - 14, -106, 28, 28); circ(c, x, -91, 8.5); fill(c, '#ffb3c6'); }
  if (k === 'badger' || k === 'otter') for (const x of [-18, 16]) { circ(c, x, -91, 7); P(k === 'badger' ? '#3b3550' : col, x - 7, -98, 14, 14); }
  soft(c, [[-13, -95], [13, -95], [25, -78], [22, -56], [8, -47], [-8, -48], [-22, -56], [-26, -78]]); P(col, -24, -95, 48, 48);
  if (k === 'badger') for (const x of [-7, 14]) { soft(c, [[x - 6, -95], [x + 5, -95], [x + 9, -72], [x + 5, -60], [x - 7, -60], [x - 9, -74]]); fill(c, '#3b3550'); }
  if (k === 'deer') for (const [x, y] of [[-18, -82], [-12, -88], [-20, -73]]) { circ(c, x, y, 2.2); fill(c, '#fff2dc'); }
  soft(c, [[-2, -65], [12, -68], [25, -63], [25, -53], [12, -47], [-1, -51]]); P(pale, 0, -67, 25, 20, 1.3); oval(c, 22, -63.5, 4.6, 3.4); fill(c, k === 'rabbit' || k === 'mouse' ? '#ff7f9c' : d); circ(c, 20.8, -64.6, 1.2); fill(c, '#fff');
  c.save(); c.globalAlpha *= .42; oval(c, -9, -60, 5, 3.2); fill(c, '#ff5a7a'); c.restore();
  if (mood === 'happy' || blink) for (const x of [-2, 13]) line(c, k === 'badger' ? '#fff' : d, 2.4, [[x - 4.5, -72], [x, -78, x + 4.5, -72]]); else { const b = mood === 'scared' ? 1.16 : 1; eye(c, -2, -74, 6.6 * b, L.eye || EYES[0], 1); eye(c, 13, -74, 6 * b, L.eye || EYES[0], 1); }
  if (mood === 'scared') { oval(c, 13, -53, 3.6, 4); P('#7a2545', 9, -57, 8, 8, 1.4); } else line(c, d, 1.8, [[6, -55], [12, -51.5, 16, -55.5], [20, -52, 24, -56]]);
  if (k === 'mouse' || k === 'otter' || k === 'rabbit') for (const y of [-59, -56]) line(c, 'rgba(255,255,255,.85)', 1.2, [[8, y], [-6, y - 1]]);
  if (L.glasses) for (const x of [-2, 13]) { circ(c, x, -74, 8.4); c.strokeStyle = '#ffc93a'; c.lineWidth = 2; c.stroke(); }
}
function elfEar(c, L) { soft(c, [[-16, -72], [-30, -84], [-41, -88], [-32, -70], [-19, -61]]); paint(c, L.skin, -40, -88, 24, 27, 1.8); line(c, sh(L.skin, -.3), 1.8, [[-20, -68], [-28, -76, -34, -82]]); }
function drawFolkHat(c, k) {
  if (k === 'leaf') { soft(c, [[-24, -84], [-18, -104], [4, -120], [26, -128], [18, -106], [23, -86], [0, -92]]); paint(c, '#58b85f', -24, -126, 48, 42); line(c, '#2f7f48', 1.8, [[-16, -90], [0, -104, 22, -124]]); circ(c, -20, -88, 4); paint(c, '#ff5f6d', -24, -92, 8, 8, 1.3); }
  if (k === 'flower') { for (let i = 0; i < 5; i++) { const x = -17 + i * 8.5, y = -90 - sin(i / 4 * PI) * 9; for (let j = 0; j < 5; j++) { circ(c, x + cos(j * TAU / 5) * 4, y + sin(j * TAU / 5) * 4, 3); fill(c, ['#ff9ccf', '#fff3b0', '#bfe0ff', '#ffb0a0', '#d8b8ff'][i]); } circ(c, x, y, 2.4); fill(c, '#ffc93a'); } }
  if (k === 'wizard') { soft(c, [[-32, -84], [-18, -92], [-10, -128], [14, -150], [8, -122], [18, -92], [33, -85], [0, -78]]); paint(c, '#5a3fb0', -30, -148, 62, 68, 2.4); for (const [x, y, r] of [[-6, -102, 5], [6, -116, 4], [8, -96, 3.4]]) { star(c, x, y, r); fill(c, '#ffe27a'); } line(c, '#ffc93a', 4, [[-19, -91], [0, -85, 19, -92]]); }
  if (k === 'top') { oval(c, 0, -92, 22, 5); paint(c, '#372a5c', -22, -97, 44, 10); rr(c, -14, -120, 28, 28, 3); paint(c, '#43336f', -14, -120, 28, 28); c.fillStyle = '#ffc93a'; c.fillRect(-14, -100, 28, 6); }
  if (k === 'chef') { for (const [x, y, r] of [[-11, -106, 11], [11, -106, 11], [0, -113, 13]]) { circ(c, x, y, r); paint(c, '#fffaf2', x - r, y - r, r * 2, r * 2, 1.6); } rr(c, -16, -102, 32, 14, 3); paint(c, '#fffaf2', -16, -102, 32, 14); }
}
function beard(c, col) { soft(c, [[-16, -62], [-4, -56], [8, -60], [20, -60], [20, -42], [10, -20], [2, -16], [-8, -36]]); paint(c, col, -16, -62, 36, 46, 1.8); for (const x of [-4, 4, 12]) line(c, sh(col, -.25), 1.5, [[x, -52], [x + 2, -38, x - 1, -28]]); soft(c, [[-4, -61], [8, -64], [20, -61], [14, -56], [8, -59], [2, -56]]); paint(c, sh(col, .3), -4, -64, 24, 8, 1.2); }
const WIZ = { ...makeLook(12), skin: '#cfe0b8', hair: 'long', hairCol: '#e8e4f2', hat: 'wizard', top: '#6a4ac0', bottom: '#4a357f', shoe: '#ffc93a', dress: true, beard: '#f0ecff', eye: EYES[3] };
function drawWizard(c, ph, t, how) {
  const wind = how === 'wind', p = how === 'ko' ? { ...KO_POSES[2], rot: 0, dx: 0, dy: 0 } : { ...idlePose(t), bob: 6 + sin(t * 3) * 7, la: [-.6, -.2], ra: wind ? [2.5, 2.9] : [1.2, 1.7], mood: how === 'stun' ? 'scared' : '' };
  drawPerson(c, WIZ, p, q => { q.rotate(-.1); line(q, '#3a2440', 7, [[0, 34], [0, -44]]); line(q, '#8a5f46', 4.4, [[0, 34], [0, -44]]); circ(q, 0, -50, wind ? 13 : 9); paint(q, '#8aff9a', -10, -60, 20, 20, 1.8); star(q, 0, -50, 5, t * 3); fill(q, '#fff'); });
}

/* ---------- homes ---------- */
const roundDoor = (c, x, r, col) => { circ(c, x, -r + 3, r + 6); paint(c, '#c7b7cf', x - r - 6, -r * 2 - 4, r * 2 + 12, r * 2 + 12); circ(c, x, -r + 3, r); paint(c, col, x - r, -r * 2, r * 2, r * 2); for (const q of [-.45, 0, .45]) line(c, 'rgba(40,10,50,.35)', 1.7, [[x + r * q, -r + 3 - r * .85], [x + r * q, -r + 3 + r * .85]]); circ(c, x + r * .5, -r + 4, 3.4); paint(c, '#ffcf4d', x + r * .5 - 3, -r, 7, 7, 1.2); };
const roundWindow = (c, x, y, r) => { circ(c, x, y, r + 5); paint(c, '#7a4b36', x - r - 5, y - r - 5, r * 2 + 10, r * 2 + 10, 1.6); circ(c, x, y, r); const g = c.createRadialGradient(x, y + 3, 1, x, y, r); g.addColorStop(0, '#fff6c2'); g.addColorStop(.6, '#ffc766'); g.addColorStop(1, '#d9703a'); c.fillStyle = g; c.fill(); line(c, '#6b3d30', 2.2, [[x, y - r], [x, y + r]]); line(c, '#6b3d30', 2.2, [[x - r, y], [x + r, y]]); };
function signBoard(c, text, y, w = 104) { rr(c, -w / 2, y - 13, w, 26, 6); paint(c, '#6b4634', -w / 2, y - 13, w, 26); c.fillStyle = '#ffe6a8'; c.font = '800 14px "Arial Rounded MT Bold", sans-serif'; c.textAlign = 'center'; c.fillText(text, 0, y + 5); }
const HOME_ART = {
  // an elf home: a dome covered in grass
  dome(c, o, r) {
    const w = o.w || 150, h = o.h || 142, L = []; c.beginPath(); c.moveTo(-w, 4); c.bezierCurveTo(-w * .92, -h * 1.22, w * .92, -h * 1.22, w, 4); c.closePath(); paint(c, o.col || '#4fa65a', -w, -h, w * 2, h, 2.6); c.save(); c.clip();
    for (let i = 0; i < 620; i++) { const x = (r() - .5) * w * 2, y = -r() * h * 1.05, k = 6 + r() * 9, b = (r() - .5) * 8; line(c, sh(o.col || '#4fa65a', -.42 + r() * .6 - (x / w) * .16), 2, [[x, y], [x + b * .3, y - k * .6, x + b, y - k]]); } c.restore();
    for (let i = 0; i < 34; i++) { const a = PI * (1 + (i + .5) / 34), x = cos(a) * w * .98, y = sin(a) * h * .9; line(c, sh(o.col || '#4fa65a', -.1 + r() * .4), 2.4, [[x, y + 6], [x + (r() - .5) * 12, y - 12 - r() * 8]]); }
    for (let i = 0; i < 15; i++) { const a = PI * (1.08 + r() * .84), q = .5 + r() * .42, x = cos(a) * w * q, y = sin(a) * h * q; if (abs(x) < 50 && y > -86) continue; star(c, x, y, 6, r(), .6); fill(c, from(['#ffd1ea', '#fff3b0', '#ffffff', '#d8b8ff'], r)); }
    c.save(); c.translate(w * .46, -h * .78); c.rotate(.1); rr(c, -10, -34, 20, 42, 4); paint(c, '#a4644f', -10, -34, 20, 42); mushroom(c, 0, 58, 44, o.cap || '#ff6b5e'); c.restore();
    roundDoor(c, 0, 33, o.door || '#c9803a'); for (const x of [-w * .55, w * .55]) { roundWindow(c, x, -48, 15); L.push([x, -48, 95, WARM]); } for (const x of [-48, 48]) { lantern(c, x, -72, 1); L.push([x, -70, 120, WARM]); } if (o.sign) signBoard(c, o.sign, -90); rr(c, -34, -4, 68, 8, 4); paint(c, '#b5afc6', -34, -4, 68, 8, 1.6); return L;
  },
  // a fairy home: a little house in a giant tree
  tree(c, o, r) {
    const L = [], col = o.col || '#7a5fc0'; trunk(c, 62, 380, '#8a6458', r); for (const [x, y, q] of [[-150, -330, 1], [150, -350, -1]]) { line(c, '#4a3440', 34, [[q * -20, -250], [x * .6, y + 50, x, y]]); line(c, '#8a6458', 26, [[q * -20, -250], [x * .6, y + 50, x, y]]); }
    for (const [x, y, a, b] of [[-150, -400, 110, 78], [150, -412, 112, 76], [0, -400, 130, 76], [-70, -490, 116, 80], [82, -496, 112, 76]]) foliage(c, x, y, a, b, col, 260, r, 12);
    rr(c, -96, -196, 192, 12, 4); paint(c, '#a5704c', -96, -196, 192, 12); for (const x of [-92, -62, 62, 92]) { rr(c, x - 3, -224, 6, 30, 2); paint(c, '#c48f66', x - 3, -224, 6, 30, 1.4); } line(c, '#c48f66', 4, [[-94, -222], [-58, -222]]); line(c, '#c48f66', 4, [[58, -222], [94, -222]]);
    rr(c, -52, -276, 104, 82, 10); paint(c, o.wall || '#ffe0ea', -52, -276, 104, 82, 2.4); soft(c, [[-78, -268], [-48, -300], [0, -362], [48, -300], [78, -268], [0, -276]]); paint(c, o.roof || '#ff7fb8', -76, -360, 152, 92, 2.6); for (let i = 0; i < 4; i++) line(c, sh(o.roof || '#ff7fb8', -.3), 1.8, [[-54 + i * 10, -284 - i * 16], [0, -274 - i * 16, 54 - i * 10, -284 - i * 16]]);
    for (const x of [-25, 25]) { roundWindow(c, x, -232, 12); L.push([x, -232, 90, WARM]); } roundDoor(c, 0, 30, o.door || '#8f6cff'); for (let i = 0; i < 8; i++) { const y = -16 - i * 23, x = i % 2 ? 58 : 66; rr(c, x - 14 - i * 1.2, y, 34, 8, 3); paint(c, '#c48f66', x - 14, y, 34, 8, 1.5); }
    for (const [x, y] of [[-130, -300], [128, -308], [-84, -168], [84, -168]]) { line(c, '#2d2145', 1.4, [[x, y - 40], [x, y - 14]]); lantern(c, x, y, 1.15); L.push([x, y, 160, r() > .5 ? PINK : WARM]); } if (o.sign) signBoard(c, o.sign, -86); return L;
  },
  // a deer home: a timber lodge under antlers
  lodge(c, o, r) {
    const L = [], W = o.wall || '#b5794e'; for (let i = 0; i < 6; i++) { rr(c, -122, -22 - i * 20, 244, 21, 10); paint(c, sh(W, (r() - .5) * .25), -122, -22 - i * 20, 244, 21, 2); for (const x of [-122, 122]) { circ(c, x, -11 - i * 20, 9); paint(c, '#e2b98c', x - 9, -20 - i * 20, 18, 18, 1.6); circ(c, x, -11 - i * 20, 4); c.strokeStyle = '#a5754f'; c.lineWidth = 1.4; c.stroke(); } }
    poly(c, [[-156, -106], [0, -236], [156, -106], [132, -106], [0, -206], [-132, -106]]); paint(c, o.roof || '#5f9a5a', -156, -236, 312, 130, 2.6); poly(c, [[-124, -112], [0, -208], [124, -112]]); paint(c, sh(W, .1), -124, -208, 248, 96, 2); for (let i = 0; i < 40; i++) { const k = r(), s = r() > .5 ? 1 : -1, x = s * k * 144, y = -226 + k * 118; foliage(c, x, y, 14, 7, o.roof || '#5f9a5a', 8, r, 5); }
    c.save(); c.translate(0, -136); for (const s of [-1, 1]) for (const [w, q] of [[9, sh('#b98a55', -.6)], [5.4, '#ecca96']]) { line(c, q, w, [[s * 3, 0], [s * 24, -14, s * 34, -48]]); line(c, q, w * .8, [[s * 20, -16], [s * 42, -18, s * 50, -32]]); line(c, q, w * .8, [[s * 12, -8], [s * 12, -22, s * 18, -34]]); } c.restore();
    rr(c, -27, -84, 54, 86, 6); paint(c, '#7a4b36', -27, -84, 54, 86); rr(c, -21, -78, 42, 80, 4); paint(c, o.door || '#4f8f86', -21, -78, 42, 80); circ(c, 12, -38, 3.4); paint(c, '#ffcf4d', 9, -41, 7, 7, 1.2); for (const x of [-92, 62]) { GLASS(c, x, -78, 30, 36, false, r); L.push([x + 15, -60, 95, WARM]); } for (const x of [-42, 42]) { lantern(c, x, -66, 1); L.push([x, -64, 120, WARM]); } if (o.sign) signBoard(c, o.sign, -98); return L;
  },
  burrow(c, o, r) { return HOME_ART.dome(c, { w: 128, h: 104, col: '#8fae4a', cap: '#ffb03a', door: '#4d8dff', ...o }, r); },
  // a home for good monsters
  cave(c, o, r) {
    const L = [], col = o.col || '#7d78a8'; soft(c, [[-158, 6], [-150, -70], [-112, -120], [-60, -168], [0, -182], [66, -160], [120, -112], [152, -62], [160, 6]]); paint(c, col, -156, -180, 312, 186, 2.8); for (let i = 0; i < 26; i++) { const a = PI * (1.05 + r() * .9), q = .45 + r() * .45, x = cos(a) * 150 * q, y = sin(a) * 170 * q; soft(c, [[x - 16, y], [x - 4, y - 9], [x + 14, y - 5], [x + 9, y + 6]]); fill(c, sh(col, (r() - .5) * .4)); }
    soft(c, [[-50, 4], [-54, -54], [-24, -104], [24, -104], [54, -54], [50, 4]]); paint(c, '#2a1c4e', -50, -102, 100, 106, 3); for (let i = 0; i < 5; i++) { poly(c, [[-34 + i * 15, -92 - (i % 4 ? 5 : -6)], [-22 + i * 15, -92 - (i % 4 ? 5 : -6)], [-28 + i * 15, -72]]); fill(c, '#fff6d0'); } oval(c, 0, -6, 40, 9); fill(c, o.rug || '#ff84c4');
    for (const x of [-92, 92]) { roundWindow(c, x, -58, 15); L.push([x, -58, 100, GREEN]); } for (const [x, h, q] of [[-138, 48, '#5df2d6'], [-122, 32, '#ff8fd0'], [132, 52, '#a88cff'], [146, 30, '#5df2d6']]) { poly(c, [[x - 9, 4], [x - 7, -h * .7], [x, -h], [x + 8, -h * .66], [x + 9, 4]]); paint(c, q, x - 9, -h, 18, h, 1.8); L.push([x, -h / 2, 70, q]); } if (o.sign) signBoard(c, o.sign, -128); return L;
  },
  tower(c, o, r) {
    const L = [], col = '#6f5fa8'; poly(c, [[-92, 4], [-62, -420], [58, -430], [92, 4]]); paint(c, col, -92, -430, 184, 434, 3); c.save(); c.clip(); for (let y = 0; y < 23; y++) for (let x = 0; x < 9; x++) { rr(c, -104 + x * 25 + (y % 2) * 12, -20 - y * 20, 24, 19, 3); paint(c, sh(col, (r() - .5) * .34), -104 + x * 25, -20 - y * 20, 24, 19, 1.2); } c.restore();
    soft(c, [[-104, -410], [-56, -432], [-14, -560], [44, -640], [28, -550], [58, -432], [104, -414], [0, -396]]); paint(c, '#3f2f86', -100, -640, 204, 240, 3); for (const [x, y, q] of [[-26, -456, 10], [22, -478, 8], [6, -540, 8], [30, -430, 6]]) { star(c, x, y, q); fill(c, '#ffe27a'); } for (const [x, y] of [[0, -340], [-22, -220], [26, -130]]) { rr(c, x - 17, y - 28, 34, 48, [17, 17, 2, 2]); paint(c, '#2a1c4e', x - 17, y - 28, 34, 48); rr(c, x - 12, y - 23, 24, 40, [12, 12, 1, 1]); fill(c, '#8aff9a'); line(c, '#2a1c4e', 2.4, [[x, y - 24], [x, y + 18]]); L.push([x, y, 170, GREEN]); }
    rr(c, -32, -90, 64, 92, [32, 32, 0, 0]); paint(c, '#2a1c4e', -32, -90, 64, 92); rr(c, -25, -82, 50, 84, [25, 25, 0, 0]); paint(c, '#7a3f6a', -25, -82, 50, 84); star(c, 0, -50, 11); fill(c, '#ffe27a'); return L;
  },
  town(c, o) { return building(c, o); },
};
const homeSprite = h => sprite(`home-${h.art}-${h.id}`, 560, h.art === 'tower' ? 700 : 640, 280, h.art === 'tower' ? 670 : 620, c => HOME_ART[h.art](c, h, rng(h.id.length * 7 + h.x)), 1.6);
// What a broken house looks like: cracks, a hole and hanging planks over the front.
const brokenSprite = () => sprite('broken', 260, 180, 130, 170, c => { const r = rng(3); for (const [x, y] of [[-78, -58], [66, -92]]) { poly(c, [[x - 24, y - 6], [x - 10, y - 24], [x + 3, y - 16], [x + 20, y - 25], [x + 25, y], [x + 11, y + 20], [x - 5, y + 13], [x - 21, y + 19]]); fill(c, '#1d1238'); c.strokeStyle = '#5a3a3c'; c.lineWidth = 3; c.stroke(); for (let i = 0; i < 5; i++) line(c, '#2a1650', 2.4, [[x + (r() - .5) * 40, y], [x + (r() - .5) * 90, y + (r() - .5) * 70]]); } for (const [x, y, a, l] of [[-70, -40, .5, 76], [58, -66, -.7, 70], [0, -46, .24, 82]]) { c.save(); c.translate(x, y); c.rotate(a); rr(c, -l / 2, -7, l, 14, 2); paint(c, '#b98458', -l / 2, -7, l, 14); for (const q of [-1, 1]) { circ(c, q * (l / 2 - 8), 0, 2.4); fill(c, '#5a4a66'); } c.restore(); } });

/* ---------- plants, posts and climbing mushrooms ---------- */
const CAP_H = [0, 96, 178, 260];
for (const n of [1, 2, 3]) PROP['cap' + n] = { w: 240, h: CAP_H[n] + 60, ox: 120, v: 3, f(c, r, v) { const h = CAP_H[n], col = ['#ff7fb8', '#4fd6d0', '#ffb04a'][v]; soft(c, [[-26, 4], [-15, -h * .5], [-19, -h + 8], [19, -h + 8], [15, -h * .5], [28, 4]]); paint(c, '#efe2f4', -24, -h, 48, h); c.beginPath(); c.moveTo(-92, -h + 20); c.bezierCurveTo(-86, -h - 9, 86, -h - 9, 92, -h + 20); c.quadraticCurveTo(0, -h + 40, -92, -h + 20); c.closePath(); paint(c, col, -92, -h - 4, 184, 34, 2.6); for (const [x, y, q] of [[-54, 11, 9], [-14, 5, 11], [30, 8, 9], [64, 15, 6]]) { oval(c, x, -h + y, q, q * .45); fill(c, '#fffafd'); } return [[0, -h + 26, 150, col]]; } };
Object.assign(PROP, {
  appletree: { w: 300, h: 330, ox: 150, v: 1, sway: .5, f(c, r) { trunk(c, 19, 170, '#8a6452', r); for (const [x, y, a, b] of [[-56, -196, 66, 50], [58, -200, 66, 50], [0, -246, 82, 58], [0, -186, 70, 40]]) foliage(c, x, y, a, b, '#5cb556', 170, r, 10); } },
  sign: { w: 170, h: 190, ox: 85, v: 1, f(c) { rr(c, -6, -150, 12, 154, 4); paint(c, '#7a5040', -6, -150, 12, 154); for (const [y, k, q] of [[-138, 1, '#ffd98a'], [-106, -1, '#b9ffdc'], [-74, 1, '#ffc2dc']]) { poly(c, [[-40 * k, y], [38 * k, y], [58 * k, y + 13], [38 * k, y + 26], [-40 * k, y + 26]]); paint(c, q, -56, y, 112, 26, 2); line(c, '#6b4634', 3, [[-26 * k, y + 13], [24 * k, y + 13]]); } lantern(c, 0, -160, 1.1); return [[0, -158, 190, WARM]]; } },
  board: { w: 210, h: 170, ox: 105, v: 1, f(c, r) { for (const x of [-74, 74]) { rr(c, x - 6, -132, 12, 136, 3); paint(c, '#7a5040', x - 6, -132, 12, 136); } rr(c, -88, -124, 176, 84, 5); paint(c, '#c48f66', -88, -124, 176, 84, 2.6); for (let i = 0; i < 5; i++) { const x = -70 + i * 30, y = -114 + (i % 2) * 26; c.save(); c.translate(x + 12, y + 14); c.rotate((r() - .5) * .3); rr(c, -13, -15, 27, 32, 2); paint(c, ['#fff8e6', '#ffe9a8', '#ffd1ea', '#d6f5ff', '#fff8e6'][i], -13, -15, 27, 32, 1.4); for (const q of [-7, -1, 5]) line(c, '#8a7a9a', 1.6, [[-8, q], [8, q]]); circ(c, 0, -12, 2.6); fill(c, '#ff5f6d'); c.restore(); } poly(c, [[-98, -124], [0, -152], [98, -124]]); paint(c, '#a4508a', -98, -152, 196, 28); } },
  peak: { w: 420, h: 300, ox: 210, v: 2, f(c, r, v) { const h = v ? 210 : 270; poly(c, [[-190, 6], [-120, -h * .5], [-84, -h * .46], [-14, -h], [40, -h * .62], [78, -h * .66], [190, 6]]); paint(c, '#7f7ab0', -190, -h, 380, h, 3); poly(c, [[-52, -h * .72], [-14, -h], [22, -h * .74], [6, -h * .66], [-10, -h * .74], [-30, -h * .62]]); fill(c, '#f4f6ff'); for (let i = 0; i < 9; i++) { const x = -130 + r() * 250; line(c, 'rgba(40,20,90,.35)', 3, [[x, -r() * h * .3 - 12], [x + 14, -r() * 20]]); } } },
  hive: { w: 90, h: 100, ox: 45, v: 1, f(c) { for (let i = 0; i < 5; i++) { rr(c, -22 + abs(i - 1.5) * 3, -66 + i * 12, 44 - abs(i - 1.5) * 6, 14, 7); paint(c, '#f0b84a', -22, -66 + i * 12, 44, 14, 1.8); } oval(c, 0, -28, 7, 8); fill(c, '#4a2c3a'); rr(c, -28, -8, 56, 9, 3); paint(c, '#8a5f46', -28, -8, 56, 9); } },
  plot: { w: 340, h: 60, ox: 170, v: 1, f(c, r) { soft(c, [[-160, 5], [-130, -10], [0, -13], [130, -10], [160, 5]]); paint(c, '#7a5236', -160, -12, 320, 18, 2); for (let i = 0; i < 26; i++) line(c, sh('#5fae6a', (r() - .5) * .6), 2.2, [[-140 + i * 11, -7], [-138 + i * 11 + (r() - .5) * 8, -16 - r() * 9]]); } },
});

/* ---------- things you collect: each picture is about 40 wide ---------- */
function drawItem(c, k) {
  const P = (col, x, y, w, h, lw) => paint(c, col, x, y, w, h, lw); if (FOODS[k] && !['berries', 'carrot', 'pumpkin', 'mushroom', 'honey', 'elfbread'].includes(k)) return drawFood(c, k);
  if (k === 'wood') for (const [x, y] of [[-6, 8], [7, 6], [0, -5]]) { rr(c, x - 15, y - 6, 28, 12, 6); P('#a5704c', x - 15, y - 6, 28, 12, 1.6); circ(c, x + 11, y, 6); P('#e8c49a', x + 5, y - 6, 12, 12, 1.5); circ(c, x + 11, y, 2.6); c.strokeStyle = '#a5754f'; c.lineWidth = 1.2; c.stroke(); }
  if (k === 'nails') for (const [x, a] of [[-9, -.3], [1, .1], [11, .42]]) { c.save(); c.translate(x, 0); c.rotate(a); poly(c, [[-2.4, -12], [2.4, -12], [0, 16]]); P('#c4cbe0', -2, -12, 5, 28, 1.3); rr(c, -6, -16, 12, 5, 2); P('#e6ebf8', -6, -16, 12, 5, 1.4); c.restore(); }
  if (k === 'hammer') { c.rotate(.5); rr(c, -3, -8, 7, 30, 3); P('#b5754a', -3, -8, 7, 30); rr(c, -16, -18, 32, 13, 4); P('#9aa6c8', -16, -18, 32, 13); }
  if (k === 'axe') { c.rotate(.5); rr(c, -3, -16, 6, 38, 3); P('#b5754a', -3, -16, 6, 38); soft(c, [[2, -16], [18, -22], [20, 4], [2, -2]]); P('#c4d2ee', 2, -20, 18, 24); }
  if (k === 'berries') { for (const [x, y] of [[-8, 4], [7, 5], [-1, -6], [-12, -7], [11, -7], [0, 13]]) { circ(c, x, y, 7.4); P('#7a4fd6', x - 7, y - 7, 15, 15, 1.4); circ(c, x - 2, y - 2.5, 2); fill(c, 'rgba(255,255,255,.6)'); } oval(c, 6, -17, 8, 3.6, -.4); P('#58c96f', -2, -20, 16, 7, 1.2); }
  if (k === 'carrot') { c.rotate(-.7); c.scale(.42, .42); c.translate(-8, 0); bigCarrot(c); }
  if (k === 'pumpkin') { for (const [x, w] of [[-10, 9], [10, 9], [0, 11]]) { oval(c, x, 2, w, 14); P('#ff8c2e', x - w, -12, w * 2, 28, 1.7); } line(c, '#5a9a4c', 5, [[0, -11], [1, -17, 6, -19]]); }
  if (k === 'mushroom') { c.translate(0, 17); mushroom(c, 0, 32, 32, '#ff6b5e'); }
  if (k === 'honey') { rr(c, -13, -10, 26, 26, 8); P('#ffb52e', -13, -10, 26, 26); rr(c, -11, -17, 22, 8, 3); P('#fff0d0', -11, -17, 22, 8); rr(c, -9, -2, 18, 10, 2); fill(c, '#fff6dc'); star(c, 0, 3, 4); fill(c, '#ff9a4a'); }
  if (k === 'elfbread') { soft(c, [[-20, 6], [-14, -9], [2, -13], [18, -6], [20, 7], [0, 12]]); P('#e0a861', -20, -12, 40, 24); for (const x of [-9, 0, 9]) line(c, '#fff0cc', 2.6, [[x - 3, -5], [x + 3, 5]]); oval(c, 13, -10, 8, 3.6, -.5); P('#58c96f', 5, -14, 16, 7, 1.2); }
  if (k === 'shell') { soft(c, [[-3, 16], [-19, 4], [-15, -11], [0, -17], [15, -11], [19, 4], [3, 16]]); P('#ffb3c6', -18, -16, 36, 32); for (const x of [-11, -5, 0, 5, 11]) line(c, '#e0718f', 1.7, [[0, 13], [x * 1.05, -11]]); }
  if (k === 'crystal') for (const [x, h, a, q] of [[-8, 22, -.3, '#a88cff'], [9, 20, .35, '#ff8fd0'], [0, 31, 0, '#5df2d6']]) { c.save(); c.translate(x, 14); c.rotate(a); poly(c, [[-6, 0], [-7, -h * .66], [0, -h], [7, -h * .66], [6, 0]]); P(q, -6, -h, 12, h, 1.6); line(c, 'rgba(255,255,255,.75)', 1.8, [[-2, -4], [-3, -h * .62]]); c.restore(); }
  if (k === 'rope') for (const [r, q] of [[14, '#8fd46a'], [9.5, '#b4ec8a'], [5, '#8fd46a']]) { oval(c, 0, 2, r * 1.2, r); c.strokeStyle = '#3f7a42'; c.lineWidth = 6; c.stroke(); c.strokeStyle = q; c.lineWidth = 3.8; c.stroke(); }
  if (k === 'dust') { soft(c, [[-11, -7], [11, -7], [16, 10], [0, 17], [-16, 10]]); P('#ff9ccf', -15, -7, 30, 24); rr(c, -10, -12, 20, 6, 3); P('#ffe27a', -10, -12, 20, 6, 1.4); for (const [x, y, r] of [[-11, -17, 5], [3, -21, 6], [14, -14, 4], [0, 5, 5.4]]) { star(c, x, y, r); fill(c, '#fff3a0'); } }
  if (k === 'lamp') { rr(c, -11, -9, 22, 24, 7); P('#8fd8ff', -11, -9, 22, 24); c.beginPath(); c.arc(1, 3, 7, .9, 5.4); c.quadraticCurveTo(-1, 3, 5, 8.5); fill(c, '#fff8d0'); rr(c, -13, -13, 26, 6, 3); P('#ffc93a', -13, -13, 26, 6, 1.4); rr(c, -13, 13, 26, 6, 3); P('#ffc93a', -13, 13, 26, 6, 1.4); line(c, '#ffc93a', 2.6, [[-8, -14], [0, -25, 8, -14]]); }
  if (k === 'charm') { oval(c, 0, 5, 11, 12); P('#c98a55', -11, -7, 22, 24); c.beginPath(); c.arc(0, 0, 13, PI, 0); c.closePath(); P('#7a5040', -13, -13, 26, 13); line(c, '#7a5040', 3, [[0, -12], [2, -19]]); star(c, 0, 7, 5); fill(c, '#ffe27a'); }
  if (k === 'goo') { rr(c, -12, -9, 24, 26, 9); P('#d6f5ff', -12, -9, 24, 26); rr(c, -9.500, -1, 19, 16, 6); fill(c, '#8fe04a'); for (const [x, y, r] of [[-3, 6, 3], [4, 10, 2]]) { circ(c, x, y, r); fill(c, '#dcffa8'); } rr(c, -9, -16, 18, 8, 3); P('#b5754a', -9, -16, 18, 8); }
  if (k === 'toy') { circ(c, -8, -12, 5); P('#c98a55', -13, -17, 10, 10, 1.4); circ(c, 8, -12, 5); P('#c98a55', 3, -17, 10, 10, 1.4); circ(c, 0, -6, 11); P('#c98a55', -11, -17, 22, 22); oval(c, 0, 10, 11, 9); P('#c98a55', -11, 1, 22, 18); oval(c, 0, -3, 5, 4); fill(c, '#f7dcc0'); for (const x of [-4, 4]) { circ(c, x, -8, 1.7); fill(c, '#2b1c46'); } circ(c, 0, -4, 1.6); fill(c, '#2b1c46'); ribbon(c, 0, 3, .5, '#ff5f6d'); }
  if (k === 'letter') { rr(c, -18, -11, 36, 24, 3); P('#fff8e6', -18, -11, 36, 24); line(c, '#c9a878', 2, [[-17, -9], [0, 4], [17, -9]]); circ(c, 0, 4, 4.4); P('#ff5f6d', -4, 0, 9, 9, 1.2); }
  if (k === 'kite') { poly(c, [[0, -20], [14, -4], [0, 14], [-14, -4]]); P('#4d8dff', -14, -20, 28, 34); line(c, '#ffe27a', 2.4, [[0, -20], [0, 14]]); line(c, '#ffe27a', 2.4, [[-14, -4], [14, -4]]); line(c, '#ff5f6d', 2.4, [[0, 14], [7, 18, 3, 23]]); }
  if (k === 'wand') { c.rotate(.6); line(c, '#8a5f46', 4.4, [[0, 20], [0, -6]]); star(c, 0, -12, 10); P('#ffe27a', -10, -22, 20, 20, 1.6); }
  if (k === 'baby') { c.scale(.6, .6); c.translate(0, 28); drawPet(c, 'bunny', 0, false, 'happy'); }
  if (k === 'piece') { poly(c, [[-18, -14], [-5, -11], [6, -16], [18, -11], [16, 14], [4, 11], [-6, 16], [-18, 11]]); P('#ffe2a8', -18, -16, 36, 32); line(c, '#c9743a', 2.4, [[-12, 6], [-4, -2, 2, 4], [8, 8, 11, -4]]); for (const q of [-1, 1]) line(c, '#ff4f5e', 2.6, [[7, -6 - 4 * q], [14, -6 + 4 * q]]); }
}
const itemSprite = k => sprite('item' + k, 56, 60, 28, 32, c => drawItem(c, k), 2.4);

/* ---------- inside a shop ---------- */
const SHOP_W = 660, SHOP_DOOR = 90, COUNTER = 440;
const STYLE = { villager: ['#f0cfa8', '#94603f', '#c4574a'], elf: ['#a8c98a', '#7a5a3f', '#4fa65a'], fairy: ['#f0c4e4', '#a06a8a', '#8f6cff'], animal: ['#e6cf9a', '#8a6440', '#e08a3a'], monster: ['#8a84b8', '#5a4d80', '#5df2d6'] };
const shopInside = id => { const s = SHOPS[id]; return sprite('inside' + id, SHOP_W + 40, 370, 20, 320, c => {
  const [wall, wood, trim] = STYLE[s.folk], r = rng(id.length * 9 + 4), g = c.createLinearGradient(0, -310, 0, 0); g.addColorStop(0, sh(wall, -.42)); g.addColorStop(.5, sh(wall, -.16)); g.addColorStop(1, sh(wall, -.06)); c.fillStyle = g; c.fillRect(-20, -320, SHOP_W + 40, 330);
  if (s.folk === 'monster') for (let i = 0; i < 50; i++) { const x = r() * SHOP_W, y = -r() * 300; soft(c, [[x - 24, y], [x - 6, y - 13], [x + 20, y - 7], [x + 13, y + 9]]); fill(c, sh(wall, (r() - .5) * .3)); } else if (s.folk === 'fairy') for (let i = 0; i < 9; i++) { c.strokeStyle = sh(wall, -.12); c.lineWidth = 5; oval(c, 340, -150, 60 + i * 46, 44 + i * 34); c.stroke(); } else for (let x = 0; x < SHOP_W; x += 46) for (let y = -280; y < -70; y += 46) { s.folk === 'elf' ? oval(c, x + 20, y + (x / 46 % 2) * 23, 8, 3.6, .6) : star(c, x + 20, y + (x / 46 % 2) * 23, 5); fill(c, sh(trim, .2) + '77'); }
  rr(c, -20, -62, SHOP_W + 40, 58, 0); paint(c, wood, 0, -62, SHOP_W, 58, 0); for (let y = -8, k = 0; y < 50; y += 12, k++) for (let x = -20 - k * 37 % 90; x < SHOP_W + 20; x += 92) { rr(c, x, y, 91, 12, 1); fill(c, sh(wood, .2 + (r() - .5) * .22 - k * .05)); c.strokeStyle = 'rgba(50,20,40,.45)'; c.lineWidth = 1.1; c.stroke(); }
  oval(c, 280, 15, 130, 12); paint(c, trim, 150, 3, 260, 24); oval(c, 280, 15, 106, 8); c.strokeStyle = sh(trim, .6); c.lineWidth = 3; c.stroke();
  roundDoor(c, SHOP_DOOR, 52, trim); rr(c, 180, -232, 92, 88, s.folk === 'villager' ? 6 : 44); paint(c, '#fff0d8', 180, -232, 92, 88); rr(c, 188, -224, 76, 72, s.folk === 'villager' ? 3 : 36); fill(c, '#9fd8ff'); line(c, '#fff0d8', 5, [[226, -224], [226, -152]]); line(c, '#fff0d8', 5, [[188, -188], [264, -188]]);
  const goods = Object.keys(s.sells); for (let k = 0; k < 2; k++) { const y = -206 + k * 62; rr(c, 316, y, 300, 10, 3); paint(c, wood, 316, y, 300, 10); for (let i = 0; i < 6; i++) { c.save(); c.translate(342 + i * 49, y - 19); c.scale(.92, .92); drawItem(c, goods[(i + k * 6) % goods.length] || 'apple'); c.restore(); } }
  for (const x of [130, 300, 640]) { line(c, '#3a2b55', 2, [[x, -310], [x, -284]]); lantern(c, x, -268, 1.5); } c.save(); c.translate(466, -272); signBoard(c, s.name.toUpperCase(), 0, 190); c.restore(); return [[130, -258, 150, WARM], [300, -258, 150, WARM], [640, -258, 150, WARM]];
}, 1.75); };
const counterSprite = id => { const [, wood, trim] = STYLE[SHOPS[id].folk]; return sprite('counter' + SHOPS[id].folk, 300, 110, 150, 100, c => { rr(c, -126, -58, 252, 60, 6); paint(c, sh(wood, .12), -126, -58, 252, 60, 2.6); for (let x = -108; x < 110; x += 36) { rr(c, x, -44, 30, 38, 4); paint(c, sh(wood, .28), x, -44, 30, 38, 1.6); } rr(c, -136, -68, 272, 13, 5); paint(c, trim, -136, -68, 272, 13, 2.2); }); };
