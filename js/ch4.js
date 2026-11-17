'use strict';
/* ===================== CHAPTER 4 — Bread, Waves and Light (Mark 5, 6, 8, 9 · Matthew 14, 16, 17 · John 6) ===================== */

ENEMY.legion = {
  id: 'legion', name: L('Legion', 'Légion'), art: 'legion', hp: 110, def: 1, atk: 5, exp: 70, gold: 0, music: 'boss', noFlee: true, scale: 1.2, autoSpare: true, bg: '#0a0610',
  intro: hint('A man from the tombs rushes at you, shouting with a crowd of voices. They all want to speak first.', 'Un homme sorti des tombeaux se précipite en criant de plusieurs voix. Elles veulent toutes parler en premier.'),
  check: hint('LEGION — ATK 5 DEF 1. A whole legion of unclean spirits sharing one very tired man. Name them, then command them.', 'LÉGION — ATQ 5 DÉF 1. Toute une légion d’esprits impurs dans un seul homme épuisé. Nommez-les, puis commandez-les.'),
  flavorFn: b => b.flags.named ? hint('The spirits know who you are. They are... negotiating.', 'Les esprits savent qui vous êtes. Ils... négocient.') : hint('The man has broken every chain they ever put on him.', 'L’homme a brisé toutes les chaînes qu’on lui a mises.'),
  acts: [
    { name: L('Ask Its Name', 'Demander son nom'), need: b => !b.flags.named, fn: async b => { b.flags.named = 1; b.addMercy(15); await b.say(hint('“What is your name?” “My name is Legion, for we are many.” The voices overlap. Several say “sorry”.', '« Quel est ton nom ? » « Mon nom est Légion, car nous sommes nombreux. » Les voix se chevauchent. Plusieurs disent « pardon ».')); } },
    { name: L('Calm the Man', 'Apaiser l’homme'), mercy: 15, text: hint('You speak gently to the man himself, not to the spirits. He stops struggling for a moment. A tear rolls down.', 'Vous parlez doucement à l’homme lui-même, pas aux esprits. Il cesse de se débattre un instant. Une larme coule.') },
    { name: L('“Come out of the man!”', '« Sors de cet homme ! »'), need: b => b.flags.named && b.member() === 'jesus', fn: async b => { b.mercy = 100; b.shake = .6; Sound.sfx('heal'); await b.say(hint('“Come out of this man, you impure spirit!” The voices scream, then beg: “Don’t send us far away! Send us into the pigs!” Jesus allows it.', '« Esprit impur, sors de cet homme ! » Les voix hurlent, puis supplient : « Ne nous envoie pas au loin ! Envoie-nous dans les porcs ! » Jésus le permet.')); } }
  ],
  talk: b => [L('WE ARE LEGION!', 'NOUS SOMMES LÉGION !'), L('Technically a legion is six thousand. We stopped counting.', 'Techniquement, une légion, c’est six mille. Nous avons arrêté de compter.'), L('What do you want with us, Son of the Most High?!', 'Que nous veux-tu, Fils du Dieu Très-Haut ?!'), L('Please. Not the abyss. Anything but the abyss.', 'S’il te plaît. Pas l’abîme. Tout sauf l’abîme.')][b.turn % 4],
  pickPattern: b => [() => P.homing({ iv: .55, n: 2, spd: 46, home: 2.6, dur: 6.5 }), () => P.spears({ iv: .7, spd: 220, dur: 6.5 }), () => P.closing({ iv: 1.2, n: 24, spd: 42, dur: 6.5 }), () => P.pendulum({ iv: 1.6, chain: 7, len: 62, dur: 6.5 }), () => P.orbit({ iv: 1.4, n: 12, dur: 7 })][b.turn % 5],
  spareText: hint('The spirits leave the man. The man sits at Jesus’s feet, dressed and in his right mind.', 'Les esprits quittent l’homme. L’homme est assis aux pieds de Jésus, vêtu et dans son bon sens.'),
  defeatText: hint('The legion scatters, wailing. The man collapses, free.', 'La légion se disperse en gémissant. L’homme s’effondre, libre.')
};
ENEMY.spirit = {
  id: 'spirit', name: L('The Silent Spirit', 'L’Esprit muet'), art: 'spirit', hp: 150, def: 2, atk: 6, exp: 100, gold: 0, music: 'boss', noFlee: true, scale: 1.2, autoSpare: true, bg: '#090d18',
  intro: hint('At the foot of the mountain, a father kneels beside his convulsing son. The disciples could not help. The scribes are enjoying this.', 'Au pied de la montagne, un père est agenouillé près de son fils convulsé. Les disciples n’ont pas pu l’aider. Les scribes s’en réjouissent.'),
  check: hint('SILENT SPIRIT — ATK 6 DEF 2. It has stolen the boy’s voice. “This kind can come out only by prayer.” Your own commands will not work.', 'ESPRIT MUET — ATQ 6 DÉF 2. Il a volé la voix du garçon. « Cette sorte ne peut sortir que par la prière. » Vos propres ordres ne marcheront pas.'),
  flavorFn: b => (b.flags.pray || 0) >= 2 ? hint('The air is heavy and clear at the same time. Something has been prepared.', 'L’air est à la fois lourd et limpide. Quelque chose a été préparé.') : hint('The boy’s father looks at you with an exhausted hope.', 'Le père du garçon vous regarde avec un espoir épuisé.'),
  acts: [
    { name: L('Try to Cast It Out', 'Essayer de le chasser'), need: b => b.member() !== 'jesus', fn: async b => { b.shake = .2; await b.say(hint('“In the name of... uh... the Master’s name, come out!” Nothing happens. The spirit yawns, without opening its mouth.', '« Au nom de... euh... du Maître, sors ! » Il ne se passe rien. L’esprit bâille, sans ouvrir la bouche.')); } },
    { name: L('Pray', 'Prier'), need: b => (b.flags.pray || 0) < 2, fn: async b => { b.flags.pray = (b.flags.pray || 0) + 1; Sound.sfx('heal'); G.heal(4); await b.say(hint('You pray. For a moment, the air lightens, and the bullets in your mind slow down. +4 HP.', 'Vous priez. Un instant, l’air s’allège, et les projectiles de votre esprit ralentissent. +4 PV.')); } },
    { name: L('Speak to the Father', 'Parler au père'), need: b => b.member() === 'jesus' && !b.flags.father, fn: async b => { b.flags.father = 1; b.flags.pray = (b.flags.pray || 0) + 1; Sound.sfx('heal'); await b.say(hint('“Everything is possible for one who believes.” The father cries out: “I do believe; help my unbelief!”', '« Tout est possible à celui qui croit. » Le père s’écrie : « Je crois ; viens en aide à mon incrédulité ! »')); } },
    { name: L('“Come out of him!”', '« Sors de lui ! »'), need: b => b.member() === 'jesus' && (b.flags.pray || 0) >= 2, fn: async b => { b.mercy = 100; b.shake = .7; Sound.sfx('heal'); await b.say(hint('“You deaf and mute spirit, I command you: come out of him and never enter him again!”', '« Esprit muet et sourd, je te l’ordonne : sors de lui et n’y rentre plus jamais ! »')); } }
  ],
  talk: b => [L('(A terrible, very loud silence.)', '(Un terrible silence, très bruyant.)'), L('(The boy convulses. The wind stops.)', '(Le garçon se convulse. Le vent s’arrête.)'), L('(...)', '(...)')][b.turn % 3],
  pickPattern: b => [() => P.silence({ iv: 1.7, n: 16, R: 34, dur: 7 }), () => P.zones({ iv: 1.5, dur: 7 }), () => P.cross({ iv: 1.2, dur: 6.5 }), () => P.silence({ iv: 1.4, n: 18, R: 28, delay: .8, dur: 7 }), () => P.eyes({ iv: .9, n: 2, dur: 6.5 }), () => P.zigzag({ rate: 9, freq: 6, amp: 26, spd: 58, dur: 6 })][b.turn % 6],
  spareText: hint('The spirit shrieks and leaves. The boy lies so still that many say, “He is dead.” But Jesus takes his hand, and lifts him to his feet. (Mark 9:26-27)', 'L’esprit pousse un cri et sort. Le garçon est si immobile que beaucoup disent : « Il est mort. » Mais Jésus le prend par la main et le relève. (Marc 9:26-27)'),
  defeatText: hint('The spirit is driven out. Jesus lifts the boy to his feet.', 'L’esprit est chassé. Jésus relève le garçon.')
};


/* ---------- helpers for this chapter's maps (the chapter 3 helpers are reused) ---------- */
const c4p = c3person, c4t = c3thing;
const c4fire = (id, x, y) => ({ id, x, y, spr: 'fire', turn: false, noShadow: true, talk: async () => { G.full(); Sound.sfx('heal'); await say(N('You rest by the fire. HP fully restored.', 'Vous vous reposez près du feu. PV entièrement restaurés.')); } });
const c4sign = (id, x, y, en, fr) => c3thing(id, x, y, 'sign', en, fr);
/* a gate that is shut for now: a line of text, and the player is walked back */
const c4held = (x, y, w, h, cond, en, fr, bx, by) => ({ id: 'held_' + x + '_' + y, x, y, w, h, repeat: true, if: cond, run: async () => { await say(N(en, fr)); await W.walk('player', bx, by, 70); } });

/* ---------- 1. The landing at Gerasa: the boat is pulled up on the shore, the tombs are on the skyline ---------- */
MAPS.gerasalanding = () => {
  const m = MB(36, 18, '.'), npcs = []; m.scatter(',', 50); m.scatter('b', 6, ['.', ','], [[0, 6, 36, 6]]);
  m.border('T', 1); c3ridge(m, 36, 2, 1.5);
  const sh = y => 8 + Math.round(1.3 * Math.sin(y / 2.2));
  for (let y = 0; y < 18; y++) { const s = sh(y); m.rect('~', 0, y, s - 1, 1); m.set(s - 1, y, '+'); m.rect('s', s, y, 3, 1); }
  m.path('=', [[11, 9], [24, 9], [35, 9]], 2); m.rect('=', 34, 8, 2, 3);
  for (const x of [27, 30, 33]) m.set(x, 5, 'M');                               // the first tombs, seen from the beach
  c3lm(m, npcs, 'netrack', 13, 14, 3);
  npcs.push(
    { id: 'boatL', x: 6, y: 9, spr: 'boat', turn: false, noShadow: true, solid: true, talk: async () => say(N('The boat you crossed in. Peter has already tied it up four times, in four different knots.', 'La barque de la traversée. Pierre l’a déjà amarrée quatre fois, avec quatre nœuds différents.')) },
    c4p('ferry', 9, 12, 'villagerB', 'I bring you across. I do NOT bring you up there. My last passenger came back with a chain. Well. HE didn’t come back with it. It came back by itself.', 'Je vous amène de l’autre côté. Je ne vous amène PAS là-haut. Mon dernier passager est revenu avec une chaîne. Enfin, ELLE est revenue toute seule.'),
    c4p('fisherG', 10, 15, 'villager', 'Gentile fish. Same as Jewish fish. Tastes the same. I checked. Twice. Do not tell Peter.', 'Du poisson païen. Comme le poisson juif. Même goût. J’ai vérifié. Deux fois. Ne le dites pas à Pierre.'),
    c4p('swineL', 24, 11, 'swineherd', 'You are not from here. Do not go to the tombs. We used to hear him at night. And in the day. Mostly in the day, actually.', 'Vous n’êtes pas d’ici. N’allez pas aux tombeaux. On l’entendait la nuit. Et le jour. Surtout le jour, en fait.', { dir: 'left' }),
    c4p('boyL', 16, 6, 'boy', 'Are those Jewish people? Are they going UP there? ...I like them.', 'C’est des Juifs, ça ? Ils montent LÀ-HAUT ? ...Je les aime bien.'),
    { id: 'pigL', x: 28, y: 13, spr: 'pig', wander: true, talk: async () => say(N('Oink. (This pig has a funny feeling about this chapter.)', 'Groin. (Ce cochon a un drôle de pressentiment à propos de ce chapitre.)')) },
    c4sign('signL', 20, 8, '“GERASA. Decapolis. Greek-speaking. Pigs left. Pigs right. Pigs ahead.”', '« GÉRASA. Décapole. Grec courant. Porcs à gauche. Porcs à droite. Porcs devant. »'),
    c4fire('fireL', 13, 5));
  return { id: 'gerasalanding', name: L('The Landing at Gerasa', 'Le débarquement à Gérasa'), w: m.w, h: m.h, g: m.g, music: 'dark', fixed: [[26, 3, 9, 4]], npcs, trig: [c3gate(34, 8, 2, 3, 'gerasa', 2, 11, 'right')] };
};

