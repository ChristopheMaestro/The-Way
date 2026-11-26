'use strict';
/* ===================== CHAPTER 5: DEAD ENDS AND TOUCH-UPS =====================
   Four dead-end maps where a road used to run off the edge of the map, and some changes to the maps of ch5maps.js:
   - the shore has a way west to Magdala
   - Nain uses the same palette as its neighbours, has an east gate to the lookout, and a way into the rock tombs under the cliff
   - Capernaum is an open village (no town walls), with grass round its edges and more life on the south square
   - the grainfields look ripe (golden grain between the walls); the rock-and-sand valley loses its brown cliff ring, and its road goes on east
   - the mountain's forest is thinned out
   New dead ends (global origin in tiles, x right / y down, the same grid as ch5maps.js):
     magdala5 (-34,0)   west of the shore: the fishing harbour of Magdala        look5 (84,0)   east of Nain: the lookout over Jezreel
     lilies5 (110,-30)  east of the rock-and-sand valley: the meadow of lilies   tomb5  (interior)  the rock tombs under Nain's cliff */

const s5Hash = (x, y, k = 0) => { let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(k, 1274126177)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };

/* a person who gives one item the first time you speak to them */
const s5Gift = (id, x, y, spr, who, item, n, en, fr, enAfter, frAfter, o = {}) => ({ id, x, y, spr, dir: o.dir || 'down', wander: !!o.wander, talk: async () => {
  if (G.flags[id]) return say(Q(who, enAfter, frAfter));
  G.flags[id] = 1; G.addItem(item, n); Sound.sfx('level');
  await say(Q(who, en, fr), N('Received: ' + tr(ITEMS[item].name) + ' x' + n + '.', 'Reçu : ' + tr(ITEMS[item].name) + ' x' + n + '.'));
} });
/* a fire that heals */
const s5Rest = (id, x, y, en, fr) => ({ id, x, y, spr: 'fire', turn: false, noShadow: true, talk: async () => { G.full(); Sound.sfx('heal'); await say(N(en, fr)); } });
const s5Boat = (id, x, y, en, fr) => ({ id, x, y, spr: 'boat', turn: false, noShadow: true, solid: true, talk: s5Say(en, fr) });

/* ---- changes to the existing maps ----
   Each patch runs on the finished map (after polish) and BEFORE the editor's saved edits (mapedits.js), so those edits still win.
   They are hooked in right after applyReshape(), so the editor's "raw" maps include them too. */
const S5P = {};
(() => {
  const ar = applyReshape;
  applyReshape = function () {
    ar();
    for (const id in S5P) {
      const f = MAPS[id]; if (typeof f !== 'function' || f._s5) continue;
      MAPS[id] = () => { const d = f(); delete d._edges; S5P[id](d); return d; }; MAPS[id]._rs = 1; MAPS[id]._s5 = 1;
    }
  };
})();

/* the shore: the road leads west to Magdala (the lake already runs on into Nain's south-west corner in the saved edits) */
S5P.shore5 = m => {
  m.trig.push(exitTrig(0, 12, 2, 5, 'magdala5', 31, 15, 'left', () => true));
};

/* Nain: same palette as the rest, an east gate to the lookout, a way into the tombs */
S5P.nain = m => {
  m.pal = 'galilee';
  for (let y = 13; y <= 15; y++) m.g[y][37] = '=';
  m.g[12][37] = 'U'; m.g[16][37] = 'U';
  for (let y = 9; y <= 11; y++) for (let x = 6; x <= 10; x++) m.g[y][x] = '.';
  m.trig.push(exitTrig(36, 13, 2, 3, 'look5', 2, 14, 'right', () => true), exitTrig(7, 9, 3, 1, 'tomb5', 12, 16, 'up', () => true));
};

