// Everybody who follows you comes down after a jump. Run on the title screen as (…)(). Every list must be empty.
async () => {
  await new Promise(r => setTimeout(r, 1500)); const keep = render, o = {}, D = 1 / 60; render = () => {};
  const all = () => [['pet', G.petE], ...G.people.filter(p => p.state === 'follow').map(p => [p.name, p]), ['baby', kid]];
  // Somebody stands when something is under their feet: the ground, a ledge, a raft or the water.
  const stands = e => (G.inside || !overSea(e.x) ? abs(e.y) < .1 : e.y === SWIM_Y) || STATIC.some(l => abs(e.y - l.y) < .1 && abs(e.x - l.x) < l.w / 2 + 9) || PADS.some(p => abs(e.y - p.y) < 1 && abs(e.x - p.x) < p.w / 2 + 11);
  const tick = () => { G.hero.inv = 9; G.petE.inv = 9; G.zombies = []; G.spawned = 99; G.clock = 30; update(D); time += D; };
  const begin = (area, x) => { start({ q: { m1: { s: 2, n: 0 }, lost: { s: 1, n: 0 } }, broken: [], clock: 30 }); enterArea(area); G.hero.x = x; G.bag.baby = 1; for (const p of G.people) { p.state = 'follow'; p.x = x; p.y = 0; } for (let i = 0; i < 30; i++) tick(); };
  const calm = () => { keys.arrowright = keys.arrowleft = keys.u = false; for (let i = 0; i < 240; i++) tick(); return all().filter(([, e]) => !stands(e)).map(([n, e]) => `${n} ${Math.round(e.x)},${Math.round(e.y)}`); };
  const r = rng(5), seen = { people: 0, pet: 0, baby: 0, swims: 0, rafts: 0, ledges: 0 }, look = () => { for (const [n, e] of all()) { const k = n === 'pet' || n === 'baby' ? n : 'people'; if (e.y < -60) seen[k]++; if (afloat(e)) seen.swims++; if (e.pad) seen.rafts++; if (e.ground && e.y < -50) seen.ledges++; } };
  const jumps = (area, x, times) => { const bad = []; begin(area, x); for (let n = 0; n < times; n++) { const go = r() < .5 ? 'arrowright' : 'arrowleft', len = 10 + r() * 90; keys[go] = true; keys.u = r() < .5; for (let i = 0; i < len; i++) { if (r() < .06) press('j'); tick(); look(); } bad.push(...calm()); } return bad; };
  o.town = jumps('town', 2600, 12); for (const a of Object.keys(AREAS)) if (a !== 'town' && a !== 'beach') o[a] = jumps(a, AREAS[a].world / 2, 8);
  // Over the sea: the hero is put on each raft in turn, by way of a jump.
  begin('beach', SEA0 - 120); o.sea = []; for (const p of PADS) { G.hero.vy = -700; G.hero.ground = false; for (let i = 0; i < 90 && (i < 5 || !G.hero.ground); i++) { G.hero.x += (p.x - G.hero.x) * .12; tick(); look(); } o.sea.push(...calm()); } o.near = all().filter(([, e]) => abs(e.x - G.hero.x) > 700).map(([n]) => n);
  // Dropped where there is no raft, everybody floats, and climbs out when the hero walks away over land.
  begin('beach', SEA0 - 120); const gap = 1920; for (const [, e] of all()) { e.x = gap; e.y = -200; e.vy = 0; } G.trail.forEach(q => { q.x = gap; q.y = 0; q.air = false; });
  kid.x = gap; for (let i = 0; i < 40; i++) { tick(); look(); } o.float = all().filter(([n, e]) => n !== 'baby' && !(afloat(e) && e.ground)).map(([n]) => n); keys.arrowleft = true; for (let i = 0; i < 240; i++) tick(); o.ashore = calm().concat(all().filter(([, e]) => overSea(e.x)).map(([n]) => n));
  begin('town', HOME); goIn(); press('j'); for (let i = 0; i < 12; i++) tick(); o.room = calm().filter(t => t.startsWith('pet')); goOut();
  o.neverJumped = Object.keys(seen).filter(k => !seen[k]); o.seen = seen; render = keep; setMode('title'); return o;
}
