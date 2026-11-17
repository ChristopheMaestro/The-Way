'use strict';
/* ===================== CHAPTER 3 — Fishers of Men (John 1–2, Luke 5, Mark 2 & 4, Matthew 5 & 9) ===================== */

ENEMY.guest = {
  id: 'guest', name: L('Very Happy Guest', 'Invité très joyeux'), art: 'guest', hp: 34, def: 0, atk: 3, exp: 18, gold: 8, music: 'battle',
  intro: hint('A wedding guest who has been “testing the wine” all afternoon wants to dance. With you. Aggressively.', 'Un invité de la noce qui « goûte le vin » depuis cet après-midi veut danser. Avec vous. Agressivement.'),
  check: hint('GUEST — ATK 3 DEF 0. Smiling. Swaying. Dangerous in a rhythmic way.', 'INVITÉ — ATQ 3 DÉF 0. Souriant. Chancelant. Dangereux, mais en rythme.'),
  flavor: [hint('The guest hums a song he has invented, and forgotten, three times.', 'L’invité fredonne un air qu’il a inventé, puis oublié, trois fois.'), hint('He tries to hug a pillar. The pillar declines.', 'Il essaie d’embrasser un pilier. Le pilier refuse.')],
  acts: [
    { name: L('Dance', 'Danser'), mercy: 40, text: hint('You dance. Badly, but sincerely. The guest weeps with joy.', 'Vous dansez. Mal, mais sincèrement. L’invité pleure de joie.') },
    { name: L('Offer Water', 'Offrir de l’eau'), mercy: 25, text: hint('“Water? At a wedding?” He looks at you like you’ve spoken Latin.', '« De l’eau ? À une noce ? » Il vous regarde comme si vous parliez latin.') },
    { name: L('Offer Fine Wine', 'Offrir du vin excellent'), need: () => (G.items.wine || 0) > 0, cost: { item: 'wine' }, mercy: 80, text: hint('He sips. His eyes go wide. “Where have you been all my life?” (He means the wine.)', 'Il goûte. Ses yeux s’écarquillent. « Où étiez-vous toute ma vie ? » (Il parle du vin.)') }
  ],
  talk: b => [L('Dance with meeee!', 'Danse avec moiii !'), L('I love weddings! And you! And that jar!', 'J’adore les mariages ! Et vous ! Et cette jarre !'), L('The best wine... came last... I’m telling everyone!', 'Le meilleur vin... est venu en dernier... je le dis à tout le monde !')][b.turn % 3],
  patterns: [() => P.wave({ rate: 9, amp: 26, freq: 5, dur: 5.5 }), () => P.arcs({ rate: 5, dur: 5.5 }), () => P.dance({ len: 3 }), () => P.zigzag({ rate: 8, freq: 5, amp: 24, dur: 5.5 }), () => P.sprinkler({ dur: 5 })]
};
ENEMY.scribe = {
  id: 'scribe', name: L('Teacher of the Law', 'Docteur de la Loi'), art: 'pharisee', hp: 46, def: 1, atk: 4, exp: 22, gold: 12, music: 'battle',
  intro: hint('A teacher of the law whispers “blasphemy!” loudly enough for the whole street to hear.', 'Un docteur de la Loi murmure « blasphème ! » assez fort pour que toute la rue l’entende.'),
  check: hint('SCRIBE — ATK 4 DEF 1. Quick with a quote. Slow with a smile.', 'SCRIBE — ATQ 4 DÉF 1. Rapide à citer. Lent à sourire.'),
  flavor: [hint('He mutters in the corner, composing a complaint in triplicate.', 'Il marmonne dans son coin, rédigeant une plainte en trois exemplaires.'), hint('He has not blinked since the roof came off.', 'Il n’a pas cligné des yeux depuis que le toit s’est ouvert.')],
  acts: [
    { name: L('Ask the Question', 'Poser une question'), mercy: 30, text: hint('“Which is easier: to say “your sins are forgiven”, or “get up and walk”?” The scribe opens his mouth. Nothing comes out.', '« Qu’est-ce qui est plus facile : dire « tes péchés sont pardonnés », ou « lève-toi et marche » ? » Le scribe ouvre la bouche. Rien n’en sort.') },
    { name: L('Mercy, Not Sacrifice', 'La miséricorde, pas le sacrifice'), mercy: 35, text: hint('“I desire mercy, not sacrifice.” He checks his scroll. That quote is in there. He hates that.', '« Je veux la miséricorde, non le sacrifice. » Il consulte son rouleau. La citation y est. Il déteste ça.') },
    { name: L('Show the Healed Man', 'Montrer l’homme guéri'), mercy: 25, text: hint('The healed man waves his mat. The scribe looks at the mat. The mat looks back.', 'L’homme guéri agite sa natte. Le scribe regarde la natte. La natte le regarde aussi.') }
  ],
  talk: b => [L('Only God can forgive sins!', 'Dieu seul peut pardonner les péchés !'), L('Who pays for that roof, anyway?!', 'Et qui paie le toit, d’ailleurs ?!'), L('This is highly irregular!', 'C’est hautement irrégulier !')][b.turn % 3],
  patterns: [() => P.tablets({ iv: 1.4, cols: 8, dur: 6 }), () => P.homing({ iv: .85, spd: 46, dur: 6 }), () => P.laserH({ iv: 1.2, count: 2, dur: 6 }), () => P.pendulum({ iv: 2.4, chain: 6, dur: 6 })]
};
ENEMY.storm = {
  id: 'storm', name: L('The Great Storm', 'La grande tempête'), art: 'storm', hp: 120, def: 1, atk: 5, exp: 80, gold: 0, music: 'boss', noFlee: true, scale: 1.25, autoSpare: true, jesusAsleep: true, bg: '#05101e',
  drawBg(b) {   // a stormy sea all round, and the party standing on the boat's deck at the left
    const g = ctx.createLinearGradient(0, 0, 0, 40); g.addColorStop(0, '#05101e'); g.addColorStop(1, '#16304e'); ctx.fillStyle = g; ctx.fillRect(-OX, 0, SW, 40);
    ctx.fillStyle = '#14304c'; ctx.fillRect(-OX, 40, SW, 108);
    for (let i = 0; i < 22; i++) { ctx.fillStyle = 'rgba(120,170,230,.35)'; ctx.fillRect(((i * 47 + b.t * 60) % (SW + 40)) - 20 - OX, 44 + (i % 11) * 10, 26 + (i % 3) * 8, 2); }
    // the deck: planks receding to the horizon, rail along the far side, bow pointing right
    ctx.fillStyle = '#6a4424'; ctx.beginPath(); ctx.moveTo(-OX, 42); ctx.lineTo(112, 42); ctx.lineTo(150, 96); ctx.lineTo(112, 148); ctx.lineTo(-OX, 148); ctx.fill();
    ctx.fillStyle = '#8a5a30'; ctx.beginPath(); ctx.moveTo(-OX, 46); ctx.lineTo(108, 46); ctx.lineTo(142, 96); ctx.lineTo(108, 144); ctx.lineTo(-OX, 144); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.28)'; for (let y = 58; y < 144; y += 14) ctx.fillRect(-OX, y, 150 + OX, 1);
    ctx.fillStyle = '#4a2c14'; ctx.fillRect(-OX, 38, 120, 6); ctx.fillStyle = '#a87444'; ctx.fillRect(-OX, 38, 120, 1);
    for (let x = -OX + 6; x < 116; x += 18) { ctx.fillStyle = '#4a2c14'; ctx.fillRect(x, 28, 3, 14); }
    ctx.fillStyle = '#5a3a18'; ctx.fillRect(86, 0, 4, 42); ctx.fillStyle = 'rgba(232,224,200,.9)'; ctx.fillRect(40, 2, 46, 30 + Math.round(Math.sin(b.t * 3) * 3));
    if (Math.floor(b.t * 2.5) % 6 === 0) { ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(-OX, 0, SW, 148); }
  },
  intro: hint('A violent windstorm hits the lake! Waves crash into the boat. And Jesus... is asleep in the stern.', 'Une violente tempête s’abat sur le lac ! Les vagues frappent la barque. Et Jésus... dort à la poupe.'),
  check: hint('STORM — ATK 5 DEF 1. Wind, waves and extremely bad timing. Only one voice can calm it. He’s napping.', 'TEMPÊTE — ATQ 5 DÉF 1. Vent, vagues et très mauvais timing. Une seule voix peut l’apaiser. Il fait la sieste.'),
  flavorFn: b => b.flags.awake ? hint('Jesus is awake and standing in the boat.', 'Jésus est réveillé, debout dans la barque.') : hint('Water pours over the side. Jesus keeps sleeping. Peter keeps panicking.', 'L’eau entre par-dessus bord. Jésus continue de dormir. Pierre continue de paniquer.'),
  acts: [
    { name: L('Wake Jesus', 'Réveiller Jésus'), need: b => !b.flags.awake && b.member() !== 'jesus', fn: async b => { b.flags.awake = true; await b.say(hint('“Teacher, don’t you care that we are perishing?!” Jesus wakes up, rubs his eyes, and looks at the sea.', '« Maître, cela ne te fait rien que nous périssions ?! » Jésus se réveille, se frotte les yeux et regarde la mer.')); } },
    { name: L('Bail Out Water', 'Écoper'), need: b => b.member() !== 'jesus', mercy: 6, fn: async b => { G.heal(4); await b.say(hint('You bail water like your life depends on it. It does. +4 HP.', 'Vous écopez comme si votre vie en dépendait. Elle en dépend. +4 PV.')); } },
    { name: L('“Peace! Be still!”', '« Silence ! Tais-toi ! »'), need: b => b.flags.awake && b.member() === 'jesus', fn: async b => { b.mercy = Math.min(100, b.mercy + 60); b.shake = .6; Sound.sfx('heal'); await b.say(hint('Jesus rebukes the wind: “Peace! Be still!” The wind drops. The waves lie down like dogs told to sit.', 'Jésus menace le vent : « Silence ! Tais-toi ! » Le vent tombe. Les vagues se couchent comme des chiens à qui l’on dit « assis ».')); } }
  ],
  talk: b => [L('WHOOOOOOSH!', 'ZZZZOUOUOUOU !'), L('Do you know how long I’ve been brewing?!', 'Vous savez depuis combien de temps je me prépare ?!'), L('BOOM. (That one was thunder.)', 'BOUM. (Celui-là, c’était le tonnerre.)'), L('Surely nobody could sleep through this!', 'Personne ne peut dormir avec ça, tout de même !')][b.turn % 4],
  pickPattern: b => [() => P.rain({ rate: 7, spd: 60, dur: 5.5 }), () => P.laserV({ iv: 1.1, count: 2, warn: .9, dur: 6.5 }), () => P.wave({ rate: 10, amp: 30, spd: 70, dur: 6.5 }), () => P.tiles({ iv: 1.9, dur: 6.5 }), () => P.rockfall({ rate: 7, g: 120, dur: 6 }), () => P.boat({ dur: 7 }), () => P.zones({ iv: 1.6, dur: 6.5 })][b.turn % 7],
  spareText: hint('Silence. The lake is flat as glass. The disciples stare at Jesus, then at each other.', 'Le silence. Le lac est lisse comme du verre. Les disciples regardent Jésus, puis se regardent.'),
  defeatText: hint('The storm breaks and scatters. Jesus rises to his feet. The sea is calm.', 'La tempête se brise et se disperse. Jésus se lève. La mer est calme.')
};

