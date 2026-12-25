'use strict';
// Scenery is painted once into sprites at double size, so it can hold far more detail than
// could be drawn every frame. Each painter may return lights: [x, y, radius, colour].
const SPR = {};
function sprite(key, w, h, ox, oy, paintIt, res = 2) {
  if (SPR[key]) return SPR[key];
  const cv = document.createElement('canvas'); cv.width = w * res; cv.height = h * res;
  const c = cv.getContext('2d'); c.scale(res, res); c.translate(ox, oy);
  const lights = paintIt(c) || []; return (SPR[key] = { cv, w, h, ox, oy, lights });
}
function stamp(c, s, x, y = 0, sx = 1, skew = 0, sy = 1) { c.save(); c.translate(x, y); if (skew) c.transform(1, 0, skew, 1, 0, 0); c.scale(sx, sy); c.drawImage(s.cv, -s.ox, -s.oy, s.w, s.h); c.restore(); }

const WARM = '#ffb257', TEAL = '#5df2d6', PINK = '#ff8fd0', GREEN = '#a8ff6a';

// Leaves painted from the shaded back to the lit front.
function foliage(c, cx, cy, rx, ry, col, n, r, size = 9) {
  const L = Array.from({ length: n }, () => { const a = r() * TAU, d = Math.sqrt(r()); return [cx + cos(a) * d * rx, cy + sin(a) * d * ry, r()]; });
  oval(c, cx, cy, rx * .92, ry * .9); fill(c, sh(col, -.55));
  L.sort((a, b) => a[2] - b[2]).forEach(([x, y, k], i) => {
    const up = clamp(.5 - (y - cy) / ry * .55 - (x - cx) / rx * .25), q = i / n;
    c.fillStyle = sh(col, -.5 + q * .45 + up * .42 + (k - .5) * .12); oval(c, x, y, size * (.6 + r() * .6), size * .55, r() * PI); c.fill();
  });
}
function trunk(c, w, h, col, r) {
  c.beginPath(); c.moveTo(-w * 1.5, 2); c.bezierCurveTo(-w * .6, -h * .12, -w * .7, -h * .5, -w * .42, -h); c.lineTo(w * .42, -h); c.bezierCurveTo(w * .5, -h * .5, w * .7, -h * .14, w * 1.7, 2); c.closePath();
  const g = c.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, sh(col, .25)); g.addColorStop(.4, col); g.addColorStop(1, sh(col, -.55)); c.fillStyle = g; c.fill();
  for (let i = 0; i < 26; i++) { const x = (r() - .5) * w * .8, y = -r() * h * .95; line(c, sh(col, r() > .6 ? .22 : -.45), 1 + r() * 1.6, [[x, y], [x + (r() - .5) * 6, y + 12, x + (r() - .5) * 5, y + 16 + r() * 22]]); }
}
function lantern(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); line(c, '#3a2b55', 1.6, [[0, -16], [0, -7]]); rr(c, -6, -7, 12, 15, 4); paint(c, '#ffd27a', -6, -7, 12, 15, 0); rr(c, -7.5, -9, 15, 4, 2); fill(c, '#3a2b55'); rr(c, -7, 7, 14, 3.5, 1.5); fill(c, '#3a2b55'); oval(c, 0, 1, 2.6, 4.4); fill(c, '#fffbe2'); c.restore(); }
function mushroom(c, x, h, w, col) { soft(c, [[x - w * .16, 0], [x - w * .12, -h * .7], [x + w * .12, -h * .7], [x + w * .2, 0]]); paint(c, '#e9dcf2', x - w * .2, -h, w * .4, h, 1.4); c.beginPath(); c.moveTo(x - w / 2, -h * .6); c.bezierCurveTo(x - w * .45, -h * 1.2, x + w * .45, -h * 1.2, x + w / 2, -h * .6); c.quadraticCurveTo(x, -h * .46, x - w / 2, -h * .6); c.closePath(); paint(c, col, x - w / 2, -h * 1.1, w, h * .6, 1.8); for (const [a, b] of [[-.24, .78], [.02, .92], [.24, .74]]) { oval(c, x + w * a, -h * b, w * .075, w * .055); fill(c, '#f4ffff'); } }
const GLASS = (c, x, y, w, h, arch, r) => { // a warm lit window
  const top = arch ? w / 2 : 3; rr(c, x - 4, y - 4, w + 8, h + 8, [top + 3, top + 3, 3, 3]); paint(c, '#7a4b36', x - 4, y - 4, w + 8, h + 8, 1.6); rr(c, x, y, w, h, [top, top, 1, 1]);
  const g = c.createRadialGradient(x + w / 2, y + h * .65, 1, x + w / 2, y + h * .5, h * .8); g.addColorStop(0, '#fff6c2'); g.addColorStop(.5, '#ffc766'); g.addColorStop(1, '#d9703a'); c.fillStyle = g; c.fill();
  line(c, '#6b3d30', 2.2, [[x + w / 2, y], [x + w / 2, y + h]]); line(c, '#6b3d30', 2.2, [[x, y + h * .5], [x + w, y + h * .5]]);
  rr(c, x - 8, y + h + 3, w + 16, 8, 2); paint(c, '#8a5a3e', x - 8, y + h + 3, w + 16, 8, 1.4); if (r) for (let i = 0; i < 12; i++) { circ(c, x - 6 + (w + 12) * i / 11, y + h + 1 - r() * 6, 2.6 + r() * 2); fill(c, i % 3 ? sh('#4d9a55', (r() - .5) * .5) : from(['#ff7fae', '#ffd04a', '#ff6b5e'], r)); }
};

