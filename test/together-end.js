// Run after together-play.js: the end of chapter two, where both games go on to the run home. together-run.js plays that part.
async () => { const wait = ms => new Promise(r => setTimeout(r, ms)), t = performance.now(); while (!(A('!!G.run') && B('!!G.run')) && performance.now() - t < 100000) await wait(100); await wait(1000); for (const X of [A, B]) X('clearInterval(bot)');
  return { seconds: Math.round((performance.now() - t) / 1000), modes: [A('mode'), B('mode')], left: [A('left()'), B('left()')], step: [A('G.step'), B('G.step')], errors: [A('errors'), B('errors')] }; }