/* ---------- 2. The tombs: rock-cut graves in the cliff, broken chains, the man who lives there ---------- */
MAPS.gerasa = () => {
  const m = MB(38, 22, 'q'), npcs = []; m.scatter('s', 40, ['q']); m.scatter('x', 12, ['q', 's'], [[0, 9, 38, 6]]); m.scatter('O', 14, ['q', 's'], [[0, 8, 38, 6]]);
  m.rect('^', 0, 0, 38, 5); for (let x = 0; x < 38; x++) m.set(x, 5, [3, 8, 13, 18, 24, 29, 34].includes(x) ? 'M' : ((x * 5) % 3 === 0 ? '^' : 'q'));
  m.border('^', 1); m.path('=', [[0, 11], [16, 11], [24, 14], [37, 14]], 2); m.rect('=', 0, 10, 1, 4); m.rect('=', 36, 13, 2, 3);
  c3lm(m, npcs, 'tomb', 27, 8, 3); c3lm(m, npcs, 'bigrock', 8, 17, 2);
  npcs.push(
    { id: 'man', x: 30, y: 11, spr: 'demoniac', dir: 'left', talk: async () => say(N('(He does not seem to hear you. His eyes follow something you cannot see.)', '(Il ne semble pas vous entendre. Ses yeux suivent quelque chose que vous ne voyez pas.)')) },
    c4t('chain1', 14, 8, 'bundle', 'A chain. Not broken at the link. Broken at the iron. Somebody should write a very strongly worded letter to the blacksmith.', 'Une chaîne. Pas rompue au maillon. Rompue dans le fer. Quelqu’un devrait écrire une lettre très ferme au forgeron.'),
    c4t('chain2', 20, 16, 'bundle', 'Shackles for the feet, snapped. “Nobody was strong enough to subdue him.” (Mark 5:4)', 'Des entraves de pieds, brisées. « Personne n’avait la force de le dompter. » (Marc 5:4)'),
    c4t('chain3', 10, 15, 'bundle', 'The ground is dented where somebody beat himself with stones. It is very quiet here, and that is the worst part.', 'Le sol est creusé là où quelqu’un s’est frappé avec des pierres. Il règne ici un grand silence, et c’est le pire.'),
    c4t('chain4', 31, 16, 'bundle', 'A bundle of rags, a cooking pot, no fire. Somebody made a home here and forgot how.', 'Un baluchon de chiffons, une marmite, pas de feu. Quelqu’un a fait de cet endroit un foyer et a oublié comment.'),
    c4p('watcher1', 3, 9, 'villagerC', 'I will wait here. ...Over here. A bit further. It is a very good wall. I will be behind the wall.', 'J’attends ici. ...Là. Un peu plus loin. C’est un très bon mur. Je serai derrière le mur.'),
    c4p('watcher2', 3, 13, 'woman', 'He used to be my cousin. We leave bread at the edge. Every few days it is gone and the basket is back, neatly.', 'Il était mon cousin. On laisse du pain à la lisière. Tous les quelques jours, il a disparu et le panier est rendu, bien rangé.', { dir: 'right' }),
    c4sign('signT', 6, 12, '“TOMBS. Not residential. Not a place to be. (He is there anyway.)”', '« TOMBEAUX. Zone non résidentielle. Pas un lieu où rester. (Il y est quand même.) »'));
  npcs.forEach(n => { if (n.id === 'man') n.visible = () => !G.flags.legionDone; });
    return { id: 'gerasa', name: L('The Tombs of the Gerasenes', 'Les tombeaux des Géraséniens'), w: m.w, h: m.h, g: m.g, music: 'dark', tint: 'rgba(20,10,40,.18)', fixed: [[0, 0, 38, 6]], look: { theme: 'desert', edge: ['^', 'O', '^', 'x'], deep: ['^'] }, npcs, trig: [c3gate(0, 10, 1, 4, 'gerasalanding', 33, 9, 'left'), c3gate(36, 13, 2, 3, 'pasture', 2, 9, 'right'), { id: 'legion', x: 12, y: 9, w: 4, h: 5, repeat: true, if: () => !G.flags.legionDone, run: legionScene }] };
};

/* ---------- 3. The pasture and THE CLIFF: pigs graze on the plateau, the lake lies at the foot of a sheer drop ---------- */
MAPS.pasture = () => {
  const m = MB(44, 24, '.'), npcs = []; m.scatter(',', 90); m.scatter('b', 10, ['.', ','], [[0, 5, 44, 14]]);
  m.border('T', 1);
  m.rect('~', 0, 19, 44, 5); m.rect('s', 0, 17, 12, 2); m.rect('+', 0, 19, 12, 1);                    // the lake, and a beach where the slope comes down
  for (let x = 12; x < 44; x++) {
    if (x >= 27 && x <= 30) { m.set(x, 15, '.'); m.rect('^', x, 16, 1, 3); m.set(x, 19, '+'); }          // the promontory: the cliff is taller here
    else { m.rect('^', x, 15, 1, 3); m.set(x, 18, '+'); }
  }
  for (const x of [14, 19, 23, 34, 38]) m.set(x, 14, 'o');                                              // boulders along the lip
  m.path('=', [[0, 9], [28, 9]], 2); m.path('=', [[28, 9], [28, 15]], 2); m.path('=', [[21, 9], [21, 0]], 2); m.rect('=', 0, 8, 1, 3);
  m.rect('f', 5, 10, 9, 6); m.rect('h', 6, 11, 7, 4); m.set(13, 12, 'h'); m.set(13, 13, 'h');           // the pig pen, with a gate on its east side
  c3lm(m, npcs, 'tent', 3, 5, 3); c3lm(m, npcs, 'bigrock', 36, 8, 2);
  const pigs = [[7, 12], [9, 13], [11, 14], [18, 11], [21, 12], [24, 11], [16, 6], [25, 5], [33, 11], [34, 5], [30, 7], [14, 11]];
  pigs.forEach(([x, y], i) => npcs.push({ id: 'pig' + (i + 1), x, y, spr: 'pig', wander: true, talk: async () => say(N(['Oink. (This one has no idea what is about to happen.)', 'Oink. It is eating something it should not eat.', 'Oink. A very calm pig. Suspiciously calm.', 'Oink. Oink. (It is writing a will.)'][i % 4], ['Groin. (Celui-ci n’a aucune idée de ce qui va arriver.)', 'Groin. Il mange quelque chose qu’il ne devrait pas manger.', 'Groin. Un cochon très calme. Suspicieusement calme.', 'Groin. Groin. (Il rédige son testament.)'][i % 4])) }));
  npcs.push(
    { id: 'boatP', x: 7, y: 22, spr: 'boat', turn: false, noShadow: true, solid: true, talk: async () => say(N('A fishing boat, anchored well offshore. The fisherman says he would rather watch this part from the water.', 'Une barque de pêche, ancrée loin du bord. Le pêcheur préfère regarder cette partie depuis l’eau.')) },
    c4p('herd', 23, 9, 'swineherd', 'Strange man down there, in the tombs. Please do not tell me the pigs have been looking at him. They have. They are very sensitive.', 'Drôle d’homme, là-bas, dans les tombeaux. Ne me dites pas que les porcs l’ont regardé. Si. Ils sont très sensibles.'),
    c4p('herd2', 15, 8, 'swineherd', 'Two thousand pigs. I know each by name. I only remember four. They were the ones I liked.', 'Deux mille porcs. Je les connais tous par leur nom. Je n’en retiens que quatre. Ceux que j’aimais bien.', { dir: 'right' }),
    c4p('pigboy', 12, 8, 'boy', 'I wash the pigs. They are the cleanest pigs in Decapolis. They hate it.', 'Je lave les porcs. Ce sont les porcs les plus propres de la Décapole. Ils détestent ça.'),
    c4sign('signC', 26, 12, '“THE EDGE. Steep bank. Drop: three men. Please do not run with pigs. Please do not run as pigs.”', '« LE BORD. Falaise à pic. Hauteur : trois hommes. Prière de ne pas courir avec les porcs. Prière de ne pas courir en porc. »'),
    c4fire('fireP', 8, 8));
  npcs.forEach(n => { if (/^(pig\d+|herd2?|pigboy)$/.test(n.id)) n.visible = () => !G.flags.pigsGone; });
    return { id: 'pasture', name: L('The Pasture and the Cliff', 'Le pâturage et la falaise'), w: m.w, h: m.h, g: m.g, music: 'dark', fixed: [[12, 13, 32, 11], [0, 17, 12, 7], [27, 8, 4, 6]], npcs, trig: [c3gate(0, 8, 1, 3, 'gerasa', 35, 14, 'left'), c3gate(21, 0, 2, 1, 'gerasatown', 17, 18, 'up', () => !!G.flags.legionDone)] };
};

/* ---------- 4. Gerasa town: the swineherds run in, the town comes out, and asks Jesus to leave ---------- */
MAPS.gerasatown = () => {
  const m = MB(36, 22, '.'), npcs = []; m.scatter(',', 30); m.border('T', 1);
  m.rect('l', 0, 10, 35, 3); m.rect('m', 13, 8, 10, 7);
  for (const x of [3, 6, 9, 26, 29, 32]) { m.set(x, 9, 'U'); m.set(x, 13, 'U'); }                       // the colonnaded street of a Greek city
  for (const [x, w, d, dx] of [[2, 7, 3, 5], [10, 6, 2, 12], [20, 6, 3, 23], [28, 6, 2, 30]]) { m.house(x, 2, w, 5, d, 2); m.rect('m', dx, 7, 1, 3); }
  for (let x = 2; x <= 10; x++) m.set(x, 15, x % 2 ? 'H' : 'A');                                         // market stalls
  m.rect('m', 16, 15, 4, 7); c3lm(m, npcs, 'well', 26, 17, 2); m.house(28, 15, 6, 5, 2, 3); m.rect('m', 30, 20, 1, 2);
  npcs.push(
    c4p('herdA', 17, 9, 'swineherd', 'TWO. THOUSAND. PIGS. Gone! In the lake! ALL of them! One minute they were grazing, the next, a man shouted at a man and...', 'DEUX. MILLE. PORCS. Partis ! Dans le lac ! TOUS ! Une minute ils broutaient, la suivante, un homme a crié sur un autre homme et...', { dir: 'down' }),
    c4p('herdB', 19, 10, 'swineherd', 'The man who lived in the tombs is sitting at his feet. Wearing clothes. Asking for tea. I do not know which part scares me more.', 'L’homme des tombeaux est assis à ses pieds. Habillé. Il demande du thé. Je ne sais pas ce qui m’effraie le plus.', { dir: 'left' }),
    c4p('healed', 17, 12, 'villagerC', 'They keep looking at me like I am going to bite them. I would like to say that I have not bitten anyone in two days. It is a start.', 'Ils me regardent tous comme si j’allais les mordre. Je voudrais dire que je n’ai mordu personne depuis deux jours. C’est un début.', { dir: 'right' }),
    c4p('elder', 20, 12, 'steward', 'We are good people. We do not want trouble. Will you please, ever so politely, leave. We say it with great respect. We are terrified.', 'Nous sommes des gens bien. Nous ne voulons pas d’ennuis. Voulez-vous, très poliment, partir. Nous le disons avec grand respect. Nous sommes terrifiés.', { dir: 'left' }),
    c4p('town1', 15, 13, 'woman', 'It was a legion. A LEGION. In my own town. I always said that man was not just “unwell”. Nobody listens to me.', 'C’était une légion. UNE LÉGION. Dans ma propre ville. J’ai toujours dit que cet homme n’était pas juste « malade ». Personne ne m’écoute.'),
    c4p('town2', 21, 14, 'villagerB', 'My brother-in-law owns half those pigs. Well. Owned. We have a family dinner on Friday. It will be... loud.', 'Mon beau-frère possédait la moitié de ces porcs. Enfin. Possédait. Il y a un dîner de famille vendredi. Ce sera... bruyant.'),
    c4p('town3', 6, 11, 'kid', 'Can I touch the chain? ...He said I can touch the chain. It is just a chain now. It was very loud before.', 'Je peux toucher la chaîne ? ...Il a dit oui. Ce n’est plus qu’une chaîne. Avant, elle faisait beaucoup de bruit.'),
    c4p('baker', 5, 16, 'woman', 'Bread! Fresh! ...Not for the people who sent him away. Bread for the others. I am joking. Bread for everyone.', 'Du pain ! Frais ! ...Pas pour ceux qui l’ont renvoyé. Du pain pour les autres. Je plaisante. Du pain pour tout le monde.'),
    c4p('merchant', 9, 16, 'clerk', 'Business is very bad. The pigs were our main export. I am now the main export. Of nothing.', 'Les affaires vont très mal. Les porcs étaient notre principale exportation. Maintenant, c’est moi, l’exportation principale. De rien.'),
    c4p('guard', 33, 11, 'soldier', 'I was told: if the man in chains comes, stop him. I was not told what to do if he comes dressed and calm.', 'On m’a dit : si l’homme aux chaînes vient, arrêtez-le. On ne m’a pas dit quoi faire s’il vient habillé et calme.', { dir: 'left' }),
    c4sign('signG', 25, 12, '“GERASA. Pop. ~3,000. Pigs: pending.”', '« GÉRASA. Pop. ~3 000. Porcs : en cours. »'));
  npcs.forEach(n => { if (/^(healed|herdA|herdB|elder)$/.test(n.id)) n.visible = () => !!G.flags.legionDone; });
    return { id: 'gerasatown', name: L('Gerasa, the Town', 'La ville de Gérasa'), w: m.w, h: m.h, g: m.g, music: 'calm', polished: true, shaped: true, npcs, trig: [c3gate(16, 21, 4, 1, 'pasture', 21, 2, 'down')] };
};