// One painter for every building, from the crooked bungalow to the mansion.
function building(c, o) {
  const r = rng(o.seed || 1), hw = o.w / 2, fh = 104, H = o.floors * fh, lights = [], gold = o.gold ? '#ffcf4d' : '#8a5a3e';
  const roofPart = (x0, x1, y, h, over, col, flat) => {
    const m = (x0 + x1) / 2, L = x0 - over, R = x1 + over, tl = m - (x1 - x0) / 2 * flat, tr = m + (x1 - x0) / 2 * flat, sag = o.old ? 9 : 3;
    c.save(); c.beginPath(); c.moveTo(L, y + 6); c.quadraticCurveTo(x0 + (tl - x0) * .35, y - h * .28, tl, y - h); c.quadraticCurveTo(m, y - h + sag, tr, y - h); c.quadraticCurveTo(x1 + (tr - x1) * .35, y - h * .28, R, y + 6); c.closePath(); fill(c, sh(col, -.4)); c.save(); c.clip();
    for (let ry = y - h - 4, k = 0; ry < y + 8; ry += 11, k++) for (let x = L - 12 + (k % 2) * 8; x < R + 12; x += 16) { const u = (x - L) / (R - L); rr(c, x, ry, 15.4, 15, [2, 2, 8, 8]); fill(c, sh(col, .22 - u * .42 + (r() - .5) * .22 - (ry - y + h) / h * .06)); c.strokeStyle = sh(col, -.6); c.lineWidth = .9; c.stroke(); if (o.old && r() > .9) { oval(c, x + 7, ry + 6, 9, 5); fill(c, sh('#6fae55', (r() - .5) * .4)); } }
    c.restore(); c.strokeStyle = sh(col, -.7); c.lineWidth = 2.6; c.stroke(); line(c, sh(gold, .1), 5, [[L, y + 7], [R, y + 7]]); line(c, sh(gold, .5), 1.4, [[L, y + 5], [R, y + 5]]); if (flat > .05) line(c, sh(gold, .2), 4, [[tl, y - h], [m, y - h + sag, tr, y - h]]); c.restore();
  };
  const chimney = (x, y) => { rr(c, x - 13, y - 40, 26, 70, 2); paint(c, '#a4644f', x - 13, y - 40, 26, 70); for (let i = 0; i < 7; i++) line(c, '#6b3a36', 1.2, [[x - 12, y - 32 + i * 9], [x + 12, y - 32 + i * 9]]); rr(c, x - 17, y - 46, 34, 9, 2); paint(c, '#c98a6a', x - 17, y - 46, 34, 9); };
  const tower = (x, w, h) => {
    rr(c, x - w / 2, -h, w, h, 3); wall(x - w / 2, -h, w, h); for (let y = -h + 26; y < -70; y += fh) { GLASS(c, x - 10, y, 20, 38, true, null); lights.push([x, y + 20, 80, WARM]); }
    c.save(); poly(c, [[x - w / 2 - 12, -h + 5], [x, -h - w * 1.7], [x + w / 2 + 12, -h + 5]]); paint(c, o.roof, x - w / 2, -h - w * 1.6, w, w * 1.6, 2.6); c.clip(); for (let y = -h - w * 1.6; y < -h + 6; y += 11) line(c, sh(o.roof, -.5), 1.3, [[x - w, y], [x, y + 9, x + w, y]]); c.restore();
    line(c, sh(gold, .2), 5, [[x - w / 2 - 13, -h + 5], [x + w / 2 + 13, -h + 5]]); line(c, gold, 3, [[x, -h - w * 1.7], [x, -h - w * 1.7 - 26]]); circ(c, x, -h - w * 1.7 - 26, 4.5); paint(c, '#ffcf4d', x - 5, -h - w * 1.7 - 31, 9, 9);
    soft(c, [[x + 2, -h - w * 1.7 - 20], [x + 20, -h - w * 1.7 - 24], [x + 38, -h - w * 1.7 - 14], [x + 20, -h - w * 1.7 - 8], [x + 2, -h - w * 1.7 - 5]]); paint(c, '#ff5f8f', x, -h - w * 1.7 - 24, 36, 18, 1.6);
  };
  function wall(x, y, w, h) {
    const g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, sh(o.wall, .3)); g.addColorStop(.5, o.wall); g.addColorStop(1, sh(o.wall, -.32)); c.fillStyle = g; c.fill(); c.strokeStyle = sh(o.wall, -.65); c.lineWidth = 2.4; c.stroke();
    for (let i = 0; i < w * h / 700; i++) { oval(c, x + 6 + r() * (w - 12), y + r() * h, 3 + r() * 9, 1.2 + r() * 2, 0); fill(c, r() > .5 ? 'rgba(255,255,255,.10)' : 'rgba(60,20,70,.07)'); }
  }
  c.save(); if (o.old) c.transform(1, 0, o.lean || -.03, 1, 0, 0);
  if (o.towers) for (const k of [-1, 1]) tower(k * (hw + 2), 74, H * .92 + 34);
  chimney(hw * .52, -H - o.rh * .55); if (o.floors > 1) chimney(-hw * .6, -H - o.rh * .5);
  if (o.spire) tower(0, 92, H + o.rh + 30);
  roofPart(-hw, hw, -H, o.rh, 24, o.roof, o.flat ?? .55); rr(c, -hw, -H, o.w, H, 2); wall(-hw, -H, o.w, H);
  const sg = c.createLinearGradient(0, -H, 0, -H + 34); sg.addColorStop(0, 'rgba(30,12,60,.5)'); sg.addColorStop(1, 'rgba(30,12,60,0)'); c.fillStyle = sg; c.fillRect(-hw, -H, o.w, 34);
  const beam = pts => { line(c, sh(o.beam, -.6), 10, pts); line(c, o.beam, 7, pts); line(c, sh(o.beam, .3), 1.6, pts.map(p => p.map((v, i) => (i % 2 ? v - 2 : v - 1.5)))); };
  if (o.beam) { for (let f = 0; f <= o.floors; f++) beam([[-hw + 4, -f * fh - (f ? 0 : 6)], [hw - 4, -f * fh - (f ? 0 : 6)]]); for (const x of [-hw + 5, hw - 5]) beam([[x, -4], [x, -H]]); if (o.old) { beam([[-hw + 8, -H + 6], [-hw + 44, -H + 44]]); beam([[hw - 8, -H + 6], [hw - 44, -H + 44]]); } }
  else for (let f = 1; f <= o.floors; f++) { rr(c, -hw - 6, -f * fh - 4, o.w + 12, 9, 3); paint(c, gold, -hw, -f * fh - 4, o.w, 9, 1.6); }
  for (let x = -hw; x < hw - 6; x += 21) { rr(c, x, -15 - r() * 4, 20, 18, 6); paint(c, from(['#8f8aa8', '#a29cb5', '#7d7899'], r), x, -18, 20, 18, 1.4); }
  const n = max(2, floor(o.w / 92)), gap = o.w / n;
  for (let f = 0; f < o.floors; f++) for (let i = 0; i < n; i++) { const x = -hw + gap * (i + .5), y = -f * fh - 82; if (!f && abs(x) < 48) continue; GLASS(c, x - 15, y, 30, 42, !o.beam, r); lights.push([x, y + 22, 95, WARM]); }
  if (o.porch) { for (const x of [-52, 52]) { rr(c, x - 7, -112, 14, 112, 3); paint(c, '#fff6e6', x - 7, -112, 14, 112); } poly(c, [[-76, -108], [0, -156], [76, -108]]); paint(c, '#fff0d2', -76, -150, 150, 46, 2.4); star(c, 0, -122, 11); paint(c, '#ffcf4d', -10, -132, 20, 20, 1.6); rr(c, -78, -112, 156, 9, 3); paint(c, '#ffcf4d', -78, -112, 156, 9, 1.6); }
  rr(c, -27, -84, 54, 86, [27, 27, 0, 0]); paint(c, '#c7b7cf', -27, -84, 54, 86); rr(c, -21, -77, 42, 78, [21, 21, 0, 0]); paint(c, o.door || '#c2553f', -21, -77, 42, 78); for (const x of [-10, 0, 10]) line(c, 'rgba(50,10,40,.35)', 1.6, [[x, -72], [x, -2]]); circ(c, 13, -36, 3.4); paint(c, '#ffcf4d', 10, -39, 7, 7, 1.2); rr(c, -9, -64, 18, 14, 7); fill(c, '#ffdf8a');
  for (const x of [-40, 40]) { lantern(c, x, -62, 1.05); lights.push([x, -60, 130, WARM]); }
  if (o.ivy) for (const [x, y, a, b] of o.ivy) foliage(c, x, y, a, b, '#4f9a5a', floor(a * b / 14), r, 5);
  if (o.sign) { rr(c, -46, -108, 92, 22, 4); paint(c, '#6b4634', -46, -108, 92, 22); c.fillStyle = '#ffe6a8'; c.font = '800 13px "Arial Rounded MT Bold", sans-serif'; c.textAlign = 'center'; c.fillText(o.sign, 0, -92); }
  rr(c, -36, -5, 72, 8, 3); paint(c, '#b5afc6', -36, -5, 72, 8, 1.6); c.restore(); return lights;
}
const HOUSES = [
  { name: 'Old Bungalow', w: 270, floors: 1, rh: 92, wall: '#e8c79a', roof: '#a05a4c', beam: '#7b4c38', old: true, ivy: [[-122, -62, 24, 50], [118, -30, 22, 26]] },
  { name: 'Cosy Cottage', w: 340, floors: 1, rh: 118, wall: '#f6dcae', roof: '#c4574a', beam: '#7b4c38', ivy: [[-158, -40, 20, 36]] },
  { name: 'Big House', w: 420, floors: 2, rh: 112, wall: '#f4cdb4', roof: '#a4508a', beam: '#74466a', ivy: [[-196, -60, 22, 60]] },
  { name: 'Grand Manor', w: 520, floors: 2, rh: 110, wall: '#ecd0ee', roof: '#6a56c4', gold: true, towers: true, porch: true },
  { name: 'Gigantic Mansion', w: 660, floors: 3, rh: 104, wall: '#fff0d4', roof: '#3f7ad0', gold: true, towers: true, porch: true, spire: true, flat: .74 },
];
const houseSprite = l => sprite('house' + l, 1000, 760, 500, 740, c => building(c, { seed: l + 3, ...HOUSES[l - 1] }));
const houseTop = l => HOUSES[l - 1].floors * 104 + HOUSES[l - 1].rh + (l === 5 ? 200 : l === 4 ? 60 : 30);

