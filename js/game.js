'use strict';
const $ = id => document.getElementById(id);
const view = $('view'), uiCv = $('ui'), ui = uiCv.getContext('2d');
const layer = () => document.createElement('canvas');
const bgCv = layer(), fgCv = layer(), liCv = layer(), glCv = layer();
const [bg, fg, li, gw] = [bgCv, fgCv, liCv, glCv].map(c => c.getContext('2d'));
let post = null; try { post = makeRenderer(view); } catch (e) { console.error(e); }

/* ---------- tuning ---------- */
const HOME = 640, WATERLINE = 1;
const GRAV = 2200, JUMP = 850, JUMP2 = 760, WALK = 285, RUN = 430, PET_LIVES = 3, DEATH_COST = 10;
const COIN = [5, 10, 20, 35, 60], HOUSE_COST = [0, 40, 130, 350, 800];
const SEAL_CHANCE = .05; // each time you make a character
const WEAPONS = {
  fist: { name: 'Fists', cost: 0, dmg: 1, reach: 74, cd: .34, text: 'Bonk!' }, knife: { name: 'Knife', cost: 30, dmg: 2, reach: 92, cd: .34, text: 'Twice as strong as a punch.' }, pan: { name: 'Frying Pan', cost: 60, dmg: 3, reach: 90, cd: .44, text: 'BONG! Heavy, but a little slow.' },
  slinger: { name: 'Star Slinger', cost: 90, dmg: 2, reach: 0, cd: .36, shot: 'star', text: 'Shoots stars from far away.' }, sword: { name: 'Knight Sword', cost: 130, dmg: 3.6, reach: 116, cd: .32, text: 'Fast, long and strong.' },
  bubbles: { name: 'Bubble Blaster', cost: 170, dmg: 1.5, reach: 0, cd: .42, shot: 'bubble', text: 'Traps zombies in a bubble, so they cannot move.' }, hammer: { name: 'Rainbow Hammer', cost: 220, dmg: 5, reach: 112, cd: .5, text: 'Hits everything near you.' },
  boomerang: { name: 'Boomerang', cost: 280, dmg: 3, reach: 0, cd: .6, shot: 'boom', text: 'Flies through all the zombies, and comes back.' }, wand: { name: 'Rainbow Wand', cost: 420, dmg: 2.6, reach: 0, cd: .4, shot: 'star', n: 3, text: 'Shoots three stars at once.' },
};
const UPS = {
  power: { name: 'Stronger hits', text: 'You hit harder.', cost: n => 25 * 2 ** n, max: 5 }, hearts: { name: 'One more heart', text: 'You start with more lives.', cost: n => 30 * 2 ** n, max: 5 },
  shoes: { name: 'Quick shoes', text: 'You move faster.', cost: n => 25 * 2 ** n, max: 3 }, pet: { name: 'Pet power', text: 'Your pet hits harder and faster.', cost: n => 30 * 2 ** n, max: 5 },
};
const PET_ATK = { bunny: { r: 150, dmg: 2, cd: 1.5 }, cat: { r: 430, dmg: 1.2, cd: 1.2, shot: 'magic' }, dog: { r: 360, dmg: 1.4, cd: 1.4, shot: 'bone' }, horse: { r: 340, dmg: 1.6, cd: 1.6, shot: 'shoe' }, seal: { r: 170, dmg: 5, cd: 1.4 } };

/* ---------- state ---------- */
const KEY = 'zombie-apocalypse-saves', OLD_KEY = 'zombie-mansion-save-v2', SET_KEY = 'zombie-apocalypse-settings', MAX_SAVES = 6;
let mode = 'title', time = 0, muted = false, hudCache = {}, flash = 0, dawn = 0, lucky = false;
const keys = {}, cam = { x: HOME, y: 0, z: 1 };
let look = { ...makeLook(6, true), hat: 'none' }, heroName = '', petPick = 'bunny';
let G; G = newGame();
function newGame(s = {}) {
  const g = { id: `${Date.now()}-${floor(Math.random() * 1e6)}`, coins: 0, house: 1, ups: { power: 0, hearts: 0, shoes: 0, pet: 0 }, own: ['fist'], weapon: 'fist', beaten: [], saved: [], pet: petPick, name: heroName || 'You', look: { ...look }, told: {}, chapter: 1, step: '', bag: {}, fed: {}, ate: 0, lap: 0, day: 1, clock: 24, got: {}, stock: {}, jobs: makeJobs(1), q: {}, broken: ['h1'], track: 'm1', area: 'town', food: 80, armour: 'none', wear: 0, guard: noGuards(), night: calmNight(), ...s };
  if (g.name === 'You' && heroName) g.name = heroName; if (g.saved.length === 10 && !g.step) g.step = 'feed';
  g.hero = { x: HOME + 190, y: 0, vx: 0, vy: 0, face: 1, w: 28, h: 88, hp: 5 + g.ups.hearts, ar: ARMOUR[g.armour].n, arT: 0, inv: 0, atk: 0, cd: 0, ph: 0, ground: true, down: 0, safe: [HOME + 190, 0] };
  g.petE = { x: HOME + 130, y: 0, face: 1, hp: s.petHp ?? PET_LIVES, inv: 0, atk: 0, cd: 0, ph: 0, sp: 0 };
  g.people = PEOPLE.map(p => ({ ...p, x: p.hx, y: p.hy, face: -1, ph: p.id, sp: 0, state: g.step || g.saved.includes(p.id) ? 'home' : 'hiding' }));
  Object.assign(g, { zombies: [], folk: [], bolts: [], boss: null, kos: 0, shots: [], drops: [], bits: [], words: [], trail: [], cine: null, scene: null, inside: false, act: null, say: null, shake: 0, run: null }); return g;
}
function makeZombie({ x, kind }, id) {
  const K = { plain: [4, 78, 1], quick: [3, 132, .86], big: [12, 52, 1.36], king: [34, 56, 1.85], slime: [38, 60, 1.95], blob: [5, 92, 1.08], furry: [9, 66, 1.28], bat: [3, 122, .95], beast: [130, 66, 1.95], wizard: [60, 0, 1.12] }[kind], boss = ['king', 'slime', 'beast', 'wizard'].includes(kind), mon = kind === 'wizard' ? ['#8aff9a'] : MONSTER_COLS[kind];
  // Every day is a little tougher, to keep up with your upgrades.
  if (!boss) K[0] = Math.round(K[0] * (id < FOES2.length ? 2.4 : .75 + min((G?.day || 1) - 1, 8) * .25));
  return { id, kind, boss, mon: mon && mon[id % mon.length], x, hx: x, y: 0, vx: 0, vy: 0, w: 32, h: 88, hp: K[0], max: K[0], speed: K[1], size: K[2], face: -1, state: 'walk', t: 0, rest: 0, ph: id * 2, flash: 0, wander: id % 2 ? 1 : -1, look: zombieLook(id, kind === 'king'), seed: id * 1.7 };
}
let touchOn = false; const stick = { id: null, x: 0, y: 0, ox: 0, oy: 0 };
const maxHp = () => 5 + G.ups.hearts, left = () => G.zombies.filter(z => z.state !== 'ko').length, winding = () => G.zombies.filter(z => z.state === 'wind').length, playing = () => !['title', 'create'].includes(mode);
const following = () => G.people.filter(p => p.state !== 'hiding');

/* ---------- sound ---------- */
let ac;
function beep(f, f2, dur = .12, type = 'triangle', vol = .06, delay = 0) { if (muted || !ac) return; const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(max(30, f2), t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur); }
const tune = (n, d = .1, v = .07, type) => n.forEach((f, i) => beep(f, f, d * 2.6, type, v, i * d));
const sfx = { jump: () => beep(280, 640, .16), jump2: () => { beep(480, 1080, .18); beep(960, 1500, .12, 'sine', .04, .05); }, swing: () => beep(520, 160, .1, 'sine', .08), hit: () => beep(200, 70, .12, 'sawtooth', .06), shoot: () => beep(880, 1500, .12, 'sine', .06), ko: () => { beep(520, 90, .35, 'triangle', .1); tune([880, 1175], .06, .04); }, coin: () => beep(1180, 1760, .08, 'sine', .04), hurt: () => beep(330, 90, .3, 'sawtooth', .07), happy: () => tune([523, 659, 784, 1047]), revive: () => tune([392, 523, 659, 784, 1047, 1319], .13), save: () => tune([659, 880]), splash: () => { beep(900, 120, .3, 'sine', .09); beep(300, 700, .2, 'sine', .05, .1); }, win: () => tune([523, 523, 523, 659, 784, 659, 784, 1047], .16, .09), build: () => tune([196, 262, 330, 392, 523, 784], .15, .08) };

/* ---------- feedback ---------- */
// Messages are written for a keyboard; on a tablet they name the button or the gesture.
const TOUCH_WORDS = [[/press Z\./i, 'tap Shop.'], [/Press Q\./, 'Tap Upgrade.'], [/ with J\./, '. Tap Jump, or swipe up. Do it again in the air to go higher.'], [/ \(E\)/, ''], [/press E when/, 'tap the yellow button when'], [/^Hold 2 down to talk\.$/, 'Tap Talk to talk.']];
function toast(msg, secs = 4) { if (touchOn) for (const [a, b] of TOUCH_WORDS) msg = msg.replace(a, b); const d = document.createElement('div'); d.textContent = msg; $('toasts').append(d); while ($('toasts').children.length > 2) $('toasts').firstChild.remove(); setTimeout(() => d.remove(), secs * 1000); }
function once(id, msg, s = 6) { if (!G.told[id]) { G.told[id] = 1; toast(msg, s); } }
const word = (x, y, text, col = '#ffe27a') => G.words.push({ x, y, text, col, t: 1.2 });
// Glowing bits light up the dark; plain bits are dust, leaves and splashes.
function burst(x, y, n, cols, pow = 260, glow = true, grav = 700) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = pow * (.25 + Math.random()); G.bits.push({ x, y, vx: cos(a) * v, vy: sin(a) * v - pow * .4, r: 2 + Math.random() * 4, col: cols[i % cols.length], t: .5 + Math.random() * .8, glow, grav }); } if (G.bits.length > 420) G.bits.splice(0, G.bits.length - 420); }
const PARTY = ['#ff5f8f', '#ffd04a', '#5df2d6', '#8f8bff', '#ff9a4a', '#a8ff6a'], MAGIC = ['#ffe27a', '#ff8fd0', '#9fd8ff'], GOLD = ['#ffe27a', '#ffc040', '#fff6d0'];