/* ---------- helpers for this chapter's maps ---------- */
const c3person = (id, x, y, spr, en, fr, o) => Object.assign({ id, x, y, spr, dir: 'down', talk: async () => say(N(en, fr)) }, o);
const c3thing = (id, x, y, spr, en, fr, o) => Object.assign({ id, x, y, spr, turn: false, talk: async () => say(N(en, fr)) }, o);
/* a landmark bigger than a tile: a solid footprint on its anchor row, the sprite is drawn above it */
function c3lm(m, npcs, spr, x, y, fw) {
  for (let i = 0; i < fw; i++) m.set(x + i, y, '%');
  npcs.push({ id: 'lm_' + spr + npcs.length, x: x + (fw - 1) / 2, y, spr, turn: false, noShadow: true, solid: false, big: true, talk: async () => { } });
}
function c3ridge(m, w, base = 1, amp = 1.2) { for (let x = 0; x < w; x++) { const d = base + Math.round(amp * Math.abs(Math.sin(x / 3.1))); m.rect('^', x, 0, 1, d); m.set(x, d, ['L', 'C', 'o', 'L', 'b'][(x * 7) % 5]); } }
const c3gate = (x, y, w, h, to, tx, ty, dir, cond) => Object.assign({ id: 'to_' + to }, exitTrig(x, y, w, h, to, tx, ty, dir, cond));
/* a house door: step on the tile below the door to go in, on the tile above the inner door to come out (same as the Bethlehem house) */
const c3enter = (id, x, y, to, tx, ty, cond) => ({ id, x, y, w: 1, h: 1, repeat: true, push: 'up', if: cond, run: async () => { W.face('player', 'up'); setDoor(x, y - 1, true); Sound.sfx('ok'); await sleep(250); await fadeOut(250); setDoor(x, y - 1, false); W.load(to, tx, ty, 'up'); await fadeIn(250); } });
const c3leave = (x, y, to, tx, ty) => Object.assign(exitTrig(x, y, 1, 1, to, tx, ty, 'down'), { exact: true, push: 'down' });

/* the hometown crowd: an optional fight on the road to Nazareth (Luke 4:16-30, Mark 6:1-6, John 1:46) */
ENEMY.hometown = {
  id: 'hometown', name: L('Hometown Crowd', 'Les gens du pays'), art: 'pharisee', hp: 60, def: 1, atk: 4, exp: 28, gold: 10, music: 'battle',
  intro: hint('“Isn’t this Joseph’s son?” Half of Nazareth has come out to the road, and every one of them remembers you at the age of seven.', '« N’est-ce pas le fils de Joseph ? » La moitié de Nazareth est sortie sur la route, et chacun se souvient de vous à sept ans.'),
  check: hint('CROWD — ATK 4 DEF 1. Knows your mother. Knows your cousins. Does not know what to do with a prophet.', 'FOULE — ATQ 4 DÉF 1. Connaît votre mère. Connaît vos cousins. Ne sait que faire d’un prophète.'),
  flavor: [hint('“He fixed my door once. It still squeaks.”', '« Il a réparé ma porte, une fois. Elle grince toujours. »'), hint('Someone in the back is explaining your childhood to someone who was there.', 'Quelqu’un au fond explique votre enfance à quelqu’un qui y était.')],
  acts: [
    { name: L('Show a Table', 'Montrer une table'), mercy: 25, text: hint('You point at the table you made at fourteen. It is still perfectly level. The crowd goes quiet. Somebody checks it with a cup of water.', 'Vous montrez la table faite à quatorze ans. Elle est toujours parfaitement droite. La foule se tait. Quelqu’un la vérifie avec une tasse d’eau.') },
    { name: L('Ask About Joseph', 'Parler de Joseph'), mercy: 35, text: hint('“Joseph taught me to measure twice.” A neighbour sniffs. “...He did say that.” Two grandmothers begin to cry, then argue about why.', '« Joseph m’a appris à mesurer deux fois. » Un voisin renifle. « ...Il le disait. » Deux grands-mères pleurent, puis se disputent pour savoir pourquoi.') },
    { name: L('Walk Through', 'Traverser la foule'), mercy: 45, text: hint('You walk straight through the middle of them. They part like water, and nobody remembers deciding to. (Luke 4:30)', 'Vous marchez droit au milieu d’eux. Ils s’écartent comme l’eau, sans se rappeler l’avoir décidé. (Luc 4:30)') }
  ],
  talk: b => [L('A carpenter!', 'Un charpentier !'), L('Who does he think he is?', 'Pour qui se prend-il ?'), L('He used to be so quiet!', 'Il était si calme, avant !')][b.turn % 3],
  patterns: [() => P.arcs({ rate: 5, dur: 5.5 }), () => P.homing({ iv: .9, spd: 44, dur: 6 }), () => P.wave({ rate: 8, amp: 24, dur: 5.5 }), () => P.zigzag({ rate: 7, freq: 5, amp: 22, dur: 5.5 })]
};

/* ---------- Road to Nazareth (west of Galilee): olive terraces, the edge of the village, the brow of the hill ---------- */
MAPS.nazarethroad = () => {
  const m = MB(40, 22, '.'), npcs = []; m.scatter(',', 70); m.scatter('b', 10, ['.', ','], [[0, 8, 40, 7]]);
  m.border('T', 1); c3ridge(m, 40, 2, 2);
  m.path('=', [[39, 11], [26, 12], [16, 12], [8, 11]], 2); m.rect('=', 38, 10, 2, 4);
  m.house(2, 5, 6, 5, 3, 2); m.rect('=', 5, 10, 4, 2); m.house(10, 5, 5, 5, 2, 0); m.rect('=', 12, 10, 1, 2);   // the edge of Nazareth: two whitewashed houses
  m.rect('g', 25, 3, 7, 4); m.rect('o', 25, 2, 7, 1); m.rect('=', 28, 7, 2, 4);                                  // the brow of the hill, at the end of a lane
  for (const [x, y] of [[3, 16], [6, 16], [9, 16], [12, 16], [5, 19], [8, 19], [11, 19], [14, 19]]) m.set(x, y, 'K');   // an olive terrace
  c3lm(m, npcs, 'bigolive', 17, 18, 2); c3lm(m, npcs, 'fold', 30, 18, 3);
  npcs.push(
    c3thing('signN', 33, 9, 'sign', '“NAZARETH — 1 mile. Population: small. Opinions: large.”', '« NAZARETH — 1 mille. Population : petite. Opinions : nombreuses. »'),
    c3person('nb1', 21, 9, 'villagerC', 'Jesus? THE Jesus? Joseph’s boy? He fixed my door once. It still squeaks. Not that I am complaining. I am telling everyone.', 'Jésus ? LE Jésus ? Le fils de Joseph ? Il a réparé ma porte, une fois. Elle grince toujours. Je ne me plains pas. Je le dis à tout le monde.', { dir: 'right' }),
    c3person('nb2', 24, 14, 'woman', 'I knew your mother when she was your age. She was always so... calm. Even then. It was unsettling.', 'J’ai connu ta mère à ton âge. Elle était toujours si... calme. Déjà à l’époque. C’était troublant.', { wander: true }),
    c3person('nb3', 18, 10, 'boy', 'My dad says prophets don’t use hammers. He says that about everything, though.', 'Mon père dit que les prophètes n’utilisent pas de marteau. Il dit ça de tout, remarquez.'),
    c3person('nb4', 6, 12, 'villager', 'Joseph’s workshop is shut. Nobody has had the heart to sell the tools. The shavings are still on the floor.', 'L’atelier de Joseph est fermé. Personne n’a eu le cœur de vendre les outils. Les copeaux sont encore par terre.', { dir: 'right' }),
    c3person('goatN', 22, 18, 'goat', '(The goat looks at you. It also knew you as a child. It is not impressed either.)', '(La chèvre vous regarde. Elle vous a connu enfant, elle aussi. Elle n’est pas impressionnée non plus.)', { wander: true }),
    c3thing('signB', 28, 4, 'sign', '“THE BROW OF THE HILL. Please do not push anyone. (Seems obvious. Has not been.)”', '« LE BORD DE LA COLLINE. Prière de ne pousser personne. (Cela semble évident. Ce ne l’a pas toujours été.) »'));
  return {
    id: 'nazarethroad', name: L('Road to Nazareth', 'Route de Nazareth'), w: m.w, h: m.h, g: m.g, music: 'calm', polished: true, shaped: true, npcs,
    trig: [
      c3gate(38, 10, 2, 4, 'galilee', 2, 11, 'right'),
      { id: 'hometown', x: 19, y: 10, w: 6, h: 4, repeat: true, if: () => !G.flags.hometownDone, run: hometownScene },
      { id: 'brow', x: 26, y: 3, w: 5, h: 3, repeat: true, if: () => !G.flags.browSaid, run: async () => { G.flags.browSaid = 1; await say(N('The crowd once drove him to this edge. He simply walked through the middle of them. (Luke 4:29-30)', 'La foule l’a un jour mené jusqu’à ce bord. Il a simplement traversé leur milieu. (Luc 4:29-30)')); await W.walk('player', 28, 8, 60); } }
    ]
  };
};
async function hometownScene() {
  await W.walk('player', 22, 11, 60);
  await say(N('A crowd has gathered on the road. They have been waiting for you.', 'Une foule s’est rassemblée sur la route. Elle vous attendait.'), Q('villager', 'Isn’t this Joseph’s son? The carpenter? We know his mother! We know his brothers!', 'N’est-ce pas le fils de Joseph, le charpentier ? Nous connaissons sa mère ! Nous connaissons ses frères !'), Q('jesus', 'Truly I tell you, no prophet is accepted in his hometown. (Luke 4:24)', 'En vérité, je vous le dis, aucun prophète n’est bien reçu dans sa patrie. (Luc 4:24)'));
  const b = await runBattle(ENEMY.hometown);
  await say(N(b.result === 'spare' ? 'The crowd drifts apart, muttering. Somebody leaves a loaf of bread on the wall. Nobody admits to it.' : 'The crowd thins out and goes home, still arguing about your childhood.', b.result === 'spare' ? 'La foule se disperse en murmurant. Quelqu’un laisse un pain sur le muret. Personne ne l’avoue.' : 'La foule s’éclaircit et rentre chez elle, en se disputant encore sur votre enfance.'));
  G.flags.hometownDone = 1; G.addItem('fish', 1); G.full(); checkpoint('nazarethroad', 36, 11);
}

