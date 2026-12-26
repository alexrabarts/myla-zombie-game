'use strict';
// The magical world: seven places, who lives there, day and night, missions, trading and the map.
// Every place is a flat world like the first town. The roads between them are 3D runs (run.js).

/* ---------- building blocks ---------- */
const LEDGE = { stump: [76, 58], rock: [100, 62], crypt: [180, 136], barrow: [134, 66], pier: [400, 13], cap1: [168, 96], cap2: [168, 178], cap3: [168, 260] };
const P = (type, v, ...xs) => xs.map((x, i) => ({ type, v: v + i, x }));
const villager = (seed, girl, more) => ({ ...makeLook(seed, girl), ...more }), elf = (seed, girl, more) => ({ ...makeLook(seed, girl), elf: true, hat: 'leaf', top: ['#4fa65a', '#c98a3a', '#2f8f7c'][seed % 3], bottom: '#7a5a3f', shoe: '#a5552f', ...more });
const fairy = (seed, wing, more) => ({ ...makeLook(seed, true), wings: true, wing, hat: 'flower', dress: true, small: .8, top: ['#ff9ccf', '#b9a0ff', '#8fe0d0'][seed % 3], ...more }), beast = (animal, skin, pale, seed, girl, more) => ({ ...makeLook(seed, girl), animal, skin, pale, girl, hat: 'none', ...more }), mon = (kind, col, bow) => ({ mon: kind, col, bow });

/* ---------- places ---------- */
// trees give wood; picks are [what, x, height above the ground]. Both come back every morning.
const AREAS = {
  town: { name: 'Town', world: 5700, start: 1210, at: [47, 57], place: 'village', signs: [1210, 5500], safe: 900, regions: [['garden', -640, 1500], ['village', 1500, 6400]],
    back: [...P('oak', 0, 1350), ...P('pine', 0, -60, 1450), ...P('lamp', 0, 1060, 1820, 2260, 2700, 3120, 3560, 3980, 4420, 4860, 5300)], mid: [...P('barrow', 0, 3540), ...P('jack', 0, 930, 2280, 3140, 4000, 4880), ...P('bush', 0, 330), ...P('flowers', 0, 260, 420, 860, 1000, 1400, 2210, 3050, 3900, 4790)], front: [...P('flowers', 0, 1100, 1460, 4350), ...P('bush', 2, 5250)],
    homes: [
      { id: 'hall', art: 'town', x: 2020, w: 300, floors: 2, rh: 96, wall: '#f6dcae', roof: '#4d7ad0', gold: true, porch: true, seed: 30 }, { id: 'bakery', art: 'town', x: 2480, w: 240, floors: 1, rh: 120, wall: '#ffd9c0', roof: '#d8607a', beam: '#7b4c38', sign: 'BAKERY', seed: 21 }, { id: 'h1', art: 'town', x: 2900, w: 220, floors: 1, rh: 104, wall: '#d8a8c4', roof: '#6a4a9a', beam: '#5f3f5a', old: true, lean: .03, seed: 22 },
      { id: 'tools', art: 'town', x: 3330, w: 240, floors: 2, rh: 92, wall: '#c9d4e4', roof: '#a5653f', beam: '#6b4634', sign: 'TOOLS', seed: 23 }, { id: 'h2', art: 'town', x: 3770, w: 220, floors: 2, rh: 92, wall: '#e8c890', roof: '#3f8a8a', beam: '#6b4634', old: true, lean: -.025, seed: 24 }, { id: 'store', art: 'town', x: 4200, w: 260, floors: 2, rh: 104, wall: '#a9c8d8', roof: '#c46a4a', beam: '#6b4634', sign: 'SHOP', seed: 25 },
      { id: 'h3', art: 'town', x: 4640, w: 220, floors: 1, rh: 118, wall: '#cfe0a8', roof: '#a4508a', beam: '#5f3f5a', old: true, lean: -.03, seed: 26 }, { id: 'h4', art: 'town', x: 5080, w: 220, floors: 1, rh: 96, wall: '#f4cdb4', roof: '#4f8f6a', beam: '#7b4c38', old: true, lean: .03, seed: 27 }],
    board: 1700, picks: [['apple', 1330, 150], ['mushroom', 700, 0]] },
  woods: { name: 'Elf Woods', world: 5400, start: 260, at: [24, 36], place: 'woods', signs: [260, 5200], regions: [['woods', -640, 6100]],
    back: [...P('pine', 0, 60, 560, 1180, 1700, 2350, 3300, 4180, 4900), ...P('oak', 0, 700, 1500, 4460), ...P('lamp', 0, 2420, 3300)], mid: [...P('stump', 0, 1000), ...P('rock', 0, 4750), ...P('cap1', 0, 1330), ...P('cap2', 1, 1530), ...P('shrooms', 0, 420, 1880, 2820, 3720, 5060), ...P('bush', 1, 880, 2020, 4060)], front: [...P('bush', 0, 1240, 3500), ...P('shrooms', 0, 640, 4640)],
    homes: [{ id: 'e1', art: 'dome', x: 2200, door: '#c9803a' }, { id: 'elfshop', art: 'dome', x: 2620, w: 170, h: 160, door: '#4d8dff', cap: '#ffb03a', sign: 'ELF SHOP' }, { id: 'e2', art: 'dome', x: 3080, door: '#a4508a', cap: '#8f8bff' }, { id: 'e3', art: 'dome', x: 3520, w: 178, h: 170, door: '#ffb03a' }],
    trees: [380, 800, 1100, 1780, 4000, 4320, 4600, 5000], picks: [['mushroom', 520, 0], ['berries', 940, 0], ['mushroom', 1340, 96], ['berries', 1530, 178], ['mushroom', 1960, 0], ['berries', 2840, 0], ['mushroom', 3860, 0], ['mushroom', 4240, 0], ['berries', 4480, 0], ['berries', 4760, 62]] },
  grove: { name: 'Fairy Grove', world: 4700, start: 260, at: [18, 70], place: 'woods', signs: [260, 4500], regions: [['grove', -640, 5400]],
    back: [...P('oak', 1, 560, 4180), ...P('pine', 0, 60, 1000, 3560), ...P('lamp', 0, 900, 2200, 3340)], mid: [...P('cap1', 0, 700), ...P('cap2', 1, 880), ...P('cap3', 2, 1090), ...P('cap1', 1, 3560), ...P('cap2', 0, 3760), ...P('cap3', 1, 3970), ...P('shrooms', 0, 420, 1720, 2620, 3240), ...P('flowers', 0, 330, 560, 1260, 1980, 2320, 2900, 4280)], front: [...P('flowers', 0, 1600, 2480, 3420), ...P('shrooms', 1, 2000)],
    homes: [{ id: 'f1', art: 'tree', x: 1480, roof: '#ff7fb8' }, { id: 'fairyshop', art: 'tree', x: 1980, roof: '#8f6cff', col: '#4fae8a', sign: 'FAIRY SHOP', door: '#ff84c4' }, { id: 'f2', art: 'tree', x: 2480, roof: '#ffb03a', col: '#c06aa8' }, { id: 'f3', art: 'tree', x: 3000, roof: '#4d8dff', col: '#7a5fc0', door: '#ffc93a' }],
    trees: [480, 4320], picks: [['dust', 880, 178], ['dust', 1090, 260], ['dust', 3970, 260], ['berries', 640, 0], ['berries', 2240, 0], ['mushroom', 2740, 0], ['berries', 3420, 0]] },
  meadow: { name: 'Sunny Meadow', world: 5000, start: 260, at: [76, 66], place: 'garden', signs: [260, 4800], regions: [['meadow', -640, 5700]],
    back: [...P('appletree', 0, 560, 820, 1080, 4420), ...P('oak', 2, 1980), ...P('lamp', 0, 2060, 3020, 3860)], mid: [...P('plot', 0, 1420, 1760), ...P('barrow', 0, 1240), ...P('hive', 0, 2300, 4240), ...P('flowers', 0, 400, 700, 960, 2140, 2700, 3240, 4080, 4620), ...P('bush', 0, 2900)], front: [...P('flowers', 1, 1560, 3480), ...P('bush', 2, 4000)],
    homes: [{ id: 'd1', art: 'lodge', x: 2480 }, { id: 'd2', art: 'lodge', x: 2900, roof: '#a4703a', wall: '#c98f5a' }, { id: 'farm', art: 'burrow', x: 3300, w: 160, h: 140, sign: 'FARM SHOP', door: '#ff5f6d' }, { id: 'b1', art: 'burrow', x: 3680, door: '#ff84c4' }, { id: 'b2', art: 'burrow', x: 4020, door: '#ffb03a', cap: '#9a6cff' }],
    trees: [2020, 4640], picks: [['apple', 540, 150], ['apple', 600, 165], ['apple', 800, 155], ['apple', 1070, 160], ['apple', 4420, 150], ['carrot', 1320, 0], ['carrot', 1390, 0], ['carrot', 1460, 0], ['carrot', 1530, 0], ['pumpkin', 1690, 0], ['pumpkin', 1770, 0], ['pumpkin', 1850, 0], ['honey', 2300, 66], ['honey', 4240, 66]] },
  beach: { name: 'Lighthouse Beach', world: 4900, start: 200, at: [66, 86], place: 'beach', signs: [200, 4750], sea: [1600, 4040], regions: [['beach', -640, 1600], ['beach', 4040, 5600]],
    back: [...P('palm', 0, 60, 700, 1170, 1390, 4240, 4660), ...P('light', 0, 4500)], mid: [...P('rock', 1, 1300, 4180), ...P('pier', 0, 1560), ...P('barrow', 0, 420)], front: [],
    homes: [{ id: 'hut', art: 'town', x: 900, w: 210, floors: 1, rh: 96, wall: '#a9d8d8', roof: '#d8a05a', beam: '#6b4634', old: true, lean: .03, seed: 28 }],
    trees: [], picks: [['shell', 330, 0], ['shell', 560, 0], ['shell', 760, 0], ['shell', 1090, 0], ['shell', 1240, 0], ['shell', 2170, 8], ['shell', 3330, 8], ['shell', 4340, 0], ['shell', 4600, 0]] },
  hollow: { name: 'Monster Hollow', world: 4800, start: 260, at: [70, 30], place: 'grave', signs: [260, 4600], regions: [['grave', -640, 5500]],
    back: [...P('dead', 0, 420, 1180, 1880, 4300), ...P('fence', 0, 560, 780, 1000, 1500), ...P('crypt', 0, 1340), ...P('lamp', 0, 2280, 3180, 3960)], mid: [...P('grave', 0, 480, 640, 860, 960, 1560, 1700, 2060), ...P('jack', 0, 380, 1100, 2160, 3900), ...P('shrooms', 0, 2860, 4100), ...P('cap1', 1, 4180), ...P('cap2', 2, 4380)], front: [...P('grave', 0, 720, 1800), ...P('bush', 1, 4040)],
    homes: [{ id: 'monshop', art: 'cave', x: 2560, sign: 'GOO SHOP' }, { id: 'g1', art: 'cave', x: 3040, col: '#8f7ab0', rug: '#ffb03a' }, { id: 'g2', art: 'cave', x: 3560, col: '#6f8aa8', rug: '#8fe04a' }],
    foes: [700, 1000, 1600, 1950], trees: [], picks: [['crystal', 1340, 136], ['crystal', 2020, 0], ['crystal', 2800, 0], ['crystal', 3820, 0], ['crystal', 4380, 178], ['mushroom', 1240, 0], ['mushroom', 2200, 0]] },
  mountain: { name: 'Wizard Mountain', world: 3600, start: 260, at: [47, 13], place: 'grave', signs: [260], regions: [['mountain', -640, 4300]],
    back: [...P('peak', 0, 120, 640, 1240, 1820, 2300, 3420), ...P('dead', 0, 900, 2040)], mid: [...P('rock', 0, 1100, 1900), ...P('lamp', 0, 1500, 2380), ...P('jack', 0, 1320, 2620)], front: [...P('grave', 0, 2200)],
    homes: [{ id: 'tower', art: 'tower', x: 2960 }], foes: [800, 1150, 1500, 1850], trees: [], picks: [['crystal', 700, 0], ['crystal', 1100, 62], ['crystal', 1700, 0], ['crystal', 3300, 0]] },
};
for (const id in AREAS) { const a = AREAS[id]; a.id = id; a.trees ||= []; a.homes.forEach(h => { h.area = id; }); }
const HOMES = Object.fromEntries(Object.values(AREAS).flatMap(a => a.homes.map(h => [h.id, h])));
let AREA = 'town', REGIONS, BACK, MID, FRONT, STATIC, PADS, WORLD, SEA0, SEA1, SEAMS;
const SEA_PADS = [
  ['lily', 1840, 96], ['lily', 1990, 90], ['isle', 2170, 170], ['raft', 2400, 124, 50], ['lily', 2610, 92], ['isle', 2790, 170], ['turtle', 2990, 112], ['turtle', 3150, 104],
  ['isle', 3330, 160], ['raft', 3560, 124, 56], ['isle', 3790, 160], ['lily', 3950, 80],
].map(([type, x, w, amp = 0], i) => ({ type, x0: x, x, w, amp, y: -8, y0: -8, i, vx: 0 }));
function setArea(id) {
  const a = AREAS[id]; AREA = id; REGIONS = a.regions; BACK = a.back; MID = a.mid; FRONT = a.front; WORLD = a.world; [SEA0, SEA1] = a.sea || [1e7, 1e7]; PADS = a.sea ? SEA_PADS : []; SEAMS = a.regions.slice(1).map(r => r[1]).filter(x => x !== SEA1);
  STATIC = [...BACK, ...MID].filter(p => LEDGE[p.type]).map(p => ({ x: p.x, w: LEDGE[p.type][0], y: -LEDGE[p.type][1] }));
}
setArea('town');

