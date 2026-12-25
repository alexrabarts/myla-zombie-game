// Two players cook the Midnight Soup. Run test/together.js first, then this in the same page. Every value must be true.
async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms)), o = {}, A = window.A, B = window.B, until = async (f, ms = 25000) => { const t = performance.now(); while (!f() && performance.now() - t < ms) await wait(60); return !!f(); }, both = n => () => A('soupAt()') === n && B('soupAt()') === n;
  for (const g of [A, B]) g("if (mode !== 'play') setMode('play'); G.food = 90; G.q.m1 = { s: 2, n: 0 }; G.q.m2 = { s: 1, n: 0 }; G.ups.power = 5; G.ups.hearts = 5; G.own.push('hammer'); G.weapon = 'hammer'; G.clock = 30"); await wait(300);
  B("accept('soup')"); o.start = await until(both(0)); B('soupStep(1)'); o.apples = await until(both(1));
  for (const g of [A, B]) g("enterArea('beach')"); o.sameKing = await until(() => A("!!foe('king')") && B("!!foe('king')")); const fight = kind => { for (const g of [A, B]) g(`window.bot = setInterval(() => { const z = foe('${kind}'); G.hero.inv = 2; if (z && mode === 'play') { G.hero.x = z.x - 60; G.hero.face = 1; attack(); } }, 60)`); }, stop = () => { for (const g of [A, B]) g('clearInterval(bot)'); };
  fight('king'); o.kingFalls = await until(both(2)); stop(); for (let i = 3; i <= 8; i++) { (i % 2 ? A : B)(`soupStep(${i})`); await until(both(i)); } o.pockets = both(8)(); A('soupStep(9)'); await until(both(9));
  for (const g of [A, B]) g("enterArea('hollow')"); await wait(900); fight('blob'); o.blobs = await until(both(14)); stop(); o.sameSlime = await until(() => A("!!foe('slime')") && B("!!foe('slime')")); fight('slime'); o.slimeFalls = await until(both(15)); stop(); B('soupStep(16)'); await until(both(16));
  A("finish('soup')"); o.done = await until(() => A("done('soup')") && B("done('soup')")); return o;
}