/* ---------- saving and screens ---------- */
// Everything lives in this browser's localStorage. Each game has its own id, so a new game never overwrites an old one.
const readJson = (key, or) => { try { return JSON.parse(localStorage.getItem(key)) ?? or; } catch { return or; } };
function loadSaves() {
  let all = readJson(KEY, []); if (!Array.isArray(all)) all = []; const old = readJson(OLD_KEY, null);
  if (old && old.v === 2 && !all.some(s => s.id === 'first')) all.push({ ...old, id: 'first', at: 0 });
  // A game from before the magical world keeps its character, coins and things, and starts the new story.
  all = all.map(s => { if (!s || s.v !== 2) return s; const n = { v: 3, id: s.id, at: s.at }; for (const k of ['coins', 'house', 'ups', 'own', 'weapon', 'pet', 'name', 'look']) if (s[k] !== undefined) n[k] = s[k]; return n; });
  return all.filter(s => s && s.v === 3 && s.id).sort((a, b) => b.at - a.at);
}
function writeSaves(all) { try { localStorage.setItem(KEY, JSON.stringify(all.slice(0, MAX_SAVES))); localStorage.removeItem(OLD_KEY); return true; } catch { return false; } }
const KEEP = ['coins', 'house', 'ups', 'own', 'weapon', 'beaten', 'pet', 'name', 'look', 'told', 'chapter', 'step', 'bag', 'fed', 'ate', 'lap', 'day', 'clock', 'got', 'stock', 'jobs', 'q', 'broken', 'track', 'area', 'food', 'armour', 'wear', 'guard', 'night'];
let lastStored = '', storeT = 0;
function store(change) {
  if (!['play', 'pause', 'shop', 'say', 'chat', 'map'].includes(mode) || G.scene || (G.cine && !G.cine.done)) return true; // the coins for a house are spent before it is built
  const s = { v: 3, id: G.id, petHp: G.petE.hp, saved: following().map(p => p.id) }; for (const k of KEEP) s[k] = G[k];
  Object.assign(s, change); const text = JSON.stringify(s); if (text === lastStored) return true;
  const ok = writeSaves([{ ...s, at: Date.now() }, ...loadSaves().filter(o => o.id !== G.id)]); if (ok) lastStored = text; return ok;
}
function save() { lastStored = ''; if (store()) { toast('Progress saved!', 2); sfx.save(); } else toast('This browser would not let me save.'); }
function storeSettings() { try { localStorage.setItem(SET_KEY, JSON.stringify({ muted, look, petPick, heroName })); } catch { /* the game still works without them */ } }
function showSaves() {
  $('saves').replaceChildren(...loadSaves().map((s, i) => { const b = document.createElement('button'), d = document.createElement('small'); b.className = i ? '' : 'big go'; b.textContent = `Play ${s.name === 'You' ? 'my game' : s.name}`;
    d.textContent = `${(PETS[s.pet] || PETS.bunny).name}, ${floor(s.coins || 0)} coins, ${{ feed: 'everyone is hungry', bed: 'time for a sleepover', look: 'chapter two', fight: 'chapter two, a big fight', run: 'run home!', peace: 'you saved the world' }[s.step] || `day ${s.day || 1}, ${PIECES.filter(p => s.q?.[p]?.s === 2).length} of 5 map pieces`}`; b.append(d); b.onclick = () => start(s); return b; }));
}
function setMode(m) {
  const same = m === mode; if (!same) dropFocus(); // before the box is hidden
  if (mode === 'play' && ['pause', 'shop', 'say', 'title', 'chat', 'map'].includes(m) || mode === 'shop') store(); if (m === 'title') { store(); showSaves(); } if (m === 'title' || m === 'create') { $('toasts').innerHTML = ''; if (net.peer) hangUp(); setArea('town'); cam.x = HOME; }
  if (['shop', 'map', 'chat'].includes(m) && mode === 'play' || m === 'friend' && !same) $('toasts').innerHTML = ''; // nothing covers a menu
  mode = m; for (const id of ['title', 'create', 'pause', 'shop', 'dead', 'say', 'won', 'chapter', 'friend', 'chat', 'map']) $(id).hidden = id !== m;
  $('hud').hidden = !playing() || m === 'won' || m === 'chapter' || (m === 'friend' && net.back === 'title'); $('doIt').hidden = true; $('touch').hidden = m !== 'play'; dropStick();
  if (m !== 'play') for (const k in keys) keys[k] = false; if (!same) dropFocus();
}
// Keys must go back to the game after typing. An iPad stops sending them if the focus is left on a hidden box, or on nothing.
function dropFocus() { const a = document.activeElement; if (a && a !== document.body && a !== view) a.blur(); view.focus({ preventScroll: true }); }
const WAKE = 'What is that noise? Look out of the window. (E)', HUNGRY = 'Everyone is hungry! Buy food and drinks at the market next to your house, then go inside and feed them. (E)';
function start(s) {
  if (G.run) endRun(); G = newGame(s); if (!AREAS[G.area]) G.area = 'town'; hudCache = {}; $('toasts').innerHTML = ''; setMode('play'); if (G.step === 'run') { setArea('town'); return startRun(true); }
  if (['look', 'fight'].includes(G.step)) G.area = 'town'; enterArea(G.area, G.area === 'town' ? HOME + 190 : undefined); dawn = targetDawn(); flash = .6;
  if (G.step === 'look') goIn(BED - 130);
  toast(G.step === 'look' ? WAKE : G.step === 'feed' ? HUNGRY : Object.keys(G.q).length ? `Welcome back, ${G.name}! It is day ${G.day}.` : `Welcome to the magical world, ${G.name}! Go and talk to Mayor Maple in the town.`, 7);
  if (touchOn) setTimeout(() => { if (mode === 'play') once('touch', 'Slide your left thumb to walk. Tap to punch. Swipe up to jump, and again in the air to go higher.', 9); }, 1500);
}
function openCreator() { lucky = Math.random() < SEAL_CHANCE; if (!lucky && petPick === 'seal') petPick = 'bunny'; buildCreator(); setMode('create'); if (lucky) { toast('LUCKY! A seal pup wants to be your pet!', 8); sfx.happy(); } }
function finishCreator() {
  heroName = $('nameBox').value.trim(); storeSettings(); const want = net.want; net.want = '';
  if (want && want !== 'host') { setMode('title'); showFriend(); return joinRoom(want); }
  start({}); store(); sfx.happy(); if (want) { showFriend(); hostRoom(); }
}
function buildCreator() {
  const F = $('options'); F.innerHTML = '';
  const group = (label, list, get, set, kind) => {
    const f = document.createElement('div'); f.className = 'opt'; f.role = 'group'; f.ariaLabel = label; f.innerHTML = `<span>${label}</span>`;
    list.forEach((v, i) => {
      const b = document.createElement('button'); b.type = 'button'; if (kind === 'col') { b.className = 'sw'; b.style.setProperty('--c', v); b.ariaLabel = `${label} ${i + 1}`; } else b.textContent = PETS[v] ? PETS[v].name : v[0].toUpperCase() + v.slice(1);
      if (v === 'seal') b.classList.add('lucky');
      const on = () => { b.classList.toggle('on', get() === v); b.ariaPressed = get() === v; }; on(); b.onclick = () => { set(v); for (const o of f.querySelectorAll('button')) o.sync(); }; b.sync = on; f.append(b);
    }); F.append(f);
  };
  const part = k => [() => look[k], v => { look[k] = v; }];
  group('I am a', ['girl', 'boy'], () => (look.girl ? 'girl' : 'boy'), v => { const g = v === 'girl'; if (look.girl !== g) { look.girl = g; look.hair = g ? 'bob' : 'short'; look.dress = g; buildCreator(); } });
  group('My pet', ['bunny', 'cat', 'dog', 'horse', ...(lucky ? ['seal'] : [])], () => petPick, v => { petPick = v; $('petText').textContent = `Your ${PETS[v].name.toLowerCase()} fights with ${PETS[v].weapon}.`; burst(HOME + 270, -40, 24, MAGIC); });
  group('Skin', SKINS, ...part('skin'), 'col'); group('Hair', HAIRS, ...part('hair')); group('Hair colour', HAIR_COLS, ...part('hairCol'), 'col'); group('Eyes', EYES, ...part('eye'), 'col');
  group('Clothes', ['shirt', 'dress'], () => (look.dress ? 'dress' : 'shirt'), v => { look.dress = v === 'dress'; }); group('Colour', CLOTHES, ...part('top'), 'col'); group('Shoes', CLOTHES, ...part('shoe'), 'col'); group('Extra', HATS, ...part('hat'));
  $('petText').textContent = `Your ${PETS[petPick].name.toLowerCase()} fights with ${PETS[petPick].weapon}.`;
}
// The cards for weapons and treats, and for upgrades. openShop in world.js lays them out.
function gearCards(card, head) {
    head('Weapons');
    for (const k in WEAPONS) { const w = WEAPONS[k], own = G.own.includes(k); const c = card(w.name, w.text, w.cost, G.weapon === k ? 'In your hand' : own ? 'Use this' : '', () => { if (!own) G.own.push(k); G.weapon = k; }); if (k === 'fist') { c.scale(3, 3); circ(c, 0, 0, 5); paint(c, G.look.skin, -5, -5, 10, 10, 1); } else { c.translate(k === 'boomerang' ? -14 : ['pan', 'sword', 'wand'].includes(k) ? -22 : -12, k === 'hammer' ? 24 : 0); c.scale(.95, .95); drawWeapon(c, k); } }
    head('Armour'); armourCards(card); head('Treats');
    let c = card('Sandwich', 'Fills up all your hearts.', 15, G.hero.hp >= maxHp() ? 'You feel fine' : '', () => { G.hero.hp = maxHp(); }); poly(c, [[-24, 12], [0, -18], [26, 12]]); paint(c, '#ffe0a8', -24, -18, 50, 30); line(c, '#58c96f', 5, [[-20, 13], [22, 13]]); line(c, '#ff5f6d', 4, [[-18, 17], [20, 17]]);
    c = card('Pet treat', 'Fills up all the hearts of your pet.', 15, G.petE.hp >= PET_LIVES ? 'Pet feels fine' : '', () => { G.petE.hp = PET_LIVES; }); c.scale(1.3, 1.3); drawBone(c);
}
function upgradeCards(card, head) {
    head('Your house'); guardCards(card);
    if (G.house < 5) { const h = G.house, cost = HOUSE_COST[h]; const c = card(HOUSES[h].name, `Every zombie gives you ${COIN[h]} coins, not ${COIN[h - 1]}.`, cost, '', () => { setMode('play'); G.cine = { t: 4.4, done: false }; }); c.scale(.085, .085); stamp(c, houseSprite(h + 1), 0, 330); }
    else card('Gigantic Mansion', 'Your house cannot get any bigger!', 0, 'Finished', () => {});
    head('You and your pet'); for (const k in UPS) { const u = UPS[k], n = G.ups[k]; const c = card(u.name, `${u.text} Level ${n} of ${u.max}.`, u.cost(n), n >= u.max ? 'Finished' : '', () => { G.ups[k]++; if (k === 'hearts') G.hero.hp++; }); if (k === 'power') { star(c, 0, 0, 26); paint(c, '#ffb03a', -24, -24, 48, 48); } if (k === 'hearts') { c.scale(1.7, 1.7); soft(c, [[0, -6], [-9, -15], [-17, -4], [0, 16], [17, -4], [9, -15]]); paint(c, '#ff5f7a', -15, -14, 30, 28); } if (k === 'shoes') { c.scale(2.6, 2.6); soft(c, [[-9, -9], [0, -9], [13, -1], [12, 5], [-9, 5], [-9, -1]]); paint(c, G.look.shoe, -9, -9, 22, 14, 1.2); } if (k === 'pet') { c.translate(-6, 24); c.scale(.62, .62); drawPet(c, G.pet, 0, false, 'happy'); } }
}

/* ---------- talking: hold 2, then type ---------- */
let holdTimer = 0, held2 = false, sayT = 0;
function openSay() { held2 = true; setMode('say'); sayT = 20; $('sayBox').value = ''; $('sayBox').focus(); }
function finishSay() {
  const text = $('sayBox').value.trim(); setMode('play'); if (!text) return; G.say = { text, t: 4 + text.length * .06 }; speak(text); share({ k: 'say', text });
}
// The nicest female voices first, by the names that iPads, Macs, Windows and Android give them. Only voices inside the device: an online voice would send what a child types to a company.
const GIRLS = ['serena', 'kate', 'stephanie', 'martha', 'sonia', 'libby', 'maisie', 'ava', 'zoe', 'allison', 'susan', 'karen', 'samantha', 'matilda', 'catherine', 'moira', 'fiona', 'tessa', 'nicky', 'joelle', 'noelle', 'aria', 'jenny', 'michelle', 'hazel', 'zira', 'linda', 'heera', 'isha', 'veena', 'gba', 'gbc', 'gbg', 'fis', 'tpf', 'tpc', 'sfg', 'iob', 'iog', 'female', 'shelley', 'sandy', 'flo', 'kathy', 'victoria'];
const NOT_GIRLS = /\b(daniel|arthur|oliver|jamie|aaron|alex|fred|ralph|junior|albert|tom|lee|rishi|gordon|nathan|evan|eddy|reed|rocko|grandpa|grandma|george|ryan|thomas|david|mark|guy|james|ravi|male|gbb|gbd|rjs|iol|iom|tpd|bad news|good news|bahh|bells|boing|bubbles|cellos|jester|organ|superstar|trinoids|whisper|wobble|zarvox|deranged|hysterical|bruce|agnes|princess)\b/i;
function pickVoice(all) {
  const rank = v => { const words = `${v.name} ${v.voiceURI}`.toLowerCase().split(/[^a-z]+/), n = GIRLS.findIndex(g => words.includes(g)), male = n < 0 && NOT_GIRLS.test(v.name); return (male ? 1000 : n < 0 ? 500 : n) - (/premium|enhanced|natural/i.test(v.name + v.voiceURI) && !male ? 60 : 0) - (/en.gb/i.test(v.lang) ? 5 : 0); };
  const list = all.filter(v => v.localService && /^en/i.test(v.lang)).map(v => [rank(v), v]).sort((a, b) => a[0] - b[0]); return list.length ? { voice: list[0][1], girl: list[0][0] < 400, man: list[0][0] > 900 } : null;
}
const canTalk = 'speechSynthesis' in window; if (canTalk) speechSynthesis.getVoices(); // the browser starts to load the voices
let voiceReady = false; // an iPad only talks after a tap has started it once
function wakeVoice() { if (voiceReady || !canTalk) return; voiceReady = true; const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); }
function speak(text, shout) {
  if (!canTalk || muted) return; if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel();
  const loud = text.length > 3 && text === text.toUpperCase(), u = new SpeechSynthesisUtterance(loud ? text.toLowerCase() : text), all = speechSynthesis.getVoices(), p = pickVoice(all), own = all.find(v => v.localService); if (all.length && !own) return; // some voices spell out capital letters
  u.lang = p ? p.voice.lang : 'en-GB'; if (own) u.voice = p ? p.voice : own; u.pitch = (p?.girl ? 1.12 : p?.man ? 1.7 : 1.3) + (shout || loud ? .15 : 0); u.rate = shout || loud ? 1.05 : .95; u.volume = 1; speak.last = u; speechSynthesis.speak(u);
}