/* ---------- the ten people who ran away ---------- */
const PEOPLE = [
  ['Ada', 1, 'woods', 1530, -178], ['Ben', 0, 'woods', 4750, -62], ['Grandpa Joe', 0, 'hollow', 1340, -136], ['Lucy', 1, 'meadow', 1240, -66], ['Omar', 0, 'grove', 1090, -260],
  ['Karin', 1, 'beach', 2170, -8], ['Leo', 0, 'beach', 2790, -8], ['Priya', 1, 'grove', 3970, -260], ['Kenji', 0, 'hollow', 4380, -178], ['Rosa', 1, 'beach', 4400, 0],
].map(([name, girl, area, x, y], id) => ({ id, name, area, hx: x, hy: y, look: { ...makeLook(id * 11 + 4, !!girl), ...(name === 'Grandpa Joe' ? { hairCol: '#e8e4f2', hat: 'glasses' } : {}) } }));
const FOES2 = []; { const r = rng(140); for (let i = 0; i < 18; i++) FOES2.push({ x: 1700 + 190 * (i + .3 + r() * .4), kind: i % 3 === 1 ? (r() < .5 ? 'plain' : 'quick') : from(['blob', 'furry', 'bat'], r) }); FOES2.push({ x: 5000, kind: 'beast' }); }

/* ---------- things and shops ---------- */
const ITEMS = {
  wood: ['Wood', 2, 'woods'], nails: ['Nails', 1, 'tools'], berries: ['Berries', 2, 'woods'], mushroom: ['Mushroom', 2, 'woods'], carrot: ['Carrot', 3, 'meadow'], pumpkin: ['Pumpkin', 4, 'meadow'], honey: ['Honey', 6, 'meadow'], shell: ['Shell', 3, 'beach'], crystal: ['Crystal', 8, 'hollow'],
  rope: ['Elf rope', 6, 'elfshop'], elfbread: ['Elf bread', 5, 'elfshop'], dust: ['Fairy dust', 8, 'grove'], lamp: ['Moon lamp', 14, 'fairyshop'], charm: ['Acorn charm', 7, 'farm'], goo: ['Glow goo', 7, 'monshop'], toy: ['Teddy', 10, 'store'],
  hammer: ['Hammer', 0, 'tools'], axe: ['Axe', 0, 'tools'], letter: ['Letter', 0], kite: ['Kite', 0], wand: ['Lost wand', 0], baby: ['Baby bunny', 0],
};
const itemName = k => (FOODS[k] ? FOODS[k].name : ITEMS[k][0]), itemValue = k => (ITEMS[k] ? ITEMS[k][1] : floor(FOODS[k].cost / 3)), many = (k, n) => `${n} ${itemName(k).toLowerCase()}${n > 1 && !/(s|dust|goo|wood|honey|bread|berry|rope|chocolate|juice)$/i.test(itemName(k)) ? 's' : ''}`;
// likes: what this shop pays extra for. swaps: [you give, how many, you get, how many].
const SHOPS = {
  bakery: { name: 'Bakery', folk: 'villager', keeper: ['Rosie', villager(3, true, { hat: 'chef', top: '#ff84c4' })], sells: { pizza: 8, pancakes: 10, cake: 12, juice: 6, cocoa: 8, shake: 10 }, likes: ['apple', 'berries', 'pumpkin', 'honey'], swaps: [['apple', 3, 'cake', 1], ['pumpkin', 2, 'pizza', 2]] },
  tools: { name: 'Tool shop', folk: 'villager', keeper: ['Tom', villager(18, false, { hat: 'cap', beard: '#a0692c' })], sells: { nails: 2, wood: 6, hammer: 20, axe: 45 }, likes: ['wood', 'crystal'], swaps: [['wood', 2, 'nails', 4]] },
  store: { name: 'Town shop', folk: 'villager', keeper: ['Nell', villager(9, true, { hat: 'glasses' })], sells: { toy: 24 }, gear: true, likes: ['shell', 'rope', 'dust', 'lamp', 'goo'], swaps: [['rope', 2, 'toy', 1], ['shell', 4, 'toy', 1]] },
  elfshop: { name: 'Elf shop', folk: 'elf', keeper: ['Fern', elf(2, true)], sells: { rope: 14, elfbread: 11, berries: 5, mushroom: 5 }, likes: ['dust', 'lamp', 'toy', 'nails'], swaps: [['dust', 1, 'rope', 2], ['lamp', 1, 'elfbread', 4]] },
  fairyshop: { name: 'Fairy shop', folk: 'fairy', keeper: ['Dewdrop', fairy(5, '#bfe8ff')], sells: { dust: 19, lamp: 34 }, likes: ['rope', 'charm', 'honey', 'shell', 'elfbread'], swaps: [['charm', 1, 'dust', 1], ['rope', 3, 'lamp', 1]] },
  farm: { name: 'Farm shop', folk: 'animal', keeper: ['Barnaby', beast('badger', '#e8e4ee', '#fffaf2', 7, false, { top: '#c9743a', glasses: true })], sells: { carrot: 6, pumpkin: 9, apple: 5, honey: 14, charm: 16 }, likes: ['mushroom', 'toy', 'elfbread', 'goo'], swaps: [['toy', 1, 'charm', 2], ['mushroom', 3, 'honey', 1]] },
  monshop: { name: 'Goo shop', folk: 'monster', keeper: ['Gloop', mon('blob', '#8fd84a', '#ff5f8f')], sells: { goo: 16, crystal: 20, cocoa: 9 }, likes: ['cake', 'pizza', 'toy', 'shake', 'charm'], swaps: [['cake', 1, 'crystal', 2], ['charm', 1, 'goo', 1]] },
};
const pays = (id, k) => (SHOPS[id].likes.includes(k) ? Math.ceil(itemValue(k) * 1.75) : itemValue(k)), canSell = k => itemValue(k) > 0;

