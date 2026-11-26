'use strict';
/* ===================== CHAPTER 5 MAPS (Words on the Mountain) =====================
   Drawn from the lore and from the illustrations in illustrations/ch05-words-on-the-mountain. The chapter is one coherent map:
   every exit meets the matching edge of its neighbour on the same line (global origins, x right / y down):
                 mount (-3,-72)
                     |
     cap5 (-10,-30) - grain5 (34,-30) - build5 (74,-30)
                     |
     shore5 (0,0) - nain (46,0)
   - shore5  the lakeside road: the lake of Galilee with a pier, boats and net racks; Capernaum's white houses and the centurion's villa
             (Matthew 8:5-13); a path north into Capernaum, a road east to Nain.
   - nain    Nain on its hill (Luke 7:11-17): olive grove and a rock-tomb cliff outside, the town gate, flat-roofed white houses;
             the valley of Jezreel and Mount Tabor behind.
   - mount   the mountain (Luke 6:12-17; Matthew 5-7): grassy terraces with old olive trees, a level meadow where the crowd sits,
             and a summit clearing with the camp fire over the dawn lake. The sermon starts here.
   - cap5    Capernaum (optional): the synagogue, Peter's house, the market.   - grain5  the grainfields (Luke 6:1-5), optional.
   - build5  rock and sand (Matthew 7:24-27), optional.                         - simon5  Simon's house (Luke 7:36-50), an interior entered from cap5.
   Story coordinates (the Nain funeral, the sermon camp, the crowd's seats) are the original ones. */
/* ---- toolkit ---- */
function s5Finish(m, o) {
  const w = m.w, h = m.h, SOL = Spr.SOLID, dist = new Int16Array(w * h).fill(-1), q = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (m.g[y][x] !== VOID) { dist[y * w + x] = 0; q.push([x, y]); }
  for (let i = 0; i < q.length; i++) { const [x, y] = q[i]; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < w && ny < h && dist[ny * w + nx] < 0) { dist[ny * w + nx] = dist[y * w + x] + 1; q.push([nx, ny]); } } }
  const nz = _vnoise(o.seed || 7, 2.4), nz2 = _vnoise((o.seed || 7) + 5, 5);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (m.g[y][x] !== VOID) continue;
    if (o.sky && o.sky(x, y)) { m.g[y][x] = '`'; continue; }
    const d = dist[y * w + x], list = d <= 1 ? o.edge : o.deep, v = d <= 1 ? nz(x, y) : nz2(x, y);
    m.g[y][x] = list[Math.min(list.length - 1, Math.floor(v * list.length))];
  }
  if (!o.sky) return m;
  const lip = [];   // sky that touches open ground becomes a rim of rock
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (m.g[y][x] !== '`') continue; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const c = m.g[y + dy] && m.g[y + dy][x + dx]; if (c && c !== '`' && c !== '´' && !SOL.has(c)) lip.push([x, y]); } }
  lip.forEach(([x, y]) => { m.g[y][x] = '^'; });
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (m.g[y][x] === '`' && (x * 7 + y * 13) % 11 === 0) m.g[y][x] = '´';
  return m;
}
/* sprinkle scenery on open grass, away from roads, people and exits */
function s5Scatter(m, list, keepPts, seed) {
  const w = m.w, h = m.h, rn = _rng(seed), near = (x, y) => keepPts.some(([a, b, r]) => Math.abs(a - x) <= r && Math.abs(b - y) <= r);
  const road = (x, y) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (m.get(x + dx, y + dy) === '=') return true; return false; };
  for (const [c, n] of list) { let k = n, tries = 0; while (k > 0 && tries++ < 3000) { const x = Math.floor(rn() * w), y = Math.floor(rn() * h); if (m.g[y][x] === '.' && !near(x, y) && !road(x, y)) { m.g[y][x] = c; k--; } } }
}
const s5Keep = (npcs, trigs) => [...npcs.map(n => [Math.round(n.x), Math.round(n.y), 1]), ...trigs.map(t => [t.x + (t.w >> 1), t.y + (t.h >> 1), Math.max(t.w, t.h)])];
const s5Cache = {}, s5Bg = (k, f) => s5Cache[k] || (s5Cache[k] = f());

