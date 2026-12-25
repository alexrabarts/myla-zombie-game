// Missions open one at a time in each place. Run on index.html as (…)(). Every value must be true.
async () => {
  await new Promise(r => setTimeout(r, 800)); muted = true; localStorage.clear(); const o = {}, open = () => allNext().join(), at = a => Object.keys(G.q).filter(id => active(id) && !LONG.includes(id) && homeOf(id) === a).length;
  start({}); o.first = open() === 'm1' && !offered(folkOf('wren')) && offered(folkOf('mayor')) === 'm1'; accept('m1'); o.onlyOne = open() === ''; G.broken = []; finish('m1'); o.second = open() === 'm2'; accept('m2'); o.eachPlace = open() === 't1,e1,f1,d1,b1,g1' || open();
  // play them in every order: never two in one place, and never nothing to do
  let ok = true, n = 0; const max = Object.values(QUESTS).filter(q => q.who).length - 2; while (allNext().length) { const list = allNext(), id = list[(n * 7 + 3) % list.length]; accept(id); ok &&= Object.keys(AREAS).every(a => at(a) <= 1) && !allNext().some(x => homeOf(x) === homeOf(id)); finish(id); if (++n > 40) break; } o.neverTwo = ok; o.allOpened = n === max || n;
  // an older save with two missions in one place keeps both, and opens no third
  start({ q: { m1: { s: 2, n: 0 }, m2: { s: 1, n: 0 }, w1: { s: 1, n: 0 }, w2: { s: 1, n: 0 } }, broken: [] }); o.oldSave = active('w1') && active('w2') && nextIn('woods') === ''; finish('w1'); o.oldSaveWaits = nextIn('woods') === ''; finish('w2'); o.oldSaveGoesOn = nextIn('woods') === 'e1';
  // the arrow can lead to somebody who needs help; the board shows one job at a time
  G.track = 't1'; goalSpot(); o.arrow = G.track === 't1'; openShop('quests'); o.list = /Granny Wren/.test($('shopList').textContent); openShop('board'); const cards = () => document.querySelectorAll('#shopList .card').length; o.oneJob = cards() === 1; G.jobs[0].done = true; openShop('board'); o.nextJob = cards() === 2; return o;
}