/* ---------- Galilee ---------- */
MAPS.galilee = () => {
  const m = MB(46, 26, '.'); const lmn = []; m.scatter(',', 90); m.scatter('b', 12, ['.', ','], [[0, 9, 46, 9]]);
  // the shore bends into a bay on the east side: beach, one row of shallows, then deep water
  const top = x => x < 30 ? 21 + Math.round(1.2 * Math.sin(x / 4)) : 21 - Math.round(4 * Math.sin(Math.min(1, (x - 30) / 15) * Math.PI / 2));
  for (let x = 0; x < 46; x++) { const t = top(x); m.rect('s', x, t - 3, 1, 3); m.set(x, t, '+'); m.rect('~', x, t + 1, 1, 26 - t - 1); }
  m.border('T', 1); c3ridge(m, 46);                                                // a ridge of hills closes the north
  m.path('=', [[0, 11], [22, 12], [45, 12]], 2); m.rect('=', 0, 11, 1, 3); m.rect('=', 43, 11, 3, 4);   // the road, west to Nazareth and east to Cana
  m.path('=', [[18, 13], [18, 16], [21, 17]], 2); m.rect('_', 21, 18, 2, 4);       // a lane down to the beach, and a wooden pier beside Peter's boat
  for (let y = 18; y < 26; y++) { m.set(0, y, '^'); m.set(1, y, y > 19 ? '^' : 'o'); } m.set(2, 21, 'o'); m.set(3, 20, 'o');   // rocky ledge in the corner
  m.house(2, 3, 6, 5, 2, 1); m.rect('=', 4, 8, 1, 3);                              // Zebedee's house (door at 4,7) and a second mudbrick house
  m.house(13, 3, 6, 5, 3, 3); m.rect('=', 16, 8, 1, 3);
  c3lm(m, lmn, 'bigtree', 31, 5, 2); m.set(29, 4, 'F'); m.set(34, 6, 'F'); m.set(35, 4, 'F'); m.set(33, 8, 'a');   // Nathanael's fig tree and its grove
  m.rect('h', 37, 4, 7, 4); m.rect('f', 36, 3, 9, 1); m.rect('f', 36, 8, 9, 1);    // a terraced field on the hillside
  for (const [x, y] of [[6, 19], [14, 18], [27, 19], [39, 15]]) m.set(x, y, 'p');   // palms along the beach
  c3lm(m, lmn, 'netrack', 24, 18, 3);                                              // nets drying next to James
    return {
    id: 'galilee', name: L('Galilee', 'Galilée'), w: m.w, h: m.h, g: m.g, music: 'calm', polished: true, shaped: true,
    npcs: [
      ...lmn, { id: 'boat2', x: 33, y: 21, spr: 'boat', turn: false, noShadow: true, solid: true, talk: async () => say(N('A smaller boat, tied up for the night. Its owner is in the next village, telling everyone about yesterday’s catch.', 'Une plus petite barque, amarrée pour la nuit. Son propriétaire est au village voisin, en train de raconter la pêche d’hier.')) },
      { id: 'philipN', x: 10, y: 10, spr: 'philip', dir: 'right', visible: () => !G.flags.philipDone, talk: async () => say(Q('philip', 'Sorry, I am in the middle of something. Come back in a moment!', 'Désolé, je suis occupé. Reviens dans un instant !')) },
      { id: 'nathN', x: 30, y: 6, spr: 'nathanael', dir: 'down', visible: () => !G.flags.nathDone, talk: async () => say(Q('nathanael', 'Shh. I’m... meditating. Under the fig tree. It is a very spiritual nap.', 'Chut. Je... médite. Sous le figuier. C’est une sieste très spirituelle.')) },
      { id: 'jamesN', x: 21, y: 17, spr: 'james', dir: 'left', visible: () => !G.flags.lakeDone, talk: async () => say(Q('james', 'Can it wait? The nets are a mess and my father is shouting. Come back a little later.', 'Ça peut attendre ? Les filets sont en désordre et mon père crie. Reviens un peu plus tard.')) },
      { id: 'boat', x: 20, y: 21, spr: 'boat', turn: false, noShadow: true, solid: true, talk: async () => say(N('Peter’s fishing boat. It smells like a lifetime of fish.', 'La barque de pêche de Pierre. Elle sent toute une vie de poisson.')) },
      { id: 'vil1', x: 36, y: 14, spr: 'villager', wander: true, talk: async () => say(Q('villager', 'They say a teacher from Nazareth is healing the sick and talking about the Kingdom. I’m not sure which is more surprising.', 'On dit qu’un maître de Nazareth guérit les malades et parle du Royaume. Je ne sais pas ce qui est le plus surprenant.')) },
      { id: 'fireG', x: 6, y: 15, spr: 'fire', turn: false, noShadow: true, talk: async () => { G.full(); Sound.sfx('heal'); await say(N('You rest by a small fire. HP fully restored.', 'Vous vous reposez près d’un petit feu. PV entièrement restaurés.')); } }
    ],
    trig: [
      { id: 'philip', x: 8, y: 9, w: 3, h: 5, repeat: true, if: () => !G.flags.philipDone, run: philipScene },
      { id: 'nath', x: 27, y: 7, w: 5, h: 6, repeat: true, if: () => G.flags.philipDone && !G.flags.nathDone, run: nathScene },
      { id: 'lake', x: 17, y: 15, w: 5, h: 3, repeat: true, if: () => G.flags.nathDone && !G.flags.lakeDone, run: lakeScene },
      c3gate(44, 11, 2, 4, 'canaroad', 2, 10, 'right', () => !!G.flags.lakeDone),
      c3gate(0, 11, 1, 3, 'nazarethroad', 37, 11, 'left'),
      c3enter('enter_zebedee', 4, 8, 'zebedee', 7, 8),
      { id: 'noleaveG', x: 44, y: 11, w: 2, h: 4, repeat: true, if: () => !G.flags.lakeDone, run: async () => { await say(N('Not yet. Philip, Nathanael and the fishermen are still to meet.', 'Pas encore. Il reste Philippe, Nathanaël et les pêcheurs à rencontrer.')); await W.walk('player', 41, 12, 70); } }
    ]
  };
};
async function philipScene() {
  await W.walk('player', 9, 11, 60); W.face('player', 'right');
  await say(Q('jesus', 'Philip. Follow me.', 'Philippe. Suis-moi.'), Q('philip', 'Me? Right now? ...Yes. Obviously yes. Let me just — wait. I must tell my friend Nathanael!', 'Moi ? Tout de suite ? ...Oui. Évidemment oui. Laisse-moi juste... attends. Je dois prévenir mon ami Nathanaël !'));
  await W.walk('philipN', 28, 8, 90); W.removeActor('philipN'); G.flags.philipDone = 1; G.join('philip'); Sound.sfx('level');
  await say(N('Philip joins your roster! Your party is full (4), so open the menu (C) > PARTY to swap members in and out.', 'Philippe rejoint votre liste ! Votre équipe est complète (4) : ouvrez le menu (C) > ÉQUIPE pour changer de membres.'));
}
async function nathScene() {
  await W.walk('player', 29, 8, 60); W.face('player', 'up'); W.addActor({ id: 'philipX', x: 28, y: 8, spr: 'philip', dir: 'right' });
  await say(Q('philip', 'Nathanael! We have found him, the one Moses and the prophets wrote about: Jesus of Nazareth!', 'Nathanaël ! Nous l’avons trouvé, celui dont Moïse et les prophètes ont écrit : Jésus de Nazareth !'), Q('nathanael', 'Nazareth?! Can anything good come out of Nazareth?', 'Nazareth ?! Peut-il sortir quelque chose de bon de Nazareth ?'), Q('philip', 'Come and see.', 'Viens et vois.'), Q('jesus', 'Here is a true Israelite, in whom there is no deceit.', 'Voici un véritable Israélite, en qui il n’y a pas de ruse.'), Q('nathanael', 'How do you know me?', 'D’où me connais-tu ?'), Q('jesus', 'Before Philip called you, I saw you under the fig tree.', 'Avant que Philippe t’appelle, quand tu étais sous le figuier, je t’ai vu.'), Q('nathanael', '...I was not napping. I was meditating. ...Rabbi, you are the Son of God! You are the King of Israel!', '...Je ne dormais pas. Je méditais. ...Rabbi, tu es le Fils de Dieu ! Tu es le roi d’Israël !'), Q('jesus', 'You believe because I said that? You will see greater things than these. (John 1:45-51)', 'Tu crois parce que je t’ai dit cela ? Tu verras de plus grandes choses. (Jean 1:45-51)'));
  W.removeActor('philipX'); G.flags.nathDone = 1; G.join('nathanael'); Sound.sfx('level');
  await say(N('Nathanael joins your roster! (He is brutally honest. It helps in battle.)', 'Nathanaël rejoint votre liste ! (Il est d’une honnêteté brutale. Cela aide au combat.)'));
}
async function lakeScene() {
  await W.walk('player', 20, 16, 60); W.face('player', 'down');
  await say(N('On the shore, fishermen are washing their nets after a long, fishless night.', 'Sur la rive, des pêcheurs lavent leurs filets après une longue nuit sans poisson.'), Q('jesus', 'Peter, put out into deep water, and let down your nets.', 'Pierre, avance en eau profonde, et jetez vos filets.'), Q('peter', 'Master, we worked all night and caught nothing. ...But because you say so, I will.', 'Maître, nous avons peiné toute la nuit sans rien prendre. ...Mais sur ta parole, je le ferai.'));
  await fadeOut(500); Sound.sfx('level'); await sleep(700); await fadeIn(600);
  await say(N('The nets are so full they begin to tear. The boats are so heavy they begin to sink. Peter falls to his knees.', 'Les filets sont si pleins qu’ils commencent à se déchirer. Les barques sont si lourdes qu’elles commencent à couler. Pierre tombe à genoux.'), Q('peter', 'Go away from me, Lord, for I am a sinful man!', 'Éloigne-toi de moi, Seigneur, car je suis un homme pécheur !'), Q('jesus', 'Do not be afraid. From now on you will be catching people.', 'N’aie pas peur. Désormais, ce sont des hommes que tu prendras.'), Q('james', '(shouting to the boat) Dad, we are leaving the boat. And the nets. And you. Sorry. Also: the fish.', '(criant vers la barque) Papa, on quitte la barque. Et les filets. Et toi. Désolé. Et aussi : les poissons.'), N('(Luke 5:1-11)', '(Luc 5:1-11)'));
  await W.walk('jamesN', 21, 16, 60); W.removeActor('jamesN'); G.flags.lakeDone = 1; G.join('james'); G.addItem('fish', 2); Sound.sfx('level');
  await say(N('James, Son of Thunder, joins your roster! +2 Dried Fish. (Roster: 7. Party: 4. Choose wisely in the menu.)', 'Jacques, Fils du Tonnerre, rejoint votre liste ! +2 Poissons séchés. (Liste : 7. Équipe : 4. Choisissez bien dans le menu.)'));
  checkpoint('galilee', 20, 16);
}

