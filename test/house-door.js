// Going into the house and out again must not move or save the people who still hide. Paste into the browser console as (…)() on the title screen.
async () => {
  await new Promise(r => setTimeout(r, 1500)); const res = [], realRender = render; render = () => {};
  const run = (s, dir) => { for (let i = 0; i < s * 60; i++) { for (const k of ['arrowleft', 'arrowright']) keys[k] = false; if (dir) keys[dir > 0 ? 'arrowright' : 'arrowleft'] = true; update(1 / 60); time += 1 / 60; if (mode !== 'play') break; } keys.arrowleft = keys.arrowright = false; };
  const all = ZOMBIES.map((_, i) => i);
  for (const [name, beaten, saved] of [['nobody saved', all, []], ['three saved', all, [0, 1, 2]], ['nine saved', all, [0, 1, 2, 3, 4, 5, 6, 7, 8]]]) {
    start({ beaten, saved }); G.hero.x = HOME; G.hero.y = 0; G.hero.vx = 0; G.zombies = []; run(.2);
    const label = G.act?.label; press('e'); const inside = G.inside; run(1.5); run(2, 1); const drawn = window.saved ? 0 : following().length; G.hero.x = DOOR; G.hero.vx = 0; run(.3); press('e'); run(.5); run(1.5, 1);
    res.push({ name, label, inside, out: !G.inside, savedBefore: saved.length, savedInside: drawn, savedAfter: following().length, moved: G.people.filter(p => p.state === 'hiding' && (p.x !== p.hx || p.y !== p.hy)).length, mode });
  }
  render = realRender; setMode('title'); localStorage.clear(); return res;
}