/* ---------- who lives where ---------- */
const FOLK = [
  { id: 'mayor', name: 'Mayor Maple', area: 'town', x: 1900, home: 'hall', look: villager(14, true, { hat: 'top', hair: 'buns', hairCol: '#e8e4f2', top: '#4d8dff', dress: true }), says: ['Be inside before dark!', 'What a lovely day!'], lines: ['Our town is very old. The elves helped us to build it.', 'Look at the timer. When it reaches zero, it is night.', 'The board next to me has jobs. They change every morning.'] },
  { id: 'wren', name: 'Granny Wren', area: 'town', x: 2990, home: 'h1', look: villager(4, true, { hair: 'buns', hairCol: '#e8e4f2', hat: 'glasses', top: '#9a6cff', dress: true }), says: ['Hello, dear!', 'My poor old house...'], lines: ['When I was small, I danced with the fairies.', 'Apples grow in the Sunny Meadow. Jump to get them!'] },
  { id: 'finch', name: 'Mr Finch', area: 'town', x: 3860, home: 'h2', look: villager(8, false, { hat: 'glasses', beard: '#b8672f' }), says: ['I love to read.'], lines: ['Elves love fairy dust. Sell it to them, not to me!', 'Every shop likes different things. It pays more for those.'] },
  { id: 'bea', name: 'Bea', get area() { return beaAway() ? 'woods' : 'town'; }, get x() { return beaAway() ? 2760 : 4730; }, get home() { return beaAway() ? 'e2' : 'h3'; }, look: villager(21, true, { top: '#ffd04a' }), says: ['La la la!'], lines: ['Carrots grow in the Sunny Meadow.', 'If you get hungry, open your bag and eat something.'] },
  { id: 'pip', name: 'Pip', area: 'town', x: 5160, home: 'h4', look: villager(6, false, { hat: 'cap', small: .8 }), says: ['Catch me!', 'Zoom!'], lines: ['Can you jump two times? Press jump again in the air!', 'I am not scared of zombies. Well... a little bit.'] },
  { id: 'grim', name: 'Grimble the wizard', area: 'town', x: 1560, look: WIZ, when: () => G.step === 'peace', says: ['I have friends now!'], lines: ['I am so sorry about the zombies. The last ones will go away soon.', 'Everybody came to my party! Even the monsters!'] },
  { id: 'thistle', name: 'Elder Thistle', area: 'woods', x: 3400, home: 'e3', look: elf(10, false, { beard: '#f0ecff', hairCol: '#e8e4f2', hair: 'long', top: '#2f8f7c' }), says: ['The trees whisper...'], lines: ['Our houses have grass on top. Sheep like them very much.', 'Chop a tree and it grows back by morning. It is a magic wood.'] },
  { id: 'rowan', name: 'Rowan', area: 'woods', x: 2120, home: 'e1', look: elf(5, false), says: ['Mind the mushrooms!'], lines: ['Big mushrooms are good to climb on.', 'Fern has the elf shop. She loves fairy things.'] },
  { id: 'moss', name: 'Moss', area: 'woods', x: 2960, home: 'e2', look: elf(7, true, { hair: 'curly' }), says: ['Soup for dinner!'], lines: ['Elf bread fills you up for a whole day.', 'I once saw a deer dance on the moon. Or in a dream.'] },
  { id: 'lumi', name: 'Queen Lumi', area: 'grove', x: 2890, home: 'f3', look: fairy(9, '#ffe9a8', { hat: 'crown', top: '#9a6cff', small: .9 }), says: ['Shine bright!'], lines: ['We live in the trees, near the stars.', 'Fairy dust falls on the highest mushrooms every night.'] },
  { id: 'tansy', name: 'Tansy', area: 'grove', x: 1570, home: 'f1', look: fairy(12, '#ffc2dc'), says: ['Wheee!'], lines: ['Jump up the mushrooms, from the small one to the tall one.', 'I can fly, but I still like to jump.'] },
  { id: 'glim', name: 'Glim', area: 'grove', x: 2570, home: 'f2', look: fairy(16, '#b9ffdc', { hair: 'curly' }), says: ['Tinkle, tinkle!'], lines: ['Dewdrop swaps acorn charms for fairy dust.', 'Elf rope is the best swing in the world.'] },
  { id: 'hazel', name: 'Hazel', area: 'meadow', x: 2590, home: 'd1', look: beast('deer', '#d99a63', '#fff2dc', 15, true, { dress: true, top: '#58c96f' }), says: ['Walk softly.'], lines: ['We deer people look after the fields.', 'The wizard was a kind boy once. I wonder what happened.'] },
  { id: 'bramble', name: 'Bramble', area: 'meadow', x: 2010, home: 'd2', look: beast('deer', '#b97a4c', '#f7dcc0', 19, false, { top: '#a4508a' }), says: ['Mind my carrots!'], lines: ['My antlers take a whole hour to brush.', 'Zombies walk on my pumpkins at night. So rude!'] },
  { id: 'hop', name: 'Mrs Hop', area: 'meadow', x: 3770, home: 'b1', look: beast('rabbit', '#e8dcd4', '#ffffff', 23, true, { dress: true, top: '#ff84c4' }), says: ['So many children!'], lines: ['I have twenty-six children. Or is it twenty-seven?', 'Barnaby has the farm shop. He loves mushrooms.'] },
  { id: 'otto', name: 'Otto the fox', area: 'meadow', x: 4110, home: 'b2', look: beast('fox', '#f08a3c', '#fff6ea', 27, false, { top: '#4d8dff' }), says: ['Psst! Want a tip?'], lines: ['Buy where it is made. Sell where they love it. That is how a fox gets rich!', 'Swap a teddy for two charms, and swap the charms with the fairies.'] },
  { id: 'coral', name: 'Captain Coral', area: 'beach', x: 1000, home: 'hut', look: villager(33, true, { hat: 'cap', top: '#4d6db5', hair: 'ponytail' }), says: ['Ahoy!'], lines: ['Some of the lost people swam to the little islands.', 'Wait for the raft, then jump. Never hurry the sea!'] },
  { id: 'tide', name: 'Ollie the otter', area: 'beach', x: 640, home: 'hut', look: beast('otter', '#9a6a4a', '#f0d8b8', 29, false, { top: '#ffd04a', small: .85 }), says: ['Splish splash!'], lines: ['The fairies love shells. So does Nell in the town.', 'There are new shells every morning.'] },
  { id: 'grum', name: 'Big Grum', area: 'hollow', x: 3150, home: 'g1', look: mon('furry', '#ff9a4a', '#4d8dff'), says: ['Grum is nice!', 'Hug?'], lines: ['Good monsters have a bow. Bad monsters have no bow.', 'We are not scared of the dark. We ARE the dark. Ha ha!'] },
  { id: 'blip', name: 'Blip', area: 'hollow', x: 3650, home: 'g2', look: mon('blob', '#4fd6b0', '#ffd04a'), says: ['Blip blop!'], lines: ['Gloop gives crystals for cake. Yum!', 'The mountain is behind the clouds. Blip never goes there.'] },
];
const folkOf = id => FOLK.find(f => f.id === id), SMALL_TALK = { dusk: ['It is getting dark!', 'Quick, inside!', 'I am scared!', 'Shut the door!', 'The zombies are coming!'] };