/* ---- backdrops ---- */
/* the hills above Capernaum, on a clear morning: Golan hills, snowy Hermon far away, olive terraces */
const sgShore5 = () => sgPaint({
  seed: 5001, hz: 96, sun: [600, 40, 14], glowR: 190, glowAdd: [80, 62, 20],
  stops: [[0, [92, 148, 214]], [.55, [160, 202, 238]], [.9, [236, 234, 216]], [1, [252, 238, 204]]],
  rays: { n: 14, from: .3, to: 2.8, col: '255,244,214', a: .05 },
  paint(g, h) {
    for (let i = 0; i < 8; i++) h.cloud(h.rnd() * h.W, 8 + h.rnd() * 46, 40 + h.rnd() * 90, 1 + Math.floor(h.rnd() * 2), 'rgba(255,255,255,.65)', 'rgba(206,220,242,.6)');
    h.range(76, 6, 1.3, 1, '#9fb0d2', 120);                                   // the far Golan plateau
    h.poly([[300, 100], [352, 44], [372, 38], [394, 46], [448, 100]], '#aab6d6'); h.poly([[336, 62], [356, 44], [372, 38], [388, 46], [402, 64], [380, 56], [364, 66], [348, 58]], '#ffffff');   // Hermon, with snow
    h.range(88, 8, 2.3, 1, '#7690b8', 130);
    h.range(98, 9, 3.6, 2, '#5c8266', 160);                                    // green hills
    h.range(110, 7, 4.8, 2, '#4a7050', 200);
    for (let x = 6; x < h.W; x += 9 + Math.floor(h.rnd() * 9)) { const y = Math.round(h.ridge(x, 110, 7, 4.8, 2)); h.tree(x, y + 3, 3 + Math.floor(h.rnd() * 2), h.rnd() < .5 ? '#3c6244' : '#46703f', '#6c9a58'); }   // olive trees on the terraces
    [[90, 104], [92, 105], [96, 103], [510, 106], [514, 107]].forEach(([x, y]) => { g.fillStyle = '#e8e0cc'; g.fillRect(x, y, 4, 3); g.fillStyle = '#b8a888'; g.fillRect(x, y + 3, 4, 1); });   // a few white houses
    h.bands(130, 352, [74, 112, 76], [40, 74, 50], 6);
  }
});
/* Nain looks over the valley of Jezreel: patchwork fields, Mount Tabor, afternoon haze */
const sgNain5 = () => sgPaint({
  seed: 5002, hz: 100, sun: [150, 36, 15], glowR: 220, glowAdd: [90, 70, 26],
  stops: [[0, [104, 156, 214]], [.5, [176, 210, 238]], [.85, [240, 232, 206]], [1, [255, 232, 188]]],
  rays: { n: 12, from: .2, to: 1.5, col: '255,236,190', a: .045 },
  paint(g, h) {
    for (let i = 0; i < 6; i++) h.cloud(h.rnd() * h.W, 10 + h.rnd() * 50, 40 + h.rnd() * 90, 1 + Math.floor(h.rnd() * 2), 'rgba(255,255,255,.6)', 'rgba(214,222,240,.55)');
    h.range(78, 6, 1.1, 1, '#a8b2cc', 130);                                    // the hills of Gilboa
    h.poly([[430, 104], [468, 66], [520, 64], [568, 104]], '#8e9ec0'); h.dome(494, 70, 20, '#8e9ec0', '#b4c0dc');   // Mount Tabor, a rounded dome
    h.range(98, 4, 2.7, 1, '#8aa070', 130);
    for (let y = 100; y < 352; y += 5) for (let x = 0; x < h.W; x += 22 + Math.floor(h.rnd() * 40)) {   // fields in strips, bigger towards us
      const k = (y - 100) / 252, wd = 20 + Math.round(k * 70) + Math.floor(h.rnd() * 20), pal = ['#7ea05c', '#a0b45c', '#c8b868', '#8c9a58', '#b69a58', '#6e9456'];
      g.fillStyle = pal[Math.floor(h.rnd() * pal.length)]; g.fillRect(x, y, wd, 5 + Math.round(k * 5));
    }
    for (let i = 0; i < 9; i++) { const x = 20 + h.rnd() * 700, y = 104 + h.rnd() * 20; g.fillStyle = '#efe8d4'; g.fillRect(Math.round(x), Math.round(y), 5, 3); g.fillStyle = '#c0b494'; g.fillRect(Math.round(x), Math.round(y) + 3, 5, 1); }   // villages
    g.fillStyle = 'rgba(250,240,214,.32)'; g.fillRect(0, 96, h.W, 8);        // haze along the horizon
  }
});

