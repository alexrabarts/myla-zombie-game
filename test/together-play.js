// Run after together.js in the same page. Two bots play both chapters side by side in real time, and the two games must agree.
// The bots are strong, and step straight to each lost person, to keep the run near two minutes.
async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms)), log = [], both = c => [A(c), B(c)], t0 = performance.now();
  const until = async (f, ms, what) => { const t = performance.now(); while (!f()) { if (performance.now() - t > ms) { log.push(`TIMEOUT ${what}: ${JSON.stringify(both('[mode, G.step, G.inside, left(), G.scene && G.scene.kind, fedCount(), G.ate, G.act && G.act.label, Math.round(G.hero.x), net.on]'))}`); throw new Error(log.join('\n')); } await wait(50); } log.push(`${what} at ${Math.round((performance.now() - t0) / 1000)} s`); };
  const brain = half => `G.ups.power = 5; G.ups.shoes = 3; G.own = ['fist', 'hammer']; G.weapon = 'hammer'; window.errors = 0; window.onerror = () => { errors++; }; clearInterval(window.bot); window.pressT = 0;
    window.bot = setInterval(() => { const h = G.hero; for (const k of ['arrowleft', 'arrowright', 'u', 'p']) keys[k] = false; const go = d => { keys[d > 0 ? 'arrowright' : 'arrowleft'] = true; keys.u = true; }, e = () => { if (performance.now() - pressT > 300) { pressT = performance.now(); press('e'); } };
      if (mode === 'dead' || mode === 'chapter') return press('c'); if (mode === 'won') { if (G.chapter === 1) press('c'); return; }
      if (mode === 'shop') { const c = document.querySelector('#shopList .card button'); if (!c.disabled) c.click(); return press('n'); } if (mode !== 'play' || G.scene || G.cine || h.down) return;
      if (['feed', 'bed', 'look'].includes(G.step) || G.inside) { const t = goalSpot(); if (G.act && G.act.label === 'Eat and drink' && G.ate !== 3) return e(); if (!t) return go(1); if (Math.abs(t.x - h.x) > 35) return go(t.x - h.x); if (G.act) { h.vx = 0; e(); } return; }
      const live = G.zombies.filter(z => z.state !== 'ko').sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x)), z = live[0];
      if (z) { if (Math.abs(z.x - h.x) > 80) go(z.x - h.x); else { h.face = Math.sign(z.x - h.x) || 1; press('p'); } return; }
      const lost = G.people.filter(p => p.state === 'hiding' && p.id % 2 === ${half})[0]; if (lost && performance.now() - pressT > 400) { pressT = performance.now(); h.x = lost.x; h.y = lost.y - 2; h.vy = 0; } }, 30);`;
  A(brain(0)); B(brain(1)); const same = c => { const [a, b] = both(`JSON.stringify(${c})`); return a === b ? 'same' : `DIFFERENT ${a} / ${b}`; };
  await until(() => A('left()') < 40 && B('left()') < 40, 60000, 'first 20 beaten'); log.push(`friend is ${Math.round(Math.abs(A('mate.hero.x') - B('G.hero.x')))} px from the truth, nearest zombie gap ${Math.round(Math.max(...B('G.zombies.filter(z => z.state !== "ko" && Math.abs(z.x - G.hero.x) < 900).map(z => [z.id, z.x])').map(([id, x]) => Math.abs((A(`(G.zombies.find(z => z.id === ${id}) || {}).x`) ?? x) - x)), 0))} px`);
  await until(() => A('left()') === 0 && B('left()') === 0, 90000, 'chapter one beaten'); await wait(300); log.push(`beaten lists ${same('[...G.beaten].sort((a, b) => a - b)')}, coins ${both('Math.round(G.coins)')}`);
  await until(() => both('G.step').every(s => s === 'feed'), 40000, 'everyone saved'); await until(() => both('G.step').every(s => s !== 'feed'), 60000, 'everyone fed'); log.push(`fed ${same('G.fed')}`);
  await until(() => both('G.chapter').every(c => c === 2), 40000, 'chapter two'); await until(() => both('G.step').every(s => s === 'fight'), 40000, 'the window scene'); log.push(`enemies ${same('G.zombies.length')}`);
  return { log, errors: both('errors') };
}