/* Capernaum: an open village. No walls: grass and trees round the edges, a livelier south square */
S5P.cap5 = m => {
  const T = ['B', 'b', 'L', 'o', '.', 'B'];
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    const c = m.g[y][x];
    if (c === 'z' || c === 'e') m.g[y][x] = T[Math.floor(s5Hash(x, y) * T.length)];   // the town wall and the roofs behind it
    else if (c === 'm' && (x < 5 || x > 38 || y > 26)) m.g[y][x] = s5Hash(x, y, 3) < .22 ? ',' : '.';
  }
  [[6, 25, 'A'], [35, 25, 'H'], [14, 26, 'B'], [31, 26, 'B'], [8, 22, 'y'], [38, 21, 'y'], [18, 25, 'y']].forEach(([x, y, c]) => { if (m.g[y][x] === 'm') m.g[y][x] = c; });
};

/* the grainfields: golden grain between the walls */
S5P.grain5 = m => {
  const nz = _vnoise(77, 3.2);
  for (let y = 5; y < m.h - 2; y++) for (let x = 2; x < m.w - 2; x++) if (m.g[y][x] === '.' && nz(x, y) > .55) m.g[y][x] = 'q';
};

/* rock and sand: the brown cliff ring becomes forest like its neighbours, and the road goes on east */
S5P.build5 = m => {
  const T = ['B', 'L', 'b', 'B', 'L', 'C'];
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (m.g[y][x] === '^') m.g[y][x] = T[Math.floor(s5Hash(x, y, 9) * T.length)];
  for (let y = 13; y <= 17; y++) for (let x = 31; x < m.w; x++) m.g[y][x] = (y >= 14 && y <= 16) ? '=' : '.';
  m.trig.push(exitTrig(34, 13, 2, 5, 'lilies5', 2, 15, 'right', () => true));
};

/* the mountain: a forest with air in it */
S5P.mount = m => {
  for (let y = 16; y < m.h - 2; y++) for (let x = 2; x < m.w - 2; x++) if ('LCFK'.includes(m.g[y][x]) && s5Hash(x, y, 5) < .34) m.g[y][x] = s5Hash(x, y, 6) < .5 ? '.' : ',';
};