/* ---------- Zebedee's house (interior): the father James and John left in the boat (Mark 1:19-20) ---------- */
MAPS.zebedee = () => {
  const m = MB(14, 10, '_'); m.border('#', 1); m.rect('#', 0, 0, 14, 2); m.rect('c', 5, 5, 4, 2); m.set(7, 9, 'd');
  return {
    id: 'zebedee', name: L('Zebedee’s House', 'Maison de Zébédée'), w: m.w, h: m.h, g: m.g, music: 'calm', polished: true, shaped: true,
    npcs: [
      c3thing('shelf', 3, 1, 'shelf', 'Net needles, floats, a coil of cord, and a basket of lentils somebody keeps forgetting to cook.', 'Des aiguilles à filets, des flotteurs, un rouleau de corde et un panier de lentilles que personne ne pense à cuire.', { noShadow: true, fixed: true }),
      { id: 'fireZ', x: 11, y: 3, spr: 'fire', turn: false, noShadow: true, talk: async () => { G.full(); Sound.sfx('heal'); await say(N('The hearth smells of fish. Everything here smells of fish. HP fully restored.', 'Le foyer sent le poisson. Ici, tout sent le poisson. PV entièrement restaurés.')); } },
      c3thing('tableZ', 10, 6, 'table', 'A low table: bread, salted fish, and a pile of unpaid invoices from the net-maker.', 'Une table basse : du pain, du poisson salé, et une pile de factures impayées du fabricant de filets.'),
      c3thing('jarZ1', 1, 7, 'jar', 'A jar of salted fish. It is not a jar of anything else.', 'Une jarre de poisson salé. Ce n’est la jarre de rien d’autre.'),
      c3thing('jarZ2', 1, 8, 'jar', 'Another jar of salted fish. After yesterday’s catch, there will be more.', 'Une autre jarre de poisson salé. Après la pêche d’hier, il y en aura d’autres.'),
      c3person('zebedee', 7, 3, 'villagerC', 'Two boats of fish and no sons to sell them. They said Jesus called them. In the middle of mending. I have hired men now. I... have hired men.', 'Deux barques pleines de poisson et plus de fils pour le vendre. Ils disent que Jésus les a appelés. En plein raccommodage. J’ai des ouvriers, maintenant. J’ai... des ouvriers.'),
      c3person('salome', 3, 5, 'woman', 'My boys will be great. I have already asked about seating arrangements. Do not tell them I asked.', 'Mes garçons seront grands. J’ai déjà demandé comment on se placerait. Ne leur dites pas que j’ai demandé.', { dir: 'right' }),
      c3person('hired1', 11, 8, 'villager', 'We are the hired men. Mr Zebedee says we are “family now”. The pay is still the pay.', 'Nous sommes les ouvriers. M. Zébédée dit que nous sommes « de la famille ». La paie reste la paie.', { dir: 'left' }),
      c3person('hired2', 4, 8, 'villagerB', 'I was told to count the fish. Then I was told to stop counting the fish. I am a very confused man.', 'On m’a dit de compter les poissons. Puis de ne plus les compter. Je suis très perplexe.', { dir: 'right' })
    ],
    trig: [c3leave(7, 8, 'galilee', 4, 9)]
  };
};

/* ---------- Road to Cana: hill country, a well, a wine seller who has run out, wedding guests on their way ---------- */
MAPS.canaroad = () => {
  const m = MB(40, 20, '.'), npcs = []; m.scatter(',', 70); m.scatter('b', 10, ['.', ','], [[0, 7, 40, 7]]);
  m.border('T', 1); c3ridge(m, 40, 2, 1.6);
  m.path('=', [[0, 10], [10, 9], [20, 11], [30, 9], [39, 10]], 2); m.rect('=', 0, 9, 1, 3); m.rect('=', 38, 9, 2, 4);
  m.set(21, 7, 'H'); m.set(22, 7, 'H');                                              // the wine seller's stall
  for (const [x, y] of [[4, 15], [8, 17], [3, 18], [27, 16], [33, 15], [36, 17]]) m.set(x, y, 'K');
  for (const [x, y] of [[6, 5], [13, 5], [34, 5]]) m.set(x, y, 'C');
  c3lm(m, npcs, 'well', 14, 14, 2); c3lm(m, npcs, 'bigolive', 22, 17, 2); c3lm(m, npcs, 'watchtower', 31, 5, 2);
  npcs.push(
    c3person('winesell', 21, 8, 'innkeeper', 'Wine? Sold out! Everyone is buying for a wedding in Cana. I said: buy extra. Nobody listens to a wine seller.', 'Du vin ? Plus rien ! Tout le monde en achète pour une noce à Cana. J’ai dit : prenez-en plus. Personne n’écoute un marchand de vin.', { dir: 'up' }),
    c3thing('jarR1', 23, 8, 'jar', 'Empty. The wine seller has been selling empty jars as “collector’s items”. Three have sold.', 'Vide. Le marchand vend des jarres vides comme « pièces de collection ». Trois sont parties.'),
    c3thing('donkeyR', 26, 9, 'donkey', 'A donkey loaded with wineskins, all of them flat. It looks resigned.', 'Un âne chargé d’outres, toutes plates. Il a l’air résigné.', { wander: true }),
    c3person('gR1', 30, 12, 'villagerB', 'We are going to a wedding! I do hope there is enough wine. Weddings last a week, you know.', 'Nous allons à une noce ! J’espère qu’il y aura assez de vin. Les noces durent une semaine, vous savez.', { wander: true }),
    c3person('gR2', 32, 12, 'woman', 'My feet hurt. My gift is a lamp. Either one could break before we arrive.', 'J’ai mal aux pieds. Mon cadeau est une lampe. L’un ou l’autre pourrait casser avant l’arrivée.', { wander: true }),
    c3person('gR3', 34, 10, 'boy', 'Are we there yet? Is there cake? Is there a lot of cake?', 'On est arrivés ? Y a un gâteau ? Y a beaucoup de gâteau ?', { wander: true }),
    c3person('woman2', 12, 12, 'woman', 'The well is cold. I come here every day just to hear the rope. Don’t tell my husband.', 'Le puits est frais. Je viens tous les jours pour entendre la corde. Ne le dites pas à mon mari.', { dir: 'right' }),
    c3person('shepR', 28, 17, 'shepherd', 'My sheep have never been to a wedding. They are very excited. I am very worried.', 'Mes brebis ne sont jamais allées à une noce. Elles sont ravies. Moi, très inquiet.', { dir: 'left' }),
    c3thing('signC', 35, 8, 'sign', '“CANA → Wedding today! Bring a gift. Bring wine. Bring MORE wine.”', '« CANA → Noce aujourd’hui ! Apportez un cadeau. Apportez du vin. Apportez PLUS de vin. »'));
  return { id: 'canaroad', name: L('Road to Cana', 'Route de Cana'), w: m.w, h: m.h, g: m.g, music: 'calm', polished: true, shaped: true, npcs, trig: [c3gate(0, 9, 1, 3, 'galilee', 42, 12, 'left'), c3gate(38, 9, 2, 4, 'cana', 2, 10, 'right')] };
};