/* ---------- 5. The streets of Capernaum by the lake: the crowd, the woman, the road to Jairus' door ---------- */
MAPS.capstreet = () => {
  const m = MB(44, 20, '.'), npcs = []; m.scatter(',', 40); m.border('T', 1);
  const top = x => 15 + Math.round(.8 * Math.sin(x / 5));
  for (let x = 0; x < 44; x++) { const y = top(x); m.rect('s', x, y - 2, 1, 2); m.set(x, y, '+'); m.rect('~', x, y + 1, 1, 20 - y - 1); }
  m.rect('=', 0, 10, 44, 2); m.rect('_', 5, 13, 2, 5);
  m.house(3, 3, 6, 5, 3, 1); m.rect('=', 6, 8, 1, 2); m.house(12, 3, 6, 5, 2, 3); m.rect('=', 14, 8, 1, 2); m.house(21, 3, 6, 5, 3, 0); m.rect('=', 24, 8, 1, 2);
  m.house(30, 2, 10, 6, 4, 2); m.rect('=', 34, 8, 1, 3);                                                 // Jairus' house: the biggest on the street, the synagogue ruler's
  for (const x of [8, 29]) m.set(x, 13, 'p');
  npcs.push(
    { id: 'boatJ', x: 3, y: 16, spr: 'boat', turn: false, noShadow: true, solid: true, talk: async () => say(N('The boat that brought you back across. Peter would like it noted that he did not drive.', 'La barque qui vous a ramenés. Pierre aimerait qu’on note qu’il n’a pas barré.')) },
    c4p('jairusN', 33, 12, 'jairus', 'Teacher! My little daughter is dying! Please come, put your hands on her, so that she will be healed and live!', 'Maître ! Ma petite fille est mourante ! Viens lui imposer les mains, afin qu’elle soit sauvée et qu’elle vive !', { dir: 'left' }),
    c4p('bleedW', 16, 13, 'woman', '(She does not say anything. She is looking at the edge of a cloak. Twelve years. Twelve years of doctors.)', '(Elle ne dit rien. Elle regarde le bord d’un manteau. Douze ans. Douze ans de médecins.)', { dir: 'right' }),
    c4p('physician', 20, 13, 'clerk', 'I charged her everything. She is, medically speaking, worse. I have a very good reputation. Please do not look at the receipt.', 'Je lui ai pris tout ce qu’elle avait. Elle va, médicalement parlant, plus mal. J’ai une très bonne réputation. Ne regardez pas le reçu.'),
    c4p('mourn1', 32, 9, 'woman', 'WAAAH! ...Is it time yet? Nobody has said it is time. I am just getting ready.', 'OUIIIN ! ...C’est l’heure ? Personne n’a dit que c’était l’heure. Je me prépare, c’est tout.'),
    c4p('mourn2', 36, 9, 'woman', 'Professional mourning, two for the price of one. But you have to say so beforehand.', 'Deuil professionnel, deux pour le prix d’un. Mais il faut le dire à l’avance.'),
    c4p('flute', 38, 10, 'villagerB', '(He plays a very sad flute tune. He looks hopeful. This may not be the right house to be hopeful in.)', '(Il joue un air de flûte très triste. Il a l’air plein d’espoir. Ce n’est peut-être pas la bonne maison pour ça.)'),
    c4p('messenger', 27, 12, 'villager', 'I am running! I do not know what to say! I will say it when I get there! It is not good!', 'Je cours ! Je ne sais pas quoi dire ! Je le dirai en arrivant ! Ce n’est pas bon !', { dir: 'right' }),
    ...[[8, 11], [11, 12], [14, 11], [18, 11], [23, 12], [26, 11]].map(([x, y], i) => c4p('cr' + i, x, y, ['villager', 'woman', 'villagerB', 'kid', 'villagerC', 'woman'][i], ['Everyone is going the same way. I thought it was a parade. It is not a parade.', 'Everybody is pushing. I only wanted to buy fish.', 'He heals people. Please let me see. I am short.', 'Is this about the synagogue man’s daughter? My mum says she is very sick.', 'The crowd is so tight I cannot even faint properly.', 'I will touch his robe. I will touch it, I will do it very quietly.'][i], ['Tout le monde va dans le même sens. Je croyais à un défilé. Ce n’est pas un défilé.', 'Tout le monde pousse. Je voulais juste acheter du poisson.', 'Il guérit les gens. Laissez-moi voir. Je suis petit.', 'C’est à propos de la fille du chef de la synagogue ? Ma mère dit qu’elle est très malade.', 'La foule est si serrée que je ne peux même pas m’évanouir correctement.', 'Je vais toucher son manteau. Je le toucherai, très discrètement.'][i], { wander: true })),
    c4sign('signJ', 9, 12, '“SYNAGOGUE ↑. Lectures: Sabbath. Healings: apparently now.”', '« SYNAGOGUE ↑. Enseignements : sabbat. Guérisons : désormais, apparemment. »'));
  npcs.forEach(n => { if (/^(jairusN|bleedW|messenger)$/.test(n.id)) n.visible = () => !G.flags.jairusDone; if (n.id === 'jairusN') n.talk = async () => say(Q('jairus', 'Please hurry!', 'Dépêchez-vous, je vous en prie !')); });
    return { id: 'capstreet', name: L('Lakeside Streets of Capernaum', 'Les rues de Capharnaüm, au bord du lac'), w: m.w, h: m.h, g: m.g, music: 'calm', polished: true, shaped: true, npcs, trig: [c3gate(42, 10, 2, 2, 'hillside', 2, 12, 'right', () => !!G.flags.jairusDone), c4held(42, 10, 2, 2, () => !G.flags.jairusDone, 'A man is running up the lane toward you. Someone needs help first.', 'Un homme court vers vous dans la ruelle. Quelqu’un a besoin d’aide d’abord.', 38, 11), c3enter('enter_jairus', 34, 8, 'jairushouse', 8, 9, () => !!G.flags.jairusDone), { id: 'jairus', x: 6, y: 10, w: 6, h: 3, repeat: true, if: () => !G.flags.jairusDone, run: jairusScene }] };
};

/* ---------- 6. Jairus' house: the girl's room, the mourners, the flutes (Mark 5:38-42) ---------- */
MAPS.jairushouse = () => {
  const m = MB(18, 12, '_'), npcs = []; m.border('#', 1); m.rect('#', 0, 0, 18, 2); m.rect('#', 10, 2, 1, 8); m.set(10, 6, '_'); m.set(10, 7, '_'); m.rect('c', 3, 6, 5, 3); m.set(8, 11, 'd');
  npcs.push(
    c4t('shelfJ', 3, 1, 'shelf', 'Scrolls from the synagogue, a lamp, and a very small embroidered cloth that has been folded and unfolded many times.', 'Des rouleaux de la synagogue, une lampe, et un tout petit tissu brodé, plié et déplié bien des fois.', { noShadow: true, fixed: true }),
    c4t('shelfJ2', 13, 1, 'shelf', 'A child’s things: a wooden sheep, a ribbon, a bowl with a crack that somebody has mended with great care.', 'Les affaires d’une enfant : un mouton en bois, un ruban, un bol fêlé que quelqu’un a réparé avec grand soin.', { noShadow: true, fixed: true }),
    c4t('bedJ', 14, 3, 'bed', 'A small bed with a green blanket. Twelve years ago it was a cradle. Twelve is the age of a girl who is almost grown up.', 'Un petit lit avec une couverture verte. Il y a douze ans, c’était un berceau. Douze ans, l’âge d’une fillette presque grande.'),
    c4p('girl', 15, 4, 'kid', '(She is very still. The room is full of people who all think they know what that means.)', '(Elle est très immobile. La pièce est pleine de gens qui croient tous savoir ce que cela veut dire.)'),
    c4p('mother', 12, 4, 'woman', '(She holds the girl’s hand and does not look up. Her lips move. She is praying, or counting, or both.)', '(Elle tient la main de la fillette et ne lève pas les yeux. Ses lèvres bougent. Elle prie, ou elle compte, ou les deux.)'),
    c4p('jairusH', 12, 7, 'jairus', 'He said, “Do not be afraid; just believe.” I am trying. I am trying so hard. Is it all right if I am afraid and believing at the same time?', 'Il a dit : « Ne crains pas ; crois seulement. » J’essaie. J’essaie très fort. Est-ce que je peux avoir peur et croire en même temps ?'),
    c4p('mourn3', 4, 4, 'woman', 'WAAAH!...', 'OUIIIN !...'),
    c4p('mourn4', 6, 4, 'woman', 'WAAAH... ...WAAAH. ...We have a very specific rhythm. Please do not interrupt it.', 'OUIIIN... ...OUIIIN. ...On a un rythme très précis. Ne l’interrompez pas.'),
    c4p('flute2', 4, 8, 'villagerB', '(The flutes stop. Somebody has said: “The child is not dead but asleep.” Everybody laughs. Then the flute player stops laughing, because He does not.)', '(Les flûtes s’arrêtent. Quelqu’un a dit : « L’enfant n’est pas morte, elle dort. » Tout le monde rit. Puis le joueur de flûte cesse de rire, parce que Lui, non.)'),
    c4p('mourn5', 7, 9, 'villager', 'He said she is sleeping. I have been a professional mourner for thirty years. I know a sleeping girl when I see one and this is NOT—...oh.', 'Il a dit qu’elle dort. Je suis pleureur professionnel depuis trente ans. Je connais une fille qui dort et celle-ci n’est PAS—...oh.'),
    c4t('tableJ', 4, 9, 'table', 'A table set for people who are not eating. The bread has been there since yesterday.', 'Une table dressée pour des gens qui ne mangent pas. Le pain est là depuis hier.'),
    c4fire('fireJ', 16, 8));
  return { id: 'jairushouse', name: L('Jairus’ House', 'La maison de Jaïre'), w: m.w, h: m.h, g: m.g, music: 'calm', polished: true, shaped: true, npcs, trig: [c3leave(8, 10, 'capstreet', 34, 9)] };
};