/* ===================== MAGDALA (dead end, west of the shore) ===================== */
/* Magdala on the lake, salting fish for half of Galilee. The road comes in from the east at the same height as the shore's west edge. */
MAPS.magdala5 = () => {
  const w = 34, h = 28, m = SB(w, h, 'sg5magdala'), ys = x => Math.round(22 + 1.6 * Math.sin((33 - x) * .3)), top = x => 6 + Math.round(1.2 * Math.sin(x * .5 + 2));
  for (let x = 0; x < w; x++) for (let y = top(x); y < h; y++) m.g[y][x] = y <= ys(x) ? '.' : (y <= ys(x) + 1 ? '+' : '~');
  for (let x = 0; x < w; x++) for (let y = ys(x) - 2; y <= ys(x); y++) if (m.g[y][x] === '.') m.g[y][x] = 's';
  m.road([[33, 14], [22, 14], [14, 15], [7, 15]], 3, '=', 0);
  m.rect('l', 3, 13, 9, 7); m.rect('_', 6, ys(6) - 1, 2, 5); m.rect('_', 24, ys(24) - 1, 2, 5);   // the quay and two piers
  m.house(3, 7, 5, 5, 2, 2); m.house(10, 6, 5, 5, 2, 3); m.house(18, 7, 6, 5, 3, 2); m.house(27, 6, 5, 5, 2, 2);   // salting sheds and houses
  [15, 16, 17, 18].forEach(x => m.set(x, ys(x) - 1, 'Q')); m.set(4, 17, 'A'); m.set(10, 17, 'H');
  const npcs = [
    s5Gift('fishm5', 9, 18, 'villager', 'villager', 'fish', 2, 'Fresh fish! Caught this morning! By a man I trust! Who trusts a man who was there! Take two, on the house.', 'Du poisson frais ! Pêché ce matin ! Par un homme en qui j’ai confiance ! Qui a confiance en un homme qui y était ! Prenez-en deux, c’est cadeau.', 'All gone. The fish, I mean. The rumours are inexhaustible.', 'Plus rien. Les poissons, je veux dire. Les rumeurs, elles, sont inépuisables.'),
    chat('net6', 17, 20, 'fisher', 'fisher', [['Mending nets. Peter calls it “a calling”. Peter calls everything a calling. Last week it was breakfast.', 'Je répare les filets. Pierre appelle ça « une vocation ». Pierre appelle tout une vocation. La semaine dernière, c’était le petit-déjeuner.']]),
    chat('mary6', 5, 14, 'woman', 'villager', [['Mary of this town? She went north, after the Teacher. She was not herself for years. Now she hums on the road. We pretend not to cry.', 'Marie, d’ici ? Elle est partie vers le nord, à la suite du Maître. Pendant des années elle n’était plus elle-même. Maintenant elle fredonne sur la route. On fait semblant de ne pas pleurer.']]),
    chat('builder6', 27, 12, 'villagerB', 'villager', [['It is eighty percent finished. I have said that for three years. The other twenty percent is the hard part. It is also the hull.', 'Elle est finie à quatre-vingts pour cent. Je le dis depuis trois ans. Les vingt pour cent restants sont les plus durs. C’est aussi la coque.']]),
    s5Boat('hull6', 29, 12, 'A boat on dry land, ribs showing. It has been waiting a long time for its other twenty percent.', 'Une barque à sec, les côtes à l’air. Elle attend depuis longtemps ses vingt pour cent restants.'),
    chat('kid6', 12, 20, 'kid', 'kid', [['Magdala salts more fish than anywhere on the lake. Rome sent a tax man to count it. He stayed. He says the smell grows on you.', 'Magdala sale plus de poisson que tout le lac. Rome a envoyé un percepteur pour le compter. Il est resté. Il dit qu’on s’habitue à l’odeur.']], { wander: true }),
    s5Rest('fire6', 13, 17, 'The harbour brazier, where the night fishers warm their hands. You warm yours. HP fully restored.', 'Le brasero du port, où les pêcheurs de nuit se réchauffent les mains. Vous vous réchauffez aussi. PV entièrement restaurés.'),
    jar('jar6a', 31, 9, 'wine', 1, 'A jar of lakeside wine, hidden in the reeds by someone who clearly cannot be trusted with it.', 'Une jarre de vin du lac, cachée dans les roseaux par quelqu’un à qui on ne peut visiblement pas la confier.'),
    jar('jar6b', 2, 20, 'honey', 1, 'A pot of honey on a flat stone, with a note: “For whoever walks this far.”', 'Un pot de miel sur une pierre plate, avec un mot : « Pour qui ira aussi loin. »'),
    s5Boat('boat6a', 14, 26, 'On the bow, in careful letters: “THE THIRD ATTEMPT”. The first two are not discussed.', 'À la proue, en lettres soignées : « LA TROISIÈME TENTATIVE ». On ne parle pas des deux premières.'),
    s5Boat('boat6b', 30, 26, 'Empty, rocking gently. One sandal in the bottom, and no hint about the owner.', 'Vide, elle se balance doucement. Une sandale au fond, et aucun indice sur son propriétaire.')
  ];
  const trig = [exitTrig(32, 13, 2, 5, 'shore5', 2, 15, 'right', () => true)];
  s5Ground(m, npcs, '.');
  s5Finish(m, { seed: 81, edge: ['B', 'F', 'L', 'b', 'B', 'o'], deep: ['L', 'C', 'B', 'L'] });   // forest all round, like the edited shore next door
  s5Scatter(m, [['B', 8], ['b', 8], ['o', 6], [',', 30], ['q', 4]], s5Keep(npcs, trig), 83);
  return { id: 'magdala5', shaped: true, pal: 'galilee', fx: 'sparkle', name: L('Magdala', 'Magdala'), w, h, g: m.g, music: 'calm', enc: null, npcs, trig };
};