/* ---------- Cana ---------- */
MAPS.cana = () => {
  const m = MB(30, 20, '.'), lmn = []; m.scatter(',', 40);
  m.rect('m', 4, 5, 22, 10); m.rect('l', 6, 7, 18, 6);                             // the courtyard: sandstone edge, cobbled floor
  m.rect(':', 8, 5, 14, 3); m.rect('c', 10, 6, 10, 2);                             // the raised dais with the table runner
  m.house(9, 0, 12, 5, 6, 2); m.house(1, 1, 6, 5, 3, 2); m.house(23, 1, 6, 5, 3, 2);
  m.border('T', 1); m.rect('=', 0, 9, 6, 3); m.rect('=', 24, 9, 6, 3);
  for (const [x, y] of [[5, 8], [5, 12], [24, 8], [24, 12]]) m.set(x, y, 'U');     // gate posts
  for (const [x, y] of [[1, 15], [1, 18], [10, 17], [19, 18], [28, 18]]) m.set(x, y, 'F');
  c3lm(m, lmn, 'jars6', 3, 17, 3); c3lm(m, lmn, 'bigtree', 25, 17, 2);
  const sayings = [
    ['Lovely bride. Lovely groom. Lovely... is that the last jug?', 'Belle mariée. Bel époux. Belle... c’est la dernière cruche ?'],
    ['I came for the music. And the wine. Mostly the wine.', 'Je suis venu pour la musique. Et le vin. Surtout le vin.'],
    ['This is the best wedding I have ever been to! (I have been to two.)', 'C’est la plus belle noce où je sois allé ! (J’en ai fait deux.)'],
    ['The groom’s uncle is telling the story about the goat again.', 'L’oncle du marié raconte encore l’histoire de la chèvre.'],
    ['Shh. The steward is looking worried. That is never good.', 'Chut. Le maître du repas a l’air inquiet. Jamais bon signe.'],
    ['I have counted. We are eighty guests, and the wine is for fifty.', 'J’ai compté. Nous sommes quatre-vingts, et le vin est pour cinquante.']
  ], sprs = ['villager', 'villagerB', 'villagerC', 'woman', 'boy', 'shepherd'], more = [];
  [10, 11, 12, 14, 16, 17, 18, 19].forEach((x, i) => more.push(c3person('gt' + i, x, 6, sprs[i % 6], sayings[i % 6][0], sayings[i % 6][1])));
  [[11, 7], [17, 7]].forEach(([x, y], i) => more.push(c3person('gt_s' + i, x, y, sprs[(i + 2) % 6], sayings[(i + 3) % 6][0], sayings[(i + 3) % 6][1])));
  more.push(
    c3person('srv1', 10, 10, 'villagerC', 'We are the servants. We carry what we are told to carry. Today it is water. Nobody asked why.', 'Nous sommes les serviteurs. Nous portons ce qu’on nous dit de porter. Aujourd’hui, de l’eau. Personne n’a demandé pourquoi.', { dir: 'right' }),
    c3person('srv2', 19, 10, 'villager', 'Six jars of water for washing hands. Not a drop of wine. I have checked all six. Twice.', 'Six jarres d’eau pour se laver les mains. Pas une goutte de vin. J’ai vérifié les six. Deux fois.', { dir: 'left' }),
    c3person('carrier', 21, 11, 'woman', '(She balances a jar on her head. She seems to be thinking about nothing at all. It is impressive.)', '(Elle porte une jarre sur la tête. Elle semble ne penser à rien. C’est impressionnant.)', { dir: 'down' }),
    c3person('dance1', 8, 12, 'villagerB', 'La la LA! Oh, hello! Do you dance? You should dance!', 'La la LA ! Oh, bonjour ! Vous dansez ? Il faut danser !', { wander: true }),
    c3person('dance2', 9, 12, 'woman', 'He steps on my feet. I let him. It is a wedding.', 'Il me marche sur les pieds. Je le laisse. C’est une noce.', { wander: true }),
    c3person('dance3', 20, 13, 'boy', 'I am not allowed to drink wine. I am allowed to run in circles.', 'Je n’ai pas le droit de boire du vin. J’ai le droit de courir en rond.', { wander: true }),
    c3person('chat1', 15, 13, 'shepherd', 'Whoever is playing the lyre, please stop. Or please keep going. I have not decided.', 'Celui qui joue de la lyre, qu’il s’arrête. Ou qu’il continue. Je n’ai pas décidé.'),
    c3person('chat2', 16, 13, 'villagerC', 'Has anyone seen my wife? ...Never mind. She has seen me.', 'Quelqu’un a vu ma femme ? ...Laissez. Elle m’a vu.', { dir: 'left' }));
  return {
    id: 'cana', name: L('Cana of Galilee', 'Cana de Galilée'), w: m.w, h: m.h, g: m.g, music: 'holy', polished: true, shaped: true,
    npcs: [
      ...lmn, ...more,
      { id: 'bride', x: 13, y: 7, spr: 'bride', dir: 'down', talk: async () => say(Q('bride', 'The wedding was perfect, until the wine ran out. Now the groom’s mother is looking at me as if I drank it.', 'La noce était parfaite, jusqu’à la fin du vin. Maintenant, la mère du marié me regarde comme si je l’avais bue.')) },
      { id: 'groom', x: 15, y: 7, spr: 'groom', dir: 'down', talk: async () => say(Q('groom', 'Don’t tell anyone, but I counted the jars twice. We’re short. Very short.', 'Ne le dites à personne, mais j’ai compté les jarres deux fois. Il en manque. Beaucoup.')) },
      { id: 'steward', x: 24, y: 14, spr: 'steward', dir: 'left', talk: async () => say(Q('steward', 'I am the banquet master. My entire reputation depends on this evening. No pressure.', 'Je suis le maître du repas. Toute ma réputation dépend de ce soir. Aucune pression.')) },
      { id: 'marymom', x: 6, y: 13, spr: 'mary', dir: 'right', talk: async () => say(Q('mary', 'He’ll know what to do. He always does. (He doesn’t always say.)', 'Il saura quoi faire. Il sait toujours. (Il ne le dit pas toujours.)')) },
      { id: 'jar1', x: 11, y: 9, spr: 'jar', turn: false, talk: async () => say(N('A stone jar, big enough to hide in. Don’t ask how I know.', 'Une jarre de pierre, assez grande pour s’y cacher. Ne demandez pas comment je le sais.')) },
      { id: 'jar2', x: 12, y: 9, spr: 'jar', turn: false, talk: async () => say(N(G.flags.weddingDone ? 'It smells wonderful. Extremely not like water.' : 'A big empty stone jar.', G.flags.weddingDone ? 'Ça sent merveilleusement bon. Très peu comme de l’eau.' : 'Une grande jarre de pierre vide.')) },
      { id: 'jar3', x: 17, y: 9, spr: 'jar', turn: false, talk: async () => say(N('A stone jar. It is holding its breath.', 'Une jarre de pierre. Elle retient son souffle.')) },
      { id: 'g1', x: 9, y: 15, spr: 'villagerB', wander: true, talk: async () => say(Q('guest', 'Is the wine finished? ...Oh. Oh no. Oh, this is going to be one of those weddings people talk about.', 'Il n’y a plus de vin ? ...Oh. Oh non. Ça va être une de ces noces dont on parle pendant des années.')) }
    ],
    trig: [
      { id: 'wedding', x: 3, y: 8, w: 3, h: 5, repeat: true, if: () => !G.flags.weddingDone, run: weddingScene },
      c3gate(28, 8, 2, 5, 'grainfields', 2, 10, 'right', () => !!G.flags.weddingDone),
      { id: 'noleaveC', x: 28, y: 8, w: 2, h: 5, repeat: true, if: () => !G.flags.weddingDone, run: async () => { await say(N('The wedding needs you first.', 'La noce a besoin de vous d’abord.')); await W.walk('player', 25, 10, 70); } },
      c3gate(0, 9, 1, 3, 'canaroad', 37, 10, 'left')
    ]
  };
};
async function weddingScene() {
  await W.walk('player', 8, 10, 60);
  await say(Q('mary', 'They have no wine.', 'Ils n’ont plus de vin.'), Q('jesus', 'Woman, what does this have to do with me? My hour has not yet come.', 'Femme, qu’y a-t-il entre moi et toi ? Mon heure n’est pas encore venue.'), Q('mary', '(to the servants) Do whatever he tells you.', '(aux serviteurs) Faites tout ce qu’il vous dira.'), Q('peter', 'Did he just refuse his mother... and then do the thing anyway? I’m taking notes.', 'Il vient de refuser à sa mère... pour ensuite le faire quand même ? Je prends des notes.'), Q('jesus', 'Fill the jars with water.', 'Remplissez d’eau les jarres.'));
  const r = await playMini(new WineGame()); await fadeIn(0); Sound.music('holy'); await miniReward('wine', r);
  await W.walk('steward', 10, 11, 80); W.face('steward', 'left');   // the banquet master comes over to taste it
  await say(Q('jesus', 'Now draw some out and take it to the master of the banquet.', 'Maintenant, puisez et portez-en au maître du repas.'), N('The steward tastes it. His eyebrows climb. They keep climbing.', 'Le maître du repas goûte. Ses sourcils montent. Ils continuent de monter.'), Q('steward', 'Everyone serves the good wine first, and the cheap stuff once guests are tipsy. But you have saved the best until now!', 'Tout le monde sert d’abord le bon vin, puis le moins bon quand les invités ont bu. Mais toi, tu as gardé le bon jusqu’à maintenant !'), Q('steward', '...Which year is this? Tuesday?', '...C’est de quelle année ? Mardi ?'), Q('john', 'This was the first of his signs. His disciples believed in him. (John 2:1-11)', 'Tel fut le premier des signes. Ses disciples crurent en lui. (Jean 2:1-11)'));
  G.addItem('wine', 3); Sound.sfx('win'); await say(N('Received: Fine Wine x3!', 'Reçu : Vin excellent x3 !'));
  W.addActor({ id: 'guestF', x: 1, y: 10, spr: 'villagerC', dir: 'right' }); await W.walk('guestF', 7, 11, 80);
  await say(Q('guest', 'THE BEST WINE! WHO WANTS TO DANCE?! YOU! YOU DO!', 'LE MEILLEUR VIN ! QUI VEUT DANSER ?! VOUS ! VOUS VOULEZ !'));
  const b = await runBattle(ENEMY.guest);
  await say(Q('guest', b.result === 'spare' ? 'Best... night... ever...' : 'Everything is... spinning... gently...', b.result === 'spare' ? 'Meilleure... soirée... de ma vie...' : 'Tout... tourne... doucement...'));
  await W.walk('guestF', 1, 11, 80); W.removeActor('guestF'); await W.walk('steward', 24, 14, 80); W.face('steward', 'left');
  G.flags.weddingDone = 1; G.full(); checkpoint('cana', 8, 10);
}