/* ===================== 1. THE LAKESIDE ROAD ===================== */
MAPS.shore5 = () => {
  const w = 46, h = 28, m = SB(w, h, 'sg5shore'), ys = x => Math.round(21.5 + 1.4 * Math.sin(x * .28 + .6) - Math.max(0, x - 31) * .28), top = x => (x >= 11 && x <= 13) ? 0 : (x >= 10 && x <= 14) ? 3 : (x >= 16 && x <= 36) ? 2 : 6 + Math.round(1.5 * Math.sin(x * .5));
  for (let x = 0; x < w; x++) for (let y = top(x); y < h; y++) m.g[y][x] = y <= ys(x) ? '.' : (y <= ys(x) + 1 ? '+' : '~');   // meadow above the shore line, then shallows, then the deep lake
  for (let x = 0; x < w; x++) for (let y = ys(x) - 2; y <= ys(x); y++) if (m.g[y][x] === '.') m.g[y][x] = 's';   // a strip of beach
  m.road([[0, 14], [10, 14], [14, 16], [22, 16], [30, 14], [36, 13], [45, 13]], 3, '=', 0);   // the road, along the lake and up to the mountain
  m.road([[11, 14], [12, 9], [12, 0]], 3, '=', 0);                                              // the path north to Nain
  m.road([[30, 14], [30, 9]], 2, '=', 0);                                                     // up to the centurion's yard
  m.rect('l', 27, 6, 8, 4); m.set(27, 6, 'U'); m.set(34, 6, 'U');                              // a paved yard in front of the Roman's villa
  m.house(28, 1, 6, 5, 3, 2); m.house(17, 3, 5, 5, 2, 2); m.house(23, 4, 4, 4, 1, 3); m.house(36, 3, 4, 4, 2, 2);   // white flat-roofed houses of Capernaum
  m.rect('_', 36, ys(36) - 1, 2, 6);                                                           // the fishermen's pier
  [[27, 21], [28, 21], [41, 17], [42, 17]].forEach(([x, y]) => m.set(x, y, 'Q'));                // net racks drying on the beach
  const npcs = [
    { id: 'lepN', x: 22, y: 20, spr: 'leper', dir: 'up', talk: async () => lepersScene() },
    { id: 'cent', x: 30, y: 7, spr: 'centurion', dir: 'left', talk: async () => centurionScene() },
    chat('fish5', 36, 23, 'fisher', 'fisher', [['Fish are biting. Mostly sermons, lately. I mean— the fish. Hearing sermons. From the shore.', 'Les poissons mordent. Surtout aux sermons, ces temps-ci. Enfin... les poissons. Qui écoutent les sermons. Depuis la rive.'], ['Big crowd on the mountain. Bring a lunch. And a hat.', 'Grosse foule sur la montagne. Apportez un déjeuner. Et un chapeau.']]),
    jar('jar5a', 6, 22, 'bread', 2, 'A clay jar behind a rock. Flatbread, still warm. Somebody was in a hurry.', 'Une jarre derrière un rocher. Des galettes encore chaudes. Quelqu’un était pressé.'),
    jar('jar5b', 40, 17, 'fish', 1, 'A jar of dried fish, labelled “DO NOT EAT. —Peter”.', 'Une jarre de poisson séché, étiquetée « NE PAS MANGER. —Pierre ».'),
    { id: 'boat5a', x: 40, y: 23, spr: 'boat', turn: false, noShadow: true, solid: true, talk: async () => say(N('A fishing boat pulled up near the pier. Nets, a lantern, and a very clear opinion about who owns it.', 'Une barque de pêche près de la jetée. Des filets, une lanterne, et une opinion très claire sur son propriétaire.')) },
    { id: 'boat5b', x: 10, y: 25, spr: 'boat', turn: false, noShadow: true, solid: true, talk: async () => say(N('A boat at anchor. Somebody has painted an eye on the bow, so that it can see where it is going.', 'Une barque à l’ancre. Quelqu’un a peint un œil à la proue, pour qu’elle voie où elle va.')) }
  ];
  const trig = [exitTrig(44, 12, 2, 5, 'nain', 2, 14, 'right', () => true), exitTrig(11, 0, 4, 2, 'cap5', 23, 27, 'up', () => true)];
  s5Finish(m, { seed: 11, edge: ['B', 'F', 'L', 'b', 'B', 'o'], deep: ['L', 'C', 'B', 'L'], sky: (x, y) => y < 6 });
  s5Scatter(m, [['B', 16], ['L', 6], ['F', 4], ['b', 10], ['o', 8], ['y', 4], [',', 46], ['q', 8], ['a', 6]], s5Keep(npcs, trig), 91);
  return { id: 'shore5', shaped: true, pal: 'galilee', fx: 'sparkle', name: L('The Lakeside Road', 'La route du lac'), w, h, g: m.g, music: 'calm', enc: { pool: ['crow', 'zealot', 'legionary'], min: 16, max: 30 }, npcs, trig, bg: s5Bg('shore', sgShore5) };
};

