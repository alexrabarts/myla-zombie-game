// Two copies of the game in one page, joined by a real room code (needs the internet).
// Serve the folder over http, open README.md in the browser, and run this as (…)(). It leaves window.A (host) and window.B (guest).
async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms)), until = async (f, ms, what) => { const t = performance.now(); while (!f()) { if (performance.now() - t > ms) throw new Error(`timeout: ${what}`); await wait(50); } };
  localStorage.clear(); localStorage.setItem('zombie-apocalypse-settings', JSON.stringify({ muted: true, heroName: 'Host', petPick: 'cat' }));
  document.body.innerHTML = '<style>body{margin:0;display:grid;grid-template-columns:1fr 1fr;gap:4px;background:#000}iframe{border:0;width:100%;height:100vh}</style>';
  const open = async name => { const f = document.createElement('iframe'); f.src = '/index.html'; document.body.append(f); await new Promise(r => { f.onload = r; }); await until(() => !f.contentWindow.document.getElementById('loading'), 20000, `${name} loads`); return Object.assign(c => f.contentWindow.eval(c), { win: f.contentWindow }); };
  const A = window.A = await open('host'); await wait(300);
  localStorage.setItem('zombie-apocalypse-settings', JSON.stringify({ muted: true, heroName: 'Guest', petPick: 'dog' })); const B = window.B = await open('guest');
  A("heroName='Host'; start({coins:500,house:2,clock:60,area:'woods',q:{m1:{s:1}},bag:{hammer:1,nails:4,wood:3}}); setMode('pause'); document.getElementById('btnFriend2').click(); document.getElementById('btnHost').click()");
  await until(() => A('net.code'), 20000, 'room opens'); const code = A('net.code');
  B(`document.getElementById('btnFriend').click(); document.getElementById('codeBox').value='${code.toLowerCase()}'; document.getElementById('btnJoin').click()`);
  await until(() => A('net.on') && B('net.on'), 25000, `guest joins: ${B("document.getElementById('friendText').textContent")}`); await wait(800);
  return { code, host: [A('mode'), A('mate.name'), A('mate.kind')], guest: [B('mode'), B('mate.name'), B('mate.kind'), B('G.house'), B('G.area'), B('G.q.m1.s'), B('Math.round(G.clock)')] };
}