const PROP = {
  oak: { w: 380, h: 440, ox: 190, v: 3, sway: 1, f(c, r, v) { const col = ['#3f9a78', '#7a5fc0', '#4fae62'][v]; trunk(c, 24, 250, '#7a5a52', r); for (const [a, b, d, e] of [[-10, -190, -90, -262], [10, -200, 92, -270]]) { line(c, '#4a3440', 17, [[a, b], [a, b - 40, d, e]]); line(c, '#7a5a52', 11, [[a, b], [a, b - 40, d, e]]); } for (const [x, y, a, b] of [[-88, -268, 80, 62], [90, -276, 82, 60], [0, -238, 84, 46], [0, -340, 104, 78]]) foliage(c, x, y, a, b, col, 190, r, 11); const out = []; for (const [x, y] of [[-84, -186], [76, -196], [20, -170]]) { line(c, '#2d2145', 1.4, [[x, y - 50], [x, y - 14]]); lantern(c, x, y, 1.2); out.push([x, y, 190, WARM]); } return out; } },
  pine: { w: 240, h: 460, ox: 120, v: 2, sway: .7, f(c, r, v) { trunk(c, 13, 110, '#6b4c4a', r); for (let i = 0; i < 6; i++) { const y = -66 - i * 58, w = 104 - i * 15; foliage(c, 0, y - 18, w, 38, ['#2f7f78', '#3d8f63'][v], 120 - i * 10, r, 9); } } },
  dead: { w: 620, h: 460, ox: 310, v: 2, sway: .3, f(c, r, v) { const grow = (x, y, a, len, w) => { if (w < 1.6) return; const x2 = x + cos(a) * len, y2 = y + sin(a) * len, mx = (x + x2) / 2 + (r() - .5) * len * .4; line(c, '#251c40', w + 3, [[x, y], [mx, (y + y2) / 2, x2, y2]]); line(c, '#655683', w, [[x, y], [mx, (y + y2) / 2, x2, y2]]); line(c, 'rgba(200,190,255,.35)', w * .22, [[x - w * .25, y], [mx - w * .25, (y + y2) / 2, x2 - w * .2, y2]]); const n = w > 9 ? 3 : 2; for (let i = 0; i < n; i++) grow(x2, y2, a + (i - (n - 1) / 2) * .75 + (r() - .5) * .5, len * (.66 + r() * .16), w * .62); }; trunk(c, 17, 70, '#655683', r); grow(0, -58, -PI / 2 + (v ? .14 : -.14), 92, 25); lantern(c, v ? 40 : -44, -128, 1.2); return [[v ? 40 : -44, -128, 180, GREEN]]; } },
  bush: { w: 180, h: 100, ox: 90, v: 3, f(c, r, v) { const col = ['#4aa565', '#5a4fa8', '#7a9a4a'][v]; foliage(c, -36, -24, 38, 30, col, 80, r, 8); foliage(c, 36, -26, 40, 32, col, 80, r, 8); foliage(c, 0, -36, 42, 38, col, 110, r, 8); for (let i = 0; i < 12; i++) { star(c, (r() - .5) * 130, -10 - r() * 50, 4.5, r(), .6); fill(c, from(['#ffd1ea', '#fff3b0', '#ffffff'], r)); } } },
  shrooms: { w: 150, h: 100, ox: 75, v: 2, f(c, r, v) { const col = v ? '#ff7fb8' : '#4fd6d0'; mushroom(c, -32, 38, 34, col); mushroom(c, 32, 30, 28, col); mushroom(c, 2, 66, 58, col); return [[0, -46, 170, v ? PINK : TEAL]]; } },
  lamp: { w: 90, h: 220, ox: 45, v: 1, f(c) { rr(c, -4, -170, 8, 170, 3); paint(c, '#4a3f73', -4, -170, 8, 170); rr(c, -11, -12, 22, 14, 4); paint(c, '#4a3f73', -11, -12, 22, 14); line(c, '#4a3f73', 4, [[0, -166], [4, -190, 20, -184]]); lantern(c, 20, -166, 1.7); return [[20, -164, 270, WARM]]; } },
  grave: { w: 90, h: 100, ox: 45, v: 4, f(c, r, v) { c.rotate((v - 1.5) * .06); if (v === 3) { rr(c, -7, -66, 14, 66, 3); paint(c, '#a5a0c0', -7, -66, 14, 66); rr(c, -22, -52, 44, 13, 3); paint(c, '#a5a0c0', -22, -52, 44, 13); } else { rr(c, -22, -58, 44, 60, [22, 22, 3, 3]); paint(c, ['#a5a0c0', '#8f8bb0', '#b5aec6'][v], -22, -58, 44, 60, 2.4); c.fillStyle = '#4b4370'; c.font = '800 12px "Arial Rounded MT Bold", sans-serif'; c.textAlign = 'center'; c.fillText(['OOPS', 'BRB', 'ZZZ'][v], 0, -34); line(c, '#6a6390', 1.6, [[8, -20], [14, -12], [10, -4]]); } foliage(c, -12, -3, 18, 7, '#5f9a5a', 26, r, 4); } },
  jack: { w: 90, h: 80, ox: 45, v: 2, f(c, r, v) { const k = v ? .8 : 1; c.scale(k, k); for (const [x, w] of [[-17, 14], [17, 14], [0, 17]]) { oval(c, x, -23, w, 23); paint(c, '#ff8c2e', x - w, -46, w * 2, 46); } soft(c, [[-3, -44], [-5, -56], [5, -60], [4, -44]]); paint(c, '#5a9a4c', -5, -58, 10, 14); c.fillStyle = '#fff3a0'; for (const p of [[[-17, -26], [-10, -36], [-4, -26]], [[5, -26], [11, -36], [18, -26]], [[-18, -18], [-9, -14], [-5, -18], [1, -13], [7, -18], [11, -14], [19, -18], [10, -5], [-9, -5]]]) { poly(c, p); c.fill(); } return [[0, -20 * k, 140, '#ff9c3d']]; } },
  crypt: { w: 220, h: 220, ox: 110, v: 1, f(c, r) { for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) { rr(c, -78 + x * 26 + (y % 2) * 4 - 2, -20 - y * 20, 25, 19, 3); paint(c, from(['#8d88ad', '#a09abd', '#7b769f'], r), -78 + x * 26, -20 - y * 20, 25, 19, 1.4); } poly(c, [[-94, -120], [0, -124], [94, -120], [88, -136], [-88, -136]]); paint(c, '#b5afd0', -94, -136, 188, 16); poly(c, [[-80, -136], [0, -178], [80, -136]]); paint(c, '#9d97bd', -80, -178, 160, 42); star(c, 0, -150, 11); fill(c, '#5a5385'); rr(c, -26, -84, 52, 84, [26, 26, 0, 0]); const g = c.createLinearGradient(0, -84, 0, 0); g.addColorStop(0, '#1b1440'); g.addColorStop(1, '#4fd67a'); c.fillStyle = g; c.fill(); for (const x of [-13, 0, 13]) line(c, '#2a2250', 3.4, [[x, -78], [x, 0]]); foliage(c, -66, -122, 32, 16, '#4f9a5a', 40, r, 6); foliage(c, 72, -14, 24, 18, '#4f9a5a', 40, r, 6); return [[0, -24, 170, GREEN]]; } },
  fence: { w: 220, h: 100, ox: 110, v: 1, f(c) { line(c, '#2c2450', 4, [[-108, -22], [108, -22]]); line(c, '#2c2450', 4, [[-108, -58], [108, -58]]); for (let x = -100; x <= 100; x += 20) { line(c, '#3a3066', 4, [[x, 0], [x, -70]]); poly(c, [[x - 5, -68], [x, -82], [x + 5, -68]]); fill(c, '#5a4d94'); } } },
  barrow: { w: 180, h: 130, ox: 90, v: 1, f(c, r) { line(c, '#6b4634', 7, [[-52, -44], [-84, -58]]); poly(c, [[-62, -60], [62, -60], [48, -22], [-48, -22]]); paint(c, '#a5653f', -62, -60, 124, 40); for (const y of [-48, -36]) line(c, '#6b3d2c', 1.6, [[-56, y], [56, y]]); rr(c, -68, -66, 136, 9, 3); paint(c, '#c4845a', -68, -66, 136, 9); circ(c, 14, -18, 19); c.strokeStyle = '#5a3a2c'; c.lineWidth = 6; c.stroke(); circ(c, 14, -18, 5); paint(c, '#8a5a3e', 9, -23, 10, 10); } },
  stump: { w: 150, h: 90, ox: 75, v: 1, f(c, r) { trunk(c, 40, 52, '#8a6452', r); oval(c, 0, -54, 38, 11); paint(c, '#e2b98c', -38, -64, 76, 22); for (const k of [.7, .42, .18]) { c.strokeStyle = '#a5754f'; c.lineWidth = 1.6; oval(c, 0, -54, 38 * k, 11 * k); c.stroke(); } mushroom(c, 48, 24, 22, '#ff9a4a'); } },
  rock: { w: 170, h: 100, ox: 85, v: 2, f(c, r, v) { soft(c, [[-70, 0], [-62, -40], [-24, -66], [26, -62], [62, -34], [72, 0]]); paint(c, v ? '#d9b48c' : '#8d88ad', -70, -64, 140, 64, 2.4); soft(c, [[-50, -34], [-22, -58], [16, -55], [-8, -36]]); fill(c, 'rgba(255,255,255,.2)'); line(c, 'rgba(50,30,80,.4)', 2, [[18, -52], [26, -30], [16, -14]]); foliage(c, 44, -5, 24, 9, '#5fae6a', 30, r, 5); } },
  palm: { w: 420, h: 430, ox: 180, v: 1, sway: 1, f(c, r) { const T = [[0, 2], [6, -130, 40, -238]]; line(c, '#4a2c2c', 27, T); line(c, '#b0794e', 21, T); for (let i = 0; i < 17; i++) { const k = i / 17, x = 2 * k * (1 - k) * 6 + k * k * 40, y = 2 * k * (1 - k) * -130 - k * k * 238; line(c, '#7a4b36', 2.4, [[x - 10, y - 2], [x, y + 4, x + 10, y - 2]]); } for (const a of [2.75, .2, -2.6, -.45, -2, -1.1]) { c.save(); c.translate(42, -238); c.rotate(a); for (let i = 0; i < 24; i++) { const x = 6 + i * 5, y = x * x * .0036 * (cos(a) > 0 ? 1 : -1); for (const k of [-1, 1]) { c.save(); c.translate(x, y); c.rotate(k * .9); oval(c, 14, 0, 19 - i * .45, 3.6); fill(c, sh('#3fae72', k > 0 ? -.3 + r() * .1 : .1 + r() * .2)); c.restore(); } } c.restore(); } for (const [x, y] of [[34, -230], [50, -228], [42, -222]]) { circ(c, x, y, 8); paint(c, '#7a4b36', x - 8, y - 8, 16, 16); } } },
  pier: { w: 420, h: 110, ox: 210, v: 1, f(c, r) { for (const x of [-170, -60, 50, 160]) { rr(c, x - 8, -24, 16, 100, 4); paint(c, '#7a5040', x - 8, -24, 16, 100); } for (let x = -200; x < 196; x += 25) { rr(c, x, -14, 24, 12, 3); paint(c, from(['#b57f58', '#c48f66', '#a5704c'], r), x, -14, 24, 12, 1.6); } } },
  light: { w: 260, h: 520, ox: 130, v: 1, f(c, r) { poly(c, [[-46, 0], [-30, -330], [30, -330], [46, 0]]); paint(c, '#fff3e0', -46, -330, 92, 330, 2.6); c.save(); c.clip(); for (const y of [-300, -186, -72]) { c.fillStyle = '#ff5f6d'; c.fillRect(-60, y, 120, 56); } const g = c.createLinearGradient(-46, 0, 46, 0); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(40,10,80,.45)'); c.fillStyle = g; c.fillRect(-60, -340, 120, 340); c.restore(); rr(c, -44, -342, 88, 13, 4); paint(c, '#5a4d94', -44, -342, 88, 13); rr(c, -26, -390, 52, 48, 4); paint(c, '#fff0a8', -26, -390, 52, 48); for (const x of [-9, 9]) line(c, '#5a4d94', 3, [[x, -390], [x, -342]]); c.beginPath(); c.arc(0, -390, 33, PI, 0); c.closePath(); paint(c, '#ff5f6d', -33, -423, 66, 33); circ(c, 0, -426, 6); paint(c, '#ffcf4d', -6, -432, 12, 12); GLASS(c, -11, -250, 22, 32, true); GLASS(c, -11, -140, 22, 32, true); rr(c, -20, -60, 40, 62, [20, 20, 0, 0]); paint(c, '#4d8dff', -20, -60, 40, 62); return [[0, -366, 420, '#fff0b0'], [0, -234, 90, WARM], [0, -124, 90, WARM]]; } },
  flowers: { w: 130, h: 60, ox: 65, v: 3, f(c, r, v) { for (let i = 0; i < 13; i++) { const x = (r() - .5) * 110, h = 14 + r() * 26; line(c, '#3f8a55', 2.4, [[x, 0], [x + 4, -h * .5, x + 2, -h]]); for (let k = 0; k < 5; k++) { oval(c, x + 2 + cos(k * TAU / 5) * 4, -h + sin(k * TAU / 5) * 4, 3.6, 3.6); fill(c, [['#ff84c4', '#ffb0d8'], ['#8f8bff', '#c0bcff'], ['#ffd04a', '#fff0a0']][v][k % 2]); } circ(c, x + 2, -h, 2.4); fill(c, '#fff6c8'); } } },
};
const VILLAGE = [{ w: 230, floors: 2, rh: 92, wall: '#d8a8c4', roof: '#6a4a9a', beam: '#5f3f5a', old: true, lean: .03, sign: 'BAKERY' }, { w: 250, floors: 1, rh: 120, wall: '#a9c8d8', roof: '#c46a4a', beam: '#6b4634', old: true, lean: -.04, sign: 'TOYS' }, { w: 220, floors: 2, rh: 104, wall: '#e8c890', roof: '#3f8a8a', beam: '#6b4634', old: true, lean: -.025, sign: 'PETS' }];
function propSprite(type, v = 0) {
  if (type === 'shop') return sprite('shop' + v, 420, 460, 210, 445, c => building(c, { seed: v + 20, ...VILLAGE[v % 3] }));
  const p = PROP[type]; v %= p.v; return sprite(type + v, p.w, p.h, p.ox, p.h - (type === 'pier' ? 80 : 8), c => p.f(c, rng(type.length * 31 + v * 7 + 5), v));
}
// Water platforms and islets.
const padSprite = (type, w) => sprite('pad' + type + w, w + 80, 260, w / 2 + 40, 200, c => {
  const r = rng(w), hw = w / 2;
  if (type === 'lily') { oval(c, 0, 5, hw, 11); paint(c, '#3fae6a', -hw, -6, w, 22, 2.4); for (let i = -4; i <= 4; i++) line(c, 'rgba(220,255,190,.4)', 1.5, [[0, 5], [i * hw * .2, 5 + (i % 2 ? -7 : 7)]]); for (let k = 0; k < 7; k++) { c.save(); c.translate(hw * .62, -2); c.rotate((k - 3) * .38); oval(c, 0, -12, 5.5, 13); paint(c, '#ff9ccf', -5, -25, 11, 26, 1.4); c.restore(); } circ(c, hw * .62, -5, 4); fill(c, '#ffe27a'); return [[hw * .62, -12, 110, PINK]]; }
  if (type === 'raft') { for (let x = -hw; x < hw - 10; x += 19) { rr(c, x, -4, 18, 17, 6); paint(c, from(['#b57f58', '#c48f66', '#a5704c'], r), x, -4, 18, 17); } for (const y of [1, 8]) line(c, '#f0dcb4', 3, [[-hw, y], [hw, y]]); line(c, '#7a5040', 5, [[-hw + 14, -2], [-hw + 14, -58]]); lantern(c, -hw + 14, -62, 1.2); return [[-hw + 14, -62, 170, WARM]]; }
  if (type === 'turtle') { soft(c, [[hw - 10, -4], [hw + 14, -20], [hw + 30, -14], [hw + 28, 0], [hw + 4, 8]]); paint(c, '#7fd08a', hw - 6, -18, 36, 24); eye(c, hw + 18, -9, 4.6, '#2b1c46'); line(c, '#2b1c46', 1.5, [[hw + 20, -2], [hw + 26, -3]]); c.beginPath(); c.moveTo(-hw - 4, 10); c.bezierCurveTo(-hw * .9, -8, hw * .9, -8, hw + 4, 10); c.closePath(); paint(c, '#2f8f86', -hw, -4, w, 16, 2.4); for (let i = -2; i <= 2; i++) { oval(c, i * hw * .36, 3, hw * .14, 3.6); fill(c, '#66d0b4'); } return; }
  soft(c, [[-hw - 6, 14], [-hw, 1], [-hw * .5, -3], [hw * .5, -3], [hw, 1], [hw + 6, 14], [hw * .6, 30], [-hw * .6, 30]]); paint(c, '#f0cf94', -hw, -2, w, 26, 2.4); for (let i = 0; i < 22; i++) { const x = (r() - .5) * w * .9; line(c, sh('#5fbf6a', (r() - .5) * .6), 2.2, [[x, 1], [x + 2, -8, x + (r() - .5) * 12, -9 - r() * 8]]); }
});

/* ---------- ground, one tile per region ---------- */
const TILE = 640;
const groundSprite = kind => sprite('ground' + kind, TILE, 300, 0, 50, c => {
  const r = rng(kind.length * 9 + 2), K = { garden: ['#4faa5c', '#7a5236'], woods: ['#2f8f7c', '#54405f'], grave: ['#5f7f86', '#4c446e'], village: ['#8f86ae', '#5a4a66'], beach: ['#f2cd92', '#d9a566'], meadow: ['#8fc04f', '#8a5f3a'], grove: ['#4fb08a', '#6a4a78'], mountain: ['#b4b8dc', '#565080'] }[kind];
  const g = c.createLinearGradient(0, 0, 0, 230); g.addColorStop(0, sh(K[1], .12)); g.addColorStop(1, sh(K[1], -.62)); c.fillStyle = g; c.fillRect(0, 0, TILE, 250);
  const wrap = (x, f) => { for (const o of [-TILE, 0, TILE]) if (x + o > -90 && x + o < TILE + 90) { c.save(); c.translate(x + o, 0); f(); c.restore(); } };
  for (let i = 0; i < 46; i++) { const x = r() * TILE, y = 40 + r() * 180, w = 7 + r() * 24, k = r(); wrap(x, () => { oval(c, 0, y, w, w * .58); paint(c, sh(K[1], (k - .4) * .5), -w, y - w * .5, w * 2, w, 1.4); }); }
  if (kind === 'village') { for (let row = 0; row < 3; row++) for (let i = 0; i < 20; i++) { const x = i * 32 + (row % 2) * 16, k = r(), y = 1 + row * 15; wrap(x, () => { rr(c, 0, y, 31, 14, 6); paint(c, sh(K[0], (k - .5) * .4), 0, y, 31, 14, 1.4); }); } return; }
  const G = c.createLinearGradient(0, -4, 0, 34); G.addColorStop(0, sh(K[0], .25)); G.addColorStop(1, sh(K[0], -.45)); c.fillStyle = G; c.beginPath(); c.moveTo(0, -1); c.lineTo(TILE, -1); for (let x = TILE; x >= 0; x -= 10) c.lineTo(x, 24 + sin(x / TILE * TAU * 5) * 5 + sin(x / TILE * TAU * 13) * 4); c.closePath(); c.fill();
  if (kind === 'beach') { for (let i = 0; i < 130; i++) { circ(c, r() * TILE, r() * 40, 1 + r()); fill(c, r() > .5 ? '#fff0c8' : '#c48f56'); } return; }
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < 330; i++) { const x = r() * TILE, h = (pass ? 8 : 15) * (.5 + r()), b = (r() - .5) * 11, k = r(), y = pass ? 8 + r() * 12 : 4; wrap(x, () => line(c, sh(K[0], pass ? -.2 + k * .5 : -.45 + k * .5), 1.8, [[0, y], [b * .2, y - h * .6, b, y - h]])); }
});