/* ===================== 2. NAIN ===================== */
MAPS.nain = () => {
  const w = 38, h = 28, m = SB(w, h, 'sg5nain');
  m.blob(10, 16, 13, 7.5, '.', .16); m.blob(19, 17, 8, 5.5, '.', .14);                         // the hillside outside the walls
  m.rect('^', 3, 6, 11, 3); [5, 8, 11].forEach(x => m.set(x, 8, 'M'));                           // a cliff with rock-cut tombs, outside the town
  for (let x = 3; x < 10; x++) m.set(x, 20, 'z'); m.set(6, 20, '.'); m.set(7, 20, '.');       // a low field wall
  m.rect('q', 2, 21, 8, 3);                                                                       // a ripe field behind it
  m.rect('m', 28, 5, 9, 20);                                                                      // inside the walls
  for (let y = 4; y <= 25; y++) { m.set(27, y, 'z'); m.set(37, y, 'z'); } for (let x = 27; x <= 37; x++) { m.set(x, 4, 'z'); m.set(x, 25, 'z'); }
  m.road([[0, 13], [8, 13], [12, 14], [20, 13], [28, 13], [36, 13]], 3, '=', 0);              // the road to the gate, and through it
  m.set(27, 12, 'U'); m.set(27, 16, 'U'); for (let y = 13; y <= 15; y++) m.set(27, y, '=');    // the town gate
  m.house(28, 5, 4, 5, 1, 2); m.house(33, 5, 4, 5, 2, 2); m.house(28, 19, 4, 5, 1, 2); m.house(33, 19, 4, 5, 2, 2);   // flat white roofs, as in the illustration
  m.set(30, 11, 'A'); m.set(34, 11, 'H'); m.set(29, 18, 'y'); m.set(36, 18, 'y');
  const npcs = [
    { id: 'widowN', x: 20, y: 14, spr: 'widow', dir: 'left', talk: async () => say(G.flags.nainDone ? Q('widow', 'My son is alive. He is eating. He will not stop talking. I would not change a word.', 'Mon fils est vivant. Il mange. Il ne s’arrête plus de parler. Je ne changerais pas un mot.') : Q('widow', '(through tears) My only son. My husband was already gone. Now... everything.', '(en larmes) Mon fils unique. Mon mari était déjà parti. Maintenant... tout.')) },
    { id: 'bier', x: 24, y: 14, spr: 'bundle', turn: false, visible: () => !G.flags.nainDone, talk: async () => say(N('A bier, carried by four men who clearly do not want to be here.', 'Un cercueil, porté par quatre hommes qui n’ont visiblement pas envie d’être là.')) },
    chat('elder5', 14, 14, 'elder', 'elder', [['Nain is a quiet town. Normally. Today it is a very bad day.', 'Naïn est une ville tranquille. D’habitude. Aujourd’hui est un très mauvais jour.'], ['They say a teacher is coming. People say all sorts of things.', 'On dit qu’un maître arrive. Les gens disent toutes sortes de choses.']], { visible: () => !G.flags.nainDone }),
    chat('mum5', 12, 16, 'woman', 'villager', [['A resurrection? Here? In Nain? We don’t even have a good bakery.', 'Une résurrection ? Ici ? À Naïn ? On n’a même pas une bonne boulangerie.']], { visible: () => !!G.flags.nainDone }),
    jar('jar5c', 31, 12, 'wine', 1, 'A wedding jar from last week’s feast. Someone saved the good stuff.', 'Une jarre de noces de la semaine dernière. Quelqu’un a gardé le bon.')
  ];
  const trig = [exitTrig(0, 12, 2, 5, 'shore5', 43, 14, 'left', () => true), { id: 'nainS', x: 17, y: 12, w: 2, h: 5, repeat: true, if: () => !G.flags.nainDone, run: nainScene }];
  s5Finish(m, { seed: 23, edge: ['B', 'L', 'b', 'B', 'o'], deep: ['L', 'C', 'B'], sky: (x, y) => y < 6 });
  s5Scatter(m, [['B', 12], ['b', 8], ['o', 8], ['y', 3], [',', 24], ['q', 10], ['a', 3]], s5Keep(npcs, trig), 77);
  return { id: 'nain', shaped: true, pal: 'warm', fx: 'dust', name: L('Nain', 'Naïn'), w, h, g: m.g, music: 'calm', enc: null, npcs, trig, bg: s5Bg('nain', sgNain5) };
};

