// Run after together.js in a fresh page: people leaving and coming back, wrong codes, menus, losing and bad data.
async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms)), o = {}, until = async (f, ms) => { const t = performance.now(); while (!f() && performance.now() - t < ms) await wait(50); return f(); }, code = A('net.code');
  const join = (X, c) => { X("if (mode !== 'title') setMode('title')"); X(`document.getElementById('btnFriend').click(); document.getElementById('codeBox').value='${c}'; document.getElementById('btnJoin').click()`); };
  for (const X of [A, B]) X("enterArea('hollow', 900)"); await wait(1000);
  // a menu on the host does not stop the zombies for the guest, and nobody is hurt in a menu
  A("press('g')"); const z0 = B('G.zombies.map(z => z.x).join()'); await wait(1000); o.hostPausedZombiesMove = z0 !== B('G.zombies.map(z => z.x).join()'); o.guestSeesBusy = B('mate.busy'); A("press('x')");
  // a zombie next to the guest can hurt the guest
  B("G.hero.x = 1100; G.hero.inv = 0"); A("G.hero.x = 700; window.Z = G.zombies.find(z => z.state !== 'ko' && z.kind !== 'bat'); Z.x = 1105; Z.hx = 1100; Z.hp = Z.max = 9999"); const hp = B('G.hero.hp + G.petE.hp'); await until(() => B('G.hero.hp + G.petE.hp') < hp, 5000); o.guestHurt = [hp, B('G.hero.hp + G.petE.hp')]; A('Z.hp = 3');
  // talking
  B("openSay(); document.getElementById('sayBox').value = '<b>hello</b>'; finishSay()"); await wait(300); o.heard = A('mate.say && mate.say.text');
  // the house is shared
  B("G.house = 3; G.coins = 77"); await wait(400); o.house = A('G.house');
  // losing does not bring the zombies back
  B("G.petE.hp = 0; G.hero.hp = 0; die()"); o.dead = B("[mode, document.getElementById('deadText').textContent]"); B("press('c')"); await wait(200); o.back = [B('mode'), B('G.hero.hp'), B('G.coins')];
  // bad data from the other side
  for (const m of ['5', '{k:"__proto__"}', '{k:"me"}', '{k:"z",r:"hollow",all:1,a:[[0,"x",{},1,9,-5,NaN]]}', '{k:"q",id:"constructor",s:1}', '{k:"q",id:"m1",s:9}', '{k:"mend",id:"__proto__"}', '{k:"bolt",x:"a",y:NaN}', '{k:"giant"}', '{k:"sleep"}', '{k:"me",r:"constructor",i:"toString",h:[],p:[]}', '{k:"hit",id:"a",d:1e99}', '{k:"save",id:"constructor"}', '{k:"fed",id:0,got:["constructor"]}', '{k:"say",text:{}}', '{k:"scene",s:"sleep",x:"q"}', '{k:"hello",name:"<img src=x onerror=alert(1)>",look:{skin:"red;"}}']) B(`net.conn.send(${m})`);
  await wait(500); o.afterBadData = [A('mode'), A('net.on'), A('Number.isFinite(mate.hero.x)'), A('G.step'), A('G.scene'), A('G.run'), A('G.day'), A('Object.keys(G.q).join()')];
  // a third player is refused
  const f = document.createElement('iframe'); f.src = '/index.html'; f.style.cssText = 'position:fixed;left:-900px;width:600px'; document.body.append(f); await new Promise(r => { f.onload = r; }); await wait(2500); const C = c => f.contentWindow.eval(c), text = () => C("document.getElementById('friendText').textContent"); C('requestAnimationFrame = () => 0');
  join(C, code); await until(() => /already/.test(text()), 12000); o.third = text(); C("setMode('title')"); await wait(400); join(C, 'ZZZZZ'); await until(() => /No room/.test(text()), 12000); o.wrong = text(); join(C, 'AB'); o.short = text(); f.remove();
  // the guest leaves, then comes back with the same coins and things
  const coins = B('G.coins'); B("setMode('title')"); await until(() => !A('net.on'), 8000); o.guestLeft = [A('net.on'), A('net.code') === code, A('mode')]; join(B, code); o.rejoined = await until(() => A('net.on') && B('net.on'), 25000); await wait(500); o.kept = [coins, B('G.coins'), B('G.house')];
  // the host leaves: the guest carries on alone, with zombies that move
  A("setMode('title')"); await until(() => !B('net.on'), 8000); B("enterArea('hollow', 1000)"); const z1 = B('G.zombies.map(z => z.x).join()'); await wait(700); o.hostLeft = [B('net.on'), B('mode'), z1 !== B('G.zombies.map(z => z.x).join()'), B('mate')]; return o;
}