/* ---------- 7. The hillside of the feeding: "much grass", groups of fifty, twelve baskets, palms as in Doré ---------- */
MAPS.hillside = () => {
  const m = MB(48, 28, '.'), npcs = []; m.scatter(',', 150); m.scatter('b', 6, ['.', ','], [[0, 5, 36, 20]]);
  m.border('T', 1); c3ridge(m, 48, 2, 1.4);
  const top = x => 22 - Math.round((x - 30) * .4);
  for (let x = 30; x < 48; x++) { const y = top(x); m.rect('s', x, y - 2, 1, 2); m.set(x, y, '+'); m.rect('~', x, y + 1, 1, 28 - y - 1); }
  m.path('=', [[0, 12], [47, 12]], 2); m.rect('=', 0, 12, 1, 2); m.rect('=', 46, 12, 2, 2);
  for (const [x, y] of [[38, 9], [40, 8], [42, 9], [44, 8], [45, 10], [39, 11]]) m.set(x, y, 'p');
  m.rect('A', 2, 9, 1, 1); m.rect('H', 3, 9, 1, 1);
  c3lm(m, npcs, 'preach', 21, 10, 3);
  const kinds = ['villager', 'woman', 'villagerB', 'kid', 'villagerC'], lines = [['Sit in groups of fifty, he said. We are forty-nine. Somebody is missing and I am worried it is me.', 'Asseyez-vous par groupes de cinquante, a-t-il dit. Nous sommes quarante-neuf. Quelqu’un manque et j’ai peur que ce soit moi.'], ['Three days I have followed him. I brought a sandal. One sandal.', 'Je le suis depuis trois jours. J’ai apporté une sandale. Une seule.'], ['Is it true he will feed us? ...With THAT?', 'C’est vrai qu’il va nous nourrir ? ...Avec ÇA ?'], ['The grass is so green. I did not know grass could be this green. I am eating some. Just to be sure.', 'L’herbe est si verte. Je ne savais pas qu’elle pouvait l’être autant. J’en mange un peu. Pour être sûr.'], ['I came for the free bread. Do not tell the others. ...Oh, you are the others.', 'Je suis venu pour le pain gratuit. Ne le dites pas aux autres. ...Ah, vous êtes les autres.']];
  let k = 0; for (const [gx, gy] of [[5, 5], [11, 5], [17, 5], [26, 5], [5, 16], [11, 16], [17, 16], [24, 16], [30, 16]]) for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++, k++) npcs.push(c4p('sit' + k, gx + i, gy + j, kinds[k % 5], lines[k % 5][0], lines[k % 5][1], { dir: 'up' }));
  for (let i = 0; i < 12; i++) npcs.push(c4t('bk' + i, 6 + i, 9, 'bundle', 'A basket of leftovers. Twelve baskets. One for each of the Twelve. (Mark 6:43)', 'Un panier de restes. Douze paniers. Un pour chacun des Douze. (Marc 6:43)'));
  npcs.push(
    c4p('boyN', 24, 11, 'boy', 'I have five barley loaves and two fish. Mum packed them. She said: “Don’t share.” ...I am going to share.', 'J’ai cinq pains d’orge et deux poissons. Maman me les a préparés. Elle a dit : « Ne partage pas. » ...Je vais partager.', { dir: 'left' }),
    c4p('vendor', 3, 10, 'steward', 'Bread, fresh, one denarius! ...Today is a bad day. For me. It is a good day for everyone else.', 'Du pain frais, un denier ! ...Aujourd’hui n’est pas un bon jour. Pour moi. C’est un bon jour pour les autres.'),
    { id: 'boatH', x: 40, y: 20, spr: 'boat', turn: false, noShadow: true, solid: true, talk: async () => say(N('The boat the disciples will take at dusk. Jesus will not be in it.', 'La barque que les disciples prendront au crépuscule. Jésus n’y sera pas.')) },
    c4sign('signH', 36, 13, '“BETHSAIDA. A lonely place. Bring lunch.”', '« BETHSAÏDE. Un lieu désert. Apportez le déjeuner. »'),
    c4fire('fireH', 5, 22));
  npcs.forEach(n => { if (/^bk\d+$/.test(n.id)) n.visible = () => !!G.flags.feedDone; });
    return { id: 'hillside', name: L('The Green Hillside (the Feeding)', 'La colline verte (la multiplication)'), w: m.w, h: m.h, g: m.g, music: 'calm', fixed: [[30, 12, 18, 16], [37, 7, 9, 5]], npcs, trig: [c3gate(0, 12, 1, 2, 'capstreet', 41, 11, 'left'), c3gate(46, 12, 2, 2, 'gennesaret', 2, 9, 'right', () => !!G.flags.seaDone), { id: 'feed', x: 18, y: 8, w: 8, h: 6, repeat: true, if: () => G.flags.jairusDone && !G.flags.feedDone, run: feedScene }, { id: 'sea', x: 43, y: 11, w: 2, h: 4, repeat: true, if: () => G.flags.feedDone && !G.flags.seaDone, run: seaScene }, c4held(46, 12, 2, 2, () => !G.flags.seaDone, 'There is more to do on this hillside before moving on.', 'Il reste à faire sur cette colline avant de partir.', 40, 12)] };
};

/* ---------- 8. The lake at night: the mountain Jesus prays on, the boat far out, the lights of the far shore ---------- */
MAPS.sea = () => {
  const m = MB(56, 20, '~'), npcs = [];
  for (let y = 0; y < 20; y++) { const w = 9 + Math.round(1.5 * Math.sin(y / 2.3)); m.rect('^', 0, y, 3, 1); m.rect('.', 3, y, w - 5, 1); m.rect('s', w - 2, y, 2, 1); m.set(w, y, '+'); }
  for (let i = 0; i < 16; i++) { const y = (i * 7) % 20; if (m.get(4, y) === '.' && i % 2) m.set(4, y, 'L'); }
  m.rect('s', 3, 7, 6, 3); m.rect('s', 22, 3, 3, 2); m.set(23, 3, 'p');
  for (let y = 0; y < 20; y++) { m.rect('~', 49, y, 1, 1); m.set(50, y, '+'); m.rect('s', 51, y, 5, 1); }
  for (const [x, y] of [[53, 3], [54, 10], [52, 15], [54, 17]]) m.set(x, y, 'p');
  npcs.push(
    { id: 'boatS', x: 40, y: 9, spr: 'boat', turn: false, noShadow: true, solid: false, talk: async () => say(N('A boat, far out on the dark water. Someone is shouting about the wind.', 'Une barque, au large sur l’eau noire. Quelqu’un crie contre le vent.')) },
    { id: 'pas1', x: 38.9, y: 8.7, spr: 'andrew', dir: 'down', noShadow: true, solid: false, talk: async () => say(Q('andrew', 'Rowing! I cannot talk, I am rowing!', 'Je rame ! Je ne peux pas parler, je rame !')) },
    { id: 'pas2', x: 39.9, y: 8.7, spr: 'john', dir: 'down', noShadow: true, solid: false, talk: async () => say(Q('john', '...The wind is very loud. I am holding on.', '...Le vent est très fort. Je m’accroche.')) },
    { id: 'pas3', x: 40.9, y: 8.7, spr: 'philip', dir: 'down', noShadow: true, solid: false, talk: async () => say(Q('philip', 'Where would we even buy a new boat out here?', 'Où achèterait-on une nouvelle barque, par ici ?')) },
    { id: 'pasP', x: 39.4, y: 8.35, spr: 'peter', dir: 'left', noShadow: true, solid: false, talk: async () => say(Q('peter', 'Not now! Steer, pull, pray! In that order!', 'Pas maintenant ! Barrer, ramer, prier ! Dans cet ordre !')) },
    { id: 'boatS2', x: 30, y: 15, spr: 'boat', turn: false, noShadow: true, solid: false, talk: async () => say(N('Another boat, caught in the same wind. A fisherman is rowing and pretending he did not see anything walk past.', 'Une autre barque, prise dans le même vent. Un pêcheur rame en prétendant qu’il n’a rien vu passer.')) },
    { id: 'lightA', x: 53, y: 8, spr: 'fire', turn: false, noShadow: true, solid: false, talk: async () => say(N('The lights of Gennesaret, very far, very small, very warm.', 'Les lumières de Génésareth, très loin, très petites, très chaudes.')) },
    { id: 'lightB', x: 53, y: 12, spr: 'fire', turn: false, noShadow: true, solid: false, talk: async () => say(N('Somebody has lit a lamp on the shore, for the boat. Nobody told them to.', 'Quelqu’un a allumé une lampe sur la rive, pour la barque. Personne ne le lui a demandé.')) },
    c4fire('fireM', 6, 5),
    c4sign('signM', 5, 12, '“Here Jesus went up alone to pray. The rest of the night, the boat did not need him. Or so it seemed.”', '« C’est ici que Jésus est monté prier seul. Le reste de la nuit, la barque n’avait pas besoin de lui. Ou on le croyait. »'));
  return { id: 'sea', name: L('The Sea of Galilee, at Night', 'Le lac de Galilée, de nuit'), w: m.w, h: m.h, g: m.g, music: 'night', tint: 'rgba(0,8,50,.42)', pal: 'night', fx: 'mist', polished: true, shaped: true, npcs, trig: [] };
};