/* ===================== 3. THE MOUNTAIN ===================== */
MAPS.mount = () => {
  const w = 32, h = 42, m = SB(w, h, 'sg5mount');
  m.blob(16, 4, 8.6, 4.4, '.', .14); m.blob(16, 10.5, 9.6, 5, '.', .14); m.rect('.', 9, 8, 14, 6);   // the summit clearing, and the level meadow below it
  m.blob(10, 14.5, 5, 3, '.', .14); m.blob(20, 19.5, 5.4, 3.4, '.', .14); m.blob(11, 22.5, 6, 3.4, '.', .14); m.blob(6, 18, 3, 2.6, '.', .14);   // terraces going down
  m.blob(19, 27.5, 6, 3, '.', .14); m.blob(10, 30.5, 6, 3.4, '.', .14); m.blob(15.5, 37, 6.4, 3.6, '.', .14);
  m.road([[15, 41], [15, 34], [9, 31], [9, 26], [19, 24], [21, 19], [13, 16], [15, 9]], 3, '=', 0);   // the path winds up the slope
  for (let x = 8; x < 24; x++) if (x < 14 || x > 17) m.set(x, 7, x % 3 ? 'o' : 'b');                  // boulders and thorn between the meadow and the summit, with a gap
  for (let x = 8; x <= 10; x++) m.set(x, 1, 'B'); for (let x = 21; x <= 23; x++) m.set(x, 1, 'B');    // old olive trees on the summit
  [[9, 5], [22, 6], [8, 3]].forEach(([x, y]) => m.set(x, y, 'B'));
  m.set(14, 10, 'B'); m.set(18, 12, 'B');                                                              // one big olive in the meadow, like the one in the illustration
  m.rect('+', 12, 20, 2, 1); m.rect('+', 11, 33, 1, 1);                                                // two little wet places on the slope
  for (let x = 12; x < 17; x++) for (let y = 25; y < 27; y++) if (m.g[y][x] === '.') m.g[y][x] = 'o';   // a rocky step between two terraces (the path goes round)
  const npcs = [
    ...[[8, 30, 'villager'], [20, 28, 'woman'], [11, 22, 'villagerB'], [21, 20, 'kid'], [10, 14, 'villagerC'], [22, 12, 'woman']].map(([x, y, s], i) => ({ id: 'cr5' + i, x, y, spr: s, wander: true, talk: async () => say(Q('villager', pick(['I walked two days for this. My feet are filing a complaint.', 'They say the teacher speaks like someone who actually means it.', 'I brought lunch. And a stool. Both for him.']), pick(['J’ai marché deux jours pour ça. Mes pieds portent plainte.', 'On dit que le maître parle comme quelqu’un qui le pense vraiment.', 'J’ai apporté un déjeuner. Et un tabouret. Les deux pour lui.']))) })),
    jar('jar5d', 6, 18, 'loaf', 1, 'A basket left by a family who had to go. There is bread. There is a note: “Share.”', 'Un panier laissé par une famille qui a dû partir. Il y a du pain. Et un mot : « Partagez. »'),
    { id: 'fire5', x: 18, y: 36, spr: 'fire', turn: false, noShadow: true, talk: async () => { G.full(); Sound.sfx('heal'); await say(N('A shepherd’s fire. You rest. HP fully restored.', 'Un feu de berger. Vous vous reposez. PV entièrement restaurés.')); } },
    { id: 'campfire', x: 16, y: 2, spr: 'fire', turn: false, noShadow: true, talk: async () => { G.full(); Sound.sfx('heal'); await say(N('The camp fire of those who came up the mountain before dawn. You warm yourselves. HP fully restored.', 'Le feu de camp de ceux qui sont montés avant l’aube. Vous vous réchauffez. PV entièrement restaurés.')); } },
    ...CAMP_SEATS.map(([x, y], i) => ({ id: 'campmat' + i, x, y: y - .03, spr: 'mat', turn: false, noShadow: true, solid: false }))
  ];
  const trig = [exitTrig(14, 40, 4, 2, 'cap5', 23, 3, 'down', () => true), { id: 'sermon', x: 12, y: 3, w: 8, h: 4, repeat: true, if: () => !G.flags.sermonDone, run: sermonScene }];
  // every person and exit must stand on open ground
  npcs.forEach(n => { const x = Math.round(n.x), y = Math.round(n.y); if (Spr.SOLID.has(m.g[y][x]) || m.g[y][x] === VOID) m.g[y][x] = '.'; });
  s5Finish(m, { seed: 31, edge: ['B', 'L', 'B', 'o', 'F', 'b'], deep: ['L', 'C', 'B', 'L', 'C'], sky: (x, y) => y < 15 && !(y > 8 && x > 5 && x < 26) });
  s5Scatter(m, [['B', 7], ['b', 8], ['o', 8], ['y', 2], [',', 40], ['a', 6], ['q', 14]], [...s5Keep(npcs, trig), [16, 4, 8]], 55);
  return { id: 'mount', shaped: true, pal: 'holy', fx: 'rays', tint: 'rgba(255,230,160,.06)', name: L('The Mountain', 'La montagne'), w, h, g: m.g, music: 'calm', enc: { pool: ['crow', 'zealot', 'legionary'], min: 18, max: 34 }, npcs, trig, bg: s5Bg('mount', sgMount) };
};

/* ===================== MORE MAPS FOR THE CHAPTER ===================== */
/* put a person on open ground, whatever the map drew there */
const s5Ground = (m, npcs, tile) => npcs.forEach(n => { const x = Math.round(n.x), y = Math.round(n.y); if (m.g[y] && (Spr.SOLID.has(m.g[y][x]) || m.g[y][x] === VOID)) m.g[y][x] = tile; });
const s5Say = (en, fr) => async () => say(N(en, fr));