/* ---------- missions ---------- */
// bring: things to carry back. beat: zombies or monsters. to: somebody to visit. find: [thing, place, x, height]. mend: a house. piece: a map piece.
const QUESTS = {
  m1: { who: 'mayor', title: 'Mend the broken house', mend: 'h1', give: { hammer: 1, nails: 4 }, coins: 30, ask: 'Thank goodness you are here! Zombies broke the house of Granny Wren. Can you mend it before dark? Here is a hammer and some nails. Get wood in the Elf Woods.', thanks: 'You mended it! You are a hero. Now I have something important to tell you.' },
  m2: { who: 'mayor', after: 'm1', title: 'Find the 5 map pieces', pieces: 5, coins: 100, ask: 'A wizard on the edge of the mountains makes the zombies! We must stop him, but the way is hidden. The elves, the fairies, the deer people and the good monsters each have a piece of the map. And ten of our people ran away in the night. Please find them!', thanks: '' },
  lost: { title: 'Find the 10 lost people', lost: 10, piece: 'Town' },
  wiz: { title: 'Stop the wizard', boss: true },
  e1: { who: 'thistle', piece: 'Elf', title: 'A present for the fairies', to: 'lumi', give: { letter: 1 }, take: 'letter', coins: 40, ask: 'You want our map piece? The elves and the fairies had a silly fight, and I am sorry. Take this letter to Queen Lumi in the Fairy Grove. Then the piece is yours.', there: 'A letter from Elder Thistle? He says sorry! How lovely. We are friends again! He sent a map piece for you in the letter.' },
  f1: { who: 'lumi', piece: 'Fairy', title: 'Crystals for the queen', bring: { crystal: 3 }, coins: 50, reward: { dust: 2 }, ask: 'Our lights are going out. Bring me 3 crystals from the Monster Hollow, and you may have our map piece.', thanks: 'They shine like stars! Here is the fairy map piece, and some fairy dust.' },
  d1: { who: 'hazel', piece: 'Deer', title: 'The great feast', bring: { carrot: 3, pumpkin: 2 }, coins: 40, reward: { charm: 2 }, ask: 'We make a feast for all the animals. Please bring me 3 carrots and 2 pumpkins from the fields. Then I will give you our map piece.', thanks: 'What a feast this will be! Here is the deer map piece, and two acorn charms.' },
  g1: { who: 'grum', piece: 'Monster', title: 'Cake for a monster', bring: { cake: 1, cocoa: 1 }, coins: 40, reward: { goo: 2 }, ask: 'Nobody ever bakes for monsters. Grum is sad. If you bring Grum a cake and a hot chocolate, Grum gives you the map piece!', thanks: 'CAKE! For GRUM! You are my best friend. Here is the monster map piece!' },
  t1: { who: 'wren', title: 'Apples for a pie', bring: { apple: 3 }, coins: 20, reward: { cake: 1 }, ask: 'Would you like some cake, dear? Bring me 3 apples and I will bake for you.', thanks: 'Lovely red apples! Here is your cake, dear.' },
  t2: { who: 'pip', title: 'The lost kite', find: ['kite', 'woods', 1330, 96], coins: 25, ask: 'My kite flew away! I think it is in the Elf Woods, on a big mushroom. Can you get it?', thanks: 'My kite! You are the best!' },
  t3: { who: 'bea', title: 'A letter for Moss', to: 'moss', give: { letter: 1 }, take: 'letter', coins: 25, ask: 'I have a friend in the Elf Woods. She is called Moss. Can you take her this letter?', there: 'A letter from Bea! She wants to have a picnic. Thank you!' },
  t4: { who: 'finch', title: 'Night guard', beat: 8, coins: 60, ask: 'You look brave! Can you beat 8 zombies? They come out at night. I will pay you well.', thanks: 'Eight zombies! I slept like a baby. Here is your pay.' },
  w1: { who: 'moss', title: 'Mushroom soup', bring: { mushroom: 4 }, coins: 20, reward: { elfbread: 2 }, ask: 'I am making soup for all the elves. Can you find 4 mushrooms in the woods?', thanks: 'Perfect! Have some elf bread.' },
  w2: { who: 'rowan', title: 'A strong new door', bring: { wood: 4, nails: 4 }, coins: 35, reward: { rope: 1 }, ask: 'A zombie bit my door! Can you bring me 4 wood and 4 nails? You can buy nails at the tool shop in the town.', thanks: 'Now no zombie gets in. Take this elf rope.' },
  f2: { who: 'tansy', title: 'The lost wand', find: ['wand', 'grove', 3970, 260], coins: 30, reward: { dust: 1 }, ask: 'I dropped my wand on the tallest mushroom, at the far end of the grove. Can you climb up?', thanks: 'My wand! Now I can do magic again. Swish!' },
  d2: { who: 'bramble', title: 'Guard the pumpkins', beat: 10, coins: 70, ask: 'Zombies stamp on my pumpkins every night. Beat 10 of them, please!', thanks: 'My pumpkins are safe! Thank you, brave one.' },
  d3: { who: 'hop', title: 'The lost baby bunny', find: ['baby', 'hollow', 2120, 0], coins: 40, reward: { honey: 1 }, ask: 'Oh no! My smallest baby hopped away. I think he went to the Monster Hollow. Please bring him home!', thanks: 'My little baby! Thank you, thank you! Have some honey.' },
  b1: { who: 'coral', title: 'Mend the boat', bring: { wood: 5, rope: 1 }, coins: 45, reward: { shell: 3 }, ask: 'My boat has a hole in it. I need 5 wood and 1 elf rope. The elves sell rope in the woods.', thanks: 'She floats! Thank you, sailor.' },
  soup: { title: 'Midnight Soup', coins: 150 }, // js/soup.js
  g2: { who: 'blip', title: 'Shells for Blip', bring: { shell: 3 }, coins: 25, reward: { goo: 1 }, ask: 'Blip has never seen the sea. Can you bring Blip 3 shells?', thanks: 'Blip can hear the sea! Swoosh! Here is some goo.' },
};
const PIECES = ['e1', 'f1', 'd1', 'g1', 'lost'], MAIN = ['m1', 'm2', 'e1', 'f1', 'd1', 'g1', 'lost', 'wiz'];
const active = id => G.q[id]?.s === 1, done = id => G.q[id]?.s === 2, pieces = () => PIECES.filter(done).length, has = (k, n = 1) => (G.bag[k] || 0) >= n, lacks = need => Object.keys(need).find(k => !has(k, need[k]));
const isReady = id => { const q = QUESTS[id]; if (!active(id)) return false; return q.bring ? !lacks(q.bring) : q.beat ? G.q[id].n >= q.beat : q.find ? has(q.find[0]) : q.mend ? !G.broken.includes(q.mend) : q.pieces ? pieces() >= 5 : false; };
const waiting = n => Object.keys(QUESTS).find(id => (QUESTS[id].to === n.id && active(id)) || (QUESTS[id].who === n.id && isReady(id))) || (soupFriend(n) ? 'soup' : undefined); // you have something for this person
// One mission at a time in each place. The mayor's two come first, and the next one opens when the last one there is done. The long ones (map pieces, lost people, wizard) run beside the others.
const LONG = ['m2', 'lost', 'wiz', 'soup'], homeOf = id => folkOf(QUESTS[id].who)?.area;
function nextIn(area) {
  if (!done('m1')) return area === 'town' && !G.q.m1 ? 'm1' : ''; if (!G.q.m2) return area === 'town' ? 'm2' : '';
  const list = Object.keys(QUESTS).filter(id => !LONG.includes(id) && homeOf(id) === area); return list.some(active) ? '' : list.find(id => !G.q[id]) || '';
}
const allNext = () => Object.keys(AREAS).map(nextIn).filter(Boolean), offered = n => { const id = nextIn(n.area); return id && QUESTS[id].who === n.id ? id : ''; };
function addItem(k, n = 1, x, y) { G.bag[k] = (G.bag[k] || 0) + n; if (x !== undefined) { word(x, y - 40, `+${many(k, n)}`, '#fff'); burst(x, y - 20, 12, GOLD, 200); } sfx.coin(); }
function useItems(need) { for (const k in need) { G.bag[k] -= need[k]; if (!G.bag[k]) delete G.bag[k]; } }
function accept(id, quiet) { if (G.q[id]) return; G.q[id] = { s: 1, n: 0 }; const q = QUESTS[id]; for (const k in q.give || {}) G.bag[k] = (G.bag[k] || 0) + q.give[k]; if (id === 'm2') G.q.lost ??= { s: 1, n: 0 }; G.track = id === 'm2' ? nextMain() : id; if (!quiet) { share({ k: 'q', id, s: 1 }); sfx.save(); toast(`New mission: ${q.title}!`, 4); } if (pieces() >= 5) checkPieces(); store(); }
function finish(id, quiet) {
  if (done(id)) return; const q = QUESTS[id], h = G.hero; G.q[id] = { s: 2, n: 0 }; if (q.bring && !quiet) useItems(q.bring); for (const k of [q.find?.[0], q.take]) if (k && has(k)) useItems({ [k]: 1 });
  G.coins += q.coins || 0; for (const k in q.reward || {}) G.bag[k] = (G.bag[k] || 0) + q.reward[k]; sfx.happy(); flash = .25; burst(h.x, h.y - 60, 40, PARTY, 420); word(h.x, h.y - 150, 'Well done!', '#fff'); if (!quiet) share({ k: 'q', id, s: 2 });
  toast(`Mission done: ${q.title}!${q.coins ? ` You got ${q.coins} coins.` : ''}${q.piece ? ` You have ${pieces()} of 5 map pieces!` : ''}`, 6); if (G.track === id || !G.track) G.track = nextMain(); if (q.piece) checkPieces();
  const place = q.who && id !== 'm1' && homeOf(id), next = place && G.q.m2 && nextIn(place); if (next) toast(`New! ${folkOf(QUESTS[next].who).name} needs your help. Go to: ${AREAS[place].name}.`, 7); store();
}
function checkPieces() { if (pieces() < 5 || !active('m2')) return; finish('m2', true); G.q.wiz = { s: 1, n: 0 }; G.track = 'wiz'; toast('The map is complete! Now you can go to the Wizard Mountain. Look for a signpost.', 9); }
function nextMain() { return MAIN.find(id => !done(id) && !(id === 'm2' && active('m2')) && !(id === 'wiz' && !active('wiz')) && !(PIECES.includes(id) && id !== 'lost' && !active('m2') && !G.q[id])) || Object.keys(G.q).find(active) || allNext()[0] || ''; }
// Where a mission sends you next: { area, x, name }.
function source(k) {
  const near = a => { const t = k === 'wood' ? a.trees.map((x, i) => [x, `t${i}`]) : a.picks.map((p, i) => [p[1], i, p[0]]).filter(p => p[2] === k); return t.filter(p => !(G.got[a.id] || []).includes(p[1])).sort((p, q) => abs(p[0] - G.hero.x) - abs(q[0] - G.hero.x))[0]; };
  const here = near(AREAS[AREA]); if (here) return { area: AREA, x: here[0], name: itemName(k) }; const src = ITEMS[k]?.[2], shop = src && SHOPS[src] ? src : Object.keys(SHOPS).find(s => SHOPS[s].sells[k]);
  if (src && AREAS[src]) { const t = near(AREAS[src]); if (t) return { area: src, x: t[0], name: itemName(k) }; } if (k === 'apple') return { area: 'meadow', x: 560, name: 'Apples' }; return shop ? { area: HOMES[shop].area, x: HOMES[shop].x, name: SHOPS[shop].name, shop } : null;
}
function questSpot(id) {
  const q = QUESTS[id], person = n => ({ area: n.area, x: (f => (f ? (f.in ? f.door : f.x) : n.x))(G.folk.find(f => f.n === n)), name: n.name }); if (!q) return null;
  if (id === 'soup') return active(id) ? soupSpot() : null; if (id === 'wiz') return { area: 'mountain', x: 2500, name: 'The wizard' }; if (q.lost) { const p = G.people.filter(p => p.state === 'hiding').sort((a, b) => (b.area === AREA) - (a.area === AREA) || (a.area === b.area ? abs(a.x - G.hero.x) - abs(b.x - G.hero.x) : 0))[0]; return p ? { area: p.area, x: p.x, name: p.name } : null; }
  if (!G.q[id] || isReady(id)) return person(folkOf(q.who)); if (q.to) return person(folkOf(q.to)); if (q.bring) return source(lacks(q.bring)); if (q.find) return { area: q.find[1], x: q.find[2], name: itemName(q.find[0]) };
  if (q.mend) { const k = lacks(MEND); return k ? source(k) : { area: HOMES[q.mend].area, x: HOMES[q.mend].x, name: 'Broken house' }; }
  if (q.beat) { const z = G.zombies.filter(z => z.state !== 'ko').sort((a, b) => abs(a.x - G.hero.x) - abs(b.x - G.hero.x))[0]; return z ? { area: AREA, x: z.x, name: 'Zombies' } : null; } return null;
}
function questText(id) {
  const q = QUESTS[id], g = G.q[id]; if (!q) return ['Explore the magical world!', 1]; if (id === 'soup') return soupText(); if (!g) return [`Talk to <b>${folkOf(q.who).name}</b>`, 0]; if (isReady(id) && q.who) return [`Go back to <b>${folkOf(q.who).name}</b>`, 1];
  if (q.lost) return [`People found: <b>${following().length} of 10</b>`, following().length / 10]; if (q.pieces) return [`Map pieces: <b>${pieces()} of 5</b>`, pieces() / 5]; if (q.beat) return [phase() === 'day' && !G.zombies.some(z => z.state !== 'ko') ? `Zombies come at night: <b>${g.n} of ${q.beat}</b>` : `Zombies beaten: <b>${g.n} of ${q.beat}</b>`, g.n / q.beat];
  if (q.bring) { const k = lacks(q.bring); return [`${itemName(k)}: <b>${G.bag[k] || 0} of ${q.bring[k]}</b>`, Object.keys(q.bring).filter(k => has(k, q.bring[k])).length / Object.keys(q.bring).length]; } if (q.mend) { const k = lacks(MEND); return k ? [`${itemName(k)}: <b>${G.bag[k] || 0} of ${MEND[k]}</b>`, .3] : ['Mend the broken house', .7]; }
  return [q.to ? `Go to <b>${folkOf(q.to).name}</b>` : q.find ? `Find: <b>${itemName(q.find[0])}</b>` : q.title, .3];
}

