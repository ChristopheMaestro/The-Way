/* Map viewer: every map of the game, chapter by chapter, drawn by the game's own World.draw() at the in-game resolution
   (2 canvas pixels per game pixel). Nothing here is a copy: it reads MAPS and renders it live, so it always matches the game.
   Wheel = zoom, drag = pan, [ ] = previous / next map, + - 0 = zoom, ?ch=6&map=boatshore opens a map directly. */
(function () {
  const CH = ['The Night of the Star', 'The Voice in the Wilderness', 'Fishers of Men', 'Bread, Waves and Light', 'Words on the Mountain', 'Stories by the Lake', 'Living Water', 'Come Out!', 'Hosanna!', 'The Garden', 'The Cross', 'The Third Day'];
  const $ = id => document.getElementById(id), qs = new URLSearchParams(location.search);
  const showErr = e => { const el = $('err'); el.style.display = 'block'; el.textContent += (el.textContent ? '\n' : '') + (e && e.message || e); console.error(e); };
  addEventListener('error', e => showErr(e.message));

  Sound.music = () => { }; Sound.sfx = () => { }; Sound.stop = () => { };
  removeEventListener('resize', fitScreen);
  applyReshape(); if (typeof addGearNpcs === 'function') addGearNpcs(); if (typeof installMapEdits === 'function') installMapEdits();
  G.reset(); W = new World(); W.followers = false;

  /* ---- the list of maps, grouped by the chapter file that defines them ---- */
  const groups = {}, info = {};
  for (const id of Object.keys(MAPS)) {
    const ch = window.__MC[id] || 0;
    try { if (typeof MAPS[id] === 'function') MAPS[id] = MAPS[id](); } catch (e) { showErr('map ' + id + ': ' + e.message); continue; }
    info[id] = { id, ch, m: MAPS[id] }; (groups[ch] = groups[ch] || []).push(info[id]);
  }
  const chapters = Object.keys(groups).map(Number).sort((a, b) => (a || 99) - (b || 99));
  let curCh = +qs.get('ch') || 0, cur = null;
  if (qs.get('map') && info[qs.get('map')]) { cur = info[qs.get('map')]; curCh = cur.ch; }
  if (!groups[curCh]) curCh = chapters[0];
  if (!cur) cur = groups[curCh][0];

  /* ---- drawing: the game's own renderer, one 320x240 screen at a time, stitched into one image ---- */
  const cm = $('cm'), co = $('co'), big = cm.getContext('2d'), ov = co.getContext('2d'), world = $('world'), stage = $('stage');
  let view = { z: 1, x: 0, y: 0 }, loadedId = null, allActors = [];
  function build(it) {
    const m = it.m, ol = m.onLoad; m.onLoad = null;   // the map's own start-up scene is not wanted here
    G.chapter = it.ch || 1;
    try { W.load(it.id, 1, 1, 'down'); } finally { m.onLoad = ol; }
    W.p.hidden = true; W.labelAt = -100; W.shake = 0; W.storm = 0; allActors = W.actors.slice(); loadedId = it.id;
  }
  function render() {
    if (loadedId !== cur.id) build(cur);
    const m = W.map, pw = m.w * 32, ph = m.h * 32;
    W.actors = $('oNpc').checked ? allActors : [];
    cm.width = co.width = pw; cm.height = co.height = ph; cm.style.width = co.style.width = pw / 2 + 'px'; cm.style.height = co.style.height = ph / 2 + 'px';
    for (let j = 0; j * 240 < m.h * 16; j++) for (let i = 0; i * 320 < m.w * 16; i++) {
      SW = 320; OX = 0; cv.width = 640; cv.height = 480;
      ctx.setTransform(2, 0, 0, 2, 0, 0); ctx.imageSmoothingEnabled = false;
      W.cam = { x: i * 320, y: j * 240 };
      try { W.draw(); } catch (e) { showErr('draw ' + cur.id + ': ' + e.message); }
      big.drawImage(cv, 0, 0, 640, 480, i * 640, j * 480, 640, 480);
    }
    overlay();
  }
  function overlay() {
    const m = W.map; ov.clearRect(0, 0, co.width, co.height); ov.font = '10px monospace'; ov.textBaseline = 'top';
    if ($('oGrid').checked) {
      ov.lineWidth = 1;
      for (let x = 0; x <= m.w; x++) { ov.strokeStyle = x % 5 ? 'rgba(255,255,255,.14)' : 'rgba(255,255,255,.4)'; ov.beginPath(); ov.moveTo(x * 32 + .5, 0); ov.lineTo(x * 32 + .5, m.h * 32); ov.stroke(); }
      for (let y = 0; y <= m.h; y++) { ov.strokeStyle = y % 5 ? 'rgba(255,255,255,.14)' : 'rgba(255,255,255,.4)'; ov.beginPath(); ov.moveTo(0, y * 32 + .5); ov.lineTo(m.w * 32, y * 32 + .5); ov.stroke(); }
      ov.fillStyle = '#fff'; ov.shadowColor = '#000'; ov.shadowBlur = 3;
      for (let x = 0; x < m.w; x += 5) for (let y = 0; y < m.h; y += 5) ov.fillText(x + ',' + y, x * 32 + 3, y * 32 + 3);
      ov.shadowBlur = 0;
    }
    if ($('oTrig').checked) {
      for (const t of m.trig || []) {
        const ex = !!(t.exit || t.edge || t.to), col = ex ? '90,170,255' : '255,220,70';
        ov.fillStyle = 'rgba(' + col + ',.22)'; ov.strokeStyle = 'rgba(' + col + ',.95)'; ov.lineWidth = 2;
        ov.fillRect(t.x * 32, t.y * 32, t.w * 32, t.h * 32); ov.strokeRect(t.x * 32 + 1, t.y * 32 + 1, t.w * 32 - 2, t.h * 32 - 2);
        const lab = (t.to ? '→ ' + t.to : t.id || 'trigger'); ov.font = 'bold 11px monospace'; ov.shadowColor = '#000'; ov.shadowBlur = 3; ov.fillStyle = '#fff'; ov.fillText(lab, t.x * 32 + 4, t.y * 32 + 4); ov.shadowBlur = 0;
      }
      for (const a of $('oNpc').checked ? allActors : []) { if (!a.id) continue; ov.font = '10px monospace'; ov.shadowColor = '#000'; ov.shadowBlur = 3; ov.fillStyle = '#ffd'; ov.fillText(a.id, Math.round(a.x * 2) - 20, Math.round(a.y * 2) + 2); ov.shadowBlur = 0; }
    }
  }

  /* ---- zoom and pan: a CSS transform on the stitched image, so zooming never redraws ---- */
  function apply() { world.style.transform = 'translate(' + view.x + 'px,' + view.y + 'px) scale(' + view.z + ')'; $('zv').textContent = Math.round(view.z * 100) + '%'; }
  function zoomAt(nz, px, py) { nz = Math.max(.1, Math.min(24, nz)); view.x = px - (px - view.x) * nz / view.z; view.y = py - (py - view.y) * nz / view.z; view.z = nz; apply(); }
  function fit() { const m = W.map, r = stage.getBoundingClientRect(), z = Math.min((r.width - 24) / (m.w * 16), (r.height - 24) / (m.h * 16)); view.z = z; view.x = (r.width - m.w * 16 * z) / 2; view.y = (r.height - m.h * 16 * z) / 2; apply(); }
  function setZ(z) { const r = stage.getBoundingClientRect(); zoomAt(z, r.width / 2, r.height / 2); }
  stage.addEventListener('wheel', e => { e.preventDefault(); const r = stage.getBoundingClientRect(); zoomAt(view.z * Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0016)), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  let drag = null;
  stage.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y }; stage.setPointerCapture(e.pointerId); stage.classList.add('drag'); });
  stage.addEventListener('pointermove', e => {
    if (drag) { view.x = drag.vx + e.clientX - drag.x; view.y = drag.vy + e.clientY - drag.y; apply(); }
    const r = stage.getBoundingClientRect(), m = W.map, gx = (e.clientX - r.left - view.x) / view.z, gy = (e.clientY - r.top - view.y) / view.z, tx = Math.floor(gx / 16), ty = Math.floor(gy / 16);
    $('pos').innerHTML = tx >= 0 && ty >= 0 && tx < m.w && ty < m.h ? 'tile <b>' + tx + ', ' + ty + '</b> &nbsp; char <b>' + (m.g[ty][tx] === ' ' ? '·' : m.g[ty][tx]) + '</b>' : '';
  });
  const up = () => { drag = null; stage.classList.remove('drag'); }; stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);

  /* ---- side list and controls ---- */
  function side() {
    const s = $('side'); s.innerHTML = '';
    for (const c of chapters) {
      const row = document.createElement('div'); row.className = 'ch' + (c === curCh ? ' on' : ''); row.innerHTML = '<span class="n">' + (c || '·') + '</span><span>' + (c ? CH[c - 1] : 'Other') + '</span><span class="c">' + groups[c].length + '</span>';
      row.onclick = () => { curCh = c; open(groups[c][0]); }; s.appendChild(row);
      if (c === curCh) {
        const box = document.createElement('div'); box.className = 'maps';
        for (const it of groups[c]) { const d = document.createElement('div'); d.className = 'mp' + (it === cur ? ' on' : ''); d.innerHTML = tr(it.m.name) + '<small>' + it.id + ' · ' + it.m.w + '×' + it.m.h + '</small>'; d.onclick = e => { e.stopPropagation(); open(it); }; box.appendChild(d); }
        s.appendChild(box);
      }
    }
  }
  function open(it, keepView) {
    cur = it; curCh = it.ch; render(); side();
    const m = W.map; $('title').textContent = (it.ch ? it.ch + ' · ' : '') + tr(m.name) + '  [' + it.id + ']';
    $('info').innerHTML = 'map <b>' + m.w + '×' + m.h + '</b> tiles = <b>' + m.w * 16 + '×' + m.h * 16 + '</b> px' + (m.music ? ' &nbsp; music <b>' + m.music + '</b>' : '') + (m.pal ? ' &nbsp; palette <b>' + m.pal + '</b>' : '');
    if (!keepView) fit();
    const u = new URL(location.href); u.searchParams.set('ch', it.ch); u.searchParams.set('map', it.id); history.replaceState(null, '', u);
    const sel = document.querySelector('.mp.on'); if (sel) sel.scrollIntoView({ block: 'nearest' });
  }
  const flat = () => chapters.flatMap(c => groups[c]), step = d => { const l = flat(), i = l.indexOf(cur); open(l[(i + d + l.length) % l.length]); };
  $('prev').onclick = () => step(-1); $('next').onclick = () => step(1);
  ['oNpc', 'oGrid', 'oTrig'].forEach(id => $(id).onchange = () => { if (id === 'oNpc') render(); else overlay(); if (id === 'oNpc' && $('oTrig').checked) overlay(); });
  $('zm').onclick = () => setZ(view.z / 1.25); $('zp').onclick = () => setZ(view.z * 1.25); $('zf').onclick = fit;
  [1, 2, 3, 4].forEach(n => $('z' + n).onclick = () => setZ(n));
  $('lg').textContent = lang.toUpperCase(); $('lg').onclick = () => { setLang(lang === 'en' ? 'fr' : 'en'); $('lg').textContent = lang.toUpperCase(); open(cur, true); };
  addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (e.key === '[') step(-1); else if (e.key === ']') step(1); else if (e.key === '+' || e.key === '=') setZ(view.z * 1.25); else if (e.key === '-') setZ(view.z / 1.25); else if (e.key === '0') fit(); });
  addEventListener('resize', () => fit());
  if (qs.get('grid')) $('oGrid').checked = true; if (qs.get('trig')) $('oTrig').checked = true;
  open(cur);
  if (qs.get('z')) setZ(+qs.get('z'));
  for (const it of Object.values(info)) { const l = (it.m.npcs || []).filter(n => /^lm_/.test(n.id)).map(n => n.spr + '@' + Math.round(n.x) + ',' + n.y); if (l.length) console.log('GAME landmarks ' + it.id + ': ' + l.join(' ')); }
  /* sanity check of every map: people standing in walls, and people / exits the player cannot walk to from the first exit */
  for (const it of Object.values(info)) {
    const m = it.m, SOL = Spr.SOLID, inb = (x, y) => x >= 0 && y >= 0 && x < m.w && y < m.h, bad = [];
    const trig = (m.trig || []).filter(t => t.exit || t.edge), s0 = trig[0]; if (!s0) continue;
    const walk = (x, y) => inb(x, y) && !SOL.has(m.g[y][x]), seen = new Set(); let q = [[s0.x, s0.y]]; if (!walk(...q[0])) { const f = []; for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if (walk(s0.x + dx, s0.y + dy)) f.push([s0.x + dx, s0.y + dy]); if (f.length) q = [f[0]]; }
    seen.add(q[0][1] * m.w + q[0][0]); while (q.length) { const [a, b] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = a + dx, ny = b + dy; if (walk(nx, ny) && !seen.has(ny * m.w + nx)) { seen.add(ny * m.w + nx); q.push([nx, ny]); } } }
    for (const n of m.npcs || []) { if (n.unseen || n.big || n.spr === 'boat' || /^pas/.test(n.id || '') || n.x == null) continue; const x = Math.round(n.x), y = Math.round(n.y); if (!walk(x, y)) bad.push(n.id + ' in a wall at ' + x + ',' + y); else if (!seen.has(y * m.w + x)) bad.push(n.id + ' unreachable at ' + x + ',' + y); }
    for (const t of m.trig || []) if (!seen.has((t.y + (t.h >> 1)) * m.w + t.x + (t.w >> 1)) && !seen.has(t.y * m.w + t.x)) bad.push('trigger ' + (t.id || t.to) + ' unreachable');
    if (bad.length) console.log('GAME check ' + it.id + ': ' + bad.join('; '));
  }
  console.log('GAME viewer ready: ' + Object.keys(info).length + ' maps');
})();