/* ---------- 9. Gennesaret: they land, and the whole region runs to bring the sick on their mats (Mark 6:53-56) ---------- */
MAPS.gennesaret = () => {
  const m = MB(40, 20, '.'), npcs = []; m.scatter(',', 50); m.border('T', 1);
  for (let x = 0; x < 40; x++) { const y = 15 + Math.round(.7 * Math.sin(x / 4)); m.rect('s', x, y - 2, 1, 2); m.set(x, y, '+'); m.rect('~', x, y + 1, 1, 20 - y - 1); }
  m.rect('=', 0, 9, 40, 2); m.rect('_', 5, 12, 3, 4);
  m.house(2, 2, 6, 5, 3, 1); m.rect('=', 5, 7, 1, 3); m.house(32, 2, 6, 5, 2, 3); m.rect('=', 34, 7, 1, 3);
  for (let x = 14; x <= 26; x++) m.set(x, 5, x % 2 ? 'A' : 'H');
  c3lm(m, npcs, 'netrack', 20, 13, 3);
  const sick = [[10, 7], [13, 7], [16, 7], [19, 7], [10, 12], [13, 12], [28, 7], [31, 12]];
  sick.forEach(([x, y], i) => { npcs.push(c4t('matG' + i, x, y, 'mat', 'A mat, a blanket, a very small cup of water. Whoever is on it is waiting.', 'Une natte, une couverture, un tout petit gobelet d’eau. Celui qui est dessus attend.')); npcs.push(c4p('sickG' + i, x + 1, y, i % 2 ? 'paralytic' : 'villagerB', ['If I can only touch the edge of his cloak... Just the edge. Not even the cloak.', 'My brother carried me three miles. I owe him a lot of favours. He mentioned it twice.', 'I have been lying here since morning. It is an honour to be early.', 'They say whoever touched it was healed. I will touch it very, very gently.'][i % 4], ['Si je peux seulement toucher le bord de son manteau... Juste le bord. Pas même le manteau.', 'Mon frère m’a porté sur trois milles. Je lui dois beaucoup de services. Il l’a mentionné deux fois.', 'Je suis allongé ici depuis ce matin. C’est un honneur d’être arrivé tôt.', 'On dit que quiconque l’a touché a été guéri. Je le toucherai très, très doucement.'][i % 4])); });
  npcs.push(
    { id: 'boatG', x: 4, y: 17, spr: 'boat', turn: false, noShadow: true, solid: true, talk: async () => say(N('The boat has barely touched the beach and the shore is already full. Peter wants to know if anyone has seen the mooring rope. Nobody has.', 'La barque touche à peine la plage et la rive est déjà pleine. Pierre demande si quelqu’un a vu l’amarre. Personne.')) },
    c4p('queue', 22, 10, 'villager', 'Number forty-seven. They said “sick people first”. I am only here for moral support. ...And a small cough.', 'Numéro quarante-sept. Ils ont dit « les malades d’abord ». Je suis juste là pour le soutien moral. ...Et une petite toux.'),
    c4p('followed', 25, 12, 'villagerC', 'We found you! The crowd from yesterday! Are you going to do the bread thing again? We brought baskets. Very big baskets.', 'On vous a retrouvé ! La foule d’hier ! Vous allez refaire le coup du pain ? On a apporté des paniers. De très grands paniers.'),
    c4p('runner', 12, 10, 'boy', 'I ran ALL the way! I told the whole region! ...Only twelve villages so far, but they are getting there.', 'J’ai couru TOUT le chemin ! J’ai prévenu toute la région ! ...Douze villages seulement, mais ils arrivent.', { wander: true }),
    c4p('mum', 30, 10, 'woman', 'I only want to touch the fringe of his cloak. The tassel. The tiny tassel. I have been practising my reach.', 'Je veux juste toucher la frange de son manteau. Le gland. Le tout petit gland. Je m’entraîne à tendre le bras.'),
    c4sign('signN', 36, 9, '“GENNESARET. Fertile plain. Sick people: please form a line. (Nobody has formed a line.)”', '« GÉNÉSARETH. Plaine fertile. Malades : prière de faire la queue. (Personne n’a fait la queue.) »'));
  return { id: 'gennesaret', name: L('Gennesaret', 'Génésareth'), w: m.w, h: m.h, g: m.g, music: 'calm', polished: true, shaped: true, npcs, trig: [c3gate(0, 9, 1, 2, 'hillside', 45, 12, 'left'), c3gate(38, 9, 2, 2, 'northroad', 2, 11, 'right'), { id: 'touch', x: 9, y: 8, w: 12, h: 4, repeat: true, if: () => !G.flags.gennDone, run: gennesaretScene }] };
};

/* ---------- 10. The north road: the river, a bridge, the blind man at Bethsaida, the forgotten bread (Mark 8) ---------- */
MAPS.northroad = () => {
  const m = MB(46, 22, '.'), npcs = []; m.scatter(',', 80); m.scatter('b', 8, ['.', ','], [[0, 8, 46, 6]]);
  m.border('T', 1); c3ridge(m, 46, 3, 1.8); m.rect('~', 22, 3, 3, 19); m.rect('_', 22, 10, 3, 3);
  m.path('=', [[0, 11], [21, 11]], 2); m.path('=', [[25, 11], [45, 11]], 2); m.rect('=', 0, 10, 1, 4); m.rect('=', 44, 10, 2, 4);
  for (const [x, y] of [[12, 16], [14, 17], [38, 5], [41, 6], [8, 5], [34, 17]]) m.set(x, y, 'F');
  c3lm(m, npcs, 'bigtree', 28, 17, 2);
  npcs.push(
    c4p('shepN', 9, 15, 'shepherd', 'Sheep trust the one who counts them. I count them twice. ...One is always missing. It is a different one each time.', 'Les brebis font confiance à celui qui les compte. Je les compte deux fois. ...Il en manque toujours une. Toujours une différente.'),
    { id: 'sh1', x: 8, y: 17, spr: 'sheep', wander: true, talk: async () => say(N('Baa. (She is the one who always wanders off. She knows.)', 'Bê. (C’est celle qui s’égare toujours. Elle le sait.)')) },
    { id: 'sh2', x: 11, y: 16, spr: 'sheep', wander: true, talk: async () => say(N('Baa. (A model sheep. Nobody has ever noticed.)', 'Bê. (Une brebis modèle. Personne ne l’a jamais remarqué.)')) },
    { id: 'sh3', x: 10, y: 18, spr: 'sheep', wander: true, talk: async () => say(N('Baa. Baa. (Philosophically, she is the shepherd.)', 'Bê. Bê. (Philosophiquement, c’est elle, la bergère.)')) },
    c4p('blind', 14, 9, 'villagerB', 'He spat on my eyes. Then he asked: “Do you see anything?” I said: “People... but they look like trees walking around.” He did it again. Now I see. Everyone is VERY big.', 'Il a craché sur mes yeux. Puis il a demandé : « Vois-tu quelque chose ? » J’ai dit : « Des hommes... mais ils ressemblent à des arbres qui marchent. » Il a recommencé. Maintenant je vois. Tout le monde est TRÈS grand.'),
    c4p('baker', 40, 13, 'woman', 'One loaf for thirteen men. You forgot the bread! He said: “Watch out for the yeast of the Pharisees.” Peter looked at the loaf and said: “Is it about the bread?”', 'Un seul pain pour treize hommes. Vous avez oublié le pain ! Il a dit : « Gardez-vous du levain des pharisiens. » Pierre a regardé le pain : « C’est à propos du pain ? »'),
    { id: 'camelR', x: 34, y: 8, spr: 'camel', turn: false, talk: async () => say(N('A camel. It has been reading the roadside sign and is visibly disappointed.', 'Un chameau. Il a lu le panneau au bord de la route et paraît franchement déçu.')) },
    c4p('merch', 36, 8, 'villagerC', 'Spices, from Damascus to Caesarea. I have heard a rumour on the road: some people say he is Elijah. Some say John. Prices have not changed.', 'Épices, de Damas à Césarée. J’ai entendu une rumeur sur la route : certains disent qu’il est Élie. D’autres Jean. Les prix n’ont pas changé.', { dir: 'left' }),
    c4p('soldierR', 30, 12, 'soldier', 'North is Caesar’s road. South is Herod’s. The middle is yours. Mind the potholes. Both of you.', 'Le nord est la route de César. Le sud celle d’Hérode. Le milieu est à vous. Attention aux nids-de-poule. À vous deux.', { dir: 'left' }),
    c4sign('signR', 20, 12, '“BETHSAIDA ← 2 mi. CAESAREA PHILIPPI → 20 mi. MOUNT HERMON, straight ahead and very big.”', '« BETHSAÏDE ← 2 mi. CÉSARÉE DE PHILIPPE → 20 mi. MONT HERMON, tout droit et très grand. »'),
    c4fire('fireR', 6, 6));
  return { id: 'northroad', name: L('The Road North', 'La route du nord'), w: m.w, h: m.h, g: m.g, music: 'calm', fixed: [[21, 2, 5, 20]], npcs, trig: [c3gate(0, 10, 1, 4, 'gennesaret', 37, 10, 'left'), c3gate(44, 10, 2, 4, 'caesarea', 2, 19, 'right')] };
};

/* ---------- 11. Caesarea Philippi: the great Rock, the cave of the spring ("gates of Hades"), niches of Pan, Caesar's city ---------- */
MAPS.caesarea = () => {
  const m = MB(44, 26, '.'), npcs = []; m.scatter(',', 50); m.scatter('o', 10, ['.', ','], [[0, 14, 44, 12]]); m.border('T', 1);
  m.rect('^', 0, 0, 44, 9); for (const x of [10, 14, 28, 32]) m.set(x, 8, 'M'); m.rect('G', 20, 8, 3, 1);       // the face of the Rock, niches of Pan, the cave of the spring
  m.rect('l', 8, 9, 28, 4); m.rect('~', 21, 9, 2, 1); m.rect('~', 21, 12, 2, 1); m.rect('_', 21, 10, 2, 2); m.rect('~', 17, 13, 10, 3);
  for (const x of [12, 16, 26, 30]) m.set(x, 9, 'U');
  m.path('=', [[0, 19], [43, 19]], 2); m.rect('=', 11, 13, 2, 7); m.rect('=', 31, 13, 2, 7); m.rect('=', 0, 18, 1, 4); m.rect('=', 42, 18, 2, 4);
  c3lm(m, npcs, 'bigrock', 20, 17, 2);
  npcs.push(
    c4t('altarP', 14, 11, 'sign', 'An altar to Pan. Fresh flowers. A very small goat statue. A very large, very tired priest, asleep behind it.', 'Un autel de Pan. Des fleurs fraîches. Une toute petite statue de chèvre. Un très grand prêtre fatigué, endormi derrière.'),
    c4p('pilgrim', 13, 12, 'villagerC', 'Pan is great. Caesar is god. And now there is a third option? I am only here for the water.', 'Pan est grand. César est dieu. Et il y a maintenant une troisième option ? Je suis juste venu pour l’eau.'),
    c4p('centurion', 25, 11, 'soldier', 'Caesar’s city. In Caesar’s city, you say “Caesar is Lord.” Out of curiosity: what do YOU say?', 'La ville de César. Dans la ville de César, on dit « César est Seigneur ». Par curiosité : et vous, que dites-vous ?', { dir: 'left' }),
    c4p('gh', 34, 16, 'shepherd', 'My goats love the spring. The god does not mind. I asked him. He did not answer. That is what I call tolerance.', 'Mes chèvres adorent la source. Le dieu ne dit rien. Je lui ai demandé. Il n’a pas répondu. C’est ce que j’appelle la tolérance.'),
    { id: 'goat1', x: 31, y: 17, spr: 'goat', wander: true, talk: async () => say(N('Meh. (She has been to the cave. She does not talk about it.)', 'Mê. (Elle est allée dans la grotte. Elle n’en parle pas.)')) },
    { id: 'goat2', x: 33, y: 17, spr: 'goat', wander: true, talk: async () => say(N('Meh. (This one is on the altar. The priest is asleep.)', 'Mê. (Celle-ci est sur l’autel. Le prêtre dort.)')) },
    c4sign('signRk', 15, 12, '“THE ROCK. Out of it flows the spring that flows into the Jordan. Do not build on sand. Nor on this, unless you ask.”', '« LE ROCHER. De lui jaillit la source qui se jette dans le Jourdain. Ne bâtissez pas sur le sable. Ni sur ceci, sans demander. »'),
    c4p('trav', 38, 15, 'woman', 'Is it true the one in the middle will say who he is? I am going to stand very close. I will pretend to look at the cave.', 'C’est vrai que celui du milieu va dire qui il est ? Je vais me mettre tout près. Je ferai semblant de regarder la grotte.'),
    c4fire('fireC', 6, 22));
  return { id: 'caesarea', name: L('Caesarea Philippi — the Rock', 'Césarée de Philippe — le Rocher'), w: m.w, h: m.h, g: m.g, music: 'desert', fixed: [[0, 0, 44, 10], [16, 12, 12, 5]], npcs, trig: [c3gate(0, 18, 1, 4, 'northroad', 43, 11, 'left'), c3gate(42, 18, 2, 4, 'hermon', 16, 27, 'up', () => !!G.flags.confessDone), c4held(42, 18, 2, 4, () => !G.flags.confessDone, 'There is something to settle here, in the shadow of the Rock, before going any higher.', 'Il y a quelque chose à régler ici, à l’ombre du Rocher, avant de monter plus haut.', 38, 19), { id: 'confess', x: 9, y: 10, w: 12, h: 3, repeat: true, if: () => !G.flags.confessDone, run: confessScene }] };
};