/* ---------- movement ---------- */
const overSea = x => x > SEA0 && x < SEA1;
let dropUntil = 0; // a swipe down drops you for a moment
function moveHero(e, dt) {
  if (G.inside) { e.x = clamp(e.x + e.vx * dt, 60, G.inside === 'home' ? ROOM - 40 : SHOP_W - 40); e.vy += GRAV * dt; e.y = min(0, e.y + e.vy * dt); if (e.y < -190) { e.y = -190; e.vy = max(0, e.vy); } e.ground = e.y >= 0; if (e.ground) e.vy = 0; return; }
  e.x = clamp(e.x + e.vx * dt, 60, WORLD - 60); const py = e.y; e.vy += GRAV * dt; e.y += e.vy * dt; e.ground = false; const drop = keys.arrowdown || keys.s || stick.y > .75 || performance.now() < dropUntil;
  if (e.vy >= 0) {
    for (const l of STATIC) if (abs(e.x - l.x) < l.w / 2 + 8 && py <= l.y + 1 && e.y >= l.y && !(drop && l.y < -20)) { e.y = l.y; e.vy = 0; e.ground = true; e.safe = [l.x > SEA0 - 60 && l.x < SEA1 ? SEA0 - 40 : e.x, l.y]; }
    for (const p of PADS) if (abs(e.x - p.x) < p.w / 2 + 10 && py <= p.y + 9 && e.y >= p.y) { e.y = p.y; e.vy = 0; e.ground = true; e.x += p.vx * dt; if (p.type === 'isle') e.safe = [p.x0, p.y0]; if (e.pad !== p) { e.pad = p; p.dip = 1; burst(e.x, p.y + 12, 6, ['#d5f6ff'], 120, false); } }
  }
  if (!overSea(e.x) && e.y >= 0) { e.y = 0; e.vy = 0; e.ground = true; e.safe = [clamp(e.x, 60, e.x < SEA0 ? SEA0 - 60 : WORLD), 0]; }
  if (!e.ground) e.pad = null;
}
// Everybody who follows you has a weight of their own. They walk where you walked and jump where you jumped,
// but they always come down: on the ground, on a ledge, on a raft, or into the water with a swimming ring.
const SWIM_Y = 16, afloat = e => !G.inside && overSea(e.x) && e.y > 8;
const hop = (e, top) => { e.vy = -Math.sqrt(2 * GRAV * max(24, e.y - top + 12)); e.ground = false; };
function fall(e, goal, dt, room) { // goal: how high they want to be, so they can drop from a ledge
  const py = e.y; e.vy = (e.vy || 0) + GRAV * dt; e.y += e.vy * dt; e.ground = false; e.pad = null; const land = y => { e.y = y; e.vy = 0; e.ground = true; e.twice = false; };
  if (!room && e.vy >= 0) {
    for (const l of STATIC) if (goal <= l.y + 20 && abs(e.x - l.x) < l.w / 2 + 8 && py <= l.y + 1 && e.y >= l.y) land(l.y);
    for (const p of PADS) if (abs(e.x - p.x) < p.w / 2 + 10 && py <= p.y + 9 && e.y >= p.y) { land(p.y); e.pad = p; }
  }
  const low = !room && overSea(e.x) ? SWIM_Y : 0; if (e.y >= low) { if (low && e.vy > 200) burst(e.x, 6, 10, ['#d5f6ff', '#8fe0ff'], 220, false); land(low); }
}
function leaveTrail(T, h, dt) {
  const l = T[0], ride = h.ground && overSea(h.x) && abs(h.vx) < 30; // a raft that carries you is not a footstep
  if (l && l.air === !h.ground && (ride && abs(l.x - h.x) < 40 || Math.hypot(l.x - h.x, l.y - h.y) <= 5)) { if (ride) { l.x = h.x; l.y = h.y; } T.still = (T.still || 0) + dt; return; }
  T.unshift({ x: h.x, y: h.y, air: !h.ground }); T.still = 0; if (T.length > 170) T.pop();
}
function follow(e, i, T, lead, dt, room) {
  let j = min(T.length - 1, i); const rest = T.still > .2; if (rest && lead.ground) while (j > 0 && T[j].air && overSea(T[j].x)) j--; // nobody waits over the water: come to where you landed
  const q = T[j] || lead, ox = e.x; e.x += rest && e.pad && q === e.to ? e.pad.vx * dt : (q.x - e.x) * min(1, dt * 14);
  if (q !== e.to) { // a new footstep: does the way go up from here?
    e.to = q; let top = q.y; for (let k = j - 1; k >= 0 && T[k].air; k--) top = min(top, T[k].y);
    if (top < e.y - (q.air ? 30 : 11)) { if (e.ground) hop(e, top); else if (e.vy < 0) e.vy = min(e.vy, -Math.sqrt(2 * GRAV * (e.y - top + 12))); else if (q.air && !e.twice) { e.twice = true; hop(e, top); } }
  }
  fall(e, q.y, dt, room); const v = (e.x - ox) / dt; e.sp = abs(v); if (e.sp > 24) e.face = Math.sign(v); e.ph += e.sp * dt * .04;
}
// Draws somebody who follows you; in the water they sit in a swimming ring.
function drawFollower(at, e, y, s, draw) {
  if (!afloat(e)) return at(e.x, y, e.face, s, draw);
  const w = 6 + sin(time * 3 + e.x * .02) * 2.5, ring = (a, b) => { for (const [col, lw, dash] of [['#7a1f3c', 15, []], ['#ff5f6d', 11, []], ['#fff6e8', 11, [13, 13]]]) { fg.strokeStyle = col; fg.lineWidth = lw * s; fg.setLineDash(dash.map(d => d * s)); fg.lineCap = 'butt'; fg.beginPath(); fg.ellipse(e.x, w, 36 * s, 10 * s, 0, a, b); fg.stroke(); } fg.setLineDash([]); };
  ring(PI, TAU); fg.save(); fg.beginPath(); fg.rect(e.x - 120, w - 260, 240, 260 + 4 * s); fg.clip(); at(e.x, w + 32 * s, e.face, s, draw); fg.restore(); ring(0, PI);
}
function splash() {
  const h = G.hero; sfx.splash(); burst(h.x, 6, 34, ['#d5f6ff', '#8fe0ff'], 380, false); h.inv = 0; const s = h.safe; hurt(h, 1, true); if (mode !== 'play') return;
  h.x = s[0]; h.y = s[1] - 90; h.vx = h.vy = 0; h.inv = 2; once('swim', 'Splash! Jump from pad to pad. The rafts move, so wait for them.');
}

/* ---------- fighting ---------- */
function attack() {
  const h = G.hero, w = WEAPONS[G.weapon]; if (h.cd > 0 || h.down > 0) return; h.cd = w.cd; h.atk = 1; const dmg = w.dmg * (1 + G.ups.power * .4);
  if (G.inside) return sfx.swing(); if (w.shot) { sfx.shoot(); const n = w.n || 1; for (let i = 0; i < n; i++) shoot({ x: h.x + h.face * 40, y: h.y - 46, vx: h.face * (w.shot === 'bubble' ? 560 : 780), vy: (i - (n - 1) / 2) * 90, kind: w.shot, dmg, t: 1.05 }); return; }
  sfx.swing(); let any = false;
  for (const z of G.zombies) { const dx = (z.x - h.x) * h.face; if (z.state !== 'ko' && abs(z.y - h.y) < 90 && dx > (G.weapon === 'hammer' ? -90 : -22) && dx < w.reach + z.size * 14) { hit(z, dmg, Math.sign(z.x - h.x) || h.face); any = true; } }
  if (any) G.shake = max(G.shake, G.weapon === 'hammer' ? 9 : 4);
}
const shoot = s => { G.shots.push(s); share({ k: 'shot', x: s.x, y: s.y, vx: s.vx, vy: s.vy, s: s.kind }); };
function hit(z, dmg, dir, trap) {
  if (trap && !z.boss) z.trap = 1.9;
  if (slave()) { z.flash = .14; sfx.hit(); burst(z.x + dir * -8, z.y - 60 * z.size, 6, GOLD, 260); return send({ k: 'hit', id: z.id, r: G.area, d: dmg, f: dir, b: trap ? 1 : 0 }); } // the host decides
  z.hp -= dmg; z.flash = .14; sfx.hit(); burst(z.x + dir * -8, z.y - 60 * z.size, 6, GOLD, 260);
  if (z.hp > 0 && z.trap > 0) { z.vx = 0; z.vy = -120; z.state = 'stun'; z.t = z.trap; return; }
  if (z.hp > 0 && z.state === 'wind' && Math.random() < .55) return; // some zombies hit back anyway
  if (z.hp > 0) { z.vx = dir * (z.boss ? 90 : 290); z.vy = z.boss ? 0 : -170; z.state = 'stun'; z.t = z.boss ? .14 : .28; return; }
  share({ k: 'ko', id: z.id, r: G.area, f: dir }); knock(z, dir);
}
// A beaten zombie pays each player.
function knock(z, dir) {
  z.state = 'ko'; z.t = 3; z.pose = from(KO_POSES, Math.random); z.vx = dir * 130; z.vy = -560; if (G.step === 'fight') G.beaten.push(z.id); G.kos++; for (const id in QUESTS) if (QUESTS[id].beat && active(id) && ++G.q[id].n === QUESTS[id].beat) toast(`You did it! Go back to ${folkOf(QUESTS[id].who).name}.`, 5); if (z.kind === 'wizard') G.after = 2.2; sfx.ko(); word(z.x, z.y - 110 * z.size, from(['POW!', 'BONK!', 'SPLAT!', 'WHOOPS!', 'BOP!'], Math.random));
  const pay = COIN[G.house - 1] * (z.boss ? 5 : 1); if (G.inside || abs(z.x - G.hero.x) > 1400) G.coins += pay; else for (let i = 0; i < 5; i++) G.drops.push({ x: z.x, y: z.y - 40, vx: (Math.random() - .5) * 340, vy: -260 - Math.random() * 280, val: pay / 5, t: 0 });
  if (G.kos % 4 === 0) { const e = G.hero.hp < maxHp() ? G.hero : G.petE.hp > 0 && G.petE.hp < PET_LIVES ? G.petE : null; if (e) { e.hp++; word(e.x, e.y - 125, '+1 heart', '#ff9ec0'); } }
  soupKnock(z); if (z.night && G.area === 'town') { if (keeper()) holdNight(); else if (!mateHere()) share({ k: 'held' }); }
  const n = left(); if (G.step === 'fight' && n && n % 5 === 0) toast(`${n} left!`, 2.5);
}
function hurt(e, n = 1, soft) {
  if (e.inv > 0 || e.hp <= 0 || G.hero.down > 0) return; if (e === G.hero && !soft && shieldTakes(e)) { e.inv = 1.2; e.vy = -220; G.shake = max(G.shake, 4); word(e.x, e.y - 125, 'CLANG!', '#9fd8ff'); return burst(e.x, e.y - 40, 14, ['#9fd8ff', '#ffffff'], 260); }
  e.hp -= n; e.inv = 1.4; sfx.hurt(); G.shake = max(G.shake, 7); burst(e.x, e.y - 40, 12, ['#ff5f7a', '#ffb0c0'], 240);
  if (e === G.petE) { if (e.hp <= 0) toast(`Oh no, your ${PETS[G.pet].name.toLowerCase()} fell asleep! It cannot save you now. Buy a pet treat: press Z.`, 6); return; }
  if (!soft) e.vy = -330; if (e.hp > 0) return;
  if (G.petE.hp > 0) { e.down = 2.6; e.vx = 0; sfx.revive(); once('revive', `Your ${PETS[G.pet].name.toLowerCase()} is bringing you back!`, 4); } else die();
}
// Losing starts the fight you were in again. A finished part of the story stays finished.
const afresh = () => (net.on ? {} : G.step === 'fight' ? { beaten: [] } : {});
function die() { const lost = min(DEATH_COST, G.coins); G.coins -= lost; store({ ...afresh(), petHp: PET_LIVES }); $('deadText').textContent = net.on && !G.run ? `You and your pet are both out of lives. You lost ${lost} coins. ${mate.name} is still playing, so go back and help!` : G.run ? `The giant monster caught you! You lost ${lost} coins. You start again at the last corner.` : `You and your pet are both out of lives. You lost ${lost} coins${G.step === 'fight' ? ', and the zombies and monsters are back' : ''}. You keep everything else.`; setMode('dead'); }
function restart() {
  if (G.run) return startRun(true);
  if (net.on) { const h = G.hero; h.hp = maxHp(); h.ar = maxShield(); h.inv = 3; h.down = 0; G.petE.hp = PET_LIVES; if (!G.inside) moveTo(AREAS[G.area].start); return setMode('play'); }
  const s = { id: G.id, saved: following().map(p => p.id) }; for (const k of KEEP) s[k] = G[k]; start({ ...s, ...afresh() }); }

