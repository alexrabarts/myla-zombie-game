// Run after together.js in a fresh page: the QR code, names, and a found thing that either player can hand in.
async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms)), o = {}, until = async (f, ms) => { const t = performance.now(); while (!f() && performance.now() - t < ms) await wait(50); return !!f(); };
  o.names = [A('mate.name'), B('mate.name')]; o.unnamed = A("friendName('You') + friendName('') + friendName('Myla')"); // Friend, Friend, Myla
  // one finds the bunny, the other takes it home
  A("accept('d3')"); await until(() => B("active('d3')"), 4000); B("setMode('play'); enterArea('hollow'); G.zombies = []; moveTo(2120)"); o.shared = await until(() => A("has('baby')") && B("has('baby')"), 5000);
  A("setMode('play'); enterArea('meadow'); G.zombies = []; const s = questSpot('d3'); moveTo(s.x); talk(folkOf('hop')); press('e')"); o.handedIn = await until(() => A("done('d3')") && B("done('d3')") && !A("has('baby')") && !B("has('baby')"), 4000);
  // the picture holds the address, and that address joins the room
  B("setMode('title')"); await until(() => !A('net.on'), 6000); A("setMode('pause'); document.getElementById('btnFriend2').click()"); o.picture = await until(() => !A("document.getElementById('roomPic').hidden"), 6000);
  const code = A('net.code'), want = `${location.origin}/index.html#room=${code}`; if ('BarcodeDetector' in window) { const found = await new BarcodeDetector({ formats: ['qr_code'] }).detect(await createImageBitmap(A("document.getElementById('roomPic')"))); o.reads = found[0]?.rawValue === want || found; } else o.reads = 'no reader in this browser';
  B(`location.hash = '#room=${code}'`); o.joined = await until(() => A('net.on') && B('net.on'), 25000); o.hashGone = B('location.hash') === ''; return o;
}