/* ===================== THE LOOKOUT (dead end, east of Nain) ===================== */
/* a stone terrace on the edge of the hill, over the valley of Jezreel (Mount Tabor, Gilboa, Shunem). It opens from Nain's east gate. */
MAPS.look5 = () => {
  const w = 32, h = 28, m = SB(w, h, 'sg5look');
  m.blob(10, 16, 11, 9, '.', .14); m.rect('.', 0, 11, 14, 8);
  m.road([[0, 13], [12, 13], [17, 14], [22, 14]], 3, '=', 0);
  m.rect('l', 18, 10, 8, 9); m.set(18, 10, 'U'); m.set(25, 10, 'U'); m.set(18, 18, 'U'); m.set(25, 18, 'U');
  const npcs = [
    { id: 'pilgrim6', x: 22, y: 12, spr: 'elder', dir: 'right', talk: async () => say(G.flags.nainDone
      ? Q('elder', 'Over there, Shunem. Elisha once raised a boy in that village. Today it was Nain’s turn. This valley has a habit.', 'Là-bas, Shunem. Élisée y a un jour relevé un enfant. Aujourd’hui, c’était le tour de Naïn. Cette vallée a une habitude.')
      : Q('elder', 'From here you can see Tabor, Gilboa, Shunem, and, on a clear day, a man selling figs. Today is a clear day.', 'D’ici on voit le Thabor, le Gilboa, Shunem, et par temps clair, un marchand de figues. Aujourd’hui, le temps est clair.')) },
    chat('watch6', 23, 16, 'villager', 'villager', [['I am paid to watch for trouble. Today: one funeral, one miracle. I will write “quiet”.', 'On me paie pour guetter les ennuis. Aujourd’hui : un enterrement, un miracle. J’écrirai « calme ».']]),
    chat('kid7', 20, 17, 'kid', 'kid', [['I dropped a sandal over the edge in spring. Still waiting to hear it land.', 'J’ai laissé tomber une sandale du bord au printemps. J’attends toujours de l’entendre atterrir.']], { wander: true }),
    ...[[6, 19], [8, 20], [5, 21]].map(([x, y], i) => chat('sheep6' + i, x, y, 'sheep', 'shepherd', [['Baa. (It has seen the whole valley. It is not impressed.)', 'Bêê. (Elle a vu toute la vallée. Elle n’est pas impressionnée.)']], { wander: true })),
    s5Gift('shep6', 9, 17, 'shepherd', 'shepherd', 'bread', 1, 'Take this. I packed for two and the other one never came. I decided to be generous about it.', 'Prenez. J’avais prévu pour deux et l’autre n’est jamais venu. J’ai décidé d’être généreux.', 'I am not hungry. The sheep keep me company, and they do not eat my bread. Mostly.', 'Je n’ai pas faim. Les moutons me tiennent compagnie, et ils ne mangent pas mon pain. Presque jamais.'),
    jar('jar6c', 19, 17, 'wine', 1, 'A pilgrim’s flask, left on the wall. The inscription: “For the view. Or the funeral. Whichever.”', 'Une gourde de pèlerin, laissée sur le muret. L’inscription : « Pour la vue. Ou l’enterrement. Au choix. »')
  ];
  const trig = [exitTrig(0, 12, 2, 5, 'nain', 35, 14, 'left', () => true)];
  s5Ground(m, npcs, '.');
  s5Finish(m, { seed: 91, edge: ['B', 'L', 'b', 'B', 'o'], deep: ['L', 'C', 'B'], sky: (x, y) => x > 26 && y >= 6 && y < 22 });   // only the drop on the east side is open to the valley
  s5Scatter(m, [['B', 5], ['b', 6], ['o', 6], [',', 24], ['q', 6]], s5Keep(npcs, trig), 93);
  return { id: 'look5', shaped: true, pal: 'galilee', fx: 'dust', name: L('The Lookout', 'Le belvédère'), w, h, g: m.g, music: 'calm', enc: null, npcs, trig, bg: s5Bg('nain', sgNain5) };
};