// Both players can be chased, but not in the house, in a menu or while a pet brings them back.
const targets = () => [!G.inside && (mode === 'play' || !net.on) && G.hero, mate && mateHere() && !mate.inside && !mate.busy && mate.hero].filter(e => e && e.hp > 0 && e.x < SEA0);
const reachable = () => targets().flatMap(e => (e.down > 0 ? [] : e.side ? [e, mate.pet] : [e, G.petE]));
const strike = e => { if (!e.side) return hurt(e); e.inv = 1.4; send({ k: 'hurt', w: e.side }); };
function updateZombie(z, dt) {
  z.flash = max(0, z.flash - dt); z.trap = max(0, (z.trap || 0) - dt); z.vy += GRAV * dt; z.y = min(0, z.y + z.vy * dt); if (z.y >= 0) z.vy = 0; if (z.kind === 'bat' && z.state !== 'ko') { z.y = -30 + sin(time * 3 + z.seed) * 13; z.vy = 0; }
  if (z.state === 'ko') { z.t -= dt; if (z.y < 0) z.x += z.vx * dt; if (z.t < .7 && !z.gone) { z.gone = true; burst(z.x, z.y - 30, 22, ['#b8ffd0', '#9fd8ff', '#ffe27a'], 170, true, -260); } return z.t > 0; }
  if (slave()) { if (Number.isFinite(z.tx)) { const k = min(1, dt * 14); z.x += (z.tx - z.x) * k; z.y += (z.ty - z.y) * k; z.vy = 0; z.ph += (z.tph - z.ph) * k; } return true; }
  if (z.state === 'stun') { z.x += z.vx * dt; if ((z.t -= dt) <= 0) z.state = 'walk'; return true; } if (z.kind === 'wizard') { wizardAI(z, dt); return true; }
  const T = targets().sort((a, b) => abs(a.x - z.x) - abs(b.x - z.x))[0], dx = T ? T.x - z.x : 1e6, d = abs(dx), prey = reachable().filter(e => e.hp > 0 && abs(e.x - z.x) < 30 + 16 * z.size && abs(e.y - z.y) < 56 * z.size && e.inv <= 0);
  if (z.state === 'wind') { if ((z.t -= dt) <= 0) { z.state = 'walk'; z.rest = z.kind === 'king' || z.kind === 'slime' ? 2.2 : .9; prey.forEach(strike); } return true; }
  z.rest = max(0, z.rest - dt); if (prey.length && !z.rest && winding() < (mate ? 3 : 2)) { z.state = 'wind'; z.t = .42; z.face = Math.sign(prey[0].x - z.x) || 1; return true; }
  const home = z.night && G.area === 'town', chase = d < (z.boss ? 520 : z.night ? 950 : 310), low = AREAS[G.area].safe || 60, edge = home ? min(low, wallX()) : low; let dir;
  if (home && (!chase || d > 260 && z.x < wallX() + 130) && bangWall(z, dt)) return true;
  if (chase) dir = d > 20 ? Math.sign(dx) : 0; else if (home) dir = Math.sign(z.hx - z.x); else { if (abs(z.x - z.hx) > 130) z.wander = Math.sign(z.hx - z.x); else if (Math.random() < dt * .3) z.wander *= -1; dir = z.wander; }
  const v = z.speed * (chase || home ? 1 : .4); z.x = clamp(z.x + dir * v * dt, edge, min(WORLD - 60, SEA0 - 200)); z.ph += v * dt * .085; if (dir) z.face = dir; return true;
}

/* ---------- update ---------- */
function targetDawn() { if (G.inside && G.scene?.kind === 'sleep') return G.scene.t < 5 ? .4 : G.scene.t < 11.5 ? 0 : .55; if (G.step === 'look') return .55; if (G.step === 'fight') return .3 + (1 - left() / FOES2.length) * .5; return clockDawn(); }
const nearHome = () => (AREA !== 'town' ? 0 : 1) * clamp(1 - (abs(G.hero.x - HOME) - 380) / 500);
function updateFx(dt) {
  flash = max(0, flash - dt * .9); G.shake = max(0, G.shake - dt * 26);
  G.bits = G.bits.filter(b => { b.t -= dt; b.vy += b.grav * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.y > 0 && !overSea(b.x)) { b.y = 0; b.vy *= -.4; } return b.t > 0; });
  G.words = G.words.filter(w => { w.y -= 44 * dt; return (w.t -= dt) > 0; }); if (G.say && (G.say.t -= dt) <= 0) G.say = null;
}
function updatePads(dt) { for (const p of PADS) { const x = p.x0 + (p.amp ? sin(time * .9 + p.i) * p.amp : 0); p.vx = dt ? (x - p.x) / dt : 0; p.x = x; p.dip = max(0, (p.dip || 0) - dt * 2); p.y = p.y0 + (p.type === 'isle' ? 0 : sin(time * 1.7 + p.i * 2) * 2.5 + sin(p.dip * PI) * 6); } }
// Alone, a menu stops the game. With a friend it goes on.
const running = () => mode === 'play' || (net.on && !G.run && ['pause', 'shop', 'say', 'dead', 'friend', 'chat', 'map'].includes(mode));
function update(dt) {
  if (G.run) return updateRun(dt); if ((G.runT = (G.runT || 0) + 1) % (frameMs < 20 ? 5 : 20) === 0) idleJob(); // menus paint most of it; see frame()
  updateFx(dt); updatePads(dt); const h = G.hero, pet = G.petE;
  if (G.cine) { // the camera flies home and you watch the house grow
    const was = G.cine.t; G.cine.t -= dt; if (!G.cine.done && G.cine.t < 2.7) { G.cine.done = true; G.house++; flash = .8; G.shake = 8; sfx.build(); const H = HOUSES[G.house - 1]; for (let i = 0; i < 14; i++) burst(HOME - H.w / 2 + H.w * i / 13, -Math.random() * H.floors * 104, 14, [...GOLD, ...MAGIC], 380); toast(`Welcome to your ${H.name}! Zombies now give ${COIN[G.house - 1]} coins.`, 5); }
    if (was > 2.7 && Math.random() < dt * 60) burst(HOME + (Math.random() - .5) * 420, -10, 2, GOLD, 260, true, -500); if (G.cine.t <= 0) G.cine = null; return;
  }
  if (G.scene) return updateScene(dt); if (h.eat && (h.eat.t -= dt) <= 0) h.eat = null;
  shieldTick(h, dt); h.inv = max(0, h.inv - dt); pet.inv = max(0, pet.inv - dt); h.cd = max(0, h.cd - dt); h.atk = max(0, h.atk - dt * 4.2); pet.atk = max(0, pet.atk - dt * 3); pet.cd -= dt;
  if (h.down > 0) {
    h.down -= dt; h.vy += GRAV * dt; h.y = min(h.safe[1], h.y + h.vy * dt); if (Math.random() < dt * 40) burst(h.x + (Math.random() - .5) * 50, h.y, 1, MAGIC, 60, true, -420);
    if (h.down <= 0) { h.down = 0; h.hp = maxHp(); h.ar = maxShield(); h.inv = 2.5; pet.hp--; flash = .45; G.shake = 8; burst(h.x, h.y - 50, 50, [...MAGIC, ...GOLD], 460); sfx.happy(); for (const z of G.zombies) if (z.state !== 'ko' && abs(z.x - h.x) < 260) { z.state = 'stun'; z.t = .7; z.vx = Math.sign(z.x - h.x || 1) * 330; } toast(pet.hp > 0 ? `Your pet saved you! It has ${pet.hp} ${pet.hp === 1 ? 'heart' : 'hearts'} left.` : 'Your pet used its last heart to save you. Buy a pet treat: press Z.', 5); }
  } else {
    const dir = stick.x ? Math.sign(stick.x) : (keys.arrowright || keys.d ? 1 : 0) - (keys.arrowleft || keys.a ? 1 : 0), v = (stick.x ? RUN * abs(stick.x) : keys.u ? RUN : WALK) * (1 + G.ups.shoes * .1); h.vx += (dir * v - h.vx) * min(1, dt * 13); if (dir) h.face = dir; h.ph += abs(h.vx) * dt * .036;
    if (h.ground && keys.u && dir && Math.random() < dt * 18) burst(h.x - dir * 12, h.y - 2, 1, ['#d8cfe8'], 60, false, -60);
    if (h.ground) h.twice = false; h.spin = max(0, (h.spin || 0) - dt * 2.4);
    if (keys.jump > 0) {
      keys.jump -= dt;
      if (h.ground) { h.vy = -JUMP; keys.jump = 0; h.ground = false; sfx.jump(); burst(h.x, h.y, 5, ['#d8cfe8'], 90, false); }
      else if (!h.twice) { h.vy = -JUMP2; keys.jump = 0; h.twice = true; h.spin = 1; sfx.jump2(); burst(h.x, h.y - 6, 16, GOLD, 170); } // one more jump in the air, until you land
    }
    moveHero(h, dt); if (keys.p && (touchOn || WEAPONS[G.weapon].shot)) attack(); if (h.y > 46) splash(); if (!running()) return;
  }
  // The pet and the saved people walk in your footsteps, each with their own weight.
  leaveTrail(G.trail, h, dt); follow(pet, 11, G.trail, h, dt, G.inside); let n = 0, m = 0; if (mate) for (const p of G.people) if (p.state === 'follow' && p.by) if (!mateHere()) p.state = 'home'; else follow(p, 21 + 10 * m++, mate.trail, mate.hero, dt); for (const p of G.people) if (p.state === 'follow' && !p.by && !G.inside) follow(p, 21 + 10 * n++, G.trail, h, dt); if (has('baby')) updateBaby(dt);
  const A = PET_ATK[G.pet];
  if (!G.inside && pet.hp > 0 && pet.cd <= 0) { const z = G.zombies.filter(z => z.state !== 'ko' && abs(z.x - pet.x) < A.r && abs(z.y - pet.y) < 110).sort((a, b) => abs(a.x - pet.x) - abs(b.x - pet.x))[0];
    if (z) { pet.cd = A.cd / (1 + G.ups.pet * .12); pet.atk = 1; pet.face = Math.sign(z.x - pet.x) || 1; const dmg = A.dmg * (1 + G.ups.pet * .4); if (A.shot) { sfx.shoot(); const a = Math.atan2(z.y - 45 - (pet.y - 46), z.x - pet.x); shoot({ x: pet.x + pet.face * 26, y: pet.y - 46, vx: cos(a) * 560, vy: sin(a) * 560, kind: A.shot, dmg, t: 1.1 }); } else { G.shake = max(G.shake, 4); for (const q of G.zombies) if (q.state !== 'ko' && (q.x - pet.x) * pet.face > -30 && abs(q.x - pet.x) < A.r) hit(q, dmg, pet.face); } } }
  if (!G.inside || net.on) G.zombies = G.zombies.filter(z => updateZombie(z, dt)); if (!running()) return;
  G.shots = G.shots.filter(s => { s.t -= dt; if (s.kind === 'boom') { s.d ??= Math.sign(s.vx) || 1; const out = s.vx * s.d > 0; s.vx -= s.d * 1500 * dt; if (out && s.vx * s.d <= 0) s.seen = null; } s.x += s.vx * dt; s.y += s.vy * dt; if (!['bone', 'shoe', 'boom', 'bubble'].includes(s.kind) && Math.random() < dt * 60) G.bits.push({ x: s.x, y: s.y, vx: 0, vy: 0, r: 3, col: from(MAGIC, Math.random), t: .5, glow: true, grav: 60 }); const z = G.zombies.find(z => z.state !== 'ko' && !s.seen?.includes(z.id) && abs(z.x - s.x) < 24 * z.size && s.y > z.y - 104 * z.size && s.y < z.y + 4); if (z) { burst(s.x, s.y, 12, MAGIC, 240); if (!s.ghost) hit(z, s.dmg, Math.sign(s.vx) || 1, s.kind === 'bubble'); if (s.kind !== 'boom') return false; (s.seen ||= []).push(z.id); } return s.t > 0; });
  G.drops = G.drops.filter(c => { c.t += dt; if (c.t < .7) { c.vy += 1500 * dt; c.x += c.vx * dt; c.y = min(-8, c.y + c.vy * dt); return true; } const dx = h.x - c.x, dy = h.y - 46 - c.y, d = Math.hypot(dx, dy); if (d < 36) { G.coins += c.val; sfx.coin(); burst(h.x, h.y - 50, 3, GOLD, 120); return false; } const v = min(d / dt, 480 + c.t * 520); c.x += dx / d * v * dt; c.y += dy / d * v * dt; return true; });
  if (!G.zombies.length && G.step === 'fight' && (!G.inside || net.on)) fightWon(); updateWorld(dt); updateDefence(dt); updateSoup(dt); if (!running()) return; if (G.inside === 'home') updateRoom(dt); G.act = findAct();
  if (!G.inside) for (const p of G.people) if (p.state === 'hiding' && p.area === G.area && abs(p.x - h.x) < 50 && abs(p.y - h.y) < 60) { share({ k: 'save', id: p.id }); rescue(p); if (mode !== 'play') return; }
  if (h.x > SEA0 - 500 && h.x < SEA1) once('sea', 'The water! Jump from pad to pad with J.', 5); if (G.house < 5 && G.coins >= HOUSE_COST[G.house]) once('up' + G.house, 'You can make your house bigger! Press Q.', 6);
}
let winT = 0, winSaid = false;
function fightWon() { G.step = 'free'; G.beaten = []; G.clock = 24; flash = .7; G.shake = 12; sfx.win(); placeFolk(); finish('lost', true); toast('You beat every zombie and every monster! The town gives you its map piece.', 8); store(); }
function win() { const more = G.chapter === 1; if (G.inside) { G.inside = false; cam.x = HOME; } G.step = more ? 'feed' : 'peace'; G.inside = false; store(); dawn = max(dawn, .5); setMode('won'); $('won').hidden = true; winT = 0; flash = 1; sfx.win(); G.words = []; G.trail = []; G.hero.x = HOME - 34; G.hero.y = 0; G.hero.face = 1; G.petE.x = HOME + 44; G.petE.y = 0; G.petE.hp = max(1, G.petE.hp); G.hero.inv = G.petE.inv = G.hero.atk = G.hero.vx = 0; G.hero.ground = true; G.people.forEach((p, i) => { p.x = HOME + (i < 5 ? -390 + i * 66 : 126 + (i - 5) * 66); p.y = 0; p.face = i < 5 ? 1 : -1; }); }
function afterParty() { for (const p of G.people) p.state = 'home'; G.zombies = []; placeFolk(); G.hero.x = HOME + 60; setMode('play'); store(); flash = .4; toast(G.step === 'feed' ? HUNGRY : 'The world is safe! Keep exploring. Look: the wizard came to live in the town.', 9); }
function wakeUp() { setMode('play'); store(); toast(WAKE, 7); }
function updateWin(dt) { winT += dt; updateFx(dt); if (Math.random() < dt * 3.2) { const x = HOME + (Math.random() - .5) * 1000, y = -380 - Math.random() * 260, c = from(PARTY, Math.random); burst(x, y, 46, [c, c, '#fff0c0'], 420, true, 260); beep(200, 60, .3, 'sine', .05); } if (winT > 4.5 && $('won').hidden) { const more = G.chapter === 1; $('wonHead').textContent = more ? 'You saved everyone!' : 'You won!'; $('wonGo').firstChild.textContent = more ? 'Carry on' : 'Keep exploring'; $('wonText').textContent = more ? 'All 10 lost people are safe at your house. But now they are hungry and thirsty!' : `${G.name} and the ${PETS[G.pet].name.toLowerCase()} stopped the wizard and won the race home. The giant tripped over its own feet! And the wizard is invited to every party now.`; $('wonRun').hidden = more; $('won').hidden = false; } }