/* ---------- The Grainfields (Mark 2:23-28): golden barley down to the lake, Pharisees counting steps ---------- */
MAPS.grainfields = () => {
  const m = MB(40, 20, '.'), npcs = []; m.scatter(',', 50);
  m.border('T', 1); c3ridge(m, 40, 1, 1.2);
  const top = x => x < 24 ? 21 : 21 - Math.round(7 * Math.sin(Math.min(1, (x - 24) / 14) * Math.PI / 2));
  for (let x = 24; x < 40; x++) { const t = top(x); m.rect('s', x, t - 2, 1, 2); m.set(x, t, '+'); m.rect('~', x, t + 1, 1, 20 - t - 1); }
  m.rect('h', 3, 3, 13, 5); m.rect('h', 3, 13, 13, 5); m.rect('h', 18, 3, 8, 4); m.rect('h', 18, 14, 6, 4);
  for (const [x, y, w] of [[3, 3, 13], [3, 13, 13], [18, 3, 8]]) m.rect('f', x - 1, y - 1, w + 2, 1);
  m.path('=', [[0, 10], [14, 10], [28, 9], [39, 12]], 2); m.rect('=', 0, 9, 1, 3); m.rect('=', 38, 10, 2, 4);
  m.rect('h', 28, 11, 3, 2);
  for (const [x, y] of [[22, 12], [24, 14]]) m.set(x, y, 'K');
  for (const [x, y] of [[31, 15], [35, 14], [29, 16]]) m.set(x, y, 'p');
  c3lm(m, npcs, 'watchtower', 20, 8, 2);
  npcs.push(
    c3person('pharG1', 26, 11, 'pharisee', 'It is the SABBATH. Do you know how many grains of barley are lawful to pluck on the Sabbath? I do not either. I am checking.', 'C’est le SABBAT. Savez-vous combien d’épis on peut cueillir le jour du sabbat ? Moi non plus. Je vérifie.', { dir: 'left' }),
    c3person('pharG2', 27, 8, 'pharisee', 'A Sabbath day’s journey is two thousand cubits. I have been measuring your friends. With a rope. Do not mind the rope.', 'Le trajet du sabbat est de deux mille coudées. Je mesure vos amis. Avec une corde. Ne faites pas attention à la corde.', { dir: 'left' }),
    c3person('pluckA', 8, 9, 'andrew', 'Rubbing the grains in your hands is “threshing”, apparently. I was only hungry!', 'Frotter les épis dans ses mains, c’est « battre le grain », paraît-il. J’avais seulement faim !', { dir: 'right' }),
    c3person('pluckP', 12, 11, 'peter', 'If it is wrong to be hungry, the Law has a lot to answer for.', 'S’il est mal d’avoir faim, la Loi a beaucoup à se faire pardonner.', { dir: 'down' }),
    c3person('farmer', 17, 12, 'villagerC', 'Pick as much as you like. Just do not tell my wife. She says the barley has plans.', 'Cueillez autant que vous voulez. Ne le dites pas à ma femme. Elle dit que l’orge a des projets.', { dir: 'down' }),
    c3person('scare', 21, 6, 'villager', '(He has been standing in the field for so long that the crows have started to ask him for advice.)', '(Il est dans le champ depuis si longtemps que les corbeaux lui demandent conseil.)', { dir: 'down' }),
    c3thing('signG', 33, 11, 'sign', '“CAPERNAUM ↓ Lake ahead. Fish ahead. Gossip ahead.”', '« CAPHARNAÜM ↓ Le lac devant. Du poisson devant. Des commérages devant. »'));
  return {
    id: 'grainfields', name: L('The Grainfields', 'Les champs de blé'), w: m.w, h: m.h, g: m.g, music: 'calm', polished: true, shaped: true, npcs,
    trig: [
      c3gate(0, 9, 1, 3, 'cana', 26, 10, 'left'), c3gate(38, 10, 2, 4, 'capernaum', 2, 12, 'right'),
      { id: 'sabbath', x: 22, y: 9, w: 7, h: 4, repeat: true, if: () => !G.flags.sabbathSaid, run: async () => { G.flags.sabbathSaid = 1; await say(N('The Sabbath was made for people, not people for the Sabbath. (Mark 2:23-28)', 'Le sabbat a été fait pour l’homme, et non l’homme pour le sabbat. (Marc 2:23-28)')); } }
    ]
  };
};

