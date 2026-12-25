'use strict';
// Pictures that only the 3D run needs: everybody seen from behind, road surfaces and things to jump over.

/* ---------- people from behind ---------- */
// ph is the running phase, how is '' | 'air' | 'slide' | 'hurt'. atk runs from 1 to 0 while you hit.
function drawBack(c, L, ph, how = '', atk = 0, held = null) {
  const air = how === 'air', slide = how === 'slide', s = air || slide ? 0 : sin(ph), sw = sin(ph) * 2.4, h = L.hairCol, shoe = L.shoe || '#6a4bd0';
  const bent = (pts, w, col) => { line(c, sh(col, -.68), w + 3.6, pts); line(c, sh(col, -.1), w, pts); };
  c.save(); c.translate(0, slide ? 20 : air ? -4 : -abs(cos(ph)) * 5); if (slide) c.scale(1.08, .74);
  for (const k of [-1, 1]) { // the foot behind you shows its sole
    const q = k * s, lift = air ? (k < 0 ? 15 : 7) : slide ? 2 : max(0, q) * 17, x = k * (slide ? 17 : 7.5), y = slide ? -8 : -4 - lift;
    bent([[k * 5.5, -25], [k * (slide ? 16 : 9), -17 - lift * .3, x, y - 3]], 8.6, L.bottom); rr(c, x - 6, y - 7, 12, 11 + lift * .22, 5); paint(c, shoe, x - 6, y - 7, 12, 12); if (lift > 6) { rr(c, x - 4, y - 5, 8, 8, 3.5); fill(c, '#fff4e0'); }
  }
  const arm = k => {
    const q = -k * s, up = air || slide, hit = k > 0 && atk > 0 ? sin(atk * PI) : 0, hx = k * (up ? 27 : 17) + hit * -6, hy = up ? -62 : -34 - q * 9 - hit * 46;
    bent([[k * 11, -48], [k * (23 - hit * 4), -42 - hit * 14, hx, hy]], 7, L.top); circ(c, hx, hy, 5); paint(c, L.skin, hx - 5, hy - 5, 10, 10, 1.8);
    if (k > 0 && held) { c.save(); c.translate(hx, hy); c.rotate(hit ? -1.3 : -.95); held(c); c.restore(); }
  };
  arm(s > 0 ? 1 : -1); // the arm in front of the body goes first
  if (L.dress) soft(c, [[-9, -53], [9, -53], [13, -40], [22 + sw, -18], [8 + sw, -14], [-8 + sw, -14], [-22 + sw, -18], [-13, -40]]); else soft(c, [[-11, -54], [11, -54], [15, -42], [13, -21], [-13, -21], [-15, -42]]);
  paint(c, L.top, -15, -53, 30, 34); if (L.dress) { line(c, sh(L.top, -.4), 2.4, [[-11, -38], [0, -36, 11, -38]]); ribbon(c, 0, -37, .62, sh(L.top, .45)); } else line(c, sh(L.top, .5), 2, [[-11, -27], [0, -25, 11, -27]]);
  if (L.armour) drawArmour(c, L.armour, true);
  arm(s > 0 ? -1 : 1);
  c.save(); c.translate(0, -52); c.rotate(sin(ph) * .05); c.translate(0, 52);
  for (const k of [-1, 1]) { circ(c, k * 24, -68, 5); paint(c, L.skin, k * 24 - 5, -73, 10, 10, 1.8); }
  soft(c, [[-14, -95], [14, -95], [26, -77], [20, -55], [7, -48], [-7, -48], [-20, -55], [-26, -77]]); paint(c, L.skin, -24, -95, 48, 46);
  const P = (x, y, w, q, col = h) => paint(c, col, x, y, w, q), tight = L.hat === 'cap' || L.hat === 'beanie';
  if (L.hair === 'curly') {
    soft(c, [[-20, -96], [0, tight ? -98 : -106], [20, -96], [32, -76], [25, -55], [0, -50], [-25, -55], [-32, -76]]); P(-32, -106, 64, 56, sh(h, -.12)); if (!tight) for (let i = 0; i < 9; i++) { const a = PI * (1.04 + i * .115), x = cos(a) * 25, y = -82 + sin(a) * 21; oval(c, x, y, 7.8, 6.4, a + PI / 2); P(x - 8, y - 7, 16, 14); }
    for (const [x, y, len, lean] of [[-29, -82, 40, -4], [29, -82, 40, 4], [-21, -88, 48, -3], [21, -88, 48, 3], [-12, -92, 54, -1], [12, -92, 54, 1], [0, -94, 58, 0]]) ringlet(c, h, x, y, len, 11.5, lean, sw);
  } else {
    const low = { long: -34, bob: -52, ponytail: -58, buns: -58, spiky: -60, short: -60 }[L.hair] ?? -60, wide = L.hair === 'long' || L.hair === 'bob' ? 29 : 25;
    if (L.hair === 'buns') for (const k of [-1, 1]) { circ(c, k * 16, -97, 10); P(k * 16 - 10, -107, 20, 20); }
    if (L.hair === 'spiky') { poly(c, [[-26, -66], [-33, -80], [-24, -84], [-27, -99], [-13, -94], [-7, -109], [2, -97], [13, -107], [17, -93], [29, -97], [25, -83], [33, -78], [26, -64], [16, -52], [8, -60], [0, -50], [-8, -60], [-17, -52]]); P(-28, -106, 56, 54); }
    else { soft(c, [[-14, -98], [14, -98], [wide, -80], [wide - 2 + sw, low - 6], [wide * .5 + sw, low], [-wide * .5 + sw, low], [-wide + 2 + sw, low - 6], [-wide, -80]]); P(-wide, -98, wide * 2, 98 + low); }
    for (const x of [-14, -5, 5, 14]) line(c, sh(h, x < 0 ? .24 : -.3), 2, [[x * .5, -93], [x * 1.2, -78, x + sw * .8, low - 7]]); shine(c, 0, -73, 20.5, PI * 1.16, PI * 1.5, 3.4);
    if (L.hair === 'ponytail') { soft(c, [[-7, -88], [7, -88], [13 + sw, -64], [7 + sw * 3.5, -38], [-5 + sw * 3.5, -38], [-12 + sw, -64]]); P(-12, -88, 24, 50); line(c, sh(h, .3), 2, [[-3, -80], [-5 + sw, -62, sw * 3, -46]]); rr(c, -8, -90, 16, 7, 3.5); paint(c, '#ff84c4', -8, -90, 16, 7); }
  }
  if (L.armour && L.armour !== 'padded') drawHelmet(c, L.armour);
  else if (L.hat === 'cap') { c.beginPath(); c.arc(0, -80, 25, PI, 0); c.closePath(); paint(c, '#ff5f6d', -25, -105, 50, 25); c.beginPath(); c.arc(0, -80, 8, PI, 0); c.closePath(); fill(c, h); circ(c, 0, -105, 2.8); paint(c, '#fff0d0', -3, -108, 6, 6); }
  else if (L.hat === 'beanie') { c.save(); c.translate(0, -80); c.scale(1.2, 1.1); c.translate(0, 80); drawHat(c, 'beanie'); c.restore(); } else if (L.hat === 'bow') ribbon(c, 0, -97, 1.15, '#ff5fa8'); else if (L.hat === 'crown') drawHat(c, 'crown');
  c.restore(); c.restore();
}
function drawPetBack(c, kind, ph, t, atk = 0) {
  const s = sin(ph), hop = abs(s), hit = sin(atk * PI), feet = (col, w = 6, x = 9) => { for (const k of [-1, 1]) { oval(c, k * x, -4 - max(0, k * s) * 9, w, 5.5); paint(c, col, k * x - w, -10, w * 2, 11); } };
  c.save(); c.translate(0, -hop * (kind === 'bunny' ? 15 : 6));
  if (kind === 'bunny') {
    const W = '#fbf7f4'; feet(W, 8); for (const k of [-1, 1]) { c.save(); c.translate(k * 8, -60); c.rotate(k * (.12 + hop * .25)); oval(c, 0, -17, 7, 21); paint(c, W, -7, -38, 14, 42); c.restore(); }
    soft(c, [[-12, -38], [12, -38], [20, -16], [12, -2], [-12, -2], [-20, -16]]); paint(c, W, -18, -38, 36, 36); soft(c, [[-13, -68], [13, -68], [23, -52], [14, -36], [-14, -36], [-23, -52]]); paint(c, W, -22, -68, 44, 32); circ(c, s * 2, -13, 9); paint(c, '#ffffff', -9, -22, 18, 18);
    c.save(); c.translate(17, -36 - hit * 14); c.rotate(-1.2 - hit * .5); c.scale(.72, .72); bigCarrot(c); c.restore();
  } else if (kind === 'cat') {
    const G = '#9aa0b4'; feet(G, 6, 8); soft(c, [[-11, -42], [11, -42], [16, -18], [10, -6], [-10, -6], [-16, -18]]); paint(c, G, -15, -42, 30, 36); for (const y of [-32, -24, -16]) line(c, sh(G, -.35), 3, [[-7, y], [0, y - 3, 7, y]]);
    for (const k of [-1, 1]) { poly(c, [[k * 6, -66], [k * 17, -82], [k * 22, -58]]); paint(c, G, k * 14 - 8, -82, 16, 24); } soft(c, [[-14, -72], [14, -72], [24, -55], [15, -40], [-15, -40], [-24, -55]]); paint(c, G, -23, -72, 46, 32);
    const T = [[0, -10], [s * 14, -30, s * 9 + 4, -52]]; line(c, sh(G, -.68), 11, T); line(c, G, 7.5, T); circ(c, s * 9 + 4, -52, 4.4); fill(c, '#fbf7f4'); oval(c, 0, -70, 19, 5); paint(c, '#372a5c', -19, -75, 38, 10); rr(c, -12, -96, 24, 26, [3, 3, 1, 1]); paint(c, '#43336f', -12, -96, 24, 26); c.fillStyle = '#ff5f8f'; c.fillRect(-12, -78, 24, 5);
    c.save(); c.translate(19, -34 - hit * 12); c.rotate(.35); line(c, '#1b1430', 5.5, [[0, 4], [0, -26]]); line(c, '#5b4a92', 2.6, [[0, 3], [0, -25]]); star(c, 0, -33, 8 + hit * 5, t * 2); paint(c, '#ffe27a', -8, -41, 16, 16, 1.4); c.restore();
  } else if (kind === 'dog') {
    const B = '#a8683a', M = '#f0cfa4'; feet(M, 6.5, 10); soft(c, [[-13, -42], [13, -42], [18, -20], [11, -6], [-11, -6], [-18, -20]]); paint(c, B, -17, -42, 34, 36); soft(c, [[-14, -68], [14, -68], [22, -52], [14, -38], [-14, -38], [-22, -52]]); paint(c, B, -21, -68, 42, 30);
    for (const k of [-1, 1]) { soft(c, [[k * 12, -68], [k * 22, -64], [k * (27 + hop * 6), -42], [k * 21, -36], [k * 15, -48]]); paint(c, sh(B, -.25), k * 20 - 8, -66, 16, 30); } ribbon(c, 0, -38, .85, '#4d8dff'); c.save(); c.translate(0, -16); c.rotate(sin(t * 16) * .55); soft(c, [[-5, 4], [-4, -14], [0, -26], [5, -14], [5, 4]]); paint(c, B, -5, -26, 10, 30); c.restore();
  } else if (kind === 'horse') {
    const B = '#d99a63', F = '#6a4a86', Q = ['#8a6cff', '#ff84c4', '#ffd04a']; for (const k of [-1, 1]) { const l = max(0, k * s) * 12; rr(c, k * 11 - 5, -30 - l * .3, 10, 28 - l * .5, 5); paint(c, B, k * 11 - 5, -30, 10, 28); rr(c, k * 11 - 6, -8 - l, 12, 8, 3); paint(c, F, k * 11 - 6, -8 - l, 12, 8); }
    soft(c, [[-14, -86], [14, -86], [16, -62], [0, -54], [-16, -62]]); paint(c, B, -16, -86, 32, 32); for (const k of [-1, 1]) { poly(c, [[k * 5, -84], [k * 13, -100], [k * 15, -82]]); paint(c, B, k * 5 - 4, -98, 12, 16); } soft(c, [[-17, -58], [17, -58], [23, -38], [15, -20], [-15, -20], [-23, -38]]); paint(c, B, -22, -58, 44, 38);
    Q.forEach((q, i) => { soft(c, [[-5 + i * 5, -90], [3 + i * 3 - 3, -92], [6 + i * 3 + s * 4, -66], [-2 + i * 4 + s * 3, -52], [-7 + i * 4, -66]]); paint(c, q, -8, -92, 18, 40, 1.4); }); Q.forEach((q, i) => line(c, q, 6.5, [[0, -46], [(i - 1) * 9 + s * 9, -30, (i - 1) * 7 + s * 13, -9]]));
  } else {
    const W = '#eef3fb', D = '#a9bcd6'; for (const k of [-1, 1]) { soft(c, [[k * 14, -18], [k * 34, -16 - s * k * 8], [k * 36, -6 - s * k * 8], [k * 16, -6]]); paint(c, D, k * 24 - 12, -18, 24, 14); } soft(c, [[-13, -38], [13, -38], [22, -16], [12, -1], [-12, -1], [-22, -16]]); paint(c, W, -21, -38, 42, 38); for (const [x, y] of [[-8, -14], [2, -22], [9, -12]]) { oval(c, x, y, 3, 2.2); fill(c, D); }
    soft(c, [[-14, -66], [14, -66], [23, -50], [14, -34], [-14, -34], [-23, -50]]); paint(c, W, -22, -66, 44, 32); ribbon(c, 0, -65, 1.1, '#ff5fa8'); c.save(); c.translate(18, -26 - hit * 14); c.rotate(-1.15 - hit * .5); c.scale(.6, .6); bigFish(c); c.restore();
  }
  c.restore();
}