/* ---------- drawing ---------- */
const AMBIENT = [[62, 72, 128], [150, 116, 134], [218, 208, 192]]; // night, sunrise, day
let W = 1280, H = 720, S = 1.5, quality = 1;
function resize() { const asp = innerWidth / innerHeight; H = max(720, 760 / asp); W = H * asp; const px = min(1080, innerHeight * min(2, devicePixelRatio || 1)); S = px * quality / H; const w = Math.round(W * S), h = Math.round(H * S); for (const [c, k] of [[bgCv, .5], [fgCv, 1], [liCv, .25], [glCv, .5]]) { c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); } uiCv.width = w; uiCv.height = h; if (post) post.resize(w, h); }
function render(dt) {
  if (G.run && playing() && mode !== 'won') return renderRun(dt);
  const show = mode === 'title' || (mode === 'friend' && net.back === 'title'), making = mode === 'create', won = mode === 'won', h = G.hero, room = G.inside && playing() && !won, HX = HOME + 190; let level = G.house, target = won ? .52 : targetDawn();
  if (show) { const k = (time / 3.4) % 10, i = floor(k); level = 1 + (i < 5 ? i : 9 - i); target = (level - 1) / 4 * .9; } if (making) { target = .27; level = 1; }
  dawn += (target - dawn) * min(1, dt * (show ? 1.1 : .5));
  // camera
  const homeZ = min(1.22, 560 / (houseTop(level) + 40)), cine = G.cine && playing(); let tx = h.x + h.face * 70, tz = 1.22 + (homeZ - 1.22) * nearHome(); if (overSea(h.x)) tz = 1.12;
  if (!h.ground) tz = min(tz, H * (touchOn ? .7 : .8) / (150 - h.y + (h.vy < 0 ? h.vy * h.vy / 2 / GRAV : 0))); // step back when you jump high, so your head stays on the screen
  if (show || won || cine) { tx = HOME; tz = show ? min(1.0, 400 / houseTop(level)) : homeZ; } if (won && G.chapter === 2) { tx += 90; tz = min(tz, .95); } if (making) { tz = innerHeight > innerWidth ? 2.3 : 2.7; tx = HX + 28 + (innerWidth > innerHeight ? W * .2 / tz : 0); }
  if (room) [tx, tz] = roomCamera(); if (room) level = G.house; const half = W / 2 / tz, k = min(1, dt * (cine ? 3.4 : 5.5)); if (!room) tx = clamp(tx, half - 120, WORLD + 320 - half); cam.x += (tx - cam.x) * k; cam.z += (tz - cam.z) * min(1, k * (!room && !h.ground && tz < cam.z ? 1.7 : .7)); if (abs(tx - cam.x) > 3500 && !cine) cam.x = tx;
  const tall = innerHeight > innerWidth, z = cam.z, gy = room ? roomFloor(z) : H * (making ? (tall ? .36 : .86) : touchOn && !show && !won ? (tall ? .7 : .72) : .8), jx = (Math.random() - .5) * G.shake, jy = (Math.random() - .5) * G.shake, vw = W / 2 / z + 60, L = cam.x - vw, R = cam.x + vw, vis = (x, w = 260) => x > L - w && x < R + w;
  const night = 1 - clamp((dawn - .12) / .5);
  const world = (c, q) => c.setTransform(S * q * z, 0, 0, S * q * z, (W / 2 - cam.x * z + jx) * S * q, (gy + jy) * S * q);
  for (const [c, cv] of [[bg, bgCv], [fg, fgCv], [li, liCv], [gw, glCv], [ui, uiCv]]) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, cv.width, cv.height); }

  // far scenery at half size: the softness reads as distance
  bg.setTransform(S * .5, 0, 0, S * .5, 0, 0); const day = clamp((dawn - .15) / .5);
  for (const [i, par, y] of [[0, .06, 10], [1, .16, 18], [2, .34, 26]]) { const q = .9 + .1 * z, w = LT * q, off = -(((cam.x * par) % w) + w) % w; for (let x = off; x < W; x += w) { bg.globalAlpha = 1; bg.drawImage(layerSprite(i, 0).cv, x, gy + y - 420 * q, w + 1.5, 460 * q); if (day > 0) { bg.globalAlpha = day; bg.drawImage(layerSprite(i, 1).cv, x, gy + y - 420 * q, w + 1.5, 460 * q); } } } bg.globalAlpha = 1;

  // lights: a cool ambient at night, warm in the morning, then every lamp on top
  const [a0, a1, ak] = dawn < .5 ? [AMBIENT[0], AMBIENT[1], dawn * 2] : [AMBIENT[1], AMBIENT[2], dawn * 2 - 1]; li.fillStyle = `rgb(${(room ? roomAmbient(dt) : a0.map((v, n) => v + (a1[n] - v) * ak)).map(Math.round).join()})`; li.fillRect(0, 0, liCv.width, liCv.height);
  world(li, .25); world(gw, .5); world(fg, 1); world(ui, 1); li.globalCompositeOperation = gw.globalCompositeOperation = 'lighter';
  const orb = (c, x, y, r, col, a) => { if (a <= 0 || !vis(x, r)) return; c.globalAlpha = min(1, a); c.drawImage(glowSprite(col), x - r, y - r, r * 2, r * 2); };
  const lamp = (x, y, r, col, a = 1) => { const f = .93 + .07 * sin(time * 7 + x) * sin(time * 11.3 + x * 2); orb(li, x, y, r * 1.45, col, a * f * .5 * (.2 + .8 * night)); orb(gw, x, y, r * .34, col, a * f * .3 * (.15 + .85 * night)); };
  const spr = (s, x, y = 0, sk = 0, a = 1) => { stamp(fg, s, x, y, 1, sk); for (const [lx, ly, r, col] of s.lights) lamp(x + lx + sk * ly, y + ly, r, col, a); };
  const prop = p => { if (vis(p.x)) spr(propSprite(p.type, p.v), p.x, 0, PROP[p.type]?.sway ? sin(time * .9 + p.x) * .012 * PROP[p.type].sway : 0); };

  const shadow = (x, y, w) => { if (overSea(x)) return; fg.globalAlpha = .32 * clamp(1 + y / 200); oval(fg, x, 4, w * clamp(1 + y / 260, .4), 6); fill(fg, '#140a30'); fg.globalAlpha = 1; };
  const at = (x, y, f, s, d) => { fg.save(); fg.translate(x, y); fg.scale(f * s, s); d(); fg.restore(); };
  if (room) (G.inside === 'home' ? drawRoom(level, { orb, lamp, at, shadow, L, R }) : drawShopRoom({ orb, lamp, at, shadow, L, R })); else {
  BACK.forEach(prop); drawHomes(spr, vis, lamp);
  if (AREA === 'town' && vis(HOME, 500)) { const hs = houseSprite(level), grow = cine && G.cine.done ? 1 + sin(clamp((2.7 - G.cine.t) * 2.2) * PI) * .07 : cine ? 1 + sin(time * 40) * .008 : 1; const jolt = !show && G.thud > 0 ? sin(time * 70) * 5 * G.thud : 0, works = !show && !making && worksSprite(); stamp(fg, hs, HOME + jolt, 0, 1, 0, grow); if (works) stamp(fg, works, HOME + jolt, 0, 1, 0, grow); const dim = works && G.guard.shutters && phase() !== 'day' ? .4 : 1; hs.lights.forEach(([x, y, r, c]) => lamp(HOME + x, y, r, c, r === 95 ? dim : 1)); for (let i = 0; i < 6; i++) { const q = (time * .22 + i / 6) % 1; fg.globalAlpha = .26 * (1 - q); circ(fg, HOME + HOUSES[level - 1].w * .26 + q * 50 + sin(q * 6 + i) * 6, -HOUSES[level - 1].floors * 104 - HOUSES[level - 1].rh * .55 - 50 - q * 130, 8 + q * 24); fill(fg, '#d8d4f0'); } fg.globalAlpha = 1; }
  MID.forEach(prop); if (!making && !show) drawThings(spr, vis, orb, at); if (AREA === 'town' && vis(MARKET)) { if (show || making || G.step === 'feed' || phase() === 'day') at(MARKET, -34, 1, .96, () => drawPerson(fg, KEEPER, { ...idlePose(time + 3), mood: 'happy', ...(sin(time * .8) > .6 ? { la: [2.4 + sin(time * 9) * .3, 2.8] } : {}) })); spr(propSprite('market'), MARKET); }
  // lighthouse beam
  if (AREA === 'beach' && vis(4500, 1500)) { const a = sin(time * .5); gw.globalAlpha = .34 * (.3 + .7 * night); const g = gw.createLinearGradient(4500, 0, 4500 + a * 1100, 0); g.addColorStop(0, '#fff0b0'); g.addColorStop(1, '#fff0b000'); gw.fillStyle = g; poly(gw, [[4500, -372], [4500 + a * 1100, -470], [4500 + a * 1100, -250], [4500, -360]]); gw.fill(); }
  // ground
  for (const [kind, a, b] of REGIONS) if (b > L && a < R) { fg.save(); fg.beginPath(); fg.moveTo(a, -60); fg.lineTo(b === SEA0 ? b - 30 : b, -60); if (b === SEA0) fg.bezierCurveTo(b - 10, 6, b + 10, 12, b + 90, 260); else fg.lineTo(b, 260); if (a === SEA1) { fg.lineTo(a - 90, 260); fg.bezierCurveTo(a - 10, 12, a + 4, 6, a + 16, -60); } else fg.lineTo(a, 260); fg.closePath(); fg.clip(); const s = groundSprite(kind); for (let x = floor(max(a - 100, L) / TILE) * TILE; x < min(b + 100, R); x += TILE) fg.drawImage(s.cv, x, -50, TILE + .6, 300); fg.restore(); const l = max(L, a === SEA1 ? a - 90 : a), r = min(R, b === SEA0 ? b + 90 : b); if (r > l) fg.drawImage(s.cv, 4, s.cv.height - 8, 8, 2, l, 247, r - l, 700); } // tall screens see deeper soil
  for (const x of SEAMS) if (vis(x)) { const g = fg.createLinearGradient(x - 110, 0, x + 110, 0); g.addColorStop(0, '#140c3000'); g.addColorStop(.5, '#140c30d0'); g.addColorStop(1, '#140c3000'); fg.fillStyle = g; fg.fillRect(x - 110, 24, 220, 240); }
  for (const p of PADS) if (vis(p.x)) spr(padSprite(p.type, p.w), p.x, p.y);

  // characters
  if (!making && !show) for (const p of G.people) if (vis(p.x) && (won || p.state === 'follow' || (p.state === 'hiding' && p.area === AREA))) { const hid = p.state === 'hiding', air = !hid && p.ground === false; if (!hid) shadow(p.x, p.y, 20); drawFollower(at, p, p.y, .94, () => drawPerson(fg, p.look, hid ? scaredPose(time + p.id) : won ? cheerPose(time + p.id) : { ...(air ? jumpPose(0) : p.sp > 24 ? walkPose(p.ph) : idlePose(time + p.id)), mood: 'happy' })); orb(li, p.x, p.y - 50, 130, '#ffd9a0', .4 * night); if (hid && (time + p.id * .7) % 3 < 1.9) bubble(p.x, p.y - 122, 'Help!'); }
  if (!making && !show && !won) drawFolks(vis, at, shadow, orb, night);
  for (const q of G.zombies) if (!making && !show && vis(q.x)) { drawZombie(q, at, shadow, orb, lamp); if (q.trap > 0 && q.state !== 'ko') at(q.x, q.y - 48 * q.size, 1, q.size, () => drawBubble(fg, 62)); }
  if (show) { for (let i = 0; i < 3; i++) { const x = HOME - 760 + ((time * 34 + i * 560) % 1500), a = level > 3 ? 0 : 1; if (a) at(x, 0, 1, 1, () => drawPerson(fg, zombieLook(i + 3), zombiePose(time * 3 + i, time + i))); if (a) { orb(gw, x + 8, -70, 26, '#fff080', .7 * night); } } }
  const hero = making ? { ...h, x: HX, y: 0, face: 1, atk: 0, vx: 0, ground: true, inv: 0, hp: 5, down: 0 } : h, pet = making ? { ...G.petE, x: HX + 84, y: 0, face: 1, sp: 0, atk: max(0, sin(time * 2.2) - .4) * .8, hp: 3, inv: 0 } : G.petE, kind = making ? petPick : G.pet;
  if (mate && !show && !making && (won || (mateHere() && !mate.inside)) && (won || vis(mate.hero.x))) drawMate(at, shadow, lamp);
  if (!show) {
    if (!(pet.inv > 0 && pet.hp > 0 && floor(time * 14) % 2)) { shadow(pet.x, pet.y, 24); if (pet.hp > 0) drawFollower(at, pet, pet.y - (won ? abs(sin(time * 7)) * 14 : 0), .92, () => drawPet(fg, kind, pet.ph * 3.2, pet.sp > 24, won ? 'happy' : '', pet.atk, time)); else { const y = pet.y - 14 + sin(time * 2) * 5; at(pet.x, y, pet.face, .8, () => drawPet(fg, kind, 0, false, 'dizzy', 0, time)); fg.globalAlpha = .3; circ(fg, pet.x, y - 28, 46); fill(fg, '#a8e4ff'); fg.globalAlpha = .9; fg.strokeStyle = '#e8fbff'; fg.lineWidth = 2; fg.stroke(); shine(fg, pet.x, y - 28, 38, PI * 1.1, PI * 1.4, 4); fg.globalAlpha = 1; } }
    if (kind === 'cat' && pet.hp > 0) lamp(pet.x + pet.face * 32, pet.y - 58, 80, '#ffe27a', .5); orb(li, pet.x, pet.y - 40, 170, '#cfe0ff', .35 * night);
    if (!making && !won && has('baby')) drawBaby(at, shadow);
    if (h.down > 0 && !making) { gw.globalAlpha = .5 * sin(clamp(h.down / 2.6) * PI); const g = gw.createLinearGradient(0, -700, 0, 0); g.addColorStop(0, '#ffe27a00'); g.addColorStop(1, '#ffe9a8'); gw.fillStyle = g; gw.fillRect(h.x - 44, h.y - 700, 88, 700); lamp(h.x, h.y - 40, 260, '#ffe27a'); }
    if (!(hero.inv > 0 && !hero.down && floor(time * 14) % 2)) drawHero(hero, making ? look : G.look, at, shadow, won, making);
    lamp(hero.x + hero.face * 10, hero.y - 60, making ? 150 : 230, '#ffe2b8', making ? .3 : .5);
  }
  for (const s of G.shots) { fg.save(); fg.translate(s.x, s.y); if (s.kind === 'bone' || s.kind === 'shoe') { fg.rotate(time * 16); s.kind === 'bone' ? drawBone(fg, .9) : drawShoe(fg); lamp(s.x, s.y, 60, '#ffe27a', .6); } else if (s.kind === 'boom') { fg.rotate(time * 22); drawBoomerang(fg); lamp(s.x, s.y, 80, '#ffb04a', .6); } else if (s.kind === 'bubble') { drawBubble(fg, 15 + sin(time * 12) * 1.5); lamp(s.x, s.y, 90, '#8fe8ff', .6); } else { star(fg, 0, 0, 11, time * 9); paint(fg, '#ffe27a', -10, -10, 20, 20, 1.4); lamp(s.x, s.y, 120, '#ffd86a'); } fg.restore(); }
  for (const c of G.drops) { oval(fg, c.x, c.y, 9 * abs(cos(c.t * 6)) + 1.5, 9.5); paint(fg, '#ffc93a', c.x - 9, c.y - 9, 18, 18, 1.8); orb(gw, c.x, c.y, 26, '#ffc93a', .5); }
  for (const b of G.bits) { const a = min(1, b.t * 2.4); if (b.glow) { orb(gw, b.x, b.y, b.r * 3, b.col, a * .6); gw.globalAlpha = a * .8; circ(gw, b.x, b.y, b.r * .55); fill(gw, b.col); } else { fg.globalAlpha = a * .8; circ(fg, b.x, b.y, b.r); fill(fg, b.col); } } fg.globalAlpha = 1;
  FRONT.forEach(prop); if (!making && !show) drawSlime(vis, orb, at);
  // fireflies by night, golden dust by day, and drifting leaves
  for (let i = 0; i < 46; i++) { const q = rng(i + 1), sx = q() * 2400, x = L + (((sx + sin(time * .4 + i) * 60 + time * (day > .5 ? 14 : 4) - L) % 2400) + 2400) % 2400, y = -30 - q() * 330 + sin(time * .7 + i * 2) * 26; orb(gw, x, y, (day > .5 ? 8 : 13), day > .5 ? '#ffe2a0' : i % 3 ? '#d8ff8a' : '#8affea', (.3 + .7 * abs(sin(time * (.8 + q()) + i))) * (day > .5 ? .45 : .9)); }
  if (!overSea(cam.x)) for (let i = 0; i < 9; i++) { const q = (time * .07 + i / 9) % 1, x = L + ((i * 397 + time * 40) % (vw * 2)), y = -430 + q * 430; fg.save(); fg.translate(x + sin(time * 1.5 + i) * 30, y); fg.rotate(time * 2 + i); oval(fg, 0, 0, 6, 2.6); fill(fg, ['#8fd46a', '#ffb04a', '#c08aff'][i % 3]); fg.restore(); }
  // dark leaves right in front of the lens
  if (!making) { fg.setTransform(S, 0, 0, S, 0, 0); const px = cam.x * z * 1.5; for (let i = 0; i < 26; i++) { const wx = i * 640 + rng(i + 9)() * 260, x = wx - px + W / 2, X = (x - W / 2) / 1.5 / z + cam.x; if (x > -260 && x < W + 260 && !(X > SEA0 - 100 && X < SEA1 + 100)) stamp(fg, nearSprite(i % 3), x, H + 62); } }

  }
  // words and speech stay crisp above the lighting
  if (!show && !making && !won && !room && !cine && AREA === 'town') drawStrength();
  if (!show && !making) { ui.textAlign = 'center'; ui.lineJoin = 'round'; for (const w of G.words) { ui.globalAlpha = min(1, w.t * 2); const s = 1 + max(0, w.t - 1.05) * 4; ui.save(); ui.translate(w.x, w.y); ui.scale(s, s); ui.rotate(-.06); ui.font = '900 30px "Arial Rounded MT Bold", system-ui, sans-serif'; ui.strokeStyle = '#2a1650'; ui.lineWidth = 8; ui.strokeText(w.text, 0, 0); ui.fillStyle = w.col; ui.fillText(w.text, 0, 0); ui.restore(); } ui.globalAlpha = 1; if (G.say) bubble(G.scene && G.say.x || h.x, h.y - (G.scene ? 200 : 130), G.say.text, true); }
  if (!post) return;
  const cx = cam.x * z / H, wx = x => ((x - cam.x) * z + W / 2) / W, sunY = .3 + .52 * clamp((dawn - .3) / .65);
  post.render([bgCv, fgCv, liCv, glCv], { T: time % 1000, dawn, camX: cx, water: [room ? -1 : 1 - (gy + WATERLINE * z) / H, wx(SEA0 - 40), wx(SEA1 + 40)], sun: [.66, sunY], moon: [.66, .79 - .45 * clamp((dawn - .1) / .3)], rainbow: won ? clamp(winT / 2) : show ? clamp((dawn - .84) / .1) : G.day % 3 === 1 ? clamp((G.clock - 14) / 10) * clamp((80 - G.clock) / 12) : 0, flash: clamp(flash) * .85 });
}
var KEEPER = { ...makeLook(31, true), hair: 'buns', hat: 'glasses', top: '#58c96f', dress: true };
function drawHero(e, L, at, shadow, won, making) {
  shadow(e.x, e.y, 21); const w = making ? 'fist' : e.weapon || G.weapon, a = e.atk, gun = !!WEAPONS[w].shot; L = making ? L : dressed(L, e.armour || G.armour);
  let p = e.down > 0 ? { ...KO_POSES[2], mood: 'dizzy' } : won ? cheerPose(time) : !e.ground ? jumpPose(e.vy) : abs(e.vx) > 30 ? walkPose(e.ph * 1.7, abs(e.vx) > 360 ? 1.2 : 1) : making && time % 6 < 1.5 ? cheerPose(time) : idlePose(time); p.blink = time % 3.7 < .13;
  const armed = w !== 'fist' && !won && !e.down;
  if (armed) p.ra = gun ? [1.35, 1.6] : [.8, 1.9];
  if (a > 0 && !e.down) { const k = 1 - a; if (w === 'fist') { p.ra = [1.5, 1.55]; p.reach = 11.5 + sin(k * PI) * 13; p.tilt = .14; } else if (gun) p.ra = [1.5 + a * .5, 1.6 + a * .6]; else { const s = 3 - k * 2.6; p.ra = [s, s - .2]; p.tilt = .16; } }
  at(e.x, e.y, e.face, 1, () => { if (e.spin > 0 && !e.ground && !e.down) { fg.translate(0, -48); fg.rotate((1 - e.spin) * TAU); fg.translate(0, 48); } drawPerson(fg, L, p, armed ? c => { c.rotate(gun ? 0 : a > 0 ? -(1 - a) * -1.9 - 1.3 : w === 'hammer' ? -.5 : -.7); drawWeapon(c, w); } : null); });
  if (a > .15 && !gun) { const k = 1 - a, r = w === 'fist' ? 40 : WEAPONS[w].reach * .74; gw.save(); gw.translate(e.x + e.face * (w === 'fist' ? 34 : 12), e.y - 48); gw.scale(e.face, 1); gw.globalAlpha = a * .85; gw.lineCap = 'round'; for (const [lw, c] of [[17, w === 'hammer' ? '#ff6fae66' : '#8fd0ff55'], [6, '#ffffffcc']]) { gw.strokeStyle = c; gw.lineWidth = lw * a; gw.beginPath(); gw.arc(0, 0, r, -1.7 + k * 1.2, -.7 + k * 2.1); gw.stroke(); } gw.restore(); }
}
function drawZombie(z, at, shadow, orb, lamp) {
  const s = z.size;
  if (z.state === 'ko') {
    const air = z.y < -2 && z.t > 2.2; if (z.t < .7) fg.globalAlpha = z.t / .7; at(z.x, z.y, z.face, s, () => { if (air) { fg.translate(0, -44); fg.rotate(z.t * 17); fg.translate(0, 44); } if (z.mon) { if (!air && z.kind !== 'wizard') { fg.translate(0, ['blob', 'slime'].includes(z.kind) ? -72 : -88); fg.rotate(PI); } drawMonster(fg, z.kind, z.mon, 0, time, 'ko'); } else drawPerson(fg, z.look, z.pose); }); fg.globalAlpha = 1;
    if (!air && z.t > .7) for (let i = 0; i < 4; i++) { const a = time * 4 + i * PI / 2, x = z.x + cos(a) * 38 * s, y = z.y - 116 * s + sin(a) * 9; star(fg, x, y, 8, a); paint(fg, '#ffe27a', x - 8, y - 8, 16, 16, 1.4); orb(gw, x, y, 24, '#ffe27a', .6); } return;
  }
  const p = zombiePose(z.ph, time + z.seed); if (z.state === 'wind') { p.la = [2.5, 2.9]; p.ra = [2.7, 3.1]; p.tilt = -.3; } if (z.state === 'stun') { p.tilt = -.5; p.la = [-1.9, -2.3]; p.ra = [2.2, 2.6]; }
  shadow(z.x, z.y, 23 * s); at(z.x, z.y, z.face, s, () => (z.mon ? drawMonster(fg, z.kind, z.mon, z.ph, time + z.seed, z.state === 'wind' || z.state === 'stun' ? z.state : '') : drawPerson(fg, z.look, p))); if (z.flash > 0) orb(gw, z.x, z.y - 50 * s, 80 * s, '#ffd9a0', z.flash * 2.2);
  if (z.boss) lamp(z.x, z.y - 90, 260, z.mon ? '#ff8ad0' : '#c9ff7a', .8); if (z.mon) orb(gw, z.x, z.y - 46 * s, 62 * s, z.mon, .2); else orb(gw, z.x + z.face * -2 * s, z.y - 71 * s, 21 * s, '#fff080', .55); if (!z.mon) orb(gw, z.x + z.face * 14 * s, z.y - 70 * s, 16 * s, '#ffd860', .55); orb(li, z.x, z.y - 45, 130 * s, '#b8ffa0', .4);
  if (z.hp < z.max) { const w = 50 * s, y = z.y - 122 * s; rr(ui, z.x - w / 2, y, w, 9, 4.5); fill(ui, '#22124acc'); rr(ui, z.x - w / 2 + 2, y + 2, max(3, (w - 4) * z.hp / z.max), 5, 2.5); fill(ui, '#ff5f7a'); }
}
function bubble(x, y, text, big) {
  ui.save(); ui.font = `800 ${big ? 18 : 16}px "Arial Rounded MT Bold", system-ui, sans-serif`; ui.textAlign = 'center'; const lines = ['']; for (const w of text.split(' ')) { const t = lines[lines.length - 1], n = t ? `${t} ${w}` : w; if (t && ui.measureText(n).width > 260) lines.push(w); else lines[lines.length - 1] = n; }
  const w = max(...lines.map(t => ui.measureText(t).width)) + 26, h = lines.length * 22 + 10; y += sin(time * 4) * 2; ui.shadowColor = 'rgba(20,8,50,.45)'; ui.shadowBlur = 14; ui.beginPath(); ui.roundRect(x - w / 2, y - h, w, h, 14); ui.moveTo(x - 8, y - 1); ui.lineTo(x, y + 11); ui.lineTo(x + 8, y - 1); ui.fillStyle = '#fffaf0'; ui.fill(); ui.shadowBlur = 0; ui.fillStyle = '#2a1650'; lines.forEach((t, i) => ui.fillText(t, x, y - h + 22 + i * 22)); ui.restore();
}