/* ===================== 4. CAPERNAUM ===================== */
/* "Jesus's own town": the synagogue (Luke 6:6-11, the man with the withered hand), Peter's house (Matthew 8:14-15), the centurion's elders (Luke 7:3-5) */
MAPS.cap5 = () => {
  const w = 44, h = 30, m = SB(w, h, 'sg5cap');
  m.rect('m', 3, 5, 38, 24);
  m.road([[22, 29], [22, 0]], 3, '=', 0); m.road([[2, 14], [43, 14]], 3, '=', 0);   // the lane south goes to the lake, the lane north climbs to the mountain
  m.house(26, 5, 10, 6, 4, 2); m.rect('l', 27, 11, 7, 2); m.set(28, 11, 'U'); m.set(33, 11, 'U');   // the synagogue, white limestone, with a paved forecourt
  m.house(5, 5, 6, 5, 2, 3); m.house(13, 5, 5, 5, 2, 2);                                               // Peter's house, and a neighbour
  m.house(5, 19, 5, 5, 2, 3); m.house(12, 19, 5, 5, 3, 2); m.house(27, 19, 5, 5, 2, 2); m.house(34, 19, 6, 5, 3, 2);
  m.set(25, 16, 'A'); m.set(28, 16, 'H'); m.set(17, 16, 'A'); m.set(12, 16, 'o'); m.set(13, 16, 'o'); m.set(12, 17, 'o'); m.set(13, 17, 'o');   // stalls, and a well
  m.rect('m', 3, 24, 38, 3); m.set(8, 4, 'y'); m.set(20, 4, 'y');
  const npcs = [
    chat('ruler5', 30, 13, 'elder', 'elder', [['The synagogue ruler: “We built this place with a Roman’s money. Do not tell the Romans I said that.”', ''], ['He healed a man’s hand here, on the Sabbath. The room went very quiet. Then very loud.', '']].map(([a]) => [a, a]).map(([a], i) => i ? ['He healed a man’s hand here, on the Sabbath. The room went very quiet. Then very loud.', 'Il a guéri la main d’un homme ici, un jour de sabbat. La salle est devenue très calme. Puis très bruyante.'] : ['Le chef de la synagogue : « On a bâti cet endroit avec l’argent d’un Romain. Ne dites pas aux Romains que je l’ai dit. »', 'Le chef de la synagogue : « On a bâti cet endroit avec l’argent d’un Romain. Ne dites pas aux Romains que je l’ai dit. »'])),
    chat('mother5', 8, 11, 'woman', 'villager', [['I had a fever this morning. Now I am making lunch for fourteen. Simon’s idea of a quiet visit.', 'J’avais de la fièvre ce matin. Maintenant je prépare le déjeuner pour quatorze. La visite discrète de Simon.']]),
    chat('fisher6', 10, 15, 'fisher', 'fisher', [['Peter owes me a net. He says it is “in the boat”. He says everything is in the boat.', 'Pierre me doit un filet. Il dit qu’il est « dans la barque ». Il dit que tout est dans la barque.']]),
    chat('kid5', 18, 18, 'kid', 'kid', [['I saw the man with the hand. He kept looking at it. Opening and closing. Like it was new.', 'J’ai vu l’homme à la main. Il la regardait sans cesse. Il l’ouvrait, la refermait. Comme si elle était neuve.']], { wander: true }),
    chat('vend5', 26, 17, 'villager', 'villager', [['Figs! Dried fish! Opinions on the Teacher, free with every purchase!', 'Des figues ! Du poisson séché ! Des avis sur le Maître, offerts pour tout achat !']]),
    jar('jar5e', 4, 26, 'bread', 1, 'A baker’s jar, forgotten by the oven. Still warm. Capernaum bakes before the rumours wake up.', 'Une jarre de boulanger, oubliée près du four. Encore chaude. Capernaüm cuit son pain avant que les rumeurs ne se réveillent.')
  ];
  const trig = [exitTrig(20, 28, 5, 2, 'shore5', 13, 2, 'down', () => true), exitTrig(20, 0, 5, 2, 'mount', 16, 39, 'up', () => true), exitTrig(42, 13, 2, 4, 'grain5', 2, 15, 'right', () => true), exitTrig(37, 24, 1, 1, 'simon5', 13, 17, 'up', () => true)];
  s5Ground(m, npcs, 'm');
  s5Finish(m, { seed: 41, edge: ['z', 'B', 'z', 'L'], deep: ['L', 'C', 'B'], sky: (x, y) => y < 5 });
  s5Scatter(m, [['y', 3]], s5Keep(npcs, trig), 13);
  return { id: 'cap5', shaped: true, pal: 'galilee', fx: 'dust', name: L('Capernaum', 'Capernaüm'), w, h, g: m.g, music: 'calm', enc: null, npcs, trig, bg: s5Bg('shore', sgShore5) };
};