/* ---------- distant hills, painted for night and for day ---------- */
const LT = 1600;
const layerSprite = (i, day) => sprite(`layer${i}${day}`, LT, 460, 0, 420, c => {
  const r = rng(i * 17 + 3), col = [['#3d3f8c', '#8f8fd0'], ['#2b2d70', '#5f92c0'], ['#191d50', '#2f8578']][i][day], fog = [['#5b58a8', '#ffcfb8'], ['#474591', '#f3cdb8'], ['#33357a', '#8fd0b0']][i][day], u = TAU / LT;
  const y = x => (i === 0 ? -210 - 70 * sin(x * u * 2) - 42 * sin(x * u * 5 + 1) - 24 * abs(sin(x * u * 11)) - 9 * sin(x * u * 37) : i === 1 ? -130 - 34 * sin(x * u * 3 + 2) - 18 * sin(x * u * 7) : -58 - 16 * sin(x * u * 4 + 1));
  const G = c.createLinearGradient(0, -320, 0, 30); G.addColorStop(0, col); G.addColorStop(.6, col); G.addColorStop(1, fog); c.fillStyle = G;
  c.beginPath(); c.moveTo(0, 60); for (let x = 0; x <= LT; x += 5) c.lineTo(x, y(x)); c.lineTo(LT, 60); c.closePath(); c.fill();
  if (i === 1) { const X = 980, Y = y(980) + 8; c.fillStyle = sh(col, -.2); for (const [x, w, h] of [[-58, 26, 92], [-28, 60, 66], [34, 28, 122], [66, 20, 74]]) { c.fillRect(X + x, Y - h, w, h + 6); poly(c, [[X + x - 6, Y - h], [X + x + w / 2, Y - h - w * 1.3], [X + x + w + 6, Y - h]]); c.fill(); c.fillStyle = '#ffd27a'; for (let k = 0; k < 3; k++) c.fillRect(X + x + w / 2 - 2, Y - h + 12 + k * 19, 5, 8); c.fillStyle = sh(col, -.2); } }
  if (i > 0) for (let k = 0; k < (i === 1 ? 90 : 64); k++) { const x0 = r() * LT, h = (i === 1 ? 26 : 88) * (.6 + r() * .8), w = h * .36, q = sh(col, (r() - .6) * .3); for (const o of [-LT, 0, LT]) { const x = x0 + o; if (x < -60 || x > LT + 60) continue; const b = y((x + LT) % LT) + 9; c.fillStyle = q; for (let j = 0; j < 4; j++) { const yy = b - h * j * .23, ww = w * (1 - j * .2); poly(c, [[x - ww, yy], [x, yy - h * .42], [x + ww, yy]]); c.fill(); } } }
}, 1);
// Dark, blurred leaves close to the camera give the picture depth.
const nearSprite = v => sprite('near' + v, 420, 220, 210, 190, c => {
  const r = rng(v + 60); if ('filter' in c) c.filter = 'blur(5px)';
  for (let i = 0; i < 24; i++) { const x = (r() - .5) * 260, h = 60 + r() * 100, b = (r() - .5) * 150; c.fillStyle = sh(['#12303a', '#1c1f48', '#143a34'][v], (r() - .5) * .4); c.beginPath(); c.moveTo(x - 9, 30); c.quadraticCurveTo(x + b * .1 - 8, -h * .6, x + b, -h); c.quadraticCurveTo(x + b * .3 + 13, -h * .5, x + 11, 30); c.fill(); }
}, 1);

const glowCache = {};
function glowSprite(col) { if (glowCache[col]) return glowCache[col]; const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, col); g.addColorStop(.25, col + 'a0'); g.addColorStop(.55, col + '38'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); return (glowCache[col] = cv); }