/* ---------- 12. The high mountain: switchbacks above the clouds, bare rock, three sleepers, Moses and Elijah (Tissot) ---------- */
MAPS.hermon = () => {
  const m = MB(34, 30, '^'), npcs = []; m.rect('`', 0, 0, 34, 3);
  for (const x of [2, 5, 9, 12, 21, 25, 28, 31]) m.set(x, 2, '´');
  m.rect('g', 8, 3, 18, 7); m.rect('^', 8, 3, 1, 2); m.rect('^', 25, 3, 1, 3); m.rect('o', 8, 9, 2, 1);
  m.rect('.', 10, 24, 14, 6);
  m.path('g', [[16, 28], [16, 24], [9, 22], [9, 19], [23, 17], [23, 14], [13, 12], [16, 9]], 2);
  for (const [x, y] of [[10, 20], [11, 20], [22, 15], [21, 15], [14, 11]]) m.set(x, y, 'o');
  for (let y = 10; y < 29; y++) for (let x = 0; x < 34; x++) if (m.get(x, y) === '^' && (x * 7 + y * 3) % 5 === 0) m.set(x, y, 'C');
  m.rect('s', 12, 26, 3, 1);
  npcs.push(
    c4p('mosesM', 13, 5, 'moses', '(Moses. He is here to talk about the exodus Jesus will accomplish in Jerusalem. He holds a staff. It does not turn into a snake. It looks tempted.)', '(Moïse. Il est là pour parler de l’exode que Jésus va accomplir à Jérusalem. Il tient un bâton. Il ne se change pas en serpent. Il en a l’air tenté.)', { dir: 'right' }),
    c4p('elijahM', 21, 5, 'elijah', '(Elijah. He looks very relaxed for a man who left in a chariot of fire.)', '(Élie. Il a l’air très détendu pour un homme qui est parti dans un char de feu.)', { dir: 'left' }),
    c4t('tentA', 11, 6, 'bundle', 'A pile of sticks labelled “TENT FOR THE MASTER.” Peter has begun construction. It has no roof. Or walls.', 'Un tas de bâtons étiqueté « TENTE POUR LE MAÎTRE ». Pierre a commencé la construction. Il n’y a ni toit ni murs.'),
    c4t('tentB', 11, 8, 'bundle', 'A smaller pile: “TENT FOR MOSES.” He wanted the big one, then remembered it was Moses.', 'Un tas plus petit : « TENTE POUR MOÏSE ». Il voulait la grande, puis s’est rappelé que c’était Moïse.'),
    c4t('tentC', 23, 7, 'bundle', 'The third pile: “TENT FOR ELIJAH.” One stick. Peter ran out of sticks. And ideas.', 'Le troisième tas : « TENTE POUR ÉLIE ». Un seul bâton. Pierre n’avait plus de bâtons. Ni d’idées.'));
  npcs.forEach(n => { if (/^(mosesM|elijahM)$/.test(n.id)) n.visible = () => !G.flags.transfigDone; });
    return { id: 'hermon', name: L('The High Mountain (the Transfiguration)', 'La haute montagne (la transfiguration)'), w: m.w, h: m.h, g: m.g, music: 'holy', polished: true, shaped: true, npcs, trig: [c3gate(14, 29, 6, 1, 'caesarea', 40, 19, 'left'), { id: 'transfig', x: 11, y: 3, w: 12, h: 6, repeat: true, if: () => G.flags.confessDone && !G.flags.transfigDone, run: transfigScene }] };
};

/* ---------- 13. At the foot of the mountain: the crowd and the scribes, the father, the boy between the fire and the water (Doré) ---------- */
MAPS.spiritfoot = () => {
  const m = MB(40, 24, '.'), npcs = []; m.scatter(',', 40); m.scatter('b', 4, ['.', ','], [[8, 8, 24, 10]]); m.border('T', 1); c3ridge(m, 40, 2, 1.5);
  m.rect('^', 0, 3, 6, 20); for (let y = 4; y < 22; y++) if (y % 3 === 0) m.set(6, y, 'C');
  m.rect('~', 28, 3, 1, 21); m.rect('+', 29, 3, 1, 21); m.rect('=', 28, 14, 2, 2);                           // the stream, with a ford
  m.set(23, 13, 'k'); for (const [x, y] of [[33, 5], [35, 7], [37, 4], [36, 11]]) m.set(x, y, 'p');         // a fire pit, and palms like in Doré
  m.path('=', [[19, 0], [19, 6], [22, 12]], 2); m.path('=', [[6, 17], [37, 17]], 2); m.rect('=', 38, 16, 2, 3);
  c3lm(m, npcs, 'bigrock', 10, 20, 2);
  npcs.push(
    c4p('fatherF', 24, 14, 'jairus', 'It throws him into the fire. It throws him into the water. Please. If you can do anything...', 'Il le jette dans le feu. Il le jette dans l’eau. Je vous en prie. Si vous pouvez quelque chose...', { dir: 'left' }),
    c4p('sonF', 25, 13, 'boy', '(He sits on the ground between the fire and the water, and looks at neither. He does not speak. He has not spoken in years.)', '(Il est assis par terre entre le feu et l’eau, et ne regarde ni l’un ni l’autre. Il ne parle pas. Il n’a pas parlé depuis des années.)', { dir: 'left' }),
    c4p('scr1', 16, 10, 'pharisee', 'Your disciples could not do it. Interesting. Very, very interesting.', 'Tes disciples n’ont pas pu. Intéressant. Très, très intéressant.', { dir: 'right' }),
    c4p('scr2', 17, 13, 'pharisee', 'We are not arguing. We are discussing. Loudly. With gestures.', 'Nous ne nous disputons pas. Nous discutons. Fort. Avec des gestes.', { dir: 'right' }),
    c4p('scr3', 15, 12, 'pharisee', 'I have been waiting for this since Capernaum. Please continue to fail, gentlemen.', 'J’attends ça depuis Capharnaüm. Continuez d’échouer, messieurs.', { dir: 'right' }),
    c4p('disc1', 20, 11, 'philip', 'We tried! ...In the Master’s name. ...Several times. In different voices. It does not work.', 'On a essayé ! ...Au nom du Maître. ...Plusieurs fois. Avec des voix différentes. Ça ne marche pas.'),
    c4p('disc2', 20, 13, 'nathanael', 'I do not want to talk about it. ...The spirit YAWNED at me.', 'Je ne veux pas en parler. ...L’esprit m’a BÂILLÉ au nez.'),
    c4p('disc3', 21, 10, 'matthew', 'Is there a way to do this by invoice? I am very good at invoices.', 'Peut-on faire ça sur facture ? Je suis très bon en factures.'),
    ...[[11, 8], [13, 9], [12, 12], [10, 14], [14, 16], [31, 8], [33, 10], [31, 13]].map(([x, y], i) => c4p('crF' + i, x, y, ['villager', 'woman', 'villagerB', 'kid', 'villagerC', 'woman', 'villager', 'kid'][i], ['Is it true the disciples could not do it? I put money on it.', 'The father has been here since morning. Somebody should give him water.', 'I am at the back. I can hear nothing. It is wonderful.', 'Can I see? Is it scary? Please say it is scary.', 'They say he came down from the mountain with a very bright face.', 'The scribes are arguing. They have been arguing since sunrise. It is a record.', 'I have a boy too. I am only here to be near people who understand.', 'There is a fire. And a river. And a boy. I do not like this combination.'][i], ['C’est vrai que les disciples n’ont pas pu ? J’ai parié dessus.', 'Le père est là depuis ce matin. Quelqu’un devrait lui donner de l’eau.', 'Je suis au fond. Je n’entends rien. C’est merveilleux.', 'Je peux voir ? C’est effrayant ? Dites-moi que c’est effrayant.', 'On dit qu’il est descendu de la montagne avec un visage très lumineux.', 'Les scribes se disputent. Depuis le lever du soleil. C’est un record.', 'J’ai un fils aussi. Je suis juste là pour être près de gens qui comprennent.', 'Il y a un feu. Et une rivière. Et un garçon. Je n’aime pas cette combinaison.'][i], { wander: i > 4 })),
    c4sign('signF', 18, 4, '“THE ROAD UP. Nine disciples waiting at the bottom since Tuesday. Three at the top. Nobody knows why.”', '« LA ROUTE EN HAUT. Neuf disciples attendent en bas depuis mardi. Trois en haut. Personne ne sait pourquoi. »'),
    c4fire('fireF', 8, 17));
  npcs.forEach(n => { if (/^(fatherF|sonF|scr\d|disc\d|crF\d)$/.test(n.id)) n.visible = () => !!G.flags.transfigDone && !G.flags.spiritDone; });
    return { id: 'spiritfoot', name: L('The Foot of the Mountain', 'Au pied de la montagne'), w: m.w, h: m.h, g: m.g, music: 'desert', fixed: [[0, 3, 7, 20], [27, 3, 3, 21], [32, 3, 7, 9]], npcs, trig: [c3gate(19, 0, 3, 1, 'hermon', 17, 7, 'down'), { id: 'foot', x: 14, y: 9, w: 12, h: 7, repeat: true, if: () => G.flags.transfigDone && !G.flags.spiritDone, run: spiritScene }] };
};


/* ---------- Gerasa: the tombs, the cliff, the town ---------- */
async function legionScene() {
  await W.walk('player', 16, 11, 60); W.face('player', 'right'); await W.walk('man', 18, 11, 70); W.face('man', 'left');   // he runs from the tombs to Jesus
  await say(N('A man with torn chains on his wrists runs from the tombs and falls at Jesus’s feet.', 'Un homme aux chaînes brisées aux poignets sort des tombeaux en courant et tombe aux pieds de Jésus.'), Q('demoniac', 'What do you want with me, Jesus, Son of the Most High God?! In God’s name, don’t torture me!', 'Que me veux-tu, Jésus, Fils du Dieu Très-Haut ?! Au nom de Dieu, ne me tourmente pas !'), Q('jesus', 'Come out of this man, you impure spirit!', 'Esprit impur, sors de cet homme !'), Q('jesus', 'What is your name?', 'Quel est ton nom ?'), Q('demoniac', 'We... I... We will not tell you!', 'Nous... Je... Nous ne te le dirons pas !'), Q('peter', 'Is it me, or is the man... talking in stereo?', 'C’est moi, ou l’homme parle... en stéréo ?'));
  await runBattle(ENEMY.legion); G.full();
  await say(N('The unclean spirits come out of the man... and ask to enter the pigs, grazing on the plateau above the lake.', 'Les esprits impurs sortent de l’homme... et demandent à entrer dans les porcs, qui paissent sur le plateau au-dessus du lac.'));
  G.flags.legionDone = 1;
  await W.go('pasture', 22, 10, 'right');
  W.addActor({ id: 'manP', x: 20, y: 10, spr: 'demoniac', dir: 'right', solid: false });
  await sleep(500);
  const pigs = Array.from({ length: 12 }, (_, i) => 'pig' + (i + 1));
  Sound.sfx('warn'); G.flags.pigsGone = 1; W.shake = .4;
  await W.walkAll(pigs.map((id, i) => [id, 27 + i % 4, i > 7 ? 14 : 15, 95 + (i % 3) * 12]));   // the whole herd runs to the lip of the cliff
  for (let k = 0; k < 3; k++) {                                                                      // ...and goes over it, wave after wave
    Sound.sfx('hurt'); await W.walkAll(pigs.slice(k * 4, k * 4 + 4).map((id, i) => [id, 27 + i, 19, 170])); pigs.slice(k * 4, k * 4 + 4).forEach(id => W.removeActor(id)); await sleep(250);
  }
  await say(N('The whole herd rushes over the steep bank and into the lake. Splash. Splash. Splash. Splash. (Mark 5:1-13)', 'Tout le troupeau se précipite du haut de la falaise dans le lac. Plouf. Plouf. Plouf. Plouf. (Marc 5:1-13)'));
  await W.walkAll([['herd', 22, 1, 110], ['herd2', 22, 1, 110]]); W.removeActor('herd'); W.removeActor('herd2');   // the swineherds run to the town
  W.removeActor('manP'); G.flags.legionDone = 1; checkpoint('pasture', 22, 10);
  await W.go('gerasatown', 17, 20, 'up');
  await townScene();
}
async function townScene() {
  await W.walk('player', 18, 11, 60);
  await say(Q('swineherd', 'TWO. THOUSAND. PIGS. Do you know what a pig costs?! ...Four of them were just the ones I liked.', 'DEUX. MILLE. PORCS. Vous savez ce que coûte un porc ?! ...Quatre étaient simplement ceux que j’aimais bien.'), Q('andrew', 'On the bright side, the man is sitting down. Dressed. And calm.', 'Bonne nouvelle : l’homme est assis. Habillé. Et calme.'), N('The whole town has come out. They see the man who lived in the tombs, sitting at Jesus’s feet, dressed and in his right mind. And they are afraid. They beg Jesus to leave their region. (Mark 5:14-17)', 'Toute la ville est sortie. Ils voient l’homme des tombeaux assis aux pieds de Jésus, vêtu et dans son bon sens. Et ils ont peur. Ils supplient Jésus de quitter leur territoire. (Marc 5:14-17)'), Q('steward', 'We are good people. We do not want trouble. Will you please, ever so politely, leave.', 'Nous sommes des gens bien. Nous ne voulons pas d’ennuis. Voulez-vous, très poliment, partir.'), Q('demoniac', 'Let me come with you!', 'Laisse-moi venir avec toi !'), Q('jesus', 'Go home to your own people and tell them how much the Lord has done for you, and how he has had mercy on you.', 'Va chez toi, auprès des tiens, et annonce-leur tout ce que le Seigneur a fait pour toi, et comment il a eu pitié de toi.'), Q('demoniac', '...Can I at least say goodbye to the tombs?', '...Je peux au moins dire au revoir aux tombeaux ?'), Q('peter', 'No. Absolutely not.', 'Non. Absolument pas.'));
  await W.walk('healed', 1, 11, 60);   // he goes home, as told
  G.flags.townDone = 1; checkpoint('gerasatown', 18, 11);
  await fadeOut(500); Sound.stop();
  await card({ bg: 'day', ground: '#6a9a50', figs: ['jesus', 'peter', 'villager', 'woman'], gap: 56, music: 'calm', text: L('Jesus crossed the lake again, and a large crowd gathered around him by the shore. The whole city seemed to be there. Everyone wanted a piece of his time. (Mark 5:21)', 'Jésus repassa le lac, et une grande foule s’assembla autour de lui sur le rivage. Toute la ville semblait être là. Chacun voulait un morceau de son temps. (Marc 5:21)') });
  await W.go('capstreet', 8, 11, 'right');
}

