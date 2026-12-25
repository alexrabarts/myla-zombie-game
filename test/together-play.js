// Run after together.js in the same page. Two players share missions, places, the clock and the night, then two strong bots play the party and the big fight.
// The bots step straight to each lost person, to keep the run near two minutes. The wizard is last, so together-end.js can check the run home.
async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms)), log = [], both = c => [A(c), B(c)], t0 = performance.now();
  const until = async (f, ms, what) => { const t = performance.now(); while (!f()) { if (performance.now() - t > ms) { log.push(`TIMEOUT ${what}: ${JSON.stringify(both('[mode, G.step, G.inside, left(), G.scene && G.scene.kind, fedCount(), G.ate, G.act && G.act.label, Math.round(G.hero.x), net.on]'))}`); throw new Error(log.join('\n')); } await wait(50); } log.push(`${what} at ${Math.round((performance.now() - t0) / 1000)} s`); };
  const brain = half => `G.ups.power = 5; G.ups.shoes = 3; G.own = ['fist', 'hammer']; G.weapon = 'hammer'; window.errors = 0; window.onerror = () => { errors++; }; clearInterval(window.bot); window.pressT = 0;
    window.bot = setInterval(() => { const h = G.hero; for (const k of ['arrowleft', 'arrowright', 'u', 'p']) keys[k] = false; const go = d => { keys[d > 0 ? 'arrowright' : 'arrowleft'] = true; keys.u = true; }, e = () => { if (performance.now() - pressT > 300) { pressT = performance.now(); press('e'); } };
      if (mode === 'dead' || mode === 'chapter') return press('c'); if (mode === 'chat') return press('e'); if (mode === 'won') { if (G.chapter === 1) press('c'); return; }
      if (mode === 'shop') { const c = document.querySelector('#shopList .card button'); if (!c.disabled) c.click(); return press('n'); } if (mode !== 'play' || G.scene || G.cine || h.down) return;
      if (['feed', 'bed', 'look'].includes(G.step) || G.inside) { const t = goalSpot(); if (G.act && G.act.label === 'Eat and drink' && G.ate !== 3) return e(); if (!t) return go(1); if (Math.abs(t.x - h.x) > 35) return go(t.x - h.x); if (G.act) { h.vx = 0; e(); } return; }
      const live = G.zombies.filter(z => z.state !== 'ko').sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x)), z = live[0];
      if (z) { if (Math.abs(z.x - h.x) > 80) go(z.x - h.x); else { h.face = Math.sign(z.x - h.x) || 1; press('p'); } return; }
    }, 30);`;
  const same = c => { const [a, b] = both(`JSON.stringify(${c})`); return a === b ? 'same' : `DIFFERENT ${a} / ${b}`; }, o = {};
  // one player mends the house and tells the mayor; the mission ends for both
  const coins = both('Math.round(G.coins)'); A("enterArea('town', HOMES.h1.x)"); await until(() => A('G.act?.label') === 'Mend the house', 3000, 'mend is offered'); A("press('e')"); await until(() => !B('G.broken.includes("h1")'), 3000, 'the friend sees the new house'); A("talk(folkOf('mayor'))"); await wait(100); A("press('e')"); await wait(200); A("press('e')"); await until(() => B('active("m2") && active("lost")'), 3000, 'both have the next mission'); o.paid = both('Math.round(G.coins)').map((c, i) => c - coins[i]);
  // a letter goes to both, and is gone from both
  B("accept('e1')"); await wait(300); o.letters = both('G.bag.letter'); B("finish('e1')"); await wait(300); o.lettersAfter = both('G.bag.letter ?? 0'); o.pieces = both('pieces()');
  // apart: other places, the same clock. together again: the same monsters
  A("enterArea('hollow', 1300)"); await wait(400); o.apart = [...both('mateHere()'), ...both('G.zombies.length')]; o.clock = Math.abs(A('G.clock') - B('G.clock')) < .5; B("enterArea('hollow', 1200)"); await wait(900); o.monsters = same('G.zombies.map(z => z.id).sort()'); B('G.hero.inv = 9; hit(G.zombies[0], 99, 1)'); await wait(500); o.monstersLeft = both("G.zombies.filter(z => z.state !== 'ko').length");
  // night comes to both, the host makes the zombies, and the guest sends both to bed
  A('G.clock = DAY_T + DUSK_T - .2; G.hero.inv = 60'); B('G.hero.inv = 60'); await wait(5500); o.night = both('phase()'); o.nightZombies = both("G.zombies.filter(z => z.night && z.state !== 'ko').length"); B('sleepNow()'); await wait(500); o.morning = [...both('G.day'), ...both('phase()'), ...both('G.zombies.some(z => z.night && z.state !== "ko")')]; log.push(JSON.stringify(o));
  // each finds five people
  for (let i = 0; i < 10; i++) { (i % 2 ? A : B)(`share({ k: 'save', id: ${i} }); rescue(G.people[${i}])`); await wait(120); }
  A(brain(0)); B(brain(1)); await until(() => both('G.step').every(s => s === 'feed'), 40000, 'everyone saved'); await until(() => both('G.step').every(s => s !== 'feed'), 60000, 'everyone fed'); log.push(`fed ${same('G.fed')}`);
  await until(() => both('G.chapter').every(c => c === 2), 40000, 'the sleepover'); await until(() => both('G.step').every(s => s === 'fight'), 40000, 'the window scene'); log.push(`enemies ${same('G.zombies.length')}`);
  await until(() => both('G.step').every(s => s === 'free'), 90000, 'the town is saved'); log.push(`lost people mission ${same('done("lost")')}`);
  // the last pieces open the mountain for both, and the wizard is one enemy for both
  for (const id of ['f1', 'd1', 'g1']) { A(`accept('${id}'); finish('${id}')`); await wait(150); } await until(() => both('active("wiz")').every(Boolean), 3000, 'both know the mountain'); A("enterArea('mountain', 2000)"); await wait(300); B("enterArea('mountain', 1900)"); await until(() => A('!!G.boss'), 15000, 'the wizard sees them'); await wait(1500); log.push(`wizards ${both("G.zombies.filter(z => z.kind === 'wizard' && z.state !== 'ko').length")}`);
  return { log, errors: both('errors') };
}