/* ---------- day and night ---------- */
const DAY_T = 240, DUSK_T = 60, NIGHT_T = 120, FULL_T = DAY_T + DUSK_T + NIGHT_T, MEND = { hammer: 1, wood: 3, nails: 2 };
const phase = () => (G.clock < DAY_T ? 'day' : G.clock < DAY_T + DUSK_T ? 'dusk' : 'night'), frozen = () => ['look', 'fight', 'run'].includes(G.step) || G.scene || G.cine || G.boss;
const shut = id => SHOPS[id].folk !== 'monster' && G.clock > DAY_T + 14 + Object.keys(SHOPS).indexOf(id) * 5;
function clockDawn() { const c = G.clock, mix = (a, b, k) => a + (b - a) * clamp(k); return c < 24 ? mix(.52, .8, c / 24) : c < 190 ? .8 : c < DAY_T ? mix(.8, .6, (c - 190) / 50) : c < DAY_T + DUSK_T ? mix(.6, .36, (c - DAY_T) / DUSK_T) : c < FULL_T - 16 ? mix(.36, 0, (c - DAY_T - DUSK_T) / 14) : mix(0, .52, (c - FULL_T + 16) / 16); }
const clockText = () => { const p = phase(), left = Math.ceil((p === 'night' ? FULL_T : DAY_T + DUSK_T) - G.clock), t = `${floor(left / 60)}:${String(left % 60).padStart(2, '0')}`; return frozen() ? `Day ${G.day}` : `${p === 'night' ? 'Morning in' : 'Nightfall in'} <b>${t}</b>`; };
function makeJobs(day) { const r = rng(day * 13 + 5), kinds = ['wood', 'berries', 'mushroom', 'apple', 'carrot', 'shell', 'pumpkin', 'crystal']; return Array.from({ length: 3 }, () => { const k = kinds.splice(floor(r() * kinds.length), 1)[0], n = k === 'crystal' ? 2 : 3 + floor(r() * 3); return { k, n, pay: Math.round(n * (itemValue(k) || 2) * 2.2) + 10 }; }); }
function newDay() {
  const bad = nightOver();
  G.day++; G.clock = 0; G.got = {}; G.stock = {}; G.jobs = makeJobs(G.day); G.spawned = 0; G.petE.hp = PET_LIVES; G.hero.ar = maxShield(); if (G.step !== 'fight') { for (const z of G.zombies) if (z.night && z.state !== 'ko') burst(z.x, z.y - 40, 16, ['#b8ffd0', '#9fd8ff', '#ffe27a'], 200, true, -260); G.zombies = G.zombies.filter(z => !z.night || z.state === 'ko'); if (!G.zombies.length) dayFoes(); }
  for (const f of G.folk) if (f.in) { f.in = false; f.x = f.door; } toast(`Good morning! It is day ${G.day}. ${bad ? hurtText() : 'Everything has grown back.'}`, bad ? 8 : 5); if (bad) setTimeout(() => { if (mode === 'play' && !G.guard.shutters) once('guard', 'Shutters, a strong door and a fence protect your house at night. Press Q.', 7); }, 8500); tune([523, 659, 784, 1047], .14, .05); store();
}
function sleepNow(from) { if (!from) share({ k: 'sleep' }); G.clock = FULL_T; G.hero.hp = maxHp(); flash = 1; dawn = .3; tune([523, 440, 392, 330, 262], .22, .05, 'sine'); newDay(); if (strength() < 50) { G.hero.hp = max(3, maxHp() - 2); toast('Brrr! Cold wind came in through the holes. Mend your house, and you will sleep better.', 7); } }
function nightfall() { toast('It is night! The zombies are here, and they want to break your house. Fight them, or go home and sleep.', 6); beep(110, 70, 1.2, 'sawtooth', .06); beep(165, 90, 1.4, 'sine', .07, .2); }
function dusk() {
  toast('It is getting dark. The villagers are scared, and the shops are shutting!', 6); for (let i = 0; i < 4; i++) beep(660, 640, .9, 'sine', .06, i * .7);
  if (done('m1')) { const r = rng(G.day * 7 + 1), list = ['h1', 'h2', 'h3', 'h4'].filter(h => !G.broken.includes(h)); for (let i = 0; i < 2 && list.length > 1; i++) G.broken.push(list.splice(floor(r() * list.length), 1)[0]); if (G.broken.length) setTimeout(() => { if (mode === 'play') once(`mend${G.day}`, 'Some houses in the town have broken doors. Mend them before night, and get 20 coins for each!', 7); }, 5000); }
}
const slave = () => net.guest && mateHere(), mateHere = () => !!mate && mate.area === G.area && !mate.run && !G.run; // the host decides about the zombies when both of you are in one place
let zid = 1000;
function spawnZombie(x, kind, more) { const z = makeZombie({ x, kind }, zid++ + (net.guest ? 1e6 : 0)); Object.assign(z, more); G.zombies.push(z); return z; }
function dayFoes() { const a = AREAS[G.area]; if (!a.foes || G.step === 'fight' || G.run || slave()) return; a.foes.forEach((x, i) => spawnZombie(x, ['blob', 'bat', 'furry', 'blob'][i])); if (G.area === 'mountain' && active('wiz')) { const w = spawnZombie(2500, 'wizard'); w.face = -1; } }
function nightSpawn(dt) {
  if (phase() !== 'night' || slave() || G.boss || G.step === 'fight' || G.clock > FULL_T - 14) return; const live = G.zombies.filter(z => z.night && z.state !== 'ko').length; G.spawnT = (G.spawnT || 0) - dt; if (G.spawnT > 0 || live >= min(9, 3 + G.day) || (G.spawned || 0) >= min(40, 12 + G.day * 3)) return;
  G.spawnT = 2.4; const h = G.inside && mateHere() && !mate.inside ? mate.hero : G.hero, lo = AREAS[G.area].safe || 60, hi = min(WORLD - 60, SEA0 - 200), side = Math.random() < .5 ? -1 : 1, x = [side, -side].map(s => (G.inside ? 1500 + Math.random() * 1500 : h.x + s * (720 + Math.random() * 260))).find(x => x > lo && x < hi); if (x === undefined) return;
  G.spawned = (G.spawned || 0) + 1; const r = Math.random(), z = spawnZombie(x, G.chapter === 2 && r < .3 ? from(['blob', 'furry', 'bat'], Math.random) : r < .42 ? 'big' : r < .62 ? 'quick' : 'plain', { night: true }); burst(x, -10, 16, ['#8fae7a', '#6a5a8a'], 200, false);
}

/* ---------- moving about the world ---------- */
const spot0 = f => ({ n: f, x: f.x, face: -1, ph: f.x, sp: 0, in: false, door: f.home ? HOMES[f.home].x : f.x, wait: Math.random() * 3, to: f.x });
function placeFolk() { G.folk = FOLK.filter(f => f.area === G.area && (!f.when || f.when())).map(spot0); const p = phase(); if (p === 'night' || G.step === 'fight') for (const f of G.folk) if (!f.n.look.mon && f.n.home) f.in = true; }
function enterArea(id, x) {
  G.area = id; setArea(id); G.inside = false; G.boss = null; G.zombies = []; G.spawnT = 2; placeFolk(); if (G.step === 'fight' && id === 'town') G.zombies = FOES2.map(makeZombie).filter(z => !G.beaten.includes(z.id)); else dayFoes(); moveTo(x ?? AREAS[id].start); G.hero.face = 1;
  for (const p of G.people) if (p.state === 'follow') { p.x = G.hero.x; p.y = 0; if (id === 'town') { p.state = 'home'; once(`home${p.id}`, `${p.name} is safe in the town again! ${p.name} waits in your house.`, 5); } }
  store();
}
function travel(to) {
  if (to === G.area) return toast('You are here already!', 3); if (G.step === 'fight' || G.step === 'look') return toast('You cannot leave now. Save the town first!', 4);
  if (to === 'mountain' && !G.q.wiz) return toast(`The way to the mountain is hidden. You need all 5 map pieces. You have ${pieces()}.`, 5); setMode('play'); startRun(true, to);
}
function rescue(p, by) {
  p.by = by; p.state = 'follow'; p.sp = 0; G.coins += 10; flash = .25; sfx.happy(); word(p.x, p.y - 125, 'Thank you!', '#fff'); burst(p.x, p.y - 50, 50, PARTY, 420); const m = following().length; if (p.area !== G.area) p.state = 'home';
  if (m === 10) { for (const q of G.people) q.state = 'home'; enterArea('town', HOME); win(); } else toast(`${by ? `${mate.name} found` : 'You found'} ${p.name}! ${10 - m} to go.`, 5);
}
function updateFolk(dt) {
  const p = phase(), scared = p !== 'day' || G.step === 'fight', h = G.hero;
  for (const f of G.folk) {
    if (f.in) continue; const hide = scared && !f.n.look.mon && f.n.home && (G.clock > DAY_T + 6 + f.n.x % 7 * 3 || G.step === 'fight'), stay = f.n.home && G.broken.includes(f.n.home) && p === 'dusk'; f.scared = scared && !f.n.look.mon && !!f.n.home;
    if (!hide && abs(h.x - f.x) < 90) { f.sp = 0; f.face = Math.sign(h.x - f.x) || 1; continue; } // stops to look at you
    if ((f.wait -= dt) < 0) { f.wait = 2 + Math.random() * 4; f.to = f.n.x + (Math.random() - .5) * 150; } const to = hide ? f.door + (stay ? 80 : 0) : f.to, d = to - f.x, v = hide ? 190 : 46, s = min(abs(d), v * dt); f.x += Math.sign(d) * s; f.sp = s / dt; f.ph += s * .06; if (s > .05) f.face = Math.sign(d); if (hide && !stay && abs(d) < 5) { f.in = true; beep(160, 90, .15, 'square', .03); }
  }
}
function tickClock(dt) { if (frozen() || (net.guest && mate)) return; const was = phase(); G.clock += dt; if (G.clock >= FULL_T) newDay(); else { if (was !== phase()) phase() === 'dusk' ? dusk() : nightfall(); if (phase() === 'night') wearNight((G.clock - DAY_T - DUSK_T) / NIGHT_T); } }
function updateWorld(dt) {
  const h = G.hero; tickClock(dt);
  if (!frozen()) { const was = G.food; G.food = max(0, G.food - dt * .3); if (was >= 30 && G.food < 30) toast('Your tummy rumbles. Eat something! Open your bag, or press E when you have food.', 6); if (G.food <= 0 && (G.starve = (G.starve || 0) + dt) > 14) { G.starve = 0; if (h.hp > 1) { h.hp--; sfx.hurt(); toast('You are too hungry! Find fruit, or buy a snack.', 5); } } }
  updateFolk(dt); nightSpawn(dt); updateBolts(dt); if (G.inside) return; const got = G.got[G.area] ||= [], a = AREAS[G.area];
  a.picks.forEach(([k, x, y], i) => { if (!got.includes(i) && abs(h.x - x) < 38 && h.y - 88 < -y + 6 && h.y > -y - 46) { got.push(i); addItem(k, 1, x, -y); once('pick', 'You found something! It goes into your bag.', 5); } });
  for (const id in QUESTS) { const f = QUESTS[id].find; if (f && active(id) && f[1] === G.area && !has(f[0]) && abs(h.x - f[2]) < 50 && abs(h.y + f[3]) < 70) { addItem(f[0], 1, f[2], -f[3]); G.track = id; share({ k: 'found', id }); toast(`You found it! Take it back to ${folkOf(QUESTS[id].who).name}.`, 5); store(); } }
  if (G.after > 0 && (G.after -= dt) <= 0) wizardSorry();
}
function chop(i, x) { const h = G.hero; h.atk = 1; h.cd = .34; h.face = Math.sign(x - h.x) || 1; const t = G.chop?.i === i && G.chop.a === G.area ? G.chop : (G.chop = { i, a: G.area, n: 0 }); t.n += has('axe') ? 2 : 1; t.t = .3; sfx.hit(); G.shake = 3; burst(x, -60, 8, ['#c98f58', '#6fae55', '#e8c49a'], 220, false); if (t.n >= 4) { G.got[G.area].push(`t${i}`); G.chop = null; beep(140, 50, .5, 'sawtooth', .07); burst(x, -140, 34, ['#4fae62', '#7ac46a', '#c98f58'], 380, false); addItem('wood', has('axe') ? 4 : 3, x, -30); } }
const treeNear = r => { const got = G.got[G.area] || [], h = G.hero, i = AREAS[G.area].trees.findIndex((x, i) => abs(x - h.x) < r && !got.includes(`t${i}`)); return i; };
function mendHouse(id, by) { G.broken = G.broken.filter(b => b !== id); const x = HOMES[id].x; if (HOMES[id].area === G.area) { burst(x, -70, 50, [...GOLD, '#c98f58'], 380); sfx.build(); G.shake = 5; } if (by) return; useItems({ wood: MEND.wood, nails: MEND.nails }); share({ k: 'mend', id }); if (!(active('m1') && id === 'h1')) { G.coins += 20; toast('All mended! You got 20 coins.', 4); } else toast('All mended! Go and tell Mayor Maple.', 5); store(); }
// What the E key does out in the world: the nearest thing wins.
function worldAct() {
  const h = G.hero, a = AREAS[G.area], list = [], add = (x, r, label, run, bias = 0) => { const d = abs(h.x - x); if (d < r) list.push([d + bias, { label, run }]); }; if (h.y < 0) return null;
  for (const f of G.folk) if (!f.in) add(f.x, 62, `Talk to ${f.n.name}`, () => talk(f.n), -30); else if (waiting(f.n)) add(f.door, 80, `Knock: ${f.n.name}`, () => { beep(190, 120, .09, 'square', .05); beep(190, 120, .09, 'square', .05, .16); talk(f.n); }, -30); // people who hide still open the door for a finished mission
  for (const o of a.homes) { if (G.broken.includes(o.id)) { const k = lacks(MEND); add(o.x, 90, k ? 'Look at the broken house' : 'Mend the house', k ? () => toast(`To mend it you need a hammer, 3 wood and 2 nails. You still need: ${itemName(k).toLowerCase()}.`, 6) : () => mendHouse(o.id), -20); } if (SHOPS[o.id]) add(o.x, 60, shut(o.id) ? `${SHOPS[o.id].name}: closed` : `Go into the ${SHOPS[o.id].name.toLowerCase()}`, shut(o.id) ? () => toast('The shop is shut for the night. Come back in the morning.', 4) : () => goShop(o.id)); }
  for (const x of a.signs) add(x, 80, 'Look at the map and go', () => openMap(true)); if (a.board) add(a.board, 80, 'Look for a job', () => openShop('board')); a.trees.forEach((x, i) => { if (!(G.got[G.area] || []).includes(`t${i}`)) add(x, 60, 'Chop wood', () => chop(i, x)); });
  if (G.area === 'town') { add(HOME, 50, 'Go inside', () => goIn()); if (G.wear) add(fixX(), 60, 'Mend your house', mendAct); if (phase() === 'day' || G.step === 'feed') add(MARKET, 100, 'Buy food', () => openShop('food')); }
  const s = soupAct(); if (s) return s; list.sort((p, q) => p[0] - q[0]); if (list.length) return list[0][1]; const k = bestFood(); if (G.food < 35 && k) return { label: `Eat ${itemName(k).toLowerCase()}`, run: () => eatItem(k) }; return petNews() ? { label: `Read the book of your ${petName()}`, run: readNote } : null;
}
const bestFood = () => Object.keys(FOODS).filter(k => has(k) && FOODS[k].bit === 1 && !Object.keys(G.q).some(id => active(id) && QUESTS[id].bring?.[k])).sort((a, b) => FOODS[a].fill - FOODS[b].fill)[0];
function eatItem(k) { if (!has(k)) return; useItems({ [k]: 1 }); G.food = min(100, G.food + FOODS[k].fill); G.starve = 0; if (G.hero.hp < maxHp()) G.hero.hp++; if (G.inside === 'home' && G.step === 'feed') { G.ate |= FOODS[k].bit; checkFed(); } munch(G.hero, [k]); word(G.hero.x, G.hero.y - 118, 'Yum!'); }

