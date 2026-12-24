// Plays the whole game once with every pet. Paste into the browser console as (…)() on the title screen.
async () => {
  await new Promise(r => setTimeout(r, 1500)); const res = [];
  const realRender = render; render = () => {}; // logic only, so it runs fast
  for (const pet of ['bunny', 'cat', 'dog', 'horse', 'seal']) {
    petPick = pet; G = newGame(); start({}); const o = { pet, t: 0, revives: 0, splashes: 0, restarts: 0 }; let down = false, hp = 0, stuck = 0; const oldSplash = sfx.splash; sfx.splash = () => o.splashes++;
    const D = 1 / 60;
    while (o.t < 1800 && mode !== 'won') {
      if (mode === 'dead') { o.restarts++; press('c'); if (o.restarts > 6) break; }
      if (mode !== 'play') { o.stop = mode; break; }
      const h = G.hero; for (const k of ['arrowleft', 'arrowright', 'u', 'p', 'arrowdown']) keys[k] = false;
      if (h.down > 0 && !down) o.revives++; down = h.down > 0;
      if (!G.cine) {
        if (G.house < 5 && G.coins >= HOUSE_COST[G.house]) { G.coins -= HOUSE_COST[G.house]; G.cine = { t: 4.4, done: false }; }
        else if (G.house > 1 && !G.own.includes('knife') && G.coins >= 30) { G.coins -= 30; G.own.push('knife'); G.weapon = 'knife'; }
        else if (G.house > 2 && G.ups.power < 4 && G.coins >= UPS.power.cost(G.ups.power)) { G.coins -= UPS.power.cost(G.ups.power); G.ups.power++; }
        else if (G.petE.hp < 2 && G.coins >= 15) { G.coins -= 15; G.petE.hp = 3; } else if (h.hp < 2 && G.coins >= 15) { G.coins -= 15; h.hp = maxHp(); }
      }
      const live = G.zombies.filter(z => z.state !== 'ko').sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x)), z = live[0];
      const go = d => { keys[d > 0 ? 'arrowright' : 'arrowleft'] = true; };
      if (z) { const d = z.x - h.x; if (Math.abs(d) > 60) go(d); else { h.face = Math.sign(d) || 1; if (Math.random() < .12) press('p'); } if (h.y < -20 && Math.abs(d) < 200) keys.arrowdown = true; }
      else { o.fight ??= Math.round(o.t); o.coins ??= Math.round(G.coins);
        const T = G.people.filter(p => p.state === 'hiding')[0]; if (T) { const d = T.x - h.x;
          if (!(h.x > SEA0 - 60 && h.x < SEA1)) { if (Math.abs(d) > 20) go(d); if (T.y < -20 && Math.abs(d) < 150 && Math.abs(d) > 40 && h.ground) keys.jump = .1; }
          else { if (h.pad) o.pad = h.pad; if (h.y === -13) o.pad = null; const at = o.pad, next = PADS.filter(p => p.x0 - (at ? at.x0 : 6560) > 20)[0], nx = next ? next.x : SEA1 + 90, nw = next ? next.w / 2 : 60, gap = nx - nw - h.x;
            if (h.ground) { if (T.x > h.x - 30) { const edge = (at ? at.x + at.w / 2 : 6756) - h.x; if (edge > 16) go(1); else if (gap < 170) { go(1); keys.jump = .1; } } else go(-1); } else if (nx - h.x > 8) go(1); else if (nx - h.x < -8) go(-1); } } }
      if (G.house > 1 && 0) press('u'); update(D); time += D; o.t += D; if (!Number.isFinite(h.x + h.y + G.coins)) { o.nan = 1; break; }
    }
    o.t = Math.round(o.t); o.mode = mode; o.house = G.house; o.end = Math.round(G.coins); o.left = left(); o.saved = following().length; o.x = Math.round(G.hero.x); sfx.splash = oldSplash; delete o.pad; res.push(o);
  }
  render = realRender; return res;
}
