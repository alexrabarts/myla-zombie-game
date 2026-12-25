'use strict';
// Two players on two devices. PeerJS introduces the devices to each other by room code; after that they
// talk directly. Each device runs its own hero, pet, coins and shop. The device that opened the room (the
// host) runs the zombies. Rescues, feeding and scenes are shared as events.
const ROOM_ID = 'zmb-rescue-3k7-', LETTERS = 'BCDFGHJKMNPQRSTVWXZ', STEPS = ['', 'feed', 'bed', 'look', 'fight', 'free', 'run', 'peace'], FOE_KINDS = ['plain', 'quick', 'big', 'blob', 'furry', 'bat', 'beast', 'wizard', 'king', 'slime'], Z_STATES = ['walk', 'wind', 'stun'];
const net = { peer: null, conn: null, on: false, guest: false, code: '', want: '', last: 0, sent: 0, n: 0, quiet: false };
let mate = null; // your friend: { name, look, kind, hero, pet, inside, busy, ate, bag, trail, say }

const send = m => { if (net.conn && net.conn.open) try { net.conn.send(m); } catch { /* the connection is closing */ } };
const share = m => { if (net.on) send(m); };
const num = (v, lo, hi, or = 0) => (Number.isFinite(v) ? clamp(v, lo, hi) : or), r1 = v => Math.round(v * 10) / 10, pick = (list, v) => (list.includes(v) ? v : list[0]);
// Everything from the other device is checked, because anybody can type a room code.
const cleanLook = (l = {}) => ({ girl: !!l.girl, dress: !!l.dress, skin: pick(SKINS, l.skin), hair: pick(HAIRS, l.hair), hairCol: pick(HAIR_COLS, l.hairCol), eye: pick(EYES, l.eye), top: pick(CLOTHES, l.top), shoe: pick(CLOTHES, l.shoe), hat: pick(HATS, l.hat), bottom: /^#[0-9a-f]{6}$/i.test(l.bottom) ? l.bottom : '#4d6db5' });
const ids = (list, n) => [...new Set(Array.isArray(list) ? list : [])].filter(i => Number.isInteger(i) && i >= 0 && i < n);

/* ---------- opening and joining a room ---------- */
const status = text => { $('friendText').textContent = text; };
const loaded = {}, loadScript = src => (loaded[src] ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { delete loaded[src]; no(new Error('no script')); }; document.head.append(s); }));
const loadPeer = () => loadScript('js/vendor/peerjs.min.js');
// The square that a camera can read. It is made on this device and holds the address of the game with the room code after the #, which browsers do not send to the website.
async function drawCode(code) {
  const cv = $('roomPic'); if (cv.dataset.code === code) return; cv.hidden = true; try { await loadScript('js/vendor/qrcode.js'); } catch { return; } if (net.code !== code) return; // typing the letters still works
  const q = qrcode(0, 'M'); q.addData(`${location.origin}${location.pathname}#room=${code}`); q.make(); const n = q.getModuleCount(), s = 8, c = cv.getContext('2d'); cv.width = cv.height = (n + 8) * s; c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height); c.fillStyle = '#000';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) c.fillRect((x + 4) * s, (y + 4) * s, s, s); cv.dataset.code = code; cv.hidden = false;
}
function fromLink() { const m = /^#room=([a-z]{5})$/i.exec(location.hash); if (!m) return; history.replaceState(null, '', location.pathname + location.search); if (mode !== 'title') setMode('title'); showFriend(); joinRoom(m[1]); }
function showFriend() {
  const inGame = playing(); net.back = inGame ? 'play' : 'title'; setMode('friend'); $('friendMenu').hidden = !!net.code || net.on; $('friendRoom').hidden = !net.code; $('roomCode').textContent = net.code; $('joinRow').hidden = inGame; $('codeBox').value = ''; $('nameRow').hidden = net.on || !!heroName || (inGame && G.name !== 'You'); if (net.code) drawCode(net.code);
  $('btnHost').firstChild.textContent = inGame ? 'Open a room for this game' : loadSaves().length ? `Open a room for ${loadSaves()[0].name === 'You' ? 'my newest game' : `${loadSaves()[0].name}'s game`}` : 'Open a room';
  status(net.on ? `You are playing with ${mate ? mate.name : 'your friend'}.` : net.code ? '' : 'Two players, two devices. One opens a room. The other scans the picture, or types the code.'); $('friendGo').hidden = !inGame; $('friendLeave').textContent = net.on ? 'Stop playing together' : net.code ? 'Close the room' : 'Back';
}
async function hostRoom(tries = 0) {
  if (!playing() || net.back === 'title') { const s = loadSaves()[0]; if (!s) { net.want = 'host'; return openCreator(); } start(s); setMode('friend'); net.back = 'play'; }
  hangUp(); status('Opening the room...'); try { await loadPeer(); } catch { return status('The room could not open. Check the internet and try again.'); }
  const code = Array.from(crypto.getRandomValues(new Uint8Array(5)), v => LETTERS[v % LETTERS.length]).join(''), peer = net.peer = new Peer(ROOM_ID + code, { debug: 0 });
  peer.on('open', () => { if (net.peer !== peer) return; net.code = code; if (mode === 'friend') showFriend(); });
  peer.on('connection', c => { if (net.conn) { c.on('open', () => { c.send({ k: 'full' }); setTimeout(() => c.close(), 500); }); return; } wire(c, false); });
  peer.on('disconnected', () => setTimeout(() => { if (net.peer === peer && !peer.destroyed && peer.disconnected) peer.reconnect(); }, 2000)); // keeps the code working
  peer.on('error', e => { if (net.peer !== peer) return; if (e.type === 'unavailable-id' && tries < 4) return hostRoom(tries + 1); if (!net.code) { hangUp(); status('The room could not open. Check the internet and try again.'); } });
}
async function joinRoom(code) {
  code = code.toUpperCase().replace(/[^A-Z]/g, ''); if (code.length !== 5) return status('The code has 5 letters.');
  if (!readJson(SET_KEY, null)) { net.want = code; return openCreator(); } // first time on this device: make a character
  hangUp(); status('Looking for the room...'); try { await loadPeer(); } catch { return status('Could not connect. Check the internet and try again.'); }
  const peer = net.peer = new Peer({ debug: 0 }), fail = text => { if (net.peer !== peer || net.on) return; hangUp(); status(text); };
  peer.on('open', () => { if (net.peer === peer) wire(peer.connect(ROOM_ID + code, { reliable: true, serialization: 'json' }), true); });
  peer.on('error', e => fail(e.type === 'peer-unavailable' ? 'No room has that code. Check the letters.' : 'Could not connect. Check the internet and try again.')); setTimeout(() => fail('The room did not answer. Try again.'), 20000);
}
function wire(c, guest) {
  net.conn = c; net.guest = guest; net.ready = false; net.last = performance.now();
  c.on('open', () => { net.last = performance.now(); net.ready = !guest; }); c.on('data', m => { if (net.conn === c && m && typeof m === 'object') { net.last = performance.now(); try { hear(m); } catch (e) { console.error(e); } } });
  c.on('close', () => { if (net.conn === c) lost(); }); c.on('error', () => { if (net.conn === c) lost(); });
}
// The friend is gone. The game goes on alone, and a host's room code keeps working.
function lost() {
  const was = net.on, name = mate?.name; net.conn = null; net.on = net.guest = net.ready = false; mate = null; for (const p of G.people) p.by = null; G.shots = G.shots.filter(s => !s.ghost);
  if (was) toast(`${name || 'Your friend'} left. You can keep playing.`, 6); if (!net.code && net.peer) { net.peer.destroy(); net.peer = null; }
}
function hangUp() { send({ k: 'bye' }); const { peer, conn } = net; net.peer = net.conn = null; net.code = ''; net.on = net.guest = net.ready = false; mate = null; for (const p of G.people) p.by = null; setTimeout(() => { if (conn) conn.close(); if (peer) peer.destroy(); }, 200); }
addEventListener('pagehide', () => send({ k: 'bye' }));

/* ---------- what the devices tell each other ---------- */
const settledDown = () => ['play', 'pause', 'shop', 'say', 'friend', 'chat', 'map'].includes(mode) && !G.scene && !G.cine;
// The missions and the broken houses are shared; what you carry is your own.
const cleanQuests = q => Object.fromEntries(Object.keys(QUESTS).filter(id => q && Object.hasOwn(q, id) && [1, 2].includes(q[id]?.s)).map(id => [id, { s: q[id].s, n: num(q[id].n, 0, 99) | 0 }]));
const cleanBroken = b => ['h1', 'h2', 'h3', 'h4'].filter(h => Array.isArray(b) && b.includes(h));
const friendName = n => { const t = String(n || '').trim().slice(0, 12); return !t || t === 'You' ? 'Friend' : t; }; // 'You' is what a player with no name is called on their own screen
const blankMate = m => ({ area: 'town', run: null, name: friendName(m.name), look: cleanLook(m.look), kind: PETS[m.pet] ? m.pet : 'bunny', inside: false, busy: true, ate: 0, bag: [0, 0], trail: [], say: null, hero: { x: HOME + 190, y: 0, vx: 0, vy: 0, face: 1, ph: 0, atk: 0, down: 0, inv: 0, hp: 5, max: 5, ground: true, weapon: 'fist', armour: 'none', side: 'hero' }, pet: { x: HOME + 130, y: 0, face: 1, sp: 0, ph: 0, atk: 0, inv: 0, hp: 3, side: 'pet' } });
const HEAR = {
  full() { hangUp(); status('Two people are already playing in that room.'); }, bye() { lost(); },
  world(m) { // the guest builds the host's world around their own coins and things
    if (!net.guest || net.on) return; const id = `f-${String(m.id).slice(0, 40)}`, mine = loadSaves().find(s => s.id === id) || {}, chapter = m.chapter === 2 ? 2 : 1, fed = {}; for (const i of ids(Object.keys(m.fed || {}).map(Number), 10)) fed[i] = num(m.fed[i], 0, 3) | 0;
    const step = pick(STEPS, m.step), same = mine.chapter === chapter && mine.step === step; net.on = true; mate = blankMate(m); mate.busy = true;
    start({ ...mine, id, chapter, step, beaten: ids(m.beaten, FOES2.length), saved: ids(m.saved, 10), fed, q: cleanQuests(m.q), broken: cleanBroken(m.broken), day: num(m.day, 1, 9999, 1) | 0, clock: num(m.clock, 0, FULL_T - 1, 24), area: Object.hasOwn(AREAS, m.area) ? m.area : 'town', track: Object.hasOwn(QUESTS, m.track) ? m.track : 'm1', jobs: makeJobs(num(m.day, 1, 9999, 1) | 0), house: max(mine.house || 1, num(m.house, 1, 5, 1) | 0), wear: num(m.wear, 0, WEAR_MAX) | 0, guard: bestGuard(mine.guard, m.guard), lap: num(m.lap, 0, 9) | 0, ate: same || step !== 'feed' ? mine.ate || 0 : 0 });
    send({ k: 'hello', name: G.name, look: G.look, pet: G.pet }); toast(`You are playing with ${mate.name}!`, 6); sfx.happy();
  },
  hello(m) { if (net.guest || net.on) return; mate = blankMate(m); net.on = true; toast(`${mate.name} is here! Fight together.`, 6); sfx.happy(); if (mode === 'friend') setMode('play'); },
  me(m) {
    if (!mate || !Array.isArray(m.h) || !Array.isArray(m.p)) return; const h = mate.hero, p = mate.pet, area = Object.hasOwn(AREAS, m.r) ? m.r : 'town', inside = m.i === 'home' || Object.hasOwn(SHOPS, m.i) ? m.i : false, first = !mate.seen, room = inside !== mate.inside || area !== mate.area; mate.seen = true; mate.inside = inside; mate.area = area; mate.busy = !!m.b; mate.ate = num(m.t, 0, 3) | 0; mate.bag = [num(m.g?.[0], 0, 999), num(m.g?.[1], 0, 999)]; mate.eat = Object.hasOwn(FOODS, m.e) ? m.e : null; mate.step = pick(STEPS, m.s);
    const [x, y, vx, vy, face, hp, top, atk, down, inv, ground] = m.h; if (!first && !ground && !h.ground && num(vy, -2000, 2000) < h.vy - 250) { h.spin = 1; burst(h.x, h.y - 6, 12, GOLD, 170); } Object.assign(h, { tx: num(x, 0, 9999), ty: num(y, -2000, 400), vx: num(vx, -900, 900), vy: num(vy, -2000, 2000), face: face < 0 ? -1 : 1, hp: num(hp, 0, 30), max: num(top, 1, 30, 5), down: num(down, 0, 3), inv: num(inv, 0, 3), ground: !!ground, weapon: Object.hasOwn(WEAPONS, m.w) ? m.w : 'fist', armour: Object.hasOwn(ARMOUR, m.v) ? m.v : 'none' }); if (num(atk, 0, 1) > h.atk + .3) h.atk = num(atk, 0, 1);
    const [px, py, pf, php, pa, psp] = m.p; Object.assign(p, { tx: num(px, 0, 9999), ty: num(py, -2000, 400), face: pf < 0 ? -1 : 1, hp: num(php, 0, 3), sp: num(psp, 0, 900) }); if (num(pa, 0, 1) > p.atk + .3) p.atk = num(pa, 0, 1);
    if (first || room || abs(h.tx - h.x) > 700) { h.x = h.tx; h.y = h.ty; p.x = p.tx; p.y = p.ty; mate.trail = []; }
    const house = num(m.l, 1, 5, 1) | 0; if (house > G.house && !G.cine) { G.house = house; flash = .5; sfx.build(); toast(`${mate.name} made your house bigger! It is now a ${HOUSES[house - 1].name}.`, 5); }
    const guard = bestGuard(G.guard, m.f); if (Object.keys(guard).some(k => guard[k] > G.guard[k])) { G.guard = guard; sfx.build(); toast(`${mate.name} made your house stronger!`, 4); }
    if (net.guest && !(performance.now() - net.fixT < 1000)) { const w = num(m.o, 0, WEAR_MAX, G.wear) | 0; if (w > G.wear && !first && phase() === 'night') thump(); G.wear = w; } // the host counts the damage
    if (net.guest && Array.isArray(m.t2)) { // the host has the clock
      const day = num(m.t2[0], 1, 9999, 1) | 0, was = phase(); if (day > G.day && !frozen()) { G.day = day - 1; newDay(); } if (day === G.day && !frozen()) { G.clock = num(m.t2[1], 0, FULL_T - .1, G.clock); if (was !== phase()) phase() === 'dusk' ? dusk() : phase() === 'night' && nightfall(); }
    }
    if (net.guest && Number.isFinite(m.c)) { const d = m.c - time; time += abs(d) > .25 ? d : d * .06; } // the rafts must be in the same place on both screens
  },
  z(m) {
    if (!slave() || m.r !== G.area || !Array.isArray(m.a) || !m.a.every(Array.isArray) || m.a.length > 40) return; const seen = new Set();
    for (const [id, x, y, face, st, hp, ph, kind, night] of m.a) {
      if (!Number.isInteger(id) || !FOE_KINDS[kind]) continue; seen.add(id); let z = G.zombies.find(z => z.id === id); if (z?.state === 'ko') continue; if (!z) { z = makeZombie({ x: num(x, 0, 9999), kind: FOE_KINDS[kind] }, id); z.night = !!night; G.zombies.push(z); }
      z.tx = num(x, 0, 9999); z.ty = num(y, -900, 0); z.face = face < 0 ? -1 : 1; z.state = Z_STATES[st] || 'walk'; z.hp = num(hp, 1, z.max, z.max); if (abs(z.tx - z.x) > 300) z.x = z.tx; z.tph = num(ph, 0, 1e7);
    }
    if (m.all) G.zombies = G.zombies.filter(z => z.state === 'ko' || seen.has(z.id));
  },
  run(m) { if (!mate) return; if (m.i === null) { mate.run = null; return; } const g = num(m.i, 0, 9) | 0, s = num(m.s, -5000, LEG + 400), o = mate.run, near = o && o.leg === g && abs(o.s - s) < 600; mate.run = { leg: g, s: near ? o.s + (s - o.s) * .4 : s, lat: num(m.l, -300, 300), y: num(m.y, 0, 900), v: num(m.v, 0, 3000), slide: !!m.d, to: Object.hasOwn(AREAS, m.to) ? m.to : null }; },
  hit(m) { if (net.guest || !mateHere()) return; const z = G.zombies.find(z => z.id === m.id); if (z && m.r === G.area && z.state !== 'ko') hit(z, num(m.d, 0, 60), m.f < 0 ? -1 : 1, !!m.b); },
  ko(m) { if (!slave() || m.r !== G.area) return; const z = G.zombies.find(z => z.id === m.id); if (z && z.state !== 'ko') knock(z, m.f < 0 ? -1 : 1); },
  hurt(m) { if (mode === 'play' && mateHere() && !G.scene && !G.cine && !G.inside) hurt(m.w === 'pet' ? G.petE : G.hero); },
  shot(m) { if (!mate || !mateHere() || mate.inside || G.inside) return; G.shots.push({ x: num(m.x, 0, 9999), y: num(m.y, -900, 100), vx: num(m.vx, -900, 900), vy: num(m.vy, -900, 900), kind: pick(['star', 'magic', 'bone', 'shoe', 'bubble', 'boom'], m.s), dmg: 0, t: 1.1, ghost: true }); },
  save(m) { const p = G.people[m.id]; if (mate && p && p.state === 'hiding') rescue(p, true); },
  q(m) { if (!mate || !Object.hasOwn(QUESTS, m.id)) return; if (m.s === 1) accept(m.id, true); else if (m.s === 2) finish(m.id, true); },
  soup(m) { if (mate) soupStep(num(m.n, 0, SOUP.cook) | 0, true); },
  found(m) { const f = Object.hasOwn(QUESTS, m.id) && QUESTS[m.id].find; if (!mate || !f || !active(m.id) || has(f[0])) return; addItem(f[0]); toast(`${mate.name} found it! Take it back to ${folkOf(QUESTS[m.id].who).name}.`, 5); store(); }, // either of you can hand it in
  mend(m) { if (mate && G.broken.includes(m.id)) mendHouse(m.id, true); },
  fix(m) { if (!mate) return; fixed(num(m.n, 0, WEAR_MAX) | 0); toast(`${mate.name} mended your house: ${strength()}%.`, 4); store(); }, held() { if (mate && keeper() && phase() === 'night') holdNight(); },
  dawn(m) { if (!mate || !net.guest) return; G.wear = num(m.w, 0, WEAR_MAX) | 0; if (num(m.n, 0, WEAR_MAX)) toast(hurtText(), 7); },
  sleep() { if (mate && !frozen() && phase() !== 'day') sleepNow(true); },
  bolt(m) { if (mate && mateHere() && !G.inside) addBolt({ x: num(m.x, 0, 9999), y: num(m.y, -900, 0), vx: num(m.vx, -500, 500), vy: num(m.vy, -500, 500) }); },
  giant() { if (!mate || !active('wiz') || (G.run && !G.run.to)) return; if (G.run) endRun(); G.after = 0; finish('wiz', true); startRun(); },
  fed(m) { const p = G.people[m.id], got = (Array.isArray(m.got) ? m.got : []).filter(k => Object.hasOwn(FOODS, k)).slice(0, 2); if (p && got.length && G.step === 'feed') ate(p, got); },
  scene(m) {
    if (!mate || !['sleep', 'look'].includes(m.s)) return; if (G.scene) { if (G.scene.kind !== 'sleep' || m.s !== 'look') return; morning(); } if (m.s === 'sleep' && !['feed', 'bed'].includes(G.step)) return; if (mode === 'chapter') wakeUp(); if (m.s === 'look' && G.step !== 'look') return;
    if (mode !== 'play') setMode('play'); G.cine = null; if (G.run) endRun(); if (G.area !== 'town') enterArea('town'); if (G.inside !== 'home') goIn(); startScene(m.s, num(m.x, 60, ROOM, 800));
  },
  say(m) { const text = String(m.text || '').slice(0, 120); if (mate && text) { mate.say = { text, t: 4 + text.length * .06 }; speak(text); } },
};
function hear(m) { if (Object.hasOwn(HEAR, m.k)) HEAR[m.k](m); }

// Runs every frame, whatever is on the screen.
function netTick(now, dt) {
  if (!net.conn) return; const quiet = now - net.last; if (quiet > (net.on ? 20000 : 30000)) return lost();
  if (net.on && quiet > 3500 !== net.quiet) { net.quiet = !net.quiet; if (net.quiet) toast(`Waiting for ${mate.name}...`, 4); }
  if (!net.on) { if (!net.guest && net.ready && settledDown()) { net.ready = false; send({ k: 'world', id: G.id, name: G.name, look: G.look, pet: G.pet, chapter: G.chapter, step: G.step, beaten: G.beaten, saved: following().map(p => p.id), fed: G.fed, house: G.house, wear: G.wear, guard: G.guard, lap: G.lap, q: G.q, broken: G.broken, day: G.day, clock: G.clock, area: G.area, track: G.track }); } return; }
  const h = mate.hero, p = mate.pet, k = min(1, dt * 16); if (Number.isFinite(h.tx)) { h.x += (h.tx - h.x) * k; h.y += (h.ty - h.y) * k; p.x += (p.tx - p.x) * k; p.y += (p.ty - p.y) * k; }
  h.ph += abs(h.vx) * dt * .036; p.ph += p.sp * dt * .04; h.atk = max(0, h.atk - dt * 4.2); h.spin = max(0, (h.spin || 0) - dt * 2.4); p.atk = max(0, p.atk - dt * 3); h.inv = max(0, h.inv - dt); p.inv = max(0, p.inv - dt); if (mate.say && (mate.say.t -= dt) <= 0) mate.say = null;
  const T = mate.trail, l = T[0]; if (!mate.inside && (!l || Math.hypot(l.x - h.x, l.y - h.y) > 5)) { T.unshift({ x: h.x, y: h.y }); if (T.length > 170) T.pop(); }
  if (G.step === 'feed' && !G.scene) checkFed();
  if (mate.run) mate.run.s += mate.run.v * dt;
  if (now - net.sent < 50) return; net.sent = now; net.n++; const e = G.hero, q = G.petE;
  send({ k: 'me', i: G.inside, b: mode !== 'play' || !!G.cine, t: G.ate, s: G.step, g: [inBag(1), inBag(2)], e: e.eat ? eatingNow(e) : 0, w: G.weapon, v: G.armour, l: G.house, f: G.guard, o: net.guest ? undefined : G.wear, r: G.area, t2: net.guest ? undefined : [G.day, r1(G.clock)], c: net.guest ? undefined : r1(time * 100) / 100, h: [r1(e.x), r1(e.y), r1(e.vx), r1(e.vy), e.face, e.hp, maxHp(), r1(e.atk), r1(e.down), r1(e.inv), e.ground ? 1 : 0], p: [r1(q.x), r1(q.y), q.face, q.hp, r1(q.atk), r1(q.sp)] });
  const R = G.run; if (R) send({ k: 'run', i: R.leg, s: r1(R.s), l: r1(R.lat), y: r1(R.y), v: r1(mode === 'play' ? R.v : 0), d: R.slide > 0 ? 1 : 0, to: R.to }); else if (net.ran) send({ k: 'run', i: null }); net.ran = !!R;
  if (!net.guest && mateHere()) { const all = net.n % 12 === 0, a = G.zombies.filter(z => z.state !== 'ko' && (all || abs(z.x - h.x) < 1500)).map(z => [z.id, r1(z.x), r1(z.y), z.face, max(0, Z_STATES.indexOf(z.state)), r1(z.hp), r1(z.ph), FOE_KINDS.indexOf(z.kind), z.night ? 1 : 0]); if (a.length || all) send({ k: 'z', r: G.area, all, a }); }
}

/* ---------- drawing your friend ---------- */
function drawMate(at, shadow, lamp, pillowIn) {
  const h = mate.hero, p = mate.pet, won = mode === 'won', x = won ? HOME - 82 : h.x, y = won ? 0 : h.y;
  if (!won) { shadow(p.x, p.y, 24); at(p.x, p.y - (p.hp > 0 ? 0 : 14), p.face, p.hp > 0 ? .92 : .8, () => drawPet(fg, mate.kind, p.ph * 3.2, p.sp > 24, p.hp > 0 ? '' : 'dizzy', p.atk, time + 1)); }
  if (pillowIn || mate.eat) { shadow(x, y, 21); at(x, y, h.face, 1, () => drawPerson(fg, mate.look, pillowIn ? { ...cheerPose(time + 2), ra: [1.6 + sin(time * 10 + 2) * 1.1, 2] } : { ...idlePose(time), ra: [1.5, 2.5 + sin(time * 9) * .22], mood: 'happy' }, pillowIn || (c => { c.translate(4, -6); c.scale(.62, .62); drawFood(c, mate.eat); }))); }
  else if (won || !(h.inv > 0 && !h.down && floor(time * 14) % 2)) drawHero({ ...h, x, y, ...(won ? { atk: 0, down: 0, face: 1 } : {}) }, mate.look, at, shadow, won, false);
  lamp(x, y - 60, 200, '#ffe2b8', .4); if (won) return;
  ui.save(); ui.font = '800 15px "Arial Rounded MT Bold", system-ui, sans-serif'; ui.textAlign = 'center'; ui.lineJoin = 'round'; ui.strokeStyle = '#2a1650'; ui.lineWidth = 5; ui.strokeText(mate.name, x, y - 112); ui.fillStyle = '#b9ffdc'; ui.fillText(mate.name, x, y - 112); ui.restore(); if (mate.say && !G.scene) bubble(x, y - 134, mate.say.text, true);
}