/* ---------- Capernaum streets, Jairus' house ---------- */
async function jairusScene() {
  await W.walk('player', 12, 11, 60); W.face('player', 'right'); await W.walk('jairusN', 14, 11, 90); W.face('jairusN', 'left');
  await say(Q('jairus', 'Teacher! My little daughter is dying! Please come and put your hands on her, so that she will be healed and live!', 'Maître ! Ma petite fille est mourante ! Viens lui imposer les mains, afin qu’elle soit sauvée et qu’elle vive !'), Q('jesus', 'Let us go.', 'Allons-y.'));
  await W.walkAll([['player', 22, 11, 80], ['jairusN', 21, 11, 80]]);
  [[20, 11, 'villager'], [20, 13, 'woman'], [21, 10, 'villagerB'], [23, 10, 'kid'], [24, 12, 'villagerC'], [24, 13, 'woman'], [21, 14, 'villager'], [23, 14, 'villagerB'], [22, 10, 'villagerC'], [22, 14, 'kid'], [19, 12, 'woman'], [25, 11, 'villager'], [19, 10, 'villagerB'], [25, 14, 'villager']].forEach(([x, y, s], i) => W.addActor({ id: 'jc' + i, x, y, spr: s, dir: 'right', solid: false }));
  Sound.sfx('warn'); await sleep(350);
  await say(N('The crowd presses in on every side. A woman who has been sick for twelve years sneaks through the mob, reaches out, and touches the edge of his cloak.', 'La foule presse de tous côtés. Une femme malade depuis douze ans se faufile, tend la main et touche le bord de son manteau.'));
  await W.walk('bleedW', 23, 12, 46);
  await say(Q('woman', '(thinking) If I just touch his clothes, I will be healed...', '(pensée) Si je touche seulement ses vêtements, je serai guérie...'), Q('jesus', 'Who touched my clothes?', 'Qui a touché mes vêtements ?'), Q('peter', 'You see the crowd pressing against you... and you ask who touched you?! EVERYONE touched you!', 'Tu vois la foule qui te presse... et tu demandes qui t’a touché ?! TOUT LE MONDE t’a touché !'), Q('woman', 'It was me. I am so sorry. I... I am healed.', 'C’était moi. Je suis désolée. Je... je suis guérie.'), Q('jesus', 'Daughter, your faith has healed you. Go in peace.', 'Ma fille, ta foi t’a sauvée. Va en paix.'));
  await say(N('Messengers arrive, out of breath.', 'Des messagers arrivent, essoufflés.'), Q('villager', 'Your daughter is dead. Why trouble the teacher any further?', 'Ta fille est morte. Pourquoi déranger encore le maître ?'), Q('jesus', 'Do not be afraid; just believe.', 'Ne crains pas ; crois seulement.'));
  for (let i = 0; i < 14; i++) W.removeActor('jc' + i); W.removeActor('bleedW');
  await W.walkAll([['player', 34, 11, 80], ['jairusN', 35, 11, 80]]); await W.walkAll([['player', 34, 9, 60], ['jairusN', 35, 9, 60]]);
  W.face('player', 'up'); setDoor(34, 7, true); Sound.sfx('ok'); await sleep(250); await fadeOut(250); setDoor(34, 7, false); W.load('jairushouse', 8, 9, 'up'); await fadeIn(250);
  await say(N('Inside, the flutes are playing and the mourners are wailing. Jesus walks straight through them.', 'À l’intérieur, les flûtes jouent et les pleureurs gémissent. Jésus les traverse sans s’arrêter.'), Q('jesus', 'Why all this commotion and wailing? The child is not dead but asleep.', 'Pourquoi tout ce vacarme et ces pleurs ? L’enfant n’est pas morte, elle dort.'), N('They laugh at him. He puts them all out, and goes in with the child’s parents.', 'Ils se moquent de lui. Il les fait tous sortir, et entre avec les parents de l’enfant.'));
  await fadeOut(500); Sound.stop();
  await card({ bg: 'dawn', rays: true, figs: ['jesus', 'kid', 'jairus'], gap: 64, music: 'holy', text: L('He took the child by the hand and said, “Talitha koum!” — which means, “Little girl, I say to you, get up!” Immediately the girl stood up and began to walk around. He told them to give her something to eat. (Mark 5:35-43)', 'Il prit la main de l’enfant et lui dit : « Talitha koum ! » — ce qui signifie : « Petite fille, je te le dis, lève-toi ! » Aussitôt la fillette se leva et se mit à marcher. Il dit de lui donner à manger. (Marc 5:35-43)') });
  G.flags.jairusDone = 1;
  await fadeIn(0); W.load('capstreet', 34, 9, 'down'); Sound.music('calm');
  await say(Q('peter', 'Finally. An instruction I’m good at: feeding people.', 'Enfin. Une consigne dans mes cordes : nourrir les gens.'), Q('andrew', 'Peter, you’ve eaten three of the girl’s portions. On the walk back.', 'Pierre, tu as mangé trois portions de la petite. Sur le chemin du retour.'));
  checkpoint('capstreet', 34, 9);
}

/* ---------- Hillside: the feeding, then the night on the lake, then Gennesaret ---------- */
async function feedScene() {
  await W.walk('player', 19, 12, 60);
  await say(N('Evening is coming. Thousands of people have followed Jesus all day. Nobody has packed lunch. Nobody except one boy.', 'Le soir approche. Des milliers de personnes ont suivi Jésus toute la journée. Personne n’a emporté à manger. Personne, sauf un garçon.'), Q('jesus', 'They are like sheep without a shepherd. Give them something to eat.', 'Ils sont comme des brebis sans berger. Donnez-leur vous-mêmes à manger.'), Q('philip', 'Eight months of wages wouldn’t buy enough bread for each person to have even a bite!', 'Huit mois de salaire ne suffiraient pas pour que chacun ait un petit morceau de pain !'), Q('andrew', 'There is a boy here with five barley loaves and two small fish... but how far will they go among so many?', 'Il y a ici un garçon avec cinq pains d’orge et deux poissons... mais qu’est-ce que cela pour tant de monde ?'), Q('boy', '...Do I get them back?', '...Je les récupère ?'), Q('jesus', 'Make the people sit down.', 'Faites asseoir les gens.'));
  await fadeOut(400); Sound.stop();
  await card({ bg: 'holy', rays: true, figs: ['jesus', 'boy'], gap: 60, music: 'holy', text: L('Jesus took the loaves, gave thanks, and distributed them to those who were seated, as much as they wanted. He did the same with the fish. (John 6:11)', 'Jésus prit les pains, rendit grâce, et les distribua à ceux qui étaient assis, autant qu’ils en voulaient. Il fit de même pour les poissons. (Jean 6:11)') });
  await fadeIn(0);
  G.flags.feedDone = 1; W.load('hillside', 19, 12, 'right');   // the twelve baskets now stand in a row
  Sound.music('calm');
  G.addItem('loaf', 3);
  await say(N('Everyone ate and was satisfied. The disciples picked up twelve baskets of leftover pieces. (Mark 6:30-44)', 'Tous mangèrent et furent rassasiés. Les disciples ramassèrent douze paniers de morceaux restants. (Marc 6:30-44)'), Q('peter', 'Twelve baskets left. I told you we’d run out of bread! ...I mean, I told you there’d be leftovers. Same thing.', 'Douze paniers de restes. Je vous avais dit qu’on manquerait de pain ! ...Je veux dire, qu’il y aurait des restes. C’est pareil.'), Q('boy', 'Can I have my lunch back?', 'Je peux récupérer mon déjeuner ?'), N('Received: Shared Bread x3. (There is always more.)', 'Reçu : Pain partagé x3. (Il y en a toujours plus.)'));
  G.full(); checkpoint('hillside', 19, 12);
}
async function seaScene() {
  await W.walk('player', 44, 12, 60);
  await fadeOut(500); Sound.stop();
  await card({ bg: 'night', figs: ['jesus'], figY: 160, scale: 5, music: 'night', text: L('Jesus made the disciples get into the boat and go ahead of him, while he dismissed the crowd. Then he went up on a mountainside by himself to pray. Late that night, the boat was far from land, buffeted by the waves. And he came to them, walking on the lake. (Matthew 14:22-25)', 'Aussitôt Jésus obligea les disciples à monter dans la barque et à passer avant lui sur l’autre rive, pendant qu’il renvoyait la foule. Puis il monta seul sur la montagne pour prier. Tard dans la nuit, la barque était loin de la terre, battue par les vagues. Et il vint vers eux en marchant sur la mer. (Matthieu 14:22-25)') });
  await fadeIn(0); W.followers = false; await W.go('sea', 3, 8, 'right');
  await say(Q('andrew', 'A GHOST! Everyone, a ghost! On the water! Walking!', 'UN FANTÔME ! Tout le monde, un fantôme ! Sur l’eau ! Qui marche !'), Q('jesus', 'Take courage! It is I. Don’t be afraid.', 'Rassurez-vous ! C’est moi. N’ayez pas peur.'));
  await W.walk('player', 12, 8, 34);
  await say(Q('peter', 'Lord, if it’s you, tell me to come to you on the water.', 'Seigneur, si c’est toi, ordonne-moi de venir vers toi sur les eaux.'), Q('jesus', 'Come.', 'Viens.'), Q('peter', '...I really said that out loud, didn’t I.', '...J’ai vraiment dit ça à voix haute, n’est-ce pas.'));
  const r = await playMini(new BalanceGame({ title: L('Walk on Water', 'Marcher sur l’eau'), help: L('You are Peter! Hold left / right to keep your balance on the waves. Don’t look at the wind. Fix your eyes on Him.', 'Vous êtes Pierre ! Maintenez gauche / droite pour garder l’équilibre sur les vagues. Ne regardez pas le vent. Gardez les yeux sur Lui.'), who: 'peter', scene: 'water', dur: 16, drift: 1.1 })); await fadeIn(0); Sound.music('night'); await miniReward('balance', r);
  if (r.falls === 0) await say(Q('peter', 'I’m walking. I’M WALKING! ...I’m thinking about walking. Oh no. Oh no no no.', 'Je marche. JE MARCHE ! ...Je pense à ma marche. Oh non. Oh non non non.'));
  await say(N('Peter notices the wind. Of course he does. He begins to sink.', 'Pierre remarque le vent. Évidemment. Il commence à couler.'), Q('peter', 'Lord, save me!', 'Seigneur, sauve-moi !'), Q('jesus', 'You of little faith, why did you doubt?', 'Homme de peu de foi, pourquoi as-tu douté ?'), N('Jesus catches his hand. When they climb into the boat, the wind stops. The disciples fall to their knees. “Truly you are the Son of God.” (Matthew 14:26-33)', 'Jésus lui prend la main. Quand ils montent dans la barque, le vent tombe. Les disciples se prosternent. « Vraiment, tu es le Fils de Dieu. » (Matthieu 14:26-33)'), Q('peter', 'In my defense: I was the only one who got out of the boat.', 'Pour ma défense : j’étais le seul à être sorti de la barque.'));
  G.flags.seaDone = 1; G.full(); W.followers = true; await W.go('gennesaret', 6, 12, 'right');
  await gennesaretScene();
}
async function gennesaretScene() {
  G.flags.gennDone = 1;
  await say(N('They crossed over and landed at Gennesaret. The people recognised him at once, and ran through the whole region to bring the sick on mats to wherever they heard he was. (Mark 6:53-55)', 'Ils traversèrent et abordèrent à Génésareth. Les gens le reconnurent aussitôt, et parcoururent toute la région pour apporter les malades sur des nattes là où l’on disait qu’il se trouvait. (Marc 6:53-55)'), Q('peter', 'Two minutes ago I was drowning. Now there is a queue.', 'Il y a deux minutes, je me noyais. Maintenant, il y a une file d’attente.'), N('All who touched the edge of his cloak were healed. (Mark 6:56)', 'Tous ceux qui touchèrent la frange de son manteau furent guéris. (Marc 6:56)'));
  G.full(); checkpoint('gennesaret', 6, 12);
}