/* ---------- HUD ---------- */
const HEART = on => `<svg viewBox="0 0 24 22" class="${on ? '' : 'off'}"><path d="M12 21C5 15 1 11 1 6.500A5.500 5.500 0 0 1 12 4a5.500 5.500 0 0 1 11 2.500C23 11 19 15 12 21Z"/><path class="g" d="M5 6.500a2.600 2.600 0 0 1 2.600-2.600"/></svg>`;
const setHtml = (id, v) => { if (hudCache[id] !== v) { hudCache[id] = v; $(id).innerHTML = v; } };
const SHIELD = on => `<svg viewBox="0 0 24 22" class="shield ${on ? '' : 'off'}"><path d="M12 1 22 4C22 12 19 18 12 21 5 18 2 12 2 4Z"/><path class="g" d="M6 6.500c0 3 .6 5 1.600 7"/></svg>`;
const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`), row = (n, m) => Array.from({ length: m }, (_, i) => HEART(i < n)).join('');
// Where the arrow at the edge of the screen points.
function goalSpot() {
  if (G.run) return null;
  const h = G.hero, nearest = (list, name) => { const t = [...list].sort((a, b) => abs(a.x - h.x) - abs(b.x - h.x))[0]; return t && { x: t.x, name: name || t.name }; }, shop = stillToBuy(1) + stillToBuy(2) > 0, late = phase() === 'night' && !frozen();
  if (!done(G.track) && !(G.track === 'm1' || G.q[G.track] || PIECES.includes(G.track) || allNext().includes(G.track))) G.track = nextMain(); if (done(G.track)) G.track = nextMain();
  if (G.inside === 'home') return G.step === 'feed' ? (canTake(3 & ~G.ate) ? nearest(saved().filter(p => needs(p))) : nearest(saved().filter(p => canTake(needs(p)))) || (shop ? { x: DOOR, name: 'Door' } : null)) : G.track === 'soup' && soupAt() === SOUP.cook && G.step !== 'bed' && G.step !== 'look' && G.step !== 'fight' ? { x: FIRE, name: 'The fire' } : G.step === 'bed' || late ? { x: BED, name: 'Your bed' } : G.step === 'look' ? nearest(WINDOWS.map(x => ({ x })), 'Window') : { x: DOOR, name: 'Door' };
  let T = ['feed', 'bed'].includes(G.step) ? { area: 'town', x: G.step === 'feed' && shop ? MARKET : HOME, name: G.step === 'feed' && shop ? 'Market' : 'Your house' } : G.step === 'fight' ? { area: 'town', ...nearest(G.zombies.filter(z => z.state !== 'ko'), 'Monsters') } : questSpot(G.track);
  if (G.inside) return T?.shop === G.inside ? { x: COUNTER, name: SHOPS[G.inside].keeper[0] } : { x: SHOP_DOOR, name: 'Door' };
  if (T && T.area !== G.area) T = { ...nearest(AREAS[G.area].signs.map(x => ({ x }))), name: AREAS[T.area].name }; return T && Number.isFinite(T.x) ? T : null;
}
function hud() {
  const n = left(), h = G.hero; setHtml('hHero', `<b>${esc(G.name)}</b>${row(h.hp, maxHp())}${Array.from({ length: maxShield() }, (_, i) => SHIELD(i < h.ar)).join('')}`); setHtml('hPet', `<b>${PETS[G.pet].name}</b>${row(G.petE.hp, PET_LIVES)}`); $('hMate').hidden = !net.code && !net.on; if (net.on) setHtml('hMate', `<b>${esc(mate.name)}</b>${row(mate.hero.hp, mate.hero.max)}`); else if (net.code) setHtml('hMate', `Room code: <b>${net.code}</b>`); setHtml('coins', `<i></i>${Math.round(G.coins)}`);
  const fed = fedCount(), goal = G.run ? [G.run.to ? `To ${AREAS[G.run.to].name}` : 'Run home!', (G.run.leg + clamp(G.run.s / ROUTE[G.run.leg].len)) / LEGS.length] : { feed: [`Fed: <b>${fed} of ${eaters()}</b>`, fed / eaters()], bed: ['Time for a sleepover!', 1], look: ['Look out of the window', 0], fight: [`Zombies and monsters left: <b>${n}</b>`, 1 - n / FOES2.length] }[G.step] || questText(G.track);
  setHtml('clock', `<i></i><span>${clockText()}</span>`); $('clock').className = `plate small clock ${phase()}`; setHtml('hFood', `<b>Tummy</b><i><u style="width:${Math.round(G.food / 4) * 4}%"></u></i>`); $('hFood').classList.toggle('low', G.food < 30);
  setHtml('goal', goal[0]); $('bar').style.width = `${goal[1] * 100}%`; setHtml('hand', `In your hand: <b>${WEAPONS[G.weapon].name}</b>`); setHtml('btnPunch', { fist: 'Punch', knife: 'Knife', pan: 'Bong', slinger: 'Shoot', sword: 'Sword', bubbles: 'Bubble', hammer: 'Smash', boomerang: 'Throw', wand: 'Magic' }[G.weapon]);
  const act = mode === 'play' && G.act; $('doIt').hidden = !act; if (act) setHtml('doIt', `${esc(act.label)}<kbd> (E)</kbd>`);
  const T = goalSpot(), sx = T ? ((T.x - cam.x) * cam.z + W / 2) / W : .5, off = T && (sx < .03 || sx > .97) && mode === 'play' && !G.cine && !G.scene; $('arrow').hidden = !off;
  if (off) { $('arrow').className = sx < .5 ? 'l' : 'r'; setHtml('arrow', T.name); }
}

/* ---------- keys ---------- */
const SHOP_KEYS = { z: () => (SHOPS[G.inside] ? G.inside : 'buy'), q: () => 'up', b: () => 'bag', t: () => 'quests' };
function press(k) {
  if (mode === 'create') { if (k === 'c') finishCreator(); return; } if (mode === 'pause') { if (k === 'x') setMode('play'); return; } if (mode === 'shop') { if (k === 'n' || k === 'escape') setMode('play'); else if (SHOP_KEYS[k]) openShop(SHOP_KEYS[k]()); return; }
  if (mode === 'chat') { if (['e', 'enter', ' ', 'c', '1'].includes(k)) pickChat(0); else if (['n', 'escape', '2'].includes(k)) pickChat(chatOptions.length - 1); return; } if (mode === 'map') { if (['n', 'm', 'escape', 'x'].includes(k)) setMode('play'); return; }
  if (mode === 'dead') { if (k === 'c') restart(); return; } if (mode === 'won') { if (k === 'c' && !$('won').hidden) { afterParty(); } return; } if (mode === 'chapter') { if (k === 'c') wakeUp(); return; } if (mode === 'friend') { if (k === 'escape') setMode(net.back); return; } if (mode !== 'play') return;
  keys[k] = true; if (k === 'g') return setMode('pause'); if (G.run && ['arrowleft', 'a', 'arrowright', 'd'].includes(k)) return runSteer(k === 'arrowleft' || k === 'a' ? -1 : 1); if (G.run && (k === 'arrowdown' || k === 's')) return runSlide(); if (G.run && k === 'p') return runPunch(); if (G.cine || G.scene) return; if (G.run && (SHOP_KEYS[k] || k === 'm')) return; if (k === 'x') save(); else if (k === 'e') { const a = findAct(); if (a) { sfx.coin(); a.run(); } } else if (SHOP_KEYS[k]) openShop(SHOP_KEYS[k]()); else if (k === 'm') openMap(false); else if (k === 'p') attack(); else if (k === 'j' || k === 'arrowup' || k === ' ') keys.jump = .14; else if (k === '2') { holdTimer ||= setTimeout(() => { holdTimer = 0; if (keys['2'] && mode === 'play') openSay(); }, 350); }
}
const downAs = {}; // which letter each key gave when it went down: Shift can change it before the key comes up
const keyName = e => (e.key && e.key !== 'Unidentified' ? e.key.toLowerCase() : /^(Key|Digit)/.test(e.code || '') ? e.code.slice(-1).toLowerCase() : ''); // AutoFill on an iPad sends keys with no name
addEventListener('keydown', e => {
  wake(); const k = keyName(e); if (!k || e.isComposing) return; if (e.code) downAs[e.code] = k; if (held2 && k === '2') { if (e.repeat) return e.preventDefault(); held2 = false; } // still holding the key that opened the box
  if (e.target.tagName === 'INPUT') { if (k === 'enter') { e.preventDefault(); mode === 'say' ? finishSay() : e.target === $('codeBox') ? joinRoom($('codeBox').value) : e.target.blur(); } if (k === 'escape') mode === 'say' ? setMode('play') : e.target.blur(); return; }
  if (e.metaKey || e.ctrlKey || e.altKey) return; if (e.target.tagName !== 'INPUT') setTouch(false); if (mode === 'play' && (k.startsWith('arrow') || k === ' ')) e.preventDefault(); if (!e.repeat) press(k);
});
addEventListener('keyup', e => { const k = downAs[e.code] || keyName(e); keys[k] = false; if (k === '2') { held2 = false; clearTimeout(holdTimer); holdTimer = 0; if (mode === 'play' && G.told.say !== 1) once('say', 'Hold 2 down to talk.', 3); } });
addEventListener('blur', () => { held2 = false; for (const k in keys) keys[k] = false; }); addEventListener('pagehide', () => store()); document.addEventListener('visibilitychange', () => { if (document.hidden) store(); if (document.hidden && mode === 'play') setMode('pause'); }); addEventListener('resize', resize);
function wake() { try { ac = ac || new AudioContext(); if (ac.state === 'suspended') ac.resume(); } catch { /* no sound on this device */ } }
addEventListener('pointerup', wake); // iPadOS only starts sound when the finger lifts

/* ---------- touch: the left side steers, the right side takes taps and swipes ---------- */
function setTouch(on) { if (touchOn === on) return; touchOn = on; document.body.classList.toggle('touch', on); }
const swipes = new Map(), STICK = 62;
function dropStick() { stick.id = null; stick.x = stick.y = 0; swipes.clear(); $('stick').className = ''; $('stick').style.cssText = ''; $('stick').firstChild.style.transform = ''; }
function steer(e) {
  let dx = e.clientX - stick.ox, dy = e.clientY - stick.oy; const d = Math.hypot(dx, dy);
  if (d > STICK * 1.5) { const k = 1 - STICK * 1.5 / d; stick.ox += dx * k; stick.oy += dy * k; dx -= dx * k; dy -= dy * k; } // the base follows a thumb that wanders
  const c = min(1, STICK / (Math.hypot(dx, dy) || 1)), x = dx / STICK; stick.x = abs(x) < .2 ? 0 : clamp(Math.sign(x) * (.35 + abs(x) * .7), -1, 1); stick.y = dy / STICK; if (stick.y > .75 && abs(x) < .5) stick.x = 0;
  $('stick').style.left = `${stick.ox}px`; $('stick').style.top = `${stick.oy}px`; $('stick').firstChild.style.transform = `translate(${dx * c}px,${dy * c}px)`;
}
for (const ev of ['click', 'keydown']) addEventListener(ev, wakeVoice);
addEventListener('pointerdown', e => {
  wake(); if (e.pointerType === 'touch') setTouch(true); const b = e.target.closest('[data-hold]');
  if (b) { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { /* the finger is already up */ } b.classList.add('down'); return press(b.dataset.hold); }
  if (mode !== 'play' || e.pointerType === 'mouse' || e.target !== view) return; e.preventDefault();
  if (e.clientX < innerWidth * .45 && stick.id === null && !G.run) { stick.id = e.pointerId; stick.ox = e.clientX; stick.oy = e.clientY; $('stick').className = 'on'; steer(e); }
  else swipes.set(e.pointerId, { x: e.clientX, y: e.clientY, t: performance.now(), used: false });
});
addEventListener('pointermove', e => {
  if (e.pointerId === stick.id) return steer(e); const s = swipes.get(e.pointerId); if (!s) return; const dy = e.clientY - s.y;
  if (G.run) { const dx = e.clientX - s.x; if (Math.hypot(dx, dy) > 30) { const k = abs(dx) > abs(dy) ? (dx < 0 ? 'arrowleft' : 'arrowright') : dy < 0 ? 'j' : 'arrowdown'; if (k !== s.way) press(k); s.way = k; s.used = true; s.x = e.clientX; s.y = e.clientY; } return; } // one long swipe is one move
  if (abs(dy) > 34 && abs(dy) > abs(e.clientX - s.x) && !s.used) { s.used = true; if (dy < 0) press('j'); else dropUntil = performance.now() + 180; }
  else if (s.used && dy > -10) { s.used = false; s.y = e.clientY; } // bring the finger back to swipe again
});
for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, e => {
  if (e.pointerId === stick.id) return dropStick(); const s = swipes.get(e.pointerId); swipes.delete(e.pointerId);
  if (!s || s.used || ev !== 'pointerup' || mode !== 'play' || performance.now() - s.t > 350 || Math.hypot(e.clientX - s.x, e.clientY - s.y) > 26) return;
  if (G.run) { press('p'); keys.p = false; return; }
  const tapX = (e.clientX / innerWidth * W - W / 2) / cam.z + cam.x; if (!G.hero.down && !G.cine) G.hero.face = Math.sign(tapX - G.hero.x) || 1; press('p'); keys.p = false;
});
for (const ev of ['gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(ev, e => { if (touchOn && e.target.tagName !== 'INPUT') e.preventDefault(); });
for (const b of document.querySelectorAll('[data-hold]')) for (const ev of ['pointerup', 'pointercancel']) b.addEventListener(ev, () => { keys[b.dataset.hold] = false; b.classList.remove('down'); });
// An iPad sends no click while another finger is on the glass, for example the thumb that walks. So the game makes that click itself.
const fingers = new Set(); let second = null, skip = null;
addEventListener('pointerdown', e => { if (e.pointerType !== 'touch') return; if (e.isPrimary) fingers.clear(); const b = e.target.closest('button:not([data-hold])'); second = b && fingers.size ? { id: e.pointerId, b } : second; fingers.add(e.pointerId); }, true);
for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, e => {
  fingers.delete(e.pointerId); if (!second || second.id !== e.pointerId) return; const { b } = second, r = b.getBoundingClientRect(); second = null;
  if (ev === 'pointerup' && !b.disabled && e.clientX > r.left - 12 && e.clientX < r.right + 12 && e.clientY > r.top - 12 && e.clientY < r.bottom + 12) { b.click(); skip = { b, t: performance.now() + 600 }; }
}, true);
addEventListener('click', e => { if (e.isTrusted && skip && performance.now() < skip.t && skip.b.contains(e.target)) { e.stopImmediatePropagation(); e.preventDefault(); } }, true); // other tablets do send it
// A tap outside the box ends the typing, and the page goes back to its place after the keyboard has moved it.
addEventListener('click', e => { if (mode !== 'say' && document.activeElement?.tagName === 'INPUT' && e.target.tagName !== 'INPUT') dropFocus(); });
addEventListener('focusout', () => setTimeout(() => { if (document.activeElement?.tagName !== 'INPUT') scrollTo(0, 0); }, 60));
$('friendName').addEventListener('input', () => { heroName = $('nameBox').value = $('friendName').value.trim(); if (playing()) G.name = heroName || 'You'; storeSettings(); });
$('sayBox').addEventListener('input', () => { sayT = max(sayT, 8); }); // never closes in the middle of a word
addEventListener('click', e => { const b = e.target.closest('[data-tap]'); if (b) { press(b.dataset.tap); keys[b.dataset.tap] = false; } });
$('mute').onclick = e => { muted = !muted; if (muted && 'speechSynthesis' in window) speechSynthesis.cancel(); $('muteText').textContent = muted ? 'Sound off' : 'Sound on'; $('mute').classList.toggle('off', muted); $('mute').blur(); storeSettings(); }; $('talk').onclick = () => { openSay(); held2 = false; }; $('sayGo').onclick = finishSay;
$('btnNew').onclick = () => { net.want = ''; openCreator(); }; $('btnFriend').onclick = $('btnFriend2').onclick = showFriend; $('btnHost').onclick = () => hostRoom(); $('btnJoin').onclick = () => joinRoom($('codeBox').value); $('friendGo').onclick = () => setMode('play'); $('friendLeave').onclick = () => { if (net.peer) { hangUp(); if (net.back === 'play') return setMode('play'); } setMode(net.back); }; $('wonRun').onclick = () => { setMode('play'); G.zombies = []; G.lap = 0; startRun(); }; $('btnMenu').onclick = () => setMode('title'); $('btnRandom').onclick = () => { look = makeLook(floor(Math.random() * 1e5), Math.random() < .5); buildCreator(); };

/* ---------- loop ---------- */
let frameMs = 16, last = performance.now(), times = [], before = 0, rest = 0, gap = 1800;
const SPEED_KEY = 'zombie-apocalypse-speed', setQuality = q => { quality = clamp(q, .49, 1); resize(); try { localStorage.setItem(SPEED_KEY, JSON.stringify({ q: quality, at: Date.now() })); } catch { /* it is measured again next time */ } };
{ const s = readJson(SPEED_KEY, null); if (s && Number.isFinite(s.q) && Date.now() - s.at < 864e5) quality = clamp(s.q, .49, 1); } // a reload starts with the size that worked, for a day
// A slow tablet gets a smaller picture, but only if that really is faster: some devices cap the frame rate (a low battery mode, for example).
// A busy moment can give the wrong answer, so it looks again later, and waits longer each time.
function watchSpeed(ms) {
  if (ms > 250) return; if (rest > 0) { rest--; return; } times.push(ms); if (times.length < 120) return;
  const mid = times.sort((a, b) => a - b)[60]; times = [];
  if (before && mid > before * .88) { before = 0; rest = gap; gap *= 3; return setQuality(quality + .17); }
  if (mid < 22 || quality < .6) { before = 0; return; }
  before = mid; setQuality(quality - .17);
}
function frame(now) {
  if (mode === 'play') { watchSpeed(now - last); if ((storeT += now - last) > 4000) { storeT = 0; store(); } }
  frameMs = now - last; if (mode !== 'play' && mode !== 'won' && !net.on) idleJob(); // paints the other places while a menu is open, so that play stays smooth
  const dt = clamp((now - last) / 1000, .001, .033); last = now; const still = ['pause', 'shop', 'dead', 'say', 'chapter', 'friend', 'chat', 'map'].includes(mode) && !(net.on && running()); if (!still) time += dt; netTick(now, dt);
  if (running()) update(dt); else if (mode === 'won') updateWin(dt); else if (!still) { updateFx(dt); updatePads(dt); }
  if (mode === 'say') { sayT -= dt; $('sayBar').style.width = `${sayT * 5}%`; $('saySecs').textContent = Math.ceil(sayT); if (sayT <= 0) finishSay(); }
  document.body.classList.toggle('scene', !!G.scene && mode === 'play'); document.body.classList.toggle('run', !!G.run);
  render(dt); if (!$('hud').hidden) hud(); requestAnimationFrame(frame);
}
// The other places are painted a little at a time while you play, before you get there.
const PLACE_JOBS = Object.values(AREAS).filter(a => a.id !== 'town').flatMap(a => [...[...a.back, ...a.mid, ...a.front].map(p => () => propSprite(p.type, p.v)), ...a.regions.map(([k]) => () => groundSprite(k)), ...a.homes.map(h => () => homeSprite(h))]);
function paintAll() { for (const h of AREAS.town.homes) homeSprite(h); for (const p of [...BACK, ...MID, ...FRONT]) propSprite(p.type, p.v); for (const [k] of REGIONS) groundSprite(k); for (let i = 1; i < 6; i++) houseSprite(i); for (let i = 0; i < 3; i++) { layerSprite(i, 0); layerSprite(i, 1); nearSprite(i); } propSprite('market'); }
if (!post) $('noGl').hidden = false;
// An iPad with a keyboard or trackpad does not report a coarse main pointer, so look for a touch screen instead.
setTouch(navigator.maxTouchPoints > 0 || matchMedia('(any-pointer:coarse)').matches); resize(); showSaves();
{ const s = readJson(SET_KEY, null); if (s) { look = { ...look, ...s.look }; if (PETS[s.petPick]) petPick = s.petPick; heroName = $('nameBox').value = String(s.heroName || ''); if (s.muted) $('mute').click(); } }
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); // asks the browser not to clear the saves
// Let the loading text show before the scenery is painted.
setTimeout(() => { paintAll(); $('loading').remove(); if (location.hash === '#run') start({ id: 'run-only', chapter: 2, step: 'run', house: 3, saved: PEOPLE.map((_, i) => i), q: Object.fromEntries(Object.keys(QUESTS).map(k => [k, { s: 2, n: 0 }])), broken: [] }); fromLink(); requestAnimationFrame(frame); }, 40);
addEventListener('hashchange', fromLink);
