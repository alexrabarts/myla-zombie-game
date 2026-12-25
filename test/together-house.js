// The house, the guards and the armour with two players. Run test/together.js first, then this in the same page. Every value must be true.
async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms)), o = {}, A = window.A, B = window.B; for (const g of [A, B]) g("if (mode !== 'play') setMode('play'); G.food = 90");
  A("G.q.m1 = { s: 2, n: 0 }; G.guard = noGuards(); G.wear = 0; G.night = calmNight(); if (G.area !== 'town') enterArea('town'); G.hero.x = HOME + 200"); B("if (G.area !== 'town') enterArea('town'); G.hero.x = HOME + 260; G.coins = 500"); await wait(900);
  B("G.guard = { ...G.guard, fence: 1 }; G.own.push('knight'); G.armour = 'knight'"); await wait(500); o.guardShared = A('G.guard.fence') === 1; o.armourSeen = A("mate.hero.armour") === 'knight';
  A('G.clock = 299.5'); await wait(1200); A('sleepNow()'); await wait(700); const a = A('G.wear'), b = B('G.wear'); o.damageOnce = a >= 8 && a <= 22; o.sameDamage = a === b; o.sameDay = A('G.day') === B('G.day');
  B("G.bag.wood = 5; G.bag.nails = 5; mendAct()"); await wait(700); o.guestMends = A('G.wear') === Math.max(0, a - 20) && B('G.wear') === A('G.wear');
  A('G.wear = 50; mendHome(WEAR_MAX)'); await wait(500); o.hostMends = B('G.wear') === 0;
  A("net.conn.send({ k: 'me', h: [NaN, 0], p: [], f: { fence: 99, __proto__: 5 }, v: 'constructor', w: 'toString', o: 'x' })"); await wait(300); o.badData = B('G.guard.fence') <= 2 && !!B('ARMOUR[mate.hero.armour]') && !!B('WEAPONS[mate.hero.weapon].name') && B('Number.isFinite(G.wear)');
  A('G.clock = 40'); o.values = [a, b]; return o;
}
