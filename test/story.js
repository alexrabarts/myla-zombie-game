// Plays the whole story in the magical world without a picture, once with every pet, then every other mission. It only follows the arrow and the E button.
// Run on index.html as (…)(). Nothing may be stuck, and every mission must end.
async () => {
  await new Promise(r => setTimeout(r, 1500)); const keep = [render, requestAnimationFrame, speak, toast], D = 1 / 60, res = [];
  render = () => {}; requestAnimationFrame = () => 0; speak = () => {}; muted = true; let log = []; toast = t => { log.push(t); if (log.length > 6) log.shift(); };
  const blocked = (r, lane, reach) => ROUTE[r.leg].things.filter(t => ['block', 'zom', 'low', 'stream', 'arch'].includes(t.k) && !r.gone.has(t.id) && Math.abs(t.lat - lane * LANE) < t.w + 20 && foeS(r, t) > r.s - 40 && foeS(r, t) - r.s < reach).sort((a, b) => a.s - b.s)[0];
  const runBot = () => {
    const r = G.run, leg = ROUTE[r.leg]; if (leg.turn && cornerIn(r) < 600) return press(leg.turn < 0 ? 'arrowleft' : 'arrowright');
    const b = blocked(r, r.lane, 620); if (b?.k === 'block') { const to = [-1, 0, 1].filter(l => Math.abs(l - r.lane) === 1).sort((x, y) => (blocked(r, x, 700)?.k === 'block') - (blocked(r, y, 700)?.k === 'block'))[0]; press(to < r.lane ? 'arrowleft' : 'arrowright'); }
    else if (b) { const d = foeS(r, b) - r.s; if (b.k === 'zom' && d < 300) press('p'); if (['low', 'stream'].includes(b.k) && d < 240 && r.ground) press('j'); if (b.k === 'arch' && d < 200 && r.slide <= 0) press('arrowdown'); }
  };
  const high = x => { const p = G.people.find(p => p.state === 'hiding' && p.area === G.area && Math.abs(p.x - x) < 5); if (p) return -p.y; const q = AREAS[G.area].picks.find((p, i) => p[1] === x && !(G.got[G.area] || []).includes(i)); if (q) return q[2]; const f = Object.values(QUESTS).find(q => q.find && q.find[1] === G.area && q.find[2] === x); return f ? f.find[3] : 0; };
  const on = (p, x, y) => Math.abs(p.x - x) < p.w / 2 + 12 && Math.abs(p.y - y) < 4, go = d => { keys[d > 0 ? 'arrowright' : 'arrowleft'] = true; };
  const step = (from, to) => { const seen = [[from]]; for (const path of seen) { const p = path[path.length - 1]; if (p === to) return path[1] || to; for (const q of STATIC) if (!seen.some(s => s.includes(q)) && p.y - q.y < 240 && (p.y === 0 || Math.abs(p.x - q.x) - (p.w + q.w) / 2 < 120)) seen.push([...path, q]); } return to; };
  const sea = (o, tx) => { const h = G.hero, s = Math.sign(tx - h.x) || 1, pads = PADS.filter(p => Math.abs(p.y - h.y) < 6 && Math.abs(p.x - h.x) < p.w / 2 + 14); if (h.ground) o.pad = pads[0] || null; const at = o.pad, start = s > 0 ? 1560 : SEA1 + 60, next = PADS.filter(p => (p.x0 - (at ? at.x0 : start)) * s > 20).sort((a, b) => (a.x0 - b.x0) * s)[0], nx = next ? next.x : s > 0 ? SEA1 + 90 : 1700, nw = next ? next.w / 2 : 60, gap = (nx - h.x) * s - nw;
    if (h.ground) { const edge = ((at ? at.x + s * at.w / 2 : s > 0 ? 1756 : SEA1 + 4) - h.x) * s; if (edge > 16) go(s); else if (gap < 170) { go(s); keys.jump = .1; } } else if (Math.abs(nx - h.x) > 8) go(nx - h.x); };
  const walk = (o, tx, near = 34) => {
    const h = G.hero, d = tx - h.x, up = G.inside ? 0 : high(tx); if (!G.inside && PADS.length && (h.x > 1700 && h.x < SEA1 + 5 || tx > SEA0 && h.x < SEA0 + 160 && h.x > 1690) && Math.abs(d) > 30) return sea(o, tx), false;
    const T = up > 20 && STATIC.find(p => Math.abs(p.x - tx) < p.w / 2 + 20 && Math.abs(-p.y - up) < 40), at = h.ground && h.y < -5 ? STATIC.find(p => on(p, h.x, h.y)) : null;
    if (T && at !== T) { if (h.ground) o.next = step(at || { x: h.x, y: 0, w: 0 }, T); const n = o.next || T, nd = n.x - h.x; if (Math.abs(nd) > 10) go(nd); if (h.ground) { const near = at ? Math.abs(nd) - (at.w + n.w) / 2 < 90 && (Math.abs(h.x - at.x) > at.w / 2 - 26 || Math.abs(nd) < n.w / 2) : Math.abs(nd) < 40; if (near) keys.jump = .1; } else if (h.vy > -60 && h.y > n.y - 24 && !h.twice) keys.jump = .1; return false; }
    if (Math.abs(d) > near) { go(d); return false; } if (!T && up > 60) { if (Math.abs(d) > 8) go(d); if (h.ground) keys.jump = .1; else if (h.vy > -60 && !h.twice) keys.jump = .1; return false; } if (h.ground && h.y < -5 && !T) keys.arrowdown = true; return h.ground && h.y > -1;
  };
  const want = () => (G.step === 'peace' && G.wish ? questSpot(G.wish)?.area : ['feed', 'bed', 'look', 'fight'].includes(G.step) ? 'town' : questSpot(G.track)?.area);
  const shopBot = o => {
    const kind = openShop.kind, cards = [...document.querySelectorAll('#shopList .card')], find = (name, text) => cards.find(c => c.children[1].textContent === name && (!text || c.querySelector('button')?.textContent.includes(text)))?.querySelector('button');
    if (kind === 'food') { const b = cards[0].querySelector('button'); if (G.step === 'feed' && !b.disabled) b.click(); else if (G.step !== 'feed' && G.food < 60 && G.coins > 8) { find('Apple')?.click(); } return press('n'); }
    if (SHOPS[kind]) { const q = QUESTS[G.track], k = q && lacks(q.bring || (q.mend ? MEND : {})), b = k && find(itemName(k), 'coins'); if (b && !b.disabled) return b.click(); const s = k && cards.map(c => c.querySelector('button')).find(b => b?.textContent.startsWith('Sell for') && !b.disabled); if (s && b && !b.textContent.includes('Sold')) { o.sold = (o.sold || 0) + 1; return s.click(); } }
    press('n');
  };
  const side = ['soup', ...Object.keys(QUESTS).filter(id => QUESTS[id].who && !MAIN.includes(id))];
  for (const pet of ['bunny', 'cat', 'dog', 'horse', 'seal']) {
    petPick = pet; G = newGame(); start({}); const o = { pet, t: 0, dead: 0, revives: 0, trips: 0, wait: 0, low: 100, when: {} }; let down = false, still = 0, last = '', tripFor = '', ids = side.slice(); const mark = k => { o.when[k] ??= Math.round(o.t); };
    while (o.t < 7200) {
      if (mode === 'won') { mark(`won${G.chapter}`); for (let i = 0; i < 330; i++) { updateWin(D); o.t += D; } press('c'); continue; }
      if (mode === 'chapter') { mark('sleepover'); press('c'); continue; } if (mode === 'chat') { press('e'); continue; } if (mode === 'shop') { shopBot(o); continue; }
      if (mode === 'map') { const b = [...document.querySelectorAll('#mapBox button')].find(b => b.textContent === AREAS[want()]?.name); if (!b || b.disabled) { press('n'); o.nomap = (o.nomap || 0) + 1; if (o.nomap > 50) { o.stop = `map ${want()}`; break; } } else b.click(); continue; }
      if (mode === 'dead') { o.dead++; press('c'); if (o.dead > 12) { o.stop = 'dead'; break; } continue; } if (mode !== 'play') { o.stop = mode; break; }
      for (const id in G.q) if (done(id)) mark(id);
      const h = G.hero; for (const k of ['arrowleft', 'arrowright', 'p', 'arrowdown']) keys[k] = false; if (h.down > 0 && !down) o.revives++; down = h.down > 0; o.low = Math.min(o.low, Math.round(G.food));
      if (G.run) { if (tripFor !== G.run) { tripFor = G.run; o.trips++; } if (h.down <= 0) runBot(); }
      else if (!G.cine && !G.scene && !(h.down > 0)) {
        if (G.step === 'peace') { while (ids.length && done(ids[0])) ids.shift(); if (!ids.length) { mark('all'); break; } G.track = G.wish = ids[0]; }
        if (G.house < 5 && G.coins >= HOUSE_COST[G.house] + 40) { G.coins -= HOUSE_COST[G.house]; G.house++; } else if (G.house > 1 && !G.own.includes('knife') && G.coins >= 70) { G.coins -= 30; G.own.push('knife'); G.weapon = 'knife'; } else if (G.house > 2 && G.ups.power < 4 && G.coins >= UPS.power.cost(G.ups.power) + 40) { G.coins -= UPS.power.cost(G.ups.power); G.ups.power++; } else if (G.petE.hp < 2 && G.coins >= 55) { G.coins -= 15; G.petE.hp = 3; } else if (h.hp < 2 && G.coins >= 55) { G.coins -= 15; h.hp = maxHp(); }
        const live = G.zombies.filter(z => z.state !== 'ko' && !z.boss).sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0], boss = G.boss && G.zombies.find(z => z.kind === 'wizard'), foe = live && Math.abs(live.x - h.x) < 150 && !G.inside ? live : boss;
        if (foe && h.y > -30 && h.ground || foe === boss && boss) { const d = foe.x - h.x; if (Math.abs(d) > 58) go(d); else { h.face = Math.sign(d) || 1; if (Math.random() < .12) press('p'); } if (boss === foe && Math.random() < .01) keys.jump = .1; }
        else {
          let T = G.step === 'peace' && !G.inside && !G.q[ids[0]] ? questSpot(ids[0]) : goalSpot(); if (T?.area && T.area !== G.area) T = { x: AREAS[G.area].signs.slice().sort((a, b) => Math.abs(a - h.x) - Math.abs(b - h.x))[0] };
          if (G.food < 30 && bestFood() && !G.inside) { eatItem(bestFood()); o.ate = (o.ate || 0) + 1; }
          else if (G.food < 30 && G.area === 'town' && !G.inside && phase() === 'day' && G.coins > 8 && !frozen()) T = { x: MARKET };
          if (/^Read the book/.test(G.act?.label)) { press('e'); T = null; } else if (T) { if (walk(o, T.x)) { h.vx = 0; const a = G.act; if (a && !a.label.includes('closed')) { if (!/Eat|Look at the broken/.test(a.label) || G.step === 'feed') press('e'); } else o.wait += D; } }
          else if (G.act?.label === 'Eat and drink') press('e'); else { o.wait += D; if (G.track && QUESTS[G.track]?.beat && G.inside) press('e'); }
        }
      }
      update(D); time += D; o.t += D; const now = `${G.area}${G.inside}${Math.round(G.hero.x / 60)}${G.track}${Math.round(G.coins)}${G.hero.y | 0}`; if (now === last && !G.scene && !G.cine) still += D; else still = 0; last = now;
      if (still > 420) { o.stop = `still: ${G.area} ${G.inside} x${Math.round(G.hero.x)} ${G.track} ${JSON.stringify(goalSpot())} ${G.act?.label} ${phase()}`; break; } if (!Number.isFinite(h.x + h.y + G.coins)) { o.stop = 'nan'; break; }
    }
    if (o.t >= 7200) o.stop = `time: ${G.area} ${G.inside} x${Math.round(G.hero.x)} y${Math.round(G.hero.y)} ${G.track} ${JSON.stringify(goalSpot())} ${G.act?.label} ${JSON.stringify(G.bag)}`;
    o.t = Math.round(o.t); o.wait = Math.round(o.wait); o.day = G.day; o.coins = Math.round(G.coins); o.step = G.step; delete o.pad; delete o.next; if (o.stop) o.log = log.slice(); res.push(o); if (o.stop) break;
  }
  [render, requestAnimationFrame, speak, toast] = keep; return res;
}