/* ---------- talking to people ---------- */
let chatOptions = [];
function chat(who, look, text, options) {
  setMode('chat'); $('chatName').textContent = who; $('chatText').textContent = text; const c = $('chatFace').getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 220, 220); c.setTransform(3, 0, 0, 3, 104, look.mon ? 262 : 312); if (look.mon) { c.scale(.82, .82); drawFriendly(c, look, 0, 0); } else if (look.pet) { c.translate(-6, -14); c.scale(.92, .92); drawPet(c, look.pet, 0, false, 'happy', 0, 1); c.translate(14, -8); drawBook(c); } else drawPerson(c, look, { ...idlePose(1), mood: 'happy' });
  chatOptions = options; $('chatRow').replaceChildren(...options.map(([label, f], i) => { const b = document.createElement('button'); b.className = i ? '' : 'big'; b.textContent = label; b.onclick = () => pickChat(i); return b; })); speak(text);
}
function pickChat(i) { const o = chatOptions[i]; if (!o || mode !== 'chat') return; if (canTalk) speechSynthesis.cancel(); setMode('play'); o[1]?.(); }
function talk(n) {
  if (soupTalk(n)) return; const say = (text, options) => chat(n.name, n.look, text, options || [['Bye!']]);
  const post = Object.keys(QUESTS).find(id => QUESTS[id].to === n.id && active(id)); if (post) return say(QUESTS[post].there, [['Hooray!', () => finish(post)]]);
  const ready = Object.keys(QUESTS).find(id => QUESTS[id].who === n.id && isReady(id)); if (ready) return say(QUESTS[ready].thanks, [['Hooray!', () => { finish(ready); if (ready === 'm1') talk(n); }]]);
  const next = offered(n); if (next) return say(QUESTS[next].ask, [['Yes, I will help!', () => accept(next)], ['Not now']]);
  const busy = Object.keys(QUESTS).find(id => QUESTS[id].who === n.id && active(id) && !QUESTS[id].pieces); if (busy) { const s = questSpot(busy); return say(`Thank you for helping me! ${s && s.name !== n.name ? `Next, look for: ${s.name.toLowerCase()}${s.area !== G.area ? `, in ${AREAS[s.area].name}` : ''}.` : 'Come back when it is done.'}`, [['Show me the way', () => { G.track = busy; }], ['Bye!']]); }
  G.chatN = (G.chatN || 0) + 1; if (n.id === 'mayor' && active('m2')) return say(`You have ${pieces()} of 5 map pieces. ${pieces() < 5 ? 'Ask the elves, the fairies, the deer people and the good monsters. And find our lost people!' : ''}`); say(n.lines[G.chatN % n.lines.length]);
}

