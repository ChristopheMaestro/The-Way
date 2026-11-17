(function () {
  const P4 = ['jesus', 'andrew', 'peter', 'john'];
  // [enemy, chapter, party, map it happens on (for the stage), note]
  const FIGHTS = [
    ['thief', 1, ['joseph', 'mary'], 'road'], ['wolf', 1, ['joseph', 'mary', 'ezra'], 'bethlehem'], ['herod', 1, ['joseph', 'mary', 'ezra', 'balthazar'], 'house'],
    ['pharisee', 2, ['jesus'], 'jordan'], ['pelican', 2, ['jesus', 'peter'], 'jordan'], ['jackal', 2, ['jesus'], 'wild'], ['scorpion', 2, ['jesus'], 'wild'], ['satan', 2, ['jesus'], 'wild'],
    ['guest', 3, P4, 'cana'], ['scribe', 3, P4, 'capernaum'], ['storm', 3, P4, 'sea'],
    ['legion', 4, P4, 'gerasa'], ['spirit', 4, P4, 'caesarea'],
    ['crow', 5, P4, 'shore5'], ['zealot', 5, P4, 'mount'], ['legionary', 5, P4, 'mount'], ['whitetomb', 5, P4, 'mount'],
    ['thornling', 6, P4, 'hills6'], ['stonehearted', 6, P4, 'soils'], ['busypriest', 6, P4, 'hills6'], ['busylevite', 6, P4, 'jericho6'], ['viper', 6, P4, 'jericho6'], ['thornking', 6, P4, 'soils'],
    ['tollman', 7, P4, 'samaria'], ['coinimp', 7, P4, 'jericho'], ['mammon', 7, P4, 'jericho'], ['guardsman', 7, P4, 'alley'],
    ['wisp', 8, P4, 'garden8'], ['mourner', 8, P4, 'bethany_road'], ['batling', 8, P4, 'tomb8'], ['gravedeath', 8, P4, 'tomb8'],
    ['dovesel', 9, P4, 'temple'], ['tabletop', 9, P4, 'temple'], ['merchantking', 9, P4, 'temple'], ['guardsman', 9, P4, 'jerusalem'],
    ['sleepshade', 10, P4, 'gethsemane'], ['torchman', 10, P4, 'kidron'], ['rooster', 10, P4, 'kidron'], ['thecup', 10, ['jesus'], 'gethsemane'],
    ['whipper', 11, ['john', 'magdalene', 'mary'], 'via'], ['mocker', 11, ['john', 'magdalene', 'mary'], 'via'], ['scoffer', 11, ['john', 'magdalene', 'mary'], 'via'], ['themob', 11, ['jesus'], 'praetorium'],
    ['doubt', 12, ['magdalene', 'peter', 'john', 'thomas'], 'emmaus'], ['rumorbird', 12, ['magdalene', 'peter', 'john', 'thomas'], 'hill12'], ['roguecop', 12, ['magdalene', 'peter', 'john', 'thomas'], 'emmaus'], ['rumormill', 12, ['magdalene', 'peter', 'john', 'thomas'], 'hill12']
  ];
  applyReshape(); Input.init && 0;
  W = new World(); Game.stack.push(W);
  const CW = 640, CH = 296, S = .8, cw = Math.round(CW * S), chh = Math.round(CH * S), COLS = 4, LAB = 26, PAD = 8;
  const rows = Math.ceil(FIGHTS.length / COLS), out = document.createElement('canvas'); out.width = COLS * (cw + PAD) + PAD; out.height = rows * (chh + LAB + PAD) + PAD;
  const o = out.getContext('2d'); o.fillStyle = '#222'; o.fillRect(0, 0, out.width, out.height); o.imageSmoothingEnabled = false;
  FIGHTS.forEach(([id, ch, party, mid], i) => {
    G.reset(); G.chapter = ch; party.forEach(p => G.join(p)); G.full();
    let m = null; try { m = typeof MAPS[mid] === 'function' ? (MAPS[mid] = MAPS[mid]()) : MAPS[mid]; } catch (e) { }
    W.mapId = mid; W.map = m || { music: 'calm' };
    let ok = true;
    try { const b = new Battle(ENEMY[id], {}); b.t = 1.3; ctx.setTransform(2, 0, 0, 2, 0, 0); ctx.imageSmoothingEnabled = false; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, SW, SH); ctx.save(); ctx.translate(OX, 0); b.draw(); ctx.restore(); }
    catch (e) { ok = false; console.log('GAME fight ' + id + ' failed: ' + e.message); }
    const x = PAD + (i % COLS) * (cw + PAD), y = PAD + Math.floor(i / COLS) * (chh + LAB + PAD);
    o.fillStyle = '#000'; o.fillRect(x, y, cw, chh + LAB);
    if (ok) o.drawImage(cv, OX * 2, 0, CW, CH, x, y + LAB, cw, chh);
    o.fillStyle = '#ffe97a'; o.font = 'bold 15px monospace'; o.fillText('#' + (i + 1) + '  ' + id + '  (ch ' + ch + ' - ' + party.join(', ') + ')', x + 4, y + 18);
  });
  document.body.style.cssText = 'margin:0;background:#222'; cv.style.display = 'none'; document.body.appendChild(out); out.style.cssText = 'display:block;position:absolute;inset:auto;margin:0;left:0;top:0;width:' + out.width + 'px;height:' + out.height + 'px;image-rendering:pixelated';
  document.title = out.width + 'x' + out.height;
  console.log('GAME sheet ' + out.width + 'x' + out.height);
})();