/* ---------- Capernaum ---------- */
MAPS.capernaum = () => {
  const m = MB(40, 24, '.'); m.scatter(',', 60); m.scatter('b', 8, ['.', ','], [[0, 9, 40, 6]]);
  const top = x => x < 22 ? 22 : x < 31 ? 22 - Math.round((x - 21) / 3) : 18;
  for (let x = 0; x < 40; x++) { const t = top(x); m.rect('s', x, t - 3, 1, 3); m.set(x, t, '+'); m.rect('~', x, t + 1, 1, 24 - t - 1); }
  m.border('T', 1); c3ridge(m, 40);
  m.rect('=', 0, 12, 29, 3);
  m.house(2, 3, 8, 6, 4, 2); m.rect('l', 2, 9, 8, 3); m.set(3, 8, 'U'); m.set(8, 8, 'U');
  m.house(14, 3, 12, 7, 5, 1); m.rect('l', 13, 10, 14, 2); m.rect('=', 18, 10, 3, 3);
  m.house(30, 3, 6, 5, 3, 3); m.rect('=', 33, 8, 1, 2);
  m.rect('l', 29, 10, 10, 5); m.set(36, 11, 'A'); m.set(37, 11, 'H');
  m.house(4, 15, 7, 5, 3, 1); m.house(14, 15, 7, 5, 3, 3);
  m.rect('_', 34, 16, 2, 4); m.rect('z', 38, 18, 2, 2);
  for (const [x, y] of [[27, 18], [30, 16], [22, 20]]) m.set(x, y, 'p');
  for (const [x, y] of [[12, 8], [27, 7], [38, 9], [1, 16]]) m.set(x, y, 'F');
  m.rect('=', 0, 12, 1, 3);
  return {
    id: 'capernaum', name: L('Capernaum', 'Capharnaüm'), w: m.w, h: m.h, g: m.g, music: 'calm', polished: true, shaped: true,
    npcs: [
      { id: 'cr1', x: 16, y: 11, spr: 'villager', talk: async () => say(Q('villager', 'We can’t get in! The house is full. Even the doorway. Even the windows. There is a goat in there. A goat!', 'Impossible d’entrer ! La maison est pleine. Même l’entrée. Même les fenêtres. Il y a une chèvre dedans. Une chèvre !')) },
      { id: 'cr2', x: 20, y: 11, spr: 'woman', wander: true, talk: async () => say(Q('woman', 'Four men are carrying a man on a mat. They look... determined. Slightly sweaty. Very determined.', 'Quatre hommes portent un homme sur une natte. Ils ont l’air... déterminés. Un peu en sueur. Très déterminés.')) },
      { id: 'scribeN', x: 23, y: 11, spr: 'pharisee', dir: 'left', visible: () => !G.flags.roofDone, talk: async () => say(Q('scribe', 'Please, I am trying to watch the teacher. Come back later; I will have so many objections by then.', 'S’il vous plaît, j’essaie d’observer le maître. Revenez plus tard : j’aurai beaucoup d’objections d’ici là.')) },
      { id: 'owner', x: 12, y: 13, spr: 'villagerC', dir: 'right', visible: () => !G.flags.roofDone, talk: async () => say(Q('homeowner', 'Please. No one touch the roof. It is the only one I have.', 'S’il vous plaît. Que personne ne touche au toit. C’est le seul que j’ai.')) },
      { id: 'matN', x: 33, y: 13, spr: 'matthew', dir: 'left', visible: () => !G.flags.matDone, talk: async () => say(Q('matthew', 'I am counting. Do not distract me. Come back later; I will have a lot fewer coins in front of me.', 'Je compte. Ne me dérangez pas. Revenez plus tard : j’aurai beaucoup moins de pièces devant moi.')) },
      { id: 'booth', x: 34, y: 13, spr: 'sign', turn: false, talk: async () => say(N('“CUSTOMS HOUSE — Please have your coins ready. Complaints: see below. There is nothing below.”', '« DOUANE — Préparez votre monnaie. Réclamations : voir ci-dessous. Il n’y a rien ci-dessous. »')) },
      { id: 'boatC', x: 36, y: 19, spr: 'boat', turn: false, noShadow: true, talk: async () => say(N(G.flags.matDone ? 'The boat to the other side of the lake. It looks a little too small for all these disciples and a miracle.' : 'A fishing boat. Nobody is in a hurry to board it yet.', G.flags.matDone ? 'La barque vers l’autre rive. Elle semble un peu petite pour tous ces disciples et un miracle.' : 'Une barque de pêche. Personne ne se presse d’y monter.')) },
      { id: 'fireCa', x: 10, y: 11, spr: 'fire', turn: false, noShadow: true, talk: async () => { G.full(); Sound.sfx('heal'); await say(N('You rest by the fire. HP fully restored.', 'Vous vous reposez près du feu. PV entièrement restaurés.')); } }
    ],
    trig: [
      { id: 'roof', x: 15, y: 10, w: 6, h: 4, repeat: true, if: () => !G.flags.roofDone, run: roofScene },
      { id: 'mat', x: 29, y: 11, w: 5, h: 4, repeat: true, if: () => G.flags.roofDone && !G.flags.matDone, run: matthewScene },
      { id: 'boatT', x: 33, y: 16, w: 6, h: 2, repeat: true, if: () => G.flags.matDone && !G.flags.stormDone, run: lakeStormScene },
      c3gate(0, 12, 1, 3, 'grainfields', 37, 11, 'left'),
      c3enter('enter_peter', 19, 10, 'peterhouse', 10, 12, () => !!G.flags.roofDone),
      c3enter('enter_matthew', 7, 20, 'matthewhouse', 9, 10)
    ]
  };
};
/* ---------- Peter's house (interior): where the roof scene happens (Mark 2:1-12) ---------- */
MAPS.peterhouse = () => {
  const m = MB(20, 14, '_'); m.border('#', 1); m.rect('#', 0, 0, 20, 2); m.rect('c', 8, 6, 4, 3); m.rect('m', 9, 4, 2, 2); m.set(10, 13, 'd');   // 'm' = the patch under the roof where the dust will fall
  const before = () => !G.flags.roofDone;
  const scribe = (id, x, y) => c3person(id, x, y, 'pharisee', 'I am not staring at the teacher. I am staring at the space near the teacher. For professional reasons.', 'Je ne regarde pas le maître. Je regarde l’espace près du maître. Pour des raisons professionnelles.', { dir: 'right', visible: before });
  return {
    id: 'peterhouse', name: L('Peter’s House', 'Maison de Pierre'), w: m.w, h: m.h, g: m.g, music: 'calm', polished: true, shaped: true,
    npcs: [
      c3thing('shelf', 5, 1, 'shelf', 'Net floats, salted fish, folded blankets. Peter’s house is a fisherman’s house first and a house second.', 'Des flotteurs, du poisson salé, des couvertures pliées. La maison de Pierre est d’abord celle d’un pêcheur, ensuite une maison.', { noShadow: true, fixed: true }),
      { id: 'fireP', x: 2, y: 3, spr: 'fire', turn: false, noShadow: true, talk: async () => { G.full(); Sound.sfx('heal'); await say(N('The hearth is warm. HP fully restored.', 'Le foyer est chaud. PV entièrement restaurés.')); } },
      c3thing('tableP', 15, 5, 'table', 'A low table. Someone has put a loaf of bread on it. Someone else has put a fish on the loaf. This is how disagreements start.', 'Une table basse. Quelqu’un y a posé du pain. Quelqu’un d’autre a posé un poisson sur le pain. C’est ainsi que naissent les querelles.'),
      c3thing('jarP1', 1, 9, 'jar', 'A water jar, lower than it was this morning. So many guests.', 'Une jarre d’eau, plus basse que ce matin. Tant d’invités.'),
      c3thing('jarP2', 2, 10, 'jar', 'Oil for the lamps. Don’t tip it. The roof is already in danger.', 'De l’huile pour les lampes. Ne la renversez pas. Le toit est déjà en danger.'),
      c3thing('bedP', 16.5, 3, 'bed', 'Peter’s bed. Peter has not slept in it for a while.', 'Le lit de Pierre. Pierre n’y a pas dormi depuis un moment.', { noShadow: true }),
      c3person('mil', 14, 4, 'woman', 'I am Peter’s mother-in-law. Yes, he has one. Yes, it is fine. Yes, I am feeling much better, thank you for asking.', 'Je suis la belle-mère de Pierre. Oui, il en a une. Oui, ça va. Oui, je me sens beaucoup mieux, merci de demander.', { dir: 'left' }),
      scribe('sc1', 3, 7), scribe('sc2', 3, 9), scribe('sc3', 16, 8),
      c3person('cw1', 6, 5, 'villager', 'We cannot see anything. Is that bad? I think that is bad.', 'On ne voit rien. C’est mal ? Je crois que c’est mal.', { visible: before }),
      c3person('cw2', 13, 6, 'villagerB', 'Someone is standing on my foot. I decided not to mention it. It is a very important sermon.', 'Quelqu’un me marche sur le pied. J’ai décidé de ne rien dire. C’est un sermon très important.', { visible: before }),
      c3person('cw3', 6, 10, 'woman', 'I brought my goat. Where is my goat? Has anyone seen my goat?', 'J’ai amené ma chèvre. Où est ma chèvre ? Quelqu’un a vu ma chèvre ?', { visible: before }),
      c3person('cw4', 7, 12, 'boy', 'I climbed the wall to see better. Someone told me to get down. I did not.', 'J’ai escaladé le mur pour mieux voir. On m’a dit de descendre. Je ne l’ai pas fait.', { visible: before }),
      c3person('cw5', 13, 11, 'shepherd', 'Not a single seat left. I have been standing since morning. The sermon is very good, though.', 'Plus une seule place. Je suis debout depuis ce matin. Le sermon est très bien, cela dit.', { dir: 'up', visible: before }),
      c3person('goatP', 13, 9, 'goat', '(The goat has no opinion on theology. It has been chewing the same bit of rope for an hour.)', '(La chèvre n’a pas d’avis sur la théologie. Elle mâche le même bout de corde depuis une heure.)', { wander: true }),
      c3person('ownerP', 16, 12, 'villagerC', 'Please. Do not look at the ceiling. Do not even think about the ceiling.', 'S’il vous plaît. Ne regardez pas le plafond. Ne pensez même pas au plafond.', { dir: 'left', visible: before })
    ],
    trig: [c3leave(10, 12, 'capernaum', 19, 11)]
  };
};

/* ---------- Matthew's house (interior): the feast with tax collectors and sinners (Mark 2:15-17) ---------- */
MAPS.matthewhouse = () => {
  const m = MB(18, 12, '_'); m.border('#', 1); m.rect('#', 0, 0, 18, 2); m.rect('c', 4, 3, 10, 3); m.set(9, 11, 'd');
  return {
    id: 'matthewhouse', name: L('Matthew’s House', 'Maison de Matthieu'), w: m.w, h: m.h, g: m.g, music: 'calm', polished: true, shaped: true,
    npcs: [
      c3thing('shelfM', 14, 1, 'shelf', 'Ledgers. Ledgers. More ledgers. A single, shamefaced harp, hidden behind them.', 'Des registres. Des registres. Encore des registres. Une seule harpe, honteuse, cachée derrière.', { noShadow: true, fixed: true }),
      { id: 'fireM', x: 1, y: 3, spr: 'fire', turn: false, noShadow: true, talk: async () => { G.full(); Sound.sfx('heal'); await say(N('A cooking fire. The food for forty is mostly done. HP fully restored.', 'Un feu de cuisine. Le repas pour quarante est presque prêt. PV entièrement restaurés.')); } },
      c3thing('tM1', 5.5, 4, 'table', 'A table groaning with bread, olives, fish and, somewhere underneath, a tablecloth.', 'Une table qui plie sous le pain, les olives, le poisson et, quelque part dessous, une nappe.'),
      c3thing('tM2', 9, 4, 'table', 'The host’s table. Matthew has put out his best plates. They have never been used. He was saving them. For this.', 'La table de l’hôte. Matthieu a sorti ses plus belles assiettes. Jamais servies. Il les gardait. Pour cela.'),
      c3thing('tM3', 12.5, 4, 'table', 'There is a seat at the end for Jesus. Nobody sits next to it for the first five minutes. Then everyone does.', 'Il y a une place au bout pour Jésus. Personne ne s’assoit à côté les cinq premières minutes. Puis tout le monde.'),
      c3thing('jarM1', 16, 3, 'jar', 'Wine. A modest amount. Matthew learned from the wedding at Cana.', 'Du vin. En quantité raisonnable. Matthieu a retenu la leçon de Cana.'),
      c3thing('jarM2', 16, 4, 'jar', 'Olive oil, from a taxpayer who did not know it would end up here.', 'De l’huile d’olive, d’un contribuable qui ignorait où elle finirait.'),
      c3person('pb1', 5, 6, 'publican', 'I collected taxes for twenty years. Nobody ever invited me to dinner. Then HE came.', 'J’ai perçu des impôts pendant vingt ans. Personne ne m’a jamais invité à dîner. Puis IL est venu.', { dir: 'up' }),
      c3person('pb2', 8, 6, 'publican', 'I counted the guests. Then I counted the cutlery. Then I counted you. Habit.', 'J’ai compté les invités. Puis les couverts. Puis vous. L’habitude.', { dir: 'up' }),
      c3person('pb3', 11, 6, 'clerk', 'I am not a sinner. I am an auditor. It is worse, but it is different.', 'Je ne suis pas un pécheur. Je suis un contrôleur. C’est pire, mais c’est différent.', { dir: 'up' }),
      c3person('pb4', 14, 6, 'publican', 'You are the first rabbi to ever sit at my table. Please do not touch the cheese. It is a bribe.', 'Vous êtes le premier rabbin à s’asseoir à ma table. Ne touchez pas au fromage. C’est un pot-de-vin.', { dir: 'up' }),
      c3person('sn1', 7, 8, 'woman', 'I was told sinners were welcome. I brought extra sins. Just in case there was a shortage.', 'On m’a dit que les pécheurs étaient bienvenus. J’ai apporté des péchés en plus. Au cas où il en manquerait.'),
      c3person('sn2', 4, 9, 'villagerB', 'I have never been to a dinner where nobody looked at me sideways. I am looking sideways at everyone, just in case.', 'Je ne suis jamais allé à un dîner où personne ne me regarde de travers. Je regarde tout le monde de travers, au cas où.', { dir: 'right' }),
      c3person('pharM', 14, 9, 'pharisee', 'I am only here to observe. I will be observing the food. I may also taste it. For observation.', 'Je suis ici pour observer. J’observerai la nourriture. Je pourrai aussi y goûter. Pour l’observation.', { dir: 'left' })
    ],
    trig: [c3leave(9, 10, 'capernaum', 7, 21)]
  };
};