/* ---------- inside the shops ---------- */
function goShop(id) { G.inside = id; moveTo(SHOP_DOOR + 60); G.hero.face = 1; if (!G.told[`in${id}`]) once(`in${id}`, `Welcome! Go to the counter to buy, swap and sell.`, 4); }
function shopAct() { const h = G.hero, s = SHOPS[G.inside]; return abs(h.x - SHOP_DOOR) < 50 ? { label: 'Go outside', run: goOut } : abs(h.x - COUNTER) < 170 ? { label: `Talk to ${s.keeper[0]}`, run: () => openShop(G.inside) } : null; }
function openShop(kind) {
  const again = mode === 'shop' && openShop.kind === kind, list = $('shopList'), at = list.parentNode.scrollTop; openShop.kind = kind; setMode('shop'); const s = SHOPS[kind]; $('shopName').textContent = s ? s.name : { up: 'Upgrades', buy: 'Shop', food: 'Market', bag: 'My bag', quests: 'My missions', board: 'Jobs for today' }[kind]; $('shopCoins').textContent = `${Math.floor(G.coins)} coins`; list.innerHTML = '';
  const head = text => { const e = document.createElement('h3'); e.className = 'head'; e.textContent = text; list.append(e); };
  const card = (title, text, cost, off, act, label) => {
    const d = document.createElement('div'); d.className = 'card'; d.innerHTML = '<canvas width="176" height="132"></canvas><h3></h3><p></p>'; d.children[1].textContent = title; d.children[2].textContent = text;
    if (act || off) { const b = document.createElement('button'); b.textContent = off || label || (cost ? `${cost} coins` : 'Free'); b.disabled = !!off && off !== 'Use this' || (!off && G.coins < cost); b.onclick = () => { if (!off) G.coins -= cost; act?.(); sfx.happy(); if (mode === 'shop') openShop(kind); }; d.append(b); } list.append(d); const c = d.firstChild.getContext('2d'); c.scale(2, 2); c.translate(44, 33); return c;
  };
  const thing = (k, ...rest) => { const c = card(itemName(k), ...rest); c.scale(1.35, 1.35); drawItem(c, k); }, stock = k => 6 - (G.stock[kind + k] || 0), left = (k, d) => { G.stock[kind + k] = (G.stock[kind + k] || 0) + d; };
  if (s) {
    head('Buy'); for (const k in s.sells) { const tool = k === 'hammer' || k === 'axe', own = tool && has(k); thing(k, own ? 'You have one.' : tool ? (k === 'axe' ? 'You chop trees faster, and get more wood.' : 'You need it to mend houses.') : `You have ${G.bag[k] || 0}.${FOODS[k] ? ' You can eat it.' : ''}`, s.sells[k], own ? 'You have it' : !tool && stock(k) < 1 ? 'Sold out today' : '', () => { G.bag[k] = (G.bag[k] || 0) + 1; left(k, 1); }); } if (s.gear) gearCards(card, head);
    head('Swap'); for (const [a, n, b, m] of s.swaps) { const key = `>${a}`, c = card(`${many(a, n)} for ${many(b, m)}`, `You have ${G.bag[a] || 0} of ${n}.`, 0, !has(a, n) ? 'Not enough' : stock(key) < 1 ? 'No more today' : '', () => { useItems({ [a]: n }); G.bag[b] = (G.bag[b] || 0) + m; left(key, 2); }, 'Swap'); c.save(); c.translate(-20, 0); drawItem(c, a); c.translate(42, 0); drawItem(c, b); c.restore(); }
    const mine = Object.keys(G.bag).filter(k => has(k) && canSell(k)).sort((a, b) => s.likes.includes(b) - s.likes.includes(a)); head(mine.length ? 'Sell' : 'You have nothing to sell yet'); for (const k of mine) thing(k, `${s.likes.includes(k) ? `${s.keeper[0]} loves this! ` : ''}You have ${G.bag[k]}.`, 0, '', () => { useItems({ [k]: 1 }); G.coins += pays(kind, k); }, `Sell for ${pays(kind, k)}`);
  } else if (kind === 'bag') {
    const keys = Object.keys(G.bag).filter(k => has(k)); if (!keys.length) head('Your bag is empty. Look for berries, apples and mushrooms!'); for (const k of keys.sort((a, b) => !!FOODS[b] - !!FOODS[a])) { const f = FOODS[k]; thing(k, `You have ${G.bag[k]}.${canSell(k) && !f ? ' You can sell or swap it.' : ''}`, 0, '', f ? () => { eatItem(k); G.hero.eat = null; } : null, 'Eat it'); }
  } else if (kind === 'quests') {
    const on = Object.keys(G.q).filter(active), fin = Object.keys(G.q).filter(done).length; head(`${fin} mission${fin === 1 ? '' : 's'} done. Map pieces: ${pieces()} of 5.`); 
    for (const id of on) { const q = QUESTS[id], c = card(q.title, id === 'soup' ? `${questText(id)[0].replace(/<[^>]*>/g, '')}. ${soupList()}` : questText(id)[0].replace(/<[^>]*>/g, ''), 0, G.track === id ? 'The arrow shows this' : '', () => { G.track = id; }, 'Show me the way'); const n = q.who && folkOf(q.who); if (n) { c.scale(.62, .62); c.translate(0, 52); n.look.mon ? drawFriendly(c, n.look, 0, 0) : drawPerson(c, n.look, idlePose(0)); } else if (id === 'soup') { c.translate(0, 30); drawPot(c, 1, false); } else drawItem(c, 'piece'); }
    if (petNews()) { head('Your pet has an idea'); const c = card('Midnight Soup', `Your ${petName()} wrote something in its little book.`, 0, '', readNote, 'Read it'); c.scale(1.7, 1.7); drawBook(c); }
    const fresh = allNext(); if (fresh.length) head('Who needs help'); for (const id of fresh) { const n = folkOf(QUESTS[id].who), c = card(n.name, `Go to: ${AREAS[n.area].name}`, 0, G.track === id ? 'The arrow shows this' : '', () => { G.track = id; }, 'Show me the way'); c.scale(.62, .62); c.translate(0, 52); n.look.mon ? drawFriendly(c, n.look, 0, 0) : drawPerson(c, n.look, idlePose(0)); }
  } else if (kind === 'board') {
    const now = G.jobs.findIndex(j => !j.done); head(now < 0 ? 'All jobs are done. Come back tomorrow!' : `Job ${now + 1} of ${G.jobs.length}`); G.jobs.filter((j, i) => j.done || i === now).forEach(j => thing(j.k, j.done ? 'Thank you!' : `Bring ${many(j.k, j.n)}. You have ${G.bag[j.k] || 0}.`, 0, j.done ? 'Done today' : has(j.k, j.n) ? '' : `Pays ${j.pay} coins`, () => { useItems({ [j.k]: j.n }); j.done = true; G.coins += j.pay; }, `Give, and get ${j.pay} coins`));
  } else if (kind === 'food') {
    const f = stillToBuy(1), d = stillToBuy(2), all = f * 6 + d * 4; if (G.step === 'feed') { const c = card('Party basket', f + d ? `Everything you still need: ${f} food and ${d} drinks.` : 'You have enough for everyone.', all, !(f + d) ? 'Your bag is full' : '', () => { G.bag.pizza = (G.bag.pizza || 0) + f; G.bag.juice = (G.bag.juice || 0) + d; }); c.save(); c.translate(-16, -6); drawFood(c, 'pizza'); c.translate(32, 0); drawFood(c, 'juice'); c.restore(); rr(c, -34, 6, 68, 22, 6); paint(c, '#c98a55', -34, 6, 68, 22); }
    for (const k of FOOD_KEYS) thing(k, `${FOODS[k].bit === 1 ? 'Food' : 'Drink'}. You have ${G.bag[k] || 0}.`, price(k), (G.bag[k] || 0) > 98 ? 'Your bag is full' : '', () => { G.bag[k] = (G.bag[k] || 0) + 1; });
  } else if (kind === 'buy') gearCards(card, head); else upgradeCards(card, head);
  list.parentNode.scrollTop = again ? at : 0;
}

/* ---------- the map ---------- */
const ROADS = [['town', 'woods'], ['town', 'grove'], ['town', 'meadow'], ['town', 'hollow'], ['meadow', 'beach'], ['woods', 'mountain'], ['hollow', 'mountain'], ['woods', 'grove'], ['hollow', 'meadow'], ['grove', 'beach']];
const mapSprite = () => sprite('worldmap', 1000, 600, 0, 0, c => {
  const r = rng(5), at = id => [AREAS[id].at[0] * 10, AREAS[id].at[1] * 6]; const g = c.createLinearGradient(0, 0, 0, 600); g.addColorStop(0, '#2b6f9e'); g.addColorStop(1, '#2f9fb4'); c.fillStyle = g; c.fillRect(0, 0, 1000, 600); for (let i = 0; i < 90; i++) { const x = r() * 1000, y = r() * 600; line(c, 'rgba(220,250,255,.35)', 2.4, [[x, y], [x + 12, y - 6, x + 24, y]]); }
  const isle = (k, col) => { c.beginPath(); for (let i = 0; i <= 80; i++) { const a = i / 80 * TAU, q = k + sin(a * 5 + 1) * .035 + sin(a * 9) * .02; c.lineTo(500 + cos(a) * 455 * q, 302 + sin(a) * 285 * q); } c.closePath(); paint(c, col, 60, 20, 880, 560, 4); }; isle(1, '#f0d49a'); isle(.94, '#7cc06a');
  const blot = (id, col, w, h) => { const [x, y] = at(id); c.globalAlpha = .85; oval(c, x, y, w, h); fill(c, col); c.globalAlpha = 1; }; blot('woods', '#3f9a62', 150, 98); blot('grove', '#a58ae0', 128, 82); blot('meadow', '#c8dc6a', 138, 84); blot('hollow', '#8a84b0', 136, 82); blot('beach', '#f4dca0', 150, 50); blot('mountain', '#c4c8e8', 200, 70);
  for (const [a, b] of ROADS) { const [x, y] = at(a), [X, Y] = at(b), m = [(x + X) / 2 + (Y - y) * .12, (y + Y) / 2 - (X - x) * .12]; line(c, '#a5794e', 13, [[x, y], [...m, X, Y]]); line(c, '#f0dcb0', 8, [[x, y], [...m, X, Y]]); }
  const put = (s, x, y, k) => { c.save(); c.translate(x, y); c.scale(k, k); stamp(c, s, 0); c.restore(); }; for (let i = 0; i < 26; i++) { const [x, y] = at('woods'), a = r() * TAU, q = .45 + r() * .5; put(propSprite('pine', i % 2), x + cos(a) * 145 * q, y + 20 + sin(a) * 92 * q, .12 + r() * .04); } for (const [x, y, k] of [[-150, 10, .36], [-86, 34, .42], [96, 34, .42], [160, 12, .34]]) put(propSprite('peak', 0), at('mountain')[0] + x, at('mountain')[1] + y, k);
  for (const [id, h, k] of [['woods', 'e3', .34], ['grove', 'f1', .2], ['meadow', 'd1', .34], ['hollow', 'g1', .34], ['mountain', 'tower', .15], ['town', 'hall', .28]]) { const [x, y] = at(id); put(homeSprite(HOMES[h]), x, y + 22, k); if (id === 'town') { put(homeSprite(HOMES.h2), x - 74, y + 34, .24); put(homeSprite(HOMES.store), x + 74, y + 34, .24); } } put(propSprite('light', 0), at('beach')[0], at('beach')[1] + 14, .2);
}, 1.2);
function openMap(go) {
  setMode('map'); const box = $('mapBox'), c = $('mapPic').getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(mapSprite().cv, 0, 0, 1200, 720); for (const b of box.querySelectorAll('button')) b.remove(); $('mapHint').textContent = go ? 'Where do you want to go?' : 'To travel, go to a signpost.'; const T = questSpot(G.track);
  for (const id in AREAS) { const a = AREAS[id], b = document.createElement('button'), locked = id === 'mountain' && !G.q.wiz; b.textContent = locked ? '???' : a.name; b.style.left = `${a.at[0]}%`; b.style.top = `${min(a.at[1] + 9, 92)}%`; b.className = id === G.area ? 'here' : T?.area === id ? 'goal' : ''; if (id === G.area) b.textContent = `You: ${a.name}`; b.disabled = !go || id === G.area; b.onclick = () => { setMode('play'); travel(id); }; box.append(b); }
}

/* ---------- the wizard ---------- */
function wizardAI(z, dt) { // he floats away from you, throws magic and calls zombies
  const T = targets().sort((a, b) => abs(a.x - z.x) - abs(b.x - z.x))[0]; z.y = -34 + sin(time * 2) * 16; if (!T) return; const d = T.x - z.x;
  if (!G.boss) { if (abs(d) < 640) { G.boss = { t: 0, shot: 2.2, call: 5 }; if (!G.told.wiz) { G.told.wiz = 1; chat('Grimble the wizard', WIZ, 'WHO is in my mountain? I make the zombies! Nobody EVER invites me to a party. So nobody can have fun!', [['Stop it!']]); } } return; }
  const B = G.boss; z.face = Math.sign(d) || 1; const want = T.x - Math.sign(d) * 330, v = clamp(want - z.x, -150, 150); z.x = clamp(z.x + v * dt, 1300, WORLD - 200); z.ph += dt * 3;
  if (z.state === 'wind' && (z.t -= dt) <= 0) { z.state = 'walk'; const n = z.hp < z.max / 2 ? 3 : 2; for (let i = 0; i < n; i++) { const a = Math.atan2(T.y - 44 - z.y + 90, d) + (i - (n - 1) / 2) * .24, b = { x: z.x + z.face * 30, y: z.y - 90, vx: cos(a) * 330, vy: sin(a) * 330 }; addBolt(b); share({ k: 'bolt', ...b }); } }
  if (z.state === 'walk' && (B.shot -= dt) <= 0) { B.shot = z.hp < z.max / 2 ? 1.7 : 2.5; z.state = 'wind'; z.t = .6; beep(240, 900, .5, 'sine', .05); } if ((B.call -= dt) <= 0) { B.call = 9; if (G.zombies.filter(q => q.state !== 'ko').length < 5) for (const s of [-1, 1]) { const x = clamp(T.x + s * 420, 1000, WORLD - 80); spawnZombie(x, 'plain', { night: true }); burst(x, -40, 24, ['#8aff9a', '#b98aff'], 300); } }
}
function addBolt(b) { (G.bolts ||= []).push({ ...b, t: 3.2 }); sfx.shoot(); }
function updateBolts(dt) { const h = G.hero; if (G.bolts?.length) G.bolts = G.bolts.filter(b => { b.t -= dt; b.x += b.vx * dt; b.y += b.vy * dt; if (Math.random() < dt * 40) G.bits.push({ x: b.x, y: b.y, vx: 0, vy: 0, r: 3, col: '#8aff9a', t: .4, glow: true, grav: 0 }); if (b.y > -4) { burst(b.x, -4, 10, ['#8aff9a', '#b98aff'], 180); return false; } if (abs(b.x - h.x) < 26 && b.y < h.y + 4 && b.y > h.y - 92) { hurt(h); return false; } return b.t > 0; }); }
function wizardSorry() { G.bolts = []; G.boss = null; for (const z of G.zombies) if (z.state !== 'ko') knock(z, 1); chat('Grimble the wizard', WIZ, 'Ow! I am sorry. I was so lonely up here. Will you invite me to your party? Oh no... my GIANT monster is awake, and it does not listen to me. RUN HOME!', [['Run!', () => { finish('wiz', true); share({ k: 'giant' }); startRun(); }]]); }