/* ===================== 5. THE GRAINFIELDS ===================== */
/* "Lord of the Sabbath" (Luke 6:1-5): the disciples pluck ears of grain between dry-stone walls, and a Pharisee watches from the path */
MAPS.grain5 = () => {
  const w = 40, h = 26, m = SB(w, h, 'sg5grain');
  m.blob(20, 13, 19.5, 10.5, '.', .12);
  m.road([[0, 14], [8, 14], [14, 11], [24, 11], [30, 14], [39, 14]], 3, '=', 0);
  for (const [x0, y0, ww, hh] of [[4, 4, 8, 5], [15, 3, 9, 5], [27, 5, 8, 5], [4, 17, 9, 5], [16, 16, 10, 5], [29, 19, 7, 4]]) { m.rect('q', x0, y0, ww, hh); for (let x = x0 - 1; x <= x0 + ww; x++) { m.set(x, y0 - 1, 'z'); m.set(x, y0 + hh, 'z'); } for (let y = y0 - 1; y <= y0 + hh; y++) { m.set(x0 - 1, y, 'z'); m.set(x0 + ww, y, 'z'); } m.set(x0 + (ww >> 1), y0 + hh, 'q'); }   // ripe fields, each with a dry-stone wall and a gap to walk in by
  [[10, 10], [26, 8], [34, 13], [13, 24]].forEach(([x, y]) => m.set(x, y, 'B'));
  const npcs = [
    chat('pharisee6', 24, 12, 'pharisee', 'pharisee', [['“Look! Your disciples are doing what is unlawful on the Sabbath!” (He counts the ears of grain. Aloud.)', '« Regardez ! Vos disciples font ce qui n’est pas permis le jour du sabbat ! » (Il compte les épis. À voix haute.)']]),
    chat('hungry5', 8, 6, 'villager', 'villager', [['We were hungry. That is the whole story. It is a very short story.', 'On avait faim. C’est toute l’histoire. Elle est très courte.']], { wander: true }),
    chat('farmer5', 20, 18, 'shepherd', 'shepherd', [['It is my field. I do not mind. A man who is hungry and a Teacher who is generous: that is a good harvest.', 'C’est mon champ. Ça ne me dérange pas. Un homme qui a faim et un Maître généreux : voilà une bonne moisson.']]),
    jar('jar5f', 31, 21, 'loaf', 1, 'A loaf in a cloth, left on the wall. Somebody trusted the road.', 'Un pain dans un linge, laissé sur le mur. Quelqu’un faisait confiance à la route.')
  ];
  const trig = [exitTrig(0, 13, 2, 4, 'cap5', 41, 15, 'left', () => true), exitTrig(38, 14, 2, 4, 'build5', 2, 15, 'right', () => true)];
  s5Ground(m, npcs, '.');
  s5Finish(m, { seed: 51, edge: ['B', 'L', 'b', 'o'], deep: ['L', 'C', 'B'] });
  s5Scatter(m, [['B', 6], ['b', 8], ['o', 8], [',', 30], ['a', 4]], s5Keep(npcs, trig), 17);
  return { id: 'grain5', shaped: true, pal: 'galilee', fx: 'dust', name: L('The Grainfields', 'Les champs de blé'), w, h, g: m.g, music: 'calm', enc: { pool: ['crow', 'zealot', 'legionary'], min: 16, max: 30 }, npcs, trig };
};

/* ===================== 6. THE TWO BUILDERS ===================== */
/* "A wise man built his house on the rock, a foolish man on the sand" (Matthew 7:24-27): a dry riverbed with a house on each side */
MAPS.build5 = () => {
  const w = 36, h = 26, m = SB(w, h, 'sg5build');
  m.blob(18, 13, 17.5, 10.5, '.', .1);
  m.rect('s', 16, 0, 8, 26);                                                                      // the wadi: sand, with a few pools
  [[18, 8], [21, 16], [19, 21]].forEach(([x, y]) => m.rect('+', x, y, 2, 2));
  for (let y = 3; y < 23; y++) for (let x = 3; x < 15; x++) if (m.g[y][x] === '.') m.g[y][x] = (x + y) % 5 ? 'g' : '.';   // the rocky shelf on the left
  for (let y = 9; y < 20; y++) for (let x = 3; x < 6; x++) m.g[y][x] = 'o';
  m.rect('g', 3, 3, 12, 20);
  m.road([[0, 14], [6, 14], [15, 14]], 3, '=', 0);                                                 // a path crosses the riverbed
  m.road([[15, 14], [26, 14], [30, 14]], 3, '=', 0);
  m.house(7, 4, 6, 6, 2, 2);                                                                      // the wise man's house: whole, white, on bare rock
  m.rect('N', 27, 5, 6, 3); m.set(29, 7, 'n'); m.set(31, 5, 'o'); m.set(28, 4, 'o'); m.set(27, 5, '.'); m.set(32, 7, '.');   // the foolish man's: half fallen in the sand
  const npcs = [
    chat('wise5', 10, 11, 'villager', 'villager', [['I dug down until I hit stone. Took all spring. My neighbours laughed. It rained for three days, and they stopped.', 'J’ai creusé jusqu’à la pierre. Tout le printemps. Mes voisins riaient. Il a plu trois jours, et ils ont arrêté.']]),
    chat('fool5', 28, 10, 'villagerB', 'villager', [['It looked so nice in the dry season. Everyone said so. (He is standing on one wall, which is the last one.)', 'Ça avait l’air si joli en saison sèche. Tout le monde le disait. (Il se tient sur un mur, le dernier.)']]),
    chat('boy5', 21, 12, 'kid', 'kid', [['The river was dry yesterday. Now it is my height. Do not stand in the middle.', 'La rivière était à sec hier. Maintenant elle me monte à la taille. Ne restez pas au milieu.']], { wander: true }),
    jar('jar5g', 5, 21, 'honey', 1, 'A jar set on a flat stone. The flat stone is a very good idea. The jar is a very good jar.', 'Une jarre posée sur une pierre plate. La pierre plate est une très bonne idée. La jarre est une très bonne jarre.')
  ];
  const trig = [exitTrig(0, 13, 2, 4, 'grain5', 37, 15, 'left', () => true)];
  s5Ground(m, npcs, '.');
  s5Finish(m, { seed: 61, edge: ['B', 'L', 'b', 'B', 'L'], deep: ['L', 'C', 'B', 'L'] });
  s5Scatter(m, [['o', 8], ['b', 8], [',', 20]], s5Keep(npcs, trig), 29);
  return { id: 'build5', shaped: true, pal: 'galilee', fx: 'dust', name: L('Rock and Sand', 'Le roc et le sable'), w, h, g: m.g, music: 'calm', enc: null, npcs, trig };
};