/* ===================== THE LILIES (dead end, east of the rock-and-sand valley) ===================== */
/* "Consider the lilies of the field" (Matthew 6:25-34): the road climbs a hillside meadow where nobody has a reason to worry. */
MAPS.lilies5 = () => {
  const w = 34, h = 26, m = SB(w, h, 'sg5lilies');
  m.blob(17, 15, 16.5, 9.5, '.', .12); m.rect('.', 0, 13, 3, 5);
  m.road([[0, 14], [10, 14], [16, 13], [24, 12]], 3, '=', 0);
  const nz = _vnoise(99, 3);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (m.g[y][x] === '.' && nz(x, y) > .46) m.g[y][x] = ',';
  m.rect('+', 10, 9, 2, 2); m.set(26, 9, 'B'); m.set(8, 20, 'B'); m.set(29, 14, 'B');
  const npcs = [
    chat('worrier6', 13, 11, 'villagerC', 'villager', [['I worry about the harvest. And the rent. And the weather. And whether I worry too much. Someone said worrying cannot add an hour to a life. I worried about that too.', 'Je m’inquiète pour la moisson. Et pour le loyer. Et pour le temps. Et de savoir si je m’inquiète trop. Quelqu’un a dit que s’inquiéter n’ajoute pas une heure à la vie. Ça aussi, ça m’inquiète.']], { wander: true }),
    s5Gift('shep7', 22, 16, 'shepherd', 'shepherd', 'loaf', 1, 'Take this. Do not worry about tomorrow. I am told tomorrow looks after itself. It has a good appetite.', 'Prenez. Ne vous inquiétez pas du lendemain. Il paraît qu’il s’occupe de lui-même. Il a bon appétit.', 'Still not worrying. It is harder than it sounds. The sheep are very good at it.', 'Toujours sans m’inquiéter. C’est plus dur qu’on ne croit. Les moutons y excellent.'),
    ...[[19, 18], [21, 19]].map(([x, y], i) => chat('sheep7' + i, x, y, 'sheep', 'shepherd', [['Baa. (It does not worry. It has never worried. You are slightly jealous.)', 'Bêê. (Elle ne s’inquiète pas. Jamais. Vous êtes un peu jaloux.)']], { wander: true })),
    chat('bird6', 25, 9, 'bird', 'villager', [['Tweet. (No barn. No granary. Eats well. You have questions.)', 'Cui-cui. (Pas de grange. Pas de grenier. Mange bien. Vous avez des questions.)']]),
    chat('kid8', 9, 18, 'kid', 'kid', [['I counted the lilies. One thousand two hundred and four. Then I sneezed and had to start over.', 'J’ai compté les lys. Mille deux cent quatre. Puis j’ai éternué et j’ai dû recommencer.']], { wander: true }),
    s5Rest('fire7', 24, 15, 'A shepherd’s fire among the lilies. Not even Solomon in all his glory was warmed like this. HP fully restored.', 'Un feu de berger parmi les lys. Même Salomon dans toute sa gloire n’a pas été réchauffé ainsi. PV entièrement restaurés.'),
    jar('jar6d', 30, 11, 'honey', 1, 'A comb of wild honey wedged in an old olive. The bees have decided you are not a worry.', 'Un rayon de miel sauvage dans un vieil olivier. Les abeilles ont décidé que vous n’étiez pas un souci.')
  ];
  const trig = [exitTrig(0, 13, 2, 5, 'build5', 33, 15, 'left', () => true)];
  s5Ground(m, npcs, '.');
  s5Finish(m, { seed: 101, edge: ['B', 'L', 'b', 'B', 'o'], deep: ['L', 'C', 'B', 'L'] });
  s5Scatter(m, [['B', 4], ['b', 6], ['o', 4], [',', 20]], s5Keep(npcs, trig), 103);
  return { id: 'lilies5', shaped: true, pal: 'galilee', fx: 'sparkle', name: L('The Lilies', 'Les lys des champs'), w, h, g: m.g, music: 'calm', enc: null, npcs, trig };
};