/* ---------- drawing the world ---------- */
function drawFriendly(c, L, ph, t) { drawMonster(c, L.mon, L.col, ph, t); ribbon(c, L.mon === 'blob' ? 4 : 3, L.mon === 'blob' ? -74 : -90, 1.2, L.bow); }
function drawHomes(spr, vis, lamp) {
  const a = AREAS[AREA]; for (const o of a.homes) if (vis(o.x, 420)) { spr(homeSprite(o), o.x); if (playing() && G.broken.includes(o.id)) { stamp(fg, brokenSprite(), o.x); if (Math.random() < .04) burst(o.x + (Math.random() - .5) * 120, -90, 1, ['#d8cfe8'], 40, false); } }
}
function drawThings(spr, vis, orb, at) {
  drawSoup(vis, orb, at);
  const a = AREAS[AREA], got = G.got[AREA] || [], glow = .5 + .5 * sin(time * 3); for (const x of a.signs) if (vis(x)) spr(propSprite('sign'), x); if (a.board && vis(a.board)) spr(propSprite('board'), a.board);
  a.trees.forEach((x, i) => { if (!vis(x)) return; if (got.includes(`t${i}`)) return spr(propSprite('stump'), x); const c = G.chop, hit = c && c.i === i && c.a === AREA && c.t > 0 ? sin((c.t -= .016) * 60) * .03 : 0; fg.save(); fg.translate(x, 0); fg.scale(.78, .78); stamp(fg, propSprite(i % 2 ? 'oak' : 'pine', i % 3), 0, 0, 1, sin(time * .9 + x) * .012 + hit); fg.restore(); at(x + 32, -14, 1, .8, () => drawItem(fg, 'wood')); });
  a.picks.forEach(([k, x, y], i) => { if (got.includes(i) || !vis(x)) return; const hang = k === 'apple'; if (!hang && y === 0 && ['berries', 'crystal'].includes(k)) stamp(fg, propSprite(k === 'berries' ? 'bush' : 'rock', 0), x, 2, .6, 0, .6); stamp(fg, itemSprite(k), x, -y - 18 + (hang ? sin(time * 2 + x) * 2 : abs(sin(time * 2.4 + x)) * -5), .92, 0, .92); orb(gw, x, -y - 18, 40, k === 'crystal' ? '#5df2d6' : '#ffe27a', .22 + glow * .18); });
  for (const id in QUESTS) { const f = QUESTS[id].find; if (f && active(id) && f[1] === AREA && !has(f[0]) && vis(f[2])) { stamp(fg, itemSprite(f[0]), f[2], -f[3] - 22 + sin(time * 3) * 4, 1.2, 0, 1.2); orb(gw, f[2], -f[3] - 22, 70, '#ffe27a', .5 + glow * .3); } }
}
function badge(x, y, ready) { ui.save(); circ(ui, x, y, 19); paint(ui, ready ? '#7df0c0' : '#ffd45e', x - 19, y - 19, 38, 38, 3); ui.textAlign = 'center'; ui.font = '900 28px "Arial Rounded MT Bold", system-ui, sans-serif'; ui.fillStyle = '#2a1650'; ui.fillText(ready ? '★' : '!', x, y + 10); ui.restore(); }
// The lost baby bunny hops along behind whoever found it, until Mrs Hop has him back.
const kid = { x: 0, y: 0, face: 1, vy: 0 };
function updateBaby(dt) {
  const L = net.guest && mateHere() && !mate.inside ? mate.hero : G.hero, tx = L.x - L.face * 118, d = tx - kid.x; if (abs(d) > 500) { kid.x = tx; kid.y = min(0, L.y); kid.vy = 0; } else kid.x += d * min(1, dt * 5.6);
  kid.go = abs(d) > 6; if (kid.go) kid.face = Math.sign(d); if (kid.ground && !L.ground && L.vy < -200) hop(kid, L.y - L.vy * L.vy / 2 / GRAV); fall(kid, L.y, dt, G.inside);
}
function drawBaby(at, shadow) { shadow(kid.x, kid.y, 14); drawFollower(at, kid, kid.y - (kid.go && kid.ground ? abs(sin(time * 11)) * 12 : 0), .5, () => drawPet(fg, 'bunny', 0, false, 'happy')); }
function drawFolks(vis, at, shadow, orb, night) {
  for (const f of G.folk) {
    if (f.in && vis(f.door) && waiting(f.n)) badge(f.door, -190 + sin(time * 4) * 4, true); if (f.in || !vis(f.x)) continue; const L = f.n.look, k = L.small || .96, fly = L.wings ? -26 + sin(time * 2.2 + f.x) * 8 : 0, walk = f.sp > 12, t = time + f.n.x; shadow(f.x, 0, 20); const pose = f.scared && !walk ? scaredPose(t) : walk ? (L.wings ? { ...jumpPose(0), tilt: .1 } : walkPose(f.ph, f.sp > 100 ? 1.2 : .8)) : { ...idlePose(t), mood: t % 9 < 5 ? 'happy' : '', blink: t % 3.7 < .13 };
    at(f.x, fly, f.face, k, () => (L.mon ? drawFriendly(fg, L, f.ph, t) : drawPerson(fg, L, f.scared ? { ...pose, mood: 'scared' } : pose))); orb(li, f.x, -50, 130, '#ffd9a0', .4 * night); if (L.wings) orb(gw, f.x, fly - 40, 70, L.wing, .25);
    const top = fly - (L.animal === 'deer' ? 142 : L.mon ? 124 : 132) * k, ready = waiting(f.n), mark = ready ? '★' : offered(f.n) ? '!' : '';
    if (f.scared && (time + f.n.x) % 4 < 2.2) bubble(f.x, top - 4, f.n.home && G.broken.includes(f.n.home) ? 'My door is broken!' : SMALL_TALK.dusk[f.n.x % 5]); else if (!f.scared && (time * .8 + f.n.x) % 14 < 2.6 && abs(f.x - G.hero.x) > 70) bubble(f.x, top - 4, f.n.says[f.n.x % f.n.says.length]);
    else if (mark) badge(f.x, top - 6 + sin(time * 4) * 4, ready);
    if (abs(f.x - G.hero.x) < 160) { ui.save(); ui.textAlign = 'center'; ui.font = '800 14px "Arial Rounded MT Bold", system-ui, sans-serif'; ui.lineJoin = 'round'; ui.lineWidth = 4.5; ui.strokeStyle = '#2a1650'; ui.fillStyle = '#ffe9b0'; ui.strokeText(f.n.name, f.x, 22); ui.fillText(f.n.name, f.x, 22); ui.restore(); }
  }
  for (const o of AREAS[AREA].homes) if (SHOPS[o.id] && vis(o.x) && shut(o.id)) at(o.x, -44, 1, 1, () => { line(fg, '#3a2b55', 1.6, [[-20, -8], [0, -22], [20, -8]]); signBoard(fg, 'CLOSED', 0, 76); });
  for (const b of G.bolts || []) { orb(gw, b.x, b.y, 44, '#8aff9a', .9); star(fg, b.x, b.y, 12, time * 9); paint(fg, '#b98aff', b.x - 12, b.y - 12, 24, 24, 1.6); }
}
function drawShopRoom({ orb, lamp, at, shadow, L, R }) {
  const id = G.inside, s = SHOPS[id], S = shopInside(id), [name, look] = s.keeper; fg.fillStyle = '#1c1236'; fg.fillRect(L, -2400, R - L, 2090); fg.fillRect(L, 48, R - L, 1400); fg.fillRect(L, -330, max(0, -19 - L), 400); fg.fillRect(SHOP_W + 19, -330, max(0, R - SHOP_W), 400); stamp(fg, S, 0); for (const [x, y, r, col] of S.lights) { orb(li, x, y, r * 1.6, col, .22); orb(gw, x, y, r * .3, col, .2); }
  at(COUNTER, look.wings ? -30 + sin(time * 2) * 5 : -14, G.hero.x < COUNTER ? -1 : 1, look.small || 1, () => (look.mon ? drawFriendly(fg, look, 0, time) : drawPerson(fg, look, { ...idlePose(time), mood: 'happy', ...(sin(time * .8) > .5 ? { la: [2.4 + sin(time * 9) * .3, 2.8] } : {}) }))); stamp(fg, counterSprite(id), COUNTER, 4); at(COUNTER - 86, -80, 1, .8, () => drawItem(fg, Object.keys(s.sells)[0])); at(COUNTER + 90, -80, 1, .8, () => drawItem(fg, s.likes[0])); if (abs(G.hero.x - COUNTER) < 190 && time % 7 < 3.4) bubble(COUNTER, -148, `Hello! I am ${name}. I love ${many(s.likes[floor(time / 7) % s.likes.length], 2).slice(2)}!`);
  const p = G.petE; shadow(p.x, 0, 24); at(p.x, 0, p.face, .92, () => drawPet(fg, G.pet, p.ph * 3.2, p.sp > 24, '', 0, time)); if (mate && mateHere() && mate.inside === id) drawMate(at, shadow, lamp); drawHero(G.hero, G.look, at, shadow, false, false); lamp(G.hero.x, G.hero.y - 60, 200, '#ffe2b8', .3);
}
