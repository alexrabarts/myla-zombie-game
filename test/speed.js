// The picture size on slow devices, and painting ahead. Run on index.html as (…)(). Every value must be true.
async () => {
  await new Promise(r => setTimeout(r, 300)); const o = {}, wait = ms => new Promise(r => setTimeout(r, ms)), rAF = requestAnimationFrame; await wait(6000); o.paintedOnTitle = mode === 'title' && placeN === PLACE_JOBS.length; const jobs = [placeN, jobN];
  requestAnimationFrame = () => 0; await wait(100); const reset = () => { quality = 1; times = []; before = rest = 0; gap = 1800; }, feed = (ms, n) => { for (let i = 0; i < n; i++) watchSpeed(typeof ms === 'function' ? ms() : ms); };
  reset(); feed(16.7, 5000); o.fastStaysSharp = quality === 1;
  reset(); feed(() => 12 + 26 * quality * quality, 1200); o.slowGetsSmaller = quality < .9; const kept = quality; o.remembered = Math.abs(JSON.parse(localStorage.getItem(SPEED_KEY)).q - kept) < .001;
  reset(); feed(28, 240); o.noHelpGoesBack = quality === 1; feed(() => 12 + 30 * quality * quality, 2400); o.looksAgain = quality < .9; // the fault of 25 December 2026: it never looked again
  reset(); let changes = 0, was = 1; for (let i = 0; i < 36000; i++) { watchSpeed(33.3); if (quality !== was) { changes++; was = quality; } } o.cappedIsCalm = quality === 1 && changes <= 8; // ten minutes at a fixed 30
  localStorage.removeItem(SPEED_KEY); reset(); resize(); requestAnimationFrame = rAF; rAF(frame); return { ...o, jobs };
}