/* ---------- surfaces: `turf` and `road` tiles repeat in both directions ---------- */
const PLACES = {
  beach: { turf: '#f0cb8e', road: '#c48f66' }, village: { turf: '#8a80a8', road: '#9d95bd' }, grave: { turf: '#4f7a74', road: '#8d88ad' }, woods: { turf: '#2f8a70', road: '#8a6452' }, garden: { turf: '#55b862', road: '#e2c9a4' },
};
const TURF = 512, ROAD_W = 560; // the road picture is a little wider than the road, with a ragged edge
const turfSprite = k => sprite('turf' + k, TURF, TURF, 0, 0, c => {
  const r = rng(k.length * 7 + 1), col = PLACES[k].turf; c.fillStyle = sh(col, -.12); c.fillRect(0, 0, TURF, TURF);
  const wrap = f => { const x = r() * TURF, y = r() * TURF, q = r(), a = r(); for (const ox of [-TURF, 0, TURF]) for (const oy of [-TURF, 0, TURF]) if (x + ox > -70 && x + ox < TURF + 70 && y + oy > -70 && y + oy < TURF + 70) { c.save(); c.translate(x + ox, y + oy); f(q, a); c.restore(); } };
  for (let i = 0; i < 70; i++) wrap((q, a) => { c.globalAlpha = .2; oval(c, 0, 0, 18 + q * 44, 12 + a * 26, a * 3); fill(c, sh(col, (q - .5) * .7)); });
  if (k === 'village') for (let i = 0; i < 520; i++) wrap((q, a) => { rr(c, -11, -8, 18 + q * 10, 15, 6); paint(c, sh(col, (a - .55) * .5), -11, -8, 24, 15, 1.2); });
  else if (k === 'beach') { for (let i = 0; i < 22; i++) wrap((q, a) => line(c, sh(col, a > .5 ? .2 : -.16), 2.4, [[-46, 0], [-20, -9 * q - 4, 0, 0], [22, 8 * q + 4, 46, 0]])); for (let i = 0; i < 700; i++) wrap((q, a) => { circ(c, 0, 0, .8 + q * 1.3); fill(c, a > .5 ? '#fff0c8' : '#c48f56'); }); }
  else for (let i = 0; i < 2100; i++) wrap((q, a) => line(c, sh(col, -.45 + q * .85), 2, [[0, 0], [(a - .5) * 5, -6, (a - .5) * 13, -9 - q * 8]]));
  if (k === 'garden' || k === 'woods') for (let i = 0; i < 26; i++) wrap((q, a) => { star(c, 0, 0, 5, q, .6); fill(c, k === 'woods' ? (a > .5 ? '#ff9a4a' : '#8f7fd8') : a > .6 ? '#ff9ccf' : a > .3 ? '#fff3b0' : '#ffffff'); });
}, 1);
const roadSprite = k => sprite('road' + k, ROAD_W, 512, 0, 0, c => {
  const r = rng(k.length * 5 + 9), col = PLACES[k].road, H = 512, e = 42, W = ROAD_W - e * 2, edge = y => (k === 'beach' ? .25 : 1) * 6 * sin(y / H * TAU * 3) + (k === 'beach' ? 0 : 4) * sin(y / H * TAU * 7 + 1);
  c.save(); c.beginPath(); for (let y = -8; y <= H + 8; y += 8) c.lineTo(e + edge(y), y); for (let y = H + 8; y >= -8; y -= 8) c.lineTo(e + W - edge(y + 170), y); c.closePath(); fill(c, sh(col, -.4)); c.clip();
  const n = { beach: 12, village: 16, grave: 6, woods: 0, garden: 8 }[k], q = H / (n || 1);
  if (k === 'beach') for (let i = 0; i < n; i++) { rr(c, e - 14 + r() * 9, i * q + 1.5, W + 20 + r() * 6, q - 3, 5); paint(c, sh(col, (r() - .5) * .36), e, i * q, W, q, 1.8); for (let j = 0; j < 7; j++) { const x = e + r() * W, y = i * q + 8 + r() * (q - 16); line(c, sh(col, -.34), 1.4, [[x, y], [x + 30, y + 3, x + 50 + r() * 60, y]]); } for (const x of [e + 18, e + W - 18]) { circ(c, x, (i + .5) * q, 3.4); fill(c, sh(col, -.62)); } }
  else if (n) for (let i = 0; i < n; i++) for (let x = -60 + (i % 2) * q * .7; x < ROAD_W; ) { const w = q * (k === 'village' ? 1.35 : .9 + r() * .9); rr(c, x + 2, i * q + 2, w - 4, q - 4, k === 'village' ? 11 : 13); paint(c, sh(col, (r() - .5) * .42), x, i * q, w, q, 1.8); if (k === 'grave' && r() > .55) line(c, sh(col, -.5), 2, [[x + w * .3, i * q + 5], [x + w * .5, i * q + q * .5], [x + w * .35, i * q + q - 6]]); x += w; }
  else { for (let i = 0; i < 260; i++) { const x = e + r() * W, y = r() * H, w = 4 + r() * 22; for (const o of [-H, 0, H]) { oval(c, x, y + o, w, w * .55, r() * .3); c.globalAlpha = .4; fill(c, sh(col, (r() - .45) * .6)); } c.globalAlpha = 1; } }
  const g = c.createLinearGradient(e, 0, e + W, 0); g.addColorStop(0, 'rgba(26,10,60,.4)'); g.addColorStop(.16, 'rgba(26,10,60,0)'); g.addColorStop(.84, 'rgba(26,10,60,0)'); g.addColorStop(1, 'rgba(26,10,60,.4)'); c.fillStyle = g; c.fillRect(0, 0, ROAD_W, H); c.restore();
  if (k !== 'beach') for (let i = 0; i < 190; i++) { const y = r() * H, side = i % 2, x = side ? e + W - edge(y + 170) : e + edge(y), a = (r() - .5) * 26, col2 = sh(k === 'village' ? '#5fae6a' : PLACES[k].turf, (r() - .5) * .6); for (const o of [-H, 0, H]) line(c, col2, 3.4, [[x + (side ? 8 : -8), y + o], [x, y + o - 6, x + a * .6, y + o - 6 + a * .3]]); }
  if (k === 'woods' || k === 'garden') for (let i = 0; i < 30; i++) { oval(c, e + r() * W, 8 + r() * (H - 16), 8, 4, r() * 6); fill(c, from(k === 'woods' ? ['#ff9a4a', '#d9603a', '#ffd04a'] : ['#ffb0d8', '#ffffff', '#ffd0e6'], r)); }
}, 1);
const seaSprite = () => sprite('sea', 512, 512, 0, 0, c => {
  const r = rng(12); c.fillStyle = '#2f9fc4'; c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 150; i++) { const x = r() * 512, y = r() * 512, w = 26 + r() * 60, k = r(); for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) line(c, k > .7 ? 'rgba(235,255,255,.75)' : k > .35 ? 'rgba(120,225,235,.55)' : 'rgba(18,80,140,.4)', 2 + k * 4, [[x + ox - w, y + oy], [x + ox - w * .4, y + oy - 11, x + ox, y + oy], [x + ox + w * .5, y + oy + 10, x + ox + w, y + oy]]); }
}, 1);
// A stream across the road.
const streamSprite = () => sprite('stream', 900, 260, 0, 0, c => {
  const r = rng(8), bank = (y, k) => { c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= 900; x += 20) c.lineTo(x, y + sin(x * .03 + k) * 7 + sin(x * .071) * 5); }; bank(22, 0); for (let x = 900; x >= 0; x -= 20) c.lineTo(x, 238 + sin(x * .034) * 8); c.closePath(); fill(c, '#5b4a3c'); bank(38, 0); for (let x = 900; x >= 0; x -= 20) c.lineTo(x, 226 + sin(x * .034) * 8); c.closePath();
  const g = c.createLinearGradient(0, 30, 0, 230); g.addColorStop(0, '#135a86'); g.addColorStop(.5, '#2fa3c8'); g.addColorStop(1, '#8fe6ea'); c.fillStyle = g; c.fill(); for (let i = 0; i < 70; i++) { const x = r() * 880, y = 56 + r() * 156, w = 16 + r() * 40; line(c, `rgba(235,255,255,${.25 + r() * .5})`, 3, [[x, y], [x + w / 2, y - 7, x + w, y]]); }
  for (let i = 0; i < 26; i++) { const x = r() * 900, y = i % 2 ? 30 : 232; oval(c, x, y, 13 + r() * 12, 8 + r() * 5); paint(c, sh('#a5a0c0', (r() - .5) * .4), x - 18, y - 9, 36, 18, 1.6); }
}, 1);

