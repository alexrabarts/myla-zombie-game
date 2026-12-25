// A second press in the air lifts you once more, and only once. Paste into the browser console as (…)() on the title screen.
async () => {
  await new Promise(r => setTimeout(r, 1500)); const realRender = render, res = {}; render = () => {};
  const D = 1 / 60, tick = () => { update(D); time += D; }, land = () => { for (let i = 0; i < 200 && !G.hero.ground; i++) tick(); };
  // Jumps, presses again at each of the given frames, and reports the height, the time in the air and the number of lifts.
  const jump = again => { land(); tick(); const base = G.hero.y; let top = 0, n = 0, lifts = 1; press('j'); do { tick(); n++; top = Math.max(top, base - G.hero.y); if (again.includes(n)) { const v = G.hero.vy; press('j'); tick(); n++; if (G.hero.vy < v - 100 || G.hero.vy < -700) lifts++; } } while (!G.hero.ground && n < 300); keys.jump = 0; return { height: Math.round(top), seconds: +(n / 60).toFixed(2), lifts }; };
  start({ beaten: ZOMBIES.map((_, i) => i) }); G.hero.x = 3000; G.hero.y = 0;
  res.one = jump([]); res.two = jump([22]); res.three = jump([22, 40]); res.twoAgain = jump([22]); res.late = jump([40]);
  goIn(700); res.room = jump([22]);
  G.inside = false; G.hero.x = SEA0 - 30; G.hero.y = 0; land(); keys.arrowright = true; res.held = jump([]); keys.arrowright = false;
  render = realRender; setMode('title'); localStorage.clear(); return res;
}
