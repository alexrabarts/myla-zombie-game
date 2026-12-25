// Plays the 3D run without a picture: a careful player with every pet, a player who does nothing, and the rules one by one. Run on index.html as (…)().
async () => {
  await new Promise(r => setTimeout(r, 1500)); const realRender = render, realFrame = requestAnimationFrame, D = 1 / 60, o = {}; render = () => {}; requestAnimationFrame = () => 0; muted = true;
  const begin = (lap = 0, more = {}) => { start({ chapter: 2, step: 'run', house: 3, lap, saved: PEOPLE.map((_, i) => i), beaten: FOES2.map((_, i) => i), ...more }); G.run.t = 9; }, tick = () => { time += D; update(D); keys.p = false; };
  const blocked = (r, lane, reach) => ROUTE[r.leg].things.filter(t => ['block', 'zom', 'low', 'stream', 'arch'].includes(t.k) && !r.gone.has(t.id) && Math.abs(t.lat - lane * LANE) < t.w + 20 && foeS(r, t) > r.s - 40 && foeS(r, t) - r.s < reach).sort((a, b) => a.s - b.s)[0];
  o.pets = []; for (const pet of ['bunny', 'cat', 'dog', 'horse', 'seal']) {
    begin(0, { pet }); let t = 0, hits = 0; const real = sfx.hurt; sfx.hurt = () => hits++; const laps = [];
    while (G.run && mode === 'play' && t < 200) { const r = G.run, leg = ROUTE[r.leg]; if (!laps.includes(r.leg)) laps.push(r.leg);
      if (leg.turn && cornerIn(r) < 600) press(leg.turn < 0 ? 'arrowleft' : 'arrowright');
      else { const b = blocked(r, r.lane, 620); if (b?.k === 'block') { const to = [-1, 0, 1].filter(l => Math.abs(l - r.lane) === 1).sort((x, y) => (blocked(r, x, 700)?.k === 'block') - (blocked(r, y, 700)?.k === 'block'))[0]; press(to < r.lane ? 'arrowleft' : 'arrowright'); } else if (b) { const d = foeS(r, b) - r.s; if (b.k === 'zom' && d < 300) press('p'); if (['low', 'stream'].includes(b.k) && d < 240 && r.ground) press('j'); if (b.k === 'arch' && d < 200 && r.slide <= 0) press('arrowdown'); } }
      tick(); t += D; }
    sfx.hurt = real; o.pets.push({ pet, seconds: Math.round(t), hits, laps: laps.length, mode, kept: G.step, coins: G.coins });
  }
  // a player who does nothing loses, starts at the last corner, and can go on
  begin(); let t = 0; while (mode === 'play' && G.run && t < 300) { tick(); t += D; } o.idle = { seconds: Math.round(t), mode, lap: G.lap, text: document.getElementById('deadText').textContent }; if (mode === 'dead') { press('c'); o.idle.again = [mode, G.run?.leg === G.lap, G.hero.hp, G.petE.hp]; }
  // one rule at a time
  const at = (lap, kind, f, before = 260) => { begin(lap); const thing = ROUTE[lap].things.find(x => x.k === kind), r = G.run; r.s = thing.s - before; r.v = 850; r.lane = Math.round(thing.lat / LANE); r.lat = r.lane * LANE; G.petE.hp = 0; const hp = G.hero.hp; f?.(r); for (let i = 0; i < 40; i++) tick(); return hp - G.hero.hp; };
  o.rules = { lowHit: at(0, 'low'), lowJump: at(0, 'low', () => press('j'), 200), archHit: at(0, 'arch'), archSlide: at(0, 'arch', () => press('arrowdown'), 180), archJump: at(0, 'arch', () => press('j'), 200), foeHit: at(0, 'zom'), foePunch: at(0, 'zom', () => press('p')), blockHit: at(0, 'block'), blockSide: at(0, 'block', r => press(ROUTE[0].things.some(x => x.k === 'block' && x.lat === (r.lane - 1) * LANE) || r.lane < 0 ? 'arrowright' : 'arrowleft'), 330) };
  const corner = (lap, key) => { begin(lap); const r = G.run; r.s = LEG - 500; r.v = 900; const hp = G.hero.hp; if (key) press(key); for (let i = 0; i < 60; i++) tick(); return [r.leg, hp - G.hero.hp, r.lane]; }; o.corners = { right: corner(0, 'arrowright'), late: corner(0), wrong: corner(0, 'arrowleft'), left: corner(1, 'arrowleft') };
  // nothing on the road is impossible: each row leaves a lane that you can pass
  o.unfair = []; for (const g of ROUTE) { const rows = {}; for (const x of g.things) if (x.k === 'block') (rows[x.s] ||= []).push(x.lat); for (const s in rows) if (rows[s].length > 2) o.unfair.push([g.i, s]); }
  // the save keeps the corner
  begin(4); mode = 'play'; lastStored = ''; store(); const saved = loadSaves().find(s => s.id === G.id); o.saved = [saved.step, saved.lap]; start(saved); o.loaded = [G.run.leg, mode]; setMode('title'); o.title = document.getElementById('saves').textContent.includes('run home'); start(saved); endRun(); start({}); o.newGame = [G.run, G.step];
  // the big fight ends in a free town, and the wizard starts the run
  start({ chapter: 2, step: 'fight', saved: PEOPLE.map((_, i) => i), beaten: FOES2.map((_, i) => i).slice(0, -1) }); hit(G.zombies[0], 9999, 1); for (let i = 0; i < 260; i++) tick(); o.fightWon = [G.step, !!G.run, G.q.lost?.s];
  start({ chapter: 2, step: 'free', area: 'mountain', saved: PEOPLE.map((_, i) => i), told: { wiz: 1 }, q: { wiz: { s: 1 } } }); hit(G.zombies.find(z => z.kind === 'wizard'), 9999, 1); for (let i = 0; i < 400 && mode === 'play'; i++) tick(); o.sorry = [mode, document.getElementById('chatText').textContent.slice(0, 16)]; press('e'); o.begins = [!!G.run, G.run?.to, G.step, G.q.wiz.s];
  // a journey never hurts: a player who does nothing still arrives, on every road
  o.roads = []; for (const [a, b] of [...ROADS, ...ROADS.map(r => r.slice().reverse())]) { start({ area: a, clock: 60, coins: 50, q: { m2: { s: 1 }, wiz: { s: 1 } } }); const hp = G.hero.hp; travel(b); let t = 0; while (G.run && mode === 'play' && t < 90) { tick(); t += D; } if (G.area !== b || G.hero.hp !== hp || mode !== 'play') o.roads.push([a, b, G.area, G.hero.hp, mode]); o.longest = Math.max(o.longest || 0, Math.round(t)); }
  render = realRender; requestAnimationFrame = realFrame; return o;
}