/* ---------- things in the way ---------- */
const barkSprite = () => sprite('bark', 512, 256, 0, 0, c => { const r = rng(4); c.fillStyle = '#8a5f46'; c.fillRect(0, 0, 512, 256); for (let i = 0; i < 240; i++) { const x = r() * 512, y = r() * 256; line(c, sh('#8a5f46', r() > .5 ? .3 : -.5), 1.6 + r() * 3, [[x, y], [x + 30, y + (r() - .5) * 8, x + 50 + r() * 70, y]]); } for (let i = 0; i < 9; i++) foliage(c, r() * 512, r() * 90, 34, 15, '#5fae6a', 40, r, 6); for (const x of [120, 390]) { oval(c, x, 150, 18, 13); paint(c, '#5a3a2c', x - 18, 137, 36, 26); } }, 1);
const crateSprite = () => sprite('crate', 256, 256, 0, 0, c => { const r = rng(6), B = '#c98f58'; c.fillStyle = sh(B, -.6); c.fillRect(0, 0, 256, 256); for (let i = 0; i < 5; i++) { rr(c, 6, 6 + i * 49, 244, 46, 4); paint(c, sh(B, (r() - .5) * .3), 6, 6 + i * 49, 244, 46); for (let j = 0; j < 5; j++) { const x = 20 + r() * 150, y = 16 + i * 49 + r() * 26; line(c, sh(B, -.35), 1.6, [[x, y], [x + 30, y + 4, x + 60, y]]); } } c.save(); c.translate(128, 128); for (const a of [PI / 4]) { c.rotate(a); rr(c, -160, -17, 320, 34, 4); paint(c, sh(B, .12), -160, -17, 320, 34); } c.restore(); for (const [x, y, w, h] of [[0, 0, 256, 30], [0, 226, 256, 30], [0, 0, 30, 256], [226, 0, 30, 256]]) { c.fillStyle = sh(B, .16); c.fillRect(x, y, w, h); c.strokeStyle = sh(B, -.6); c.lineWidth = 3; c.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3); } for (const x of [15, 241]) for (const y of [15, 241]) { circ(c, x, y, 5); fill(c, '#6a5a86'); } }, 1);
// A beam to slide under. The sign hangs at head height.
const archSprite = () => sprite('arch', 640, 290, 320, 280, c => {
  const r = rng(3); for (const k of [-1, 1]) { rr(c, k * 280 - 16, -236, 32, 240, 5); paint(c, '#8a5f46', k * 280 - 16, -236, 32, 240, 3); for (let i = 0; i < 9; i++) line(c, '#5f3f30', 2, [[k * 280 - 10 + r() * 18, -230 + i * 25], [k * 280 - 10 + r() * 18, -214 + i * 25]]); foliage(c, k * 280, -8, 40, 18, '#5fae6a', 60, r, 7); }
  rr(c, -312, -196, 624, 42, 8); paint(c, '#a5704c', -312, -196, 624, 42, 3); for (let i = 0; i < 26; i++) { const x = -300 + r() * 560; line(c, '#6b4634', 2, [[x, -188 + r() * 26], [x + 40, -186 + r() * 26]]); } for (const x of [-196, 196]) for (const k of [-1, 1]) line(c, '#e8d4a8', 4, [[x + k * 44, -160], [x + k * 44, -122]]);
  for (let i = 0; i < 4; i++) { const x = -262 + i * 131; rr(c, x, -128, 131, 48, 6); paint(c, i % 2 ? '#fff4dc' : '#ff5f6d', x, -128, 131, 48, 3); } for (let x = -300; x < 310; x += 50) foliage(c, x, -198, 34, 15, x % 100 ? '#4f9a5a' : '#7a5fc0', 34, r, 6); for (const x of [-236, 0, 236]) { line(c, '#2d2145', 2, [[x, -196], [x, -186]]); }
  c.fillStyle = '#2a1650'; for (let i = 0; i < 4; i++) { const x = -196.500 + i * 131; for (const y of [-117, -99]) { poly(c, [[x - 20, y], [x + 20, y], [x, y + 13]]); c.fillStyle = i % 2 ? '#ff5f6d' : '#fff4dc'; c.fill(); } }
});
// The arrow at a corner. It points right; the picture is mirrored for a left turn.
const turnSprite = () => sprite('turnsign', 700, 260, 350, 250, c => {
  const r = rng(5); for (let x = -330; x <= 330; x += 36) { rr(c, x - 15, -112 - r() * 16, 30, 116, 6); paint(c, sh('#a5704c', (r() - .5) * .3), x - 15, -122, 30, 126); } for (const y of [-92, -34]) { rr(c, -346, y, 692, 16, 5); paint(c, '#8a5f46', -346, y, 692, 16); }
  rr(c, -170, -232, 340, 128, 18); paint(c, '#2a1a5e', -170, -232, 340, 128, 5); rr(c, -158, -220, 316, 104, 12); c.strokeStyle = '#ffc85a'; c.lineWidth = 5; c.stroke(); for (const x of [-96, -6, 84]) { poly(c, [[x - 34, -206], [x + 8, -206], [x + 44, -168], [x + 8, -130], [x - 34, -130], [x + 2, -168]]); paint(c, '#ffd04a', x - 34, -206, 78, 76, 3); }
});
const coinSprite = () => sprite('coin', 48, 48, 24, 24, c => { circ(c, 0, 0, 20); paint(c, '#ffc93a', -20, -20, 40, 40, 3); circ(c, 0, 0, 14); c.strokeStyle = '#c9861a'; c.lineWidth = 2.4; c.stroke(); star(c, 0, 0, 10); fill(c, '#fff0b0'); });
const blobShadow = () => sprite('blobshadow', 128, 128, 64, 64, c => { const g = c.createRadialGradient(0, 0, 4, 0, 0, 62); g.addColorStop(0, 'rgba(18,8,46,.62)'); g.addColorStop(.6, 'rgba(18,8,46,.34)'); g.addColorStop(1, 'rgba(18,8,46,0)'); c.fillStyle = g; c.fillRect(-64, -64, 128, 128); }, 1);
const castleSprite = () => sprite('castle', 170, 110, 85, 102, c => { const B = '#f0c888'; soft(c, [[-78, 4], [-66, -20], [0, -30], [66, -20], [78, 4]]); paint(c, B, -76, -28, 152, 32); for (const [x, w, h] of [[-42, 34, 62], [42, 34, 62], [0, 46, 78]]) { rr(c, x - w / 2, -h, w, h - 8, 3); paint(c, sh(B, .08), x - w / 2, -h, w, h); for (const k of [-1, 0, 1]) { rr(c, x + k * w * .36 - 5, -h - 8, 10, 11, 2); paint(c, sh(B, .1), x + k * w * .36 - 5, -h - 8, 10, 11, 1.6); } } rr(c, -9, -36, 18, 28, [9, 9, 0, 0]); fill(c, '#8a5a3a'); line(c, '#7a4b36', 2.6, [[0, -84], [0, -100]]); poly(c, [[0, -101], [18, -94], [0, -88]]); paint(c, '#ff5f8f', 0, -101, 18, 13, 1.4); });
// Six steps of a walk, so a crowd costs no more than a crowd of pictures.
const STEPS_N = 6, crowdSprite = (id, i) => sprite(`crowd${id}-${i}`, 150, 170, 75, 150, c => {
  const ph = i / STEPS_N * TAU, m = ['blob', 'furry', 'bat'][id - 5]; if (m) drawMonster(c, m, MONSTER_COLS[m][id % 3], ph, i / STEPS_N * TAU / 5, ''); else { const p = zombiePose(ph, i * .35); p.la = [1.9 + sin(ph) * .2, 2.2]; p.ra = [1.7 - sin(ph) * .2, 1.9]; drawPerson(c, zombieLook(id * 3 + 1), p); }
}, 1.7);
const cheerSprite = (p, i) => sprite(`cheer${p.id}-${i}`, 130, 150, 65, 135, c => drawPerson(c, p.look, cheerPose(i * .175 + p.id)), 1.6);
