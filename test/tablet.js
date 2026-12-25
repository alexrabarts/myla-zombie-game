// Typing, taps with two fingers, and handing in a found thing at any time of the day.
// Run on index.html as (…)(). Every value must be true.
async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms)), o = {}, $$ = id => document.getElementById(id); await wait(800); muted = true; localStorage.clear();
  const key = (type, k, code, more = {}, el = document.activeElement || document.body) => el.dispatchEvent(new KeyboardEvent(type, { key: k, code, bubbles: true, cancelable: true, ...more }));
  const ptr = (type, id, x, y, el, first) => el.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', isPrimary: first, clientX: x, clientY: y, bubbles: true, cancelable: true }));
  const fresh = more => { heroName = 'Test'; start({ q: { m1: { s: 2, n: 0 } }, broken: [], ...more }); };

  // no box corrects the spelling
  o.noCorrection = [...document.querySelectorAll('input')].every(i => i.getAttribute('autocorrect') === 'off' && !i.spellcheck && i.autocomplete === 'off');
  // the focus goes back to the game after typing, and keys work at once
  fresh(); openSay(); held2 = false; o.boxHasFocus = document.activeElement === $$('sayBox'); $$('sayBox').value = 'hi'; key('keydown', 'Enter', 'Enter'); o.focusBack = mode === 'play' && document.activeElement === view; key('keydown', 'd', 'KeyD'); o.walks = keys.d === true; key('keyup', 'd', 'KeyD');
  // a key that comes up under another name does not stick; a key without a name does no harm
  key('keydown', '2', 'Digit2'); key('keyup', '"', 'Digit2'); o.noStuckKey = !keys['2']; key('keydown', 'Unidentified', 'KeyD'); o.namelessKey = keys.d === true; key('keyup', 'Unidentified', 'KeyD');
  const bad = new Event('keydown', { bubbles: true }); let threw = false; const catcher = () => { threw = true; }; addEventListener('error', catcher); document.body.dispatchEvent(bad); removeEventListener('error', catcher); o.autofillKey = !threw;
  // hold 2: opens, also when the repeats are not marked as repeats, and again after a lost key-up
  for (let round = 0; round < 2; round++) { for (let i = 0; i < 9; i++) { key('keydown', '2', 'Digit2'); await wait(50); } o[`talkOpens${round}`] = mode === 'say'; setMode('play'); }
  held2 = false; keys['2'] = false;
  // the box does not close while somebody types
  openSay(); held2 = false; sayT = .5; $$('sayBox').value = 'hel'; $$('sayBox').dispatchEvent(new Event('input')); await wait(900); o.staysOpen = mode === 'say'; setMode('play');
  // a second finger can press a button while the thumb walks; the browser's own click does not press it twice
  setTouch(true); fresh(); ptr('pointerdown', 1, 100, 500, view, true); const b = document.querySelector('.mini [data-tap="b"]'), r = b.getBoundingClientRect(), x = r.left + 10, y = r.top + 10; o.thumbWalks = stick.id === 1; ptr('pointerdown', 2, x, y, b, false); ptr('pointerup', 2, x, y, b, false); o.secondFinger = mode === 'shop' && openShop.kind === 'bag'; ptr('pointerup', 1, 100, 500, view, true); setMode('play');

  // the baby bunny: found, carried, handed in by day, at dusk, at night, and after a reload
  for (const [name, clock] of [['day', 60], ['dusk', 285], ['night', 350]]) {
    fresh({ area: 'hollow', clock, coins: 0, track: 't1', q: { m1: { s: 2, n: 0 }, t1: { s: 1, n: 0 }, d3: { s: 1, n: 0 } } }); moveTo(2120); updateWorld(1 / 60); const found = has('baby') && G.track === 'd3', saved = loadSaves().find(s => s.id === G.id); if (name === 'night') start(saved);
    const kept = has('baby'); enterArea('meadow'); for (let i = 0; i < 900; i++) updateFolk(1 / 60); G.zombies = []; const spot = goalSpot(); moveTo(spot.x); G.act = findAct(); const label = G.act?.label, hid = G.folk.find(f => f.n.id === 'hop').in; key('keydown', 'e', 'KeyE', {}, document.body); key('keyup', 'e', 'KeyE', {}, document.body); const asked = mode === 'chat'; press('e');
    o[`bunny_${name}`] = found && kept && hid === (name !== 'day') && asked && done('d3') && !has('baby') && G.coins === 40 || { found, kept, hid, asked, label, spot, coins: G.coins };
  }
  // people who hide do not open the door for anything else
  fresh({ area: 'meadow', clock: 350 }); G.zombies = []; moveTo(3680); o.quietAtNight = !/Knock/.test(findAct()?.label || ''); return o;
}