/* ---------- Caesarea Philippi, the mountain, and the boss ---------- */
async function confessScene() {
  await W.walk('player', 15, 11, 60);
  await say(N('In the shadow of the great Rock of Caesarea Philippi, in the city of Pan and of Caesar, Jesus stops and asks his friends a question.', 'À l’ombre du grand Rocher de Césarée de Philippe, dans la ville de Pan et de César, Jésus s’arrête et pose une question à ses amis.'), Q('jesus', 'Who do people say the Son of Man is?', 'Qui disent les hommes qu’est le Fils de l’homme ?'), Q('andrew', 'Some say John the Baptist. Others Elijah. Others Jeremiah, or one of the prophets.', 'Les uns disent Jean-Baptiste. D’autres Élie. D’autres Jérémie, ou l’un des prophètes.'), Q('jesus', 'But who do you say that I am?', 'Et vous, qui dites-vous que je suis ?'));
  for (; ;) {
    const c = await ask(N('Peter answers...', 'Pierre répond...'), [L('“A very good carpenter.”', '« Un très bon charpentier. »'), L('“A prophet, like the others.”', '« Un prophète, comme les autres. »'), L('“You are the Messiah, the Son of the living God.”', '« Tu es le Christ, le Fils du Dieu vivant. »')]);
    if (c === 2) break;
    if (c === 0) await say(Q('jesus', 'It is true. But that’s not the answer I was looking for.', 'C’est vrai. Mais ce n’est pas la réponse que j’attendais.'), Q('peter', '(Mumbling) I panicked.', '(En marmonnant) J’ai paniqué.'));
    else await say(Q('jesus', 'Closer. But think again, Peter.', 'Plus près. Mais réfléchis encore, Pierre.'), Q('john', 'Peter. Say the true thing.', 'Pierre. Dis la vraie chose.'));
  }
  await say(Q('jesus', 'Blessed are you, Simon son of Jonah! This was not revealed to you by flesh and blood, but by my Father in heaven.', 'Heureux es-tu, Simon, fils de Jonas ! Ce n’est pas la chair et le sang qui te l’ont révélé, mais mon Père qui est aux cieux.'), Q('jesus', 'And I tell you: you are Peter, the Rock, and on this rock I will build my church. (Matthew 16:13-19)', 'Et moi, je te dis : tu es Pierre, le Rocher, et sur ce roc je bâtirai mon Église. (Matthieu 16:13-19)'), Q('peter', 'I knew the rock thing was not a joke!', 'Je savais que l’histoire du rocher n’était pas une blague !'), Q('andrew', 'You told us last time you slipped on a rock.', 'La dernière fois, tu disais que tu avais glissé sur un rocher.'));
  Sound.sfx('warn'); await say(N('Then Jesus begins to explain that he must suffer, be killed, and rise on the third day. Peter pulls him aside to rebuke him.', 'Puis Jésus commence à expliquer qu’il doit souffrir, être mis à mort et ressusciter le troisième jour. Pierre le prend à part pour le reprendre.'), Q('jesus', 'Get behind me, Satan! You do not have in mind the concerns of God, but merely human concerns.', 'Passe derrière moi, Satan ! Tes pensées ne sont pas celles de Dieu, mais celles des hommes.'), Q('peter', '...From Rock to Satan in under a minute. That has to be a record.', '...De Rocher à Satan en moins d’une minute. Ça doit être un record.'));
  await fadeOut(600); Sound.stop();
  await card({ bg: 'dawn', figs: ['jesus', 'peter', 'john', 'james'], gap: 56, music: 'calm', text: L('Six days later, Jesus took Peter, James and John, and led them up a high mountain, where they were all alone. (Matthew 17:1)', 'Six jours plus tard, Jésus prit Pierre, Jacques et Jean, et les conduisit à l’écart sur une haute montagne. (Matthieu 17:1)') });
  await fadeIn(0);
  G.flags.confessDone = 1; W.load('hermon', 16, 27, 'up'); Sound.music('holy');
  checkpoint('hermon', 16, 27);
}
async function transfigScene() {
  await W.walk('player', 17, 6, 60);
  await fadeOut(600); Sound.stop();
  await card({ bg: 'holy', rays: true, figs: ['moses', 'jesus', 'elijah'], gap: 64, scale: 4, music: 'holy', text: L('There he was transfigured before them: his face shone like the sun, his clothes became as white as the light. Moses and Elijah appeared, talking with him. (Matthew 17:2-3)', 'Il fut transfiguré devant eux : son visage resplendit comme le soleil, ses vêtements devinrent blancs comme la lumière. Moïse et Élie leur apparurent, s’entretenant avec lui. (Matthieu 17:2-3)') });
  await card({ bg: 'holy', rays: true, figs: ['peter'], scale: 6, music: 'holy', text: L('Peter said: “Lord, it is good for us to be here. If you wish, I will put up three shelters.” While he was still speaking, a bright cloud covered them, and a voice said: “This is my Son, whom I love; with him I am well pleased. Listen to him!” (Matthew 17:4-5)', 'Pierre dit : « Seigneur, il est bon que nous soyons ici. Si tu veux, je vais dresser trois tentes. » Il parlait encore, quand une nuée lumineuse les couvrit, et une voix dit : « Celui-ci est mon Fils bien-aimé, en qui je me complais : écoutez-le ! » (Matthieu 17:4-5)') });
  await fadeIn(0);
  G.flags.transfigDone = 1; W.load('spiritfoot', 20, 6, 'down'); Sound.music('desert');
  await say(Q('peter', 'Three tents. I had a whole plan. Moses gets the big one.', 'Trois tentes. J’avais tout prévu. Moïse aurait eu la grande.'), N('At the foot of the mountain, a crowd has gathered, and an argument is in full swing.', 'Au pied de la montagne, une foule s’est rassemblée, et une dispute bat son plein.'));
  checkpoint('spiritfoot', 20, 6);
}
async function spiritScene() {
  await W.walk('player', 21, 11, 60);
  await say(Q('father', 'Teacher, I brought you my son. He is possessed by a spirit that robs him of speech. I asked your disciples to drive it out, but they could not.', 'Maître, je t’ai amené mon fils, possédé par un esprit qui lui ôte la parole. J’ai demandé à tes disciples de le chasser, mais ils n’ont pas pu.'), Q('jesus', 'You unbelieving generation! How long shall I stay with you? Bring the boy to me.', 'Génération incrédule ! Jusqu’à quand serai-je avec vous ? Amenez-moi le garçon.'));
  await W.walk('sonF', 24, 12, 45);
  await say(N('The boy collapses in a fit, foaming at the mouth. Everyone steps back.', 'Le garçon s’effondre en convulsions, l’écume aux lèvres. Tout le monde recule.'), Q('father', 'If you can do anything, take pity on us and help us!', 'Si tu peux quelque chose, aie pitié de nous et viens à notre secours !'), Q('jesus', '“If you can”? Everything is possible for one who believes.', '« Si tu peux » ? Tout est possible à celui qui croit.'), N('(Mark 9:14-24)', '(Marc 9:14-24)'));
  await runBattle(ENEMY.spirit); G.full();
  await say(Q('andrew', '(privately) Why couldn’t we drive it out?', '(en privé) Pourquoi n’avons-nous pas pu le chasser ?'), Q('jesus', 'This kind can come out only by prayer. (Mark 9:29)', 'Cette sorte ne peut sortir que par la prière. (Marc 9:29)'), Q('peter', '...So that’s why my “shout louder” technique failed.', '...Donc c’est pour ça que ma technique « crier plus fort » n’a pas marché.'));
  await fadeOut(800); Sound.stop(); G.flags.spiritDone = 1;
  await Game.push(new Notice([{ t: L('CHAPTER 4 COMPLETE', 'CHAPITRE 4 TERMINÉ'), y: 52, size: 16, col: '#ffe97a' }, { t: L('Bread, Waves and Light', 'Pain, vagues et lumière'), y: 80 }, { t: L(`LV ${G.lv}   Gold ${G.gold}   Roster ${G.roster.length}`, `NV ${G.lv}   Or ${G.gold}   Liste ${G.roster.length}`), y: 108 }, { t: L('Next: parables, Lazarus, and the road to Jerusalem...', 'À suivre : les paraboles, Lazare, et la route de Jérusalem...'), y: 140, col: '#aaa' }, ]));
  await startChapter(5);
}

async function startChapter4() {
  G.chapter = 4; G.flags = {}; W.noSwap = false; W.followers = true;
  if (!G.party.length || G.party[0] !== 'jesus') { G.party = ['jesus', ...G.roster.filter(x => x !== 'jesus').slice(0, 3)]; }
  G.full(); await fadeOut(0);
  await card({ bg: 'title', title: L('CHAPTER 4', 'CHAPITRE 4'), sub: L('Bread, Waves and Light', 'Pain, vagues et lumière'), text: L('Mark 5–6, 9 · Matthew 14, 16–17 · John 6', 'Marc 5–6, 9 · Matthieu 14, 16–17 · Jean 6'), music: 'dark' });
  await card({ bg: 'dark', figs: ['jesus', 'peter', 'andrew'], gap: 60, text: L('They went across the lake to the region of the Gerasenes. When Jesus stepped out of the boat, a man with an impure spirit came from the tombs to meet him. No one could bind him anymore, not even with a chain. (Mark 5:1-3)', 'Ils abordèrent à l’autre rive, dans le pays des Géraséniens. Quand Jésus sortit de la barque, un homme possédé d’un esprit impur sortit des tombeaux à sa rencontre. Personne ne pouvait plus le lier, même avec une chaîne. (Marc 5:1-3)') });
  W.load('gerasalanding', 12, 9, 'right'); await fadeIn(600); checkpoint('gerasalanding', 12, 9);
}