/* ===================== THE ROCK TOMBS (dead end, an interior under Nain's cliff) ===================== */
MAPS.tomb5 = () => {
  const w = 26, h = 20, m = SB(w, h, 'sg5tomb');
  m.rect('g', 4, 5, 18, 9); m.rect('g', 11, 14, 3, 5);
  for (let x = 5; x <= 20; x += 3) m.set(x, 4, 'i'); m.set(11, 4, 'I'); m.set(17, 4, 'G');
  const npcs = [
    { id: 'digger6', x: 8, y: 10, spr: 'villagerC', talk: async () => say(G.flags.nainDone
      ? Q('villager', 'Business has been slow. A boy sat up on the bier today and walked home. Terrible for my reputation.', 'Les affaires vont au ralenti. Un garçon s’est assis sur le brancard aujourd’hui et il est rentré chez lui à pied. Terrible pour ma réputation.')
      : Q('villager', 'Business is good. Which is the worst thing you can say in my trade.', 'Les affaires vont bien. Ce qui est la pire chose à dire dans mon métier.')) },
    chat('mourner6', 20, 9, 'woman', 'villager', [['Professional mourner. Off duty. Weeping without pay is bad for the voice.', 'Pleureuse professionnelle. Pas de service. Pleurer gratuitement abîme la voix.']]),
    { id: 'linen6', x: 12, y: 6, spr: 'bundle', turn: false, solid: true, talk: s5Say('A shroud, folded very neatly on a ledge. Whoever left it was in no hurry. The tombs round here seem to do that.', 'Un linceul plié bien proprement sur une saillie. Celui qui l’a laissé n’était pas pressé. Les tombes du coin ont l’air de faire ça.') },
    jar('jar6e', 5, 12, 'myrrh', 1, 'A pot of burial spices, never opened. In the end the family kept the hope instead.', 'Un pot d’aromates funéraires, jamais ouvert. La famille a fini par garder l’espoir à la place.'),
    jar('jar6f', 21, 12, 'wine', 1, 'A mourner’s wine for the road home. Grief gives a thirst.', 'Un vin de deuilleur pour le chemin du retour. Le chagrin donne soif.')
  ];
  const trig = [exitTrig(11, 18, 3, 2, 'nain', 8, 10, 'down', () => true)];
  s5Ground(m, npcs, 'g');
  s5Finish(m, { seed: 111, edge: ['^'], deep: ['^'] });
  return { id: 'tomb5', shaped: true, pal: 'warm', tint: 'rgba(10,10,40,.16)', name: L('The Rock Tombs', 'Les tombes taillées'), w, h, g: m.g, music: 'calm', enc: { pool: ['batling'], min: 16, max: 28 }, npcs, trig };
};

/* debug jumps for the new maps */
XJ(5, 'magdala5', 9, 'Magdala (optional)', 'Magdala (optionnel)', () => { chapterParty(); G.chapter = 5; W.load('magdala5', 30, 15, 'left'); });
XJ(5, 'look5', 9, 'The Lookout (optional)', 'Le belvédère (optionnel)', () => { chapterParty(); G.chapter = 5; W.load('look5', 3, 14, 'right'); });
XJ(5, 'lilies5', 9, 'The Lilies (optional)', 'Les lys des champs (optionnel)', () => { chapterParty(); G.chapter = 5; W.load('lilies5', 3, 15, 'right'); });
XJ(5, 'tomb5', 9, 'The Rock Tombs (optional)', 'Les tombes taillées (optionnel)', () => { chapterParty(); G.chapter = 5; W.load('tomb5', 12, 16, 'up'); });