/* ===================== 7. SIMON'S HOUSE ===================== */
/* "She has loved much" (Luke 7:36-50): a Pharisee's dining room, a low table on carpets, and a courtyard with an olive tree */
MAPS.simon5 = () => {
  const w = 28, h = 20, m = SB(w, h, 'sg5simon');
  m.rect('_', 4, 3, 20, 9); m.rect('c', 8, 5, 12, 5);                                              // the dining hall, with a carpet
  m.rect('l', 4, 12, 20, 6); m.rect('B', 5, 14, 1, 1);                                              // the courtyard, with an olive tree
  m.rect('_', 12, 11, 4, 1);                                                                      // a doorway between hall and courtyard
  for (let x = 8; x < 20; x += 2) m.set(x, 4, 'U');                                                // columns along the back wall
  m.set(11, 7, 'A'); m.set(12, 7, 'A'); m.set(15, 7, 'H'); m.set(16, 7, 'H');                       // low tables
  m.set(21, 15, 'o');
  const npcs = [
    chat('simon5', 10, 9, 'pharisee', 'pharisee', [['“If this man were a prophet, he would know what kind of woman is touching him.” (He thinks it. Loudly.)', '« Si cet homme était prophète, il saurait quelle sorte de femme le touche. » (Il le pense. Fort.)']]),
    chat('woman6', 14, 9, 'woman', 'villager', [['(She weeps, and wipes his feet with her hair, and pours out perfume. The room has stopped chewing.)', '(Elle pleure, essuie ses pieds avec ses cheveux et répand du parfum. La salle a cessé de mâcher.)']]),
    chat('guest5', 18, 9, 'elder', 'elder', [['I came for the food. I will leave with a parable I cannot stop thinking about. Two debtors. Two debts. One forgiveness.', 'Je suis venu pour la nourriture. Je repartirai avec une parabole dont je ne peux plus me défaire. Deux débiteurs. Deux dettes. Un pardon.']]),
    jar('jar5h', 22, 16, 'myrrh', 1, 'An alabaster jar, the twin of the one on the floor. This one is still full. Somebody is saving it for a better day.', 'Un vase d’albâtre, jumeau de celui qui est par terre. Celui-ci est encore plein. Quelqu’un le garde pour un jour meilleur.')
  ];
  const trig = [exitTrig(12, 17, 4, 2, 'cap5', 37, 25, 'down', () => true)];
  s5Ground(m, npcs, '_');
  s5Finish(m, { seed: 71, edge: ['#'], deep: ['#'] });
  return { id: 'simon5', shaped: true, pal: 'warm', name: L('Simon’s House', 'La maison de Simon'), w, h, g: m.g, music: 'calm', enc: null, npcs, trig };
};

/* debug jumps for the optional maps */
XJ(5, 'cap5', 9, 'Capernaum (optional)', 'Capharnaüm (optionnel)', () => { chapterParty(); G.chapter = 5; W.load('cap5', 23, 26, 'up'); });
XJ(5, 'grain5', 9, 'The Grainfields (optional)', 'Les champs de blé (optionnel)', () => { chapterParty(); G.chapter = 5; W.load('grain5', 3, 15, 'right'); });
XJ(5, 'build5', 9, 'Rock and Sand (optional)', 'Le roc et le sable (optionnel)', () => { chapterParty(); G.chapter = 5; W.load('build5', 3, 15, 'right'); });