async function roofScene() {
  await W.walk('player', 18, 12, 60); W.face('player', 'up');
  // Jesus really goes in: he walks up to the door of the crowded house, it opens, and the scene plays inside Peter's house
  await W.walk('player', 19, 10, 50); W.face('player', 'up'); setDoor(19, 9, true); Sound.sfx('ok'); await sleep(250); await fadeOut(300); setDoor(19, 9, false);
  W.load('peterhouse', 10, 12, 'up'); await fadeIn(300);
  await W.walk('player', 10, 9, 50); W.face('player', 'up');
  await say(N('Jesus goes in and teaches. The scribes and teachers are packed along the wall, arms crossed. Suddenly, dust falls from the ceiling.', 'Jésus entre et enseigne. Les scribes et les maîtres, bras croisés, sont serrés le long du mur. Soudain, de la poussière tombe du plafond.'), Q('homeowner', 'My ROOF!', 'MON TOIT !'), N('Four men are lowering a paralyzed man on a mat, straight through the hole they just made.', 'Quatre hommes font descendre un paralysé sur sa natte, par le trou qu’ils viennent de faire.'));
  await fadeOut(400); Sound.sfx('move'); await sleep(600); await fadeIn(400); Sound.music('calm');
  await say(Q('jesus', 'Son, your sins are forgiven.', 'Mon enfant, tes péchés sont pardonnés.'), Q('scribe', '(whispering) Blasphemy! Who can forgive sins but God alone?', '(en murmurant) Blasphème ! Qui peut pardonner les péchés, sinon Dieu seul ?'), Q('jesus', 'Why do you think this in your hearts? Which is easier: to say “your sins are forgiven”, or “get up and walk”?', 'Pourquoi pensez-vous cela en vos cœurs ? Qu’est-ce qui est plus facile : dire « tes péchés sont pardonnés », ou « lève-toi et marche » ?'), Q('jesus', 'But so that you may know... (to the man) Get up, take your mat and go home.', 'Mais afin que vous sachiez... (à l’homme) Lève-toi, prends ta natte et rentre chez toi.'));
  Sound.sfx('level'); await say(N('The man stands. He walks. He leaps. He nearly hits a scribe. The whole room stares. (Mark 2:1-12)', 'L’homme se lève. Il marche. Il saute. Il manque de frapper un scribe. Toute la salle le regarde. (Marc 2:1-12)'), Q('homeowner', 'It’s wonderful! It’s a miracle! ...Who is paying for my roof?', 'C’est magnifique ! C’est un miracle ! ...Qui va payer mon toit ?'), Q('andrew', 'We... can split it?', 'On peut... partager ?'), Q('peter', 'I know a guy who knows a carpenter. Oh wait.', 'Je connais quelqu’un qui connaît un charpentier. Ah, mais attends.'));
  const r = await runBattle(ENEMY.scribe);
  await say(Q('scribe', r.result === 'spare' ? '...We have never seen anything like this. (I will write that down. In triplicate.)' : 'I... need to lie down. In the shade. Of a roof. Any roof.', r.result === 'spare' ? '...Nous n’avons jamais rien vu de tel. (Je le note. En trois exemplaires.)' : 'Je... dois m’allonger. À l’ombre. D’un toit. N’importe lequel.'));
  G.flags.roofDone = 1;   // the scribe, the owner and the crowd are gone from the house, and from the street
  await W.walk('player', 10, 12, 50); await fadeOut(300); W.load('capernaum', 19, 11, 'down'); await fadeIn(300); W.followers = true; checkpoint('capernaum', 18, 12);
}
async function matthewScene() {
  await W.walk('player', 31, 13, 60); W.face('player', 'right');
  await say(N('A tax collector counts coins in his booth. Everyone avoids his eyes. Jesus does not.', 'Un collecteur d’impôts compte des pièces dans son bureau. Tout le monde évite son regard. Pas Jésus.'), Q('jesus', 'Matthew. Follow me.', 'Matthieu. Suis-moi.'), Q('matthew', '...Everything? The coins? The ledgers? The really nice abacus?', '...Tout ? Les pièces ? Les registres ? Le très beau boulier ?'), Q('jesus', 'Follow me.', 'Suis-moi.'), Q('matthew', '...Let me get my hat.', '...Je vais chercher mon chapeau.'));
  await W.walk('matN', 30, 12, 70); W.removeActor('matN'); G.join('matthew'); Sound.sfx('level');
  await say(N('Matthew joins your roster! He throws a feast for his tax collector friends — and, naturally, Jesus is there.', 'Matthieu rejoint votre liste ! Il organise un festin pour ses amis collecteurs d’impôts — et, naturellement, Jésus y est.'));
  G.flags.matDone = 1; G.full();
  await fadeOut(500); Sound.stop();
  await card({ bg: 'day', ground: '#6a9a50', figs: ['jesus', 'peter', 'john', 'matthew'], gap: 56, music: 'holy', text: L('At Matthew’s table, Jesus taught: “No one sews a patch of new cloth on an old garment. And no one pours new wine into old wineskins. No: new wine must be poured into new wineskins.” (Mark 2:21-22)', 'À la table de Matthieu, Jésus enseignait : « Personne ne coud une pièce d’étoffe neuve sur un vieux vêtement. Et personne ne met du vin nouveau dans de vieilles outres. Non : à vin nouveau, outres neuves. » (Marc 2:21-22)') });
  await fadeIn(0); Sound.music('calm');
  await say(Q('pharisee', 'Why does your teacher eat with tax collectors and sinners?!', 'Pourquoi votre maître mange-t-il avec les collecteurs d’impôts et les pécheurs ?!'), Q('jesus', 'It is not the healthy who need a doctor, but the sick. Go and learn what this means: “I desire mercy, not sacrifice.” (Matthew 9:9-13)', 'Ce ne sont pas les bien-portants qui ont besoin de médecin, mais les malades. Allez apprendre ce que signifie : « Je veux la miséricorde, non le sacrifice. » (Matthieu 9:9-13)'), Q('matthew', 'I used to charge people for a speech this good.', 'Avant, je faisais payer les gens pour un discours aussi bon.'));
  await say(Q('peter', 'Is there a test afterwards?', 'Il y a une interrogation après ?'), Q('andrew', 'Peter, there is always a test afterwards.', 'Pierre, il y a toujours une interrogation après.'), Q('jesus', 'Let us cross to the other side of the lake.', 'Passons sur l’autre rive.'));
  checkpoint('capernaum', 31, 13);
}
async function lakeStormScene() {
  await W.walk('player', 35, 17, 60); W.face('player', 'down');
  await fadeOut(500); Sound.stop();
  await card({ bg: 'night', figs: ['jesus', 'peter', 'andrew'], gap: 62, music: 'dark', text: L('That evening, they set out across the lake. Jesus was in the stern, sleeping on a cushion. Then a furious squall came up, and the waves broke over the boat, so that it was nearly swamped. (Mark 4:35-38)', 'Ce soir-là, ils s’embarquèrent. Jésus était à l’arrière, endormi sur un coussin. Alors se leva une violente tempête, et les vagues se jetaient sur la barque, qui se remplissait déjà. (Marc 4:35-38)') });
  await fadeIn(0);
  await runBattle(ENEMY.storm); G.full();
  await fadeOut(800); Sound.stop();
  await card({ bg: 'holy', rays: true, figs: ['jesus', 'peter', 'james'], gap: 62, music: 'holy', text: L('He got up, rebuked the wind and said to the waves, “Peace! Be still!” Then the wind died down and it was completely calm. They were terrified and asked each other, “Who is this? Even the wind and the waves obey him!” (Mark 4:39-41)', 'Il se réveilla, menaça le vent et dit à la mer : « Silence ! Tais-toi ! » Le vent tomba, et il se fit un grand calme. Ils furent saisis d’une grande crainte et se disaient : « Qui est-il donc, pour que même le vent et la mer lui obéissent ? » (Marc 4:39-41)') });
  G.flags.stormDone = 1;
  await Game.push(new Notice([{ t: L('CHAPTER 3 COMPLETE', 'CHAPITRE 3 TERMINÉ'), y: 62, size: 16, col: '#ffe97a' }, { t: L('Fishers of Men', 'Pêcheurs d’hommes'), y: 92 }, { t: L(`LV ${G.lv}   Gold ${G.gold}   Roster ${G.roster.length}`, `NV ${G.lv}   Or ${G.gold}   Liste ${G.roster.length}`), y: 122 }, { t: L('Next: the other side of the lake...', 'À suivre : l’autre rive du lac...'), y: 152, col: '#aaa' }]));
  await startChapter(4);
}

async function startChapter3() {
  G.chapter = 3; G.flags = {}; W.noSwap = false; W.followers = true;
  for (const id of ['jesus', 'andrew', 'john', 'peter']) if (!G.roster.includes(id)) G.roster.push(id);
  G.party = ['jesus', 'andrew', 'peter', 'john']; G.full();
  await fadeOut(0);
  await card({ bg: 'title', title: L('CHAPTER 3', 'CHAPITRE 3'), sub: L('Fishers of Men', 'Pêcheurs d’hommes'), text: L('John 1–2 · Luke 5 · Mark 2 & 4 · Matthew 9', 'Jean 1–2 · Luc 5 · Marc 2 & 4 · Matthieu 9'), music: 'calm' });
  await card({ bg: 'day', ground: '#6a9a50', figs: ['jesus', 'andrew', 'peter', 'john'], gap: 58, text: L('Jesus returned to Galilee, and news about him spread through the whole countryside — at roughly the speed of a very motivated camel. He began to teach in the synagogues, and everyone praised him. (Luke 4:14-15)', 'Jésus revint en Galilée, et sa renommée se répandit dans toute la région — à peu près à la vitesse d’un chameau très motivé. Il enseignait dans les synagogues, et tous le louaient. (Luc 4:14-15)') });
  W.load('galilee', 2, 11, 'right'); await fadeIn(600); checkpoint('galilee', 2, 11);
}
