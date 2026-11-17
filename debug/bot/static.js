'use strict';
/* Static "can you walk everywhere?" check. Evaluated inside the page (needs MAPS, W, mainRegion, edgeExits, Spr from the game).
   For every map: where does each way in drop you, what can you reach from there, and is anything (people, doors, exits, scripted spots) cut off?
   Also: does any arrival land you INSIDE an exit zone, so that you are sent straight back (the Capernaum bug)? */
window.__static = async (ids, seeds) => {
  const out = { issues: [], info: [], arrivals: {}, stats: {} };
  const iss = (kind, map, msg) => out.issues.push({ kind, map, msg });
  const nfo = (kind, map, msg) => out.info.push({ kind, map, msg });
  const baseDepth = Game.stack.length;
  const maps = {};
  for (const id of ids) {
    if (MAPS[id] === undefined) { iss('MISSING-MAP', id, 'listed in the chapter but not in MAPS'); continue; }
    try { let m = MAPS[id]; if (typeof m === 'function') m = MAPS[id] = m(); maps[id] = m; edgeExits(m); } catch (e) { iss('BUILD-ERROR', id, String(e && e.stack || e).slice(0, 300)); }
  }
  /* ---- 1. every way in: exits with a destination, and doors (which only reveal their destination when run) ---- */
  const arr = {}; const add = (dest, o) => { (arr[dest] = arr[dest] || []).push(o); };
  const realLoad = W.load, realGo = W.go, savedMap = W.map, savedActors = W.actors, savedId = W.mapId;
  let rec = [];
  W.load = (id, tx, ty, dir) => { rec.push({ id, tx, ty, dir }); };
  W.go = async (id, tx, ty, dir) => { rec.push({ id, tx, ty, dir }); };
  for (const [id, m] of Object.entries(maps)) {
    for (const t of m.trig || []) {
      if (t.edge) continue;
      if (t.to) { add(t.to, { from: id, tx: t.tx, ty: t.ty, dir: t.dir, trig: t.id || (t.x + ',' + t.y) }); continue; }
      if (!t.push || !t.run) continue;
      W.map = m; W.mapId = id; rec = [];
      try { await Promise.race([t.run(), sleep(4000)]); } catch (e) { nfo('door-run-error', id, (t.id || '') + ': ' + String(e).slice(0, 120)); }
      Game.stack.length = baseDepth;
      for (const r of rec) add(r.id, { from: id, tx: r.tx, ty: r.ty, dir: r.dir, trig: t.id || (t.x + ',' + t.y) });
    }
  }
  W.load = realLoad; W.go = realGo; W.map = savedMap; W.actors = savedActors; W.mapId = savedId;
  /* chapter entry points and other seeds that do not come from an exit */
  for (const [id, list] of Object.entries(seeds || {})) for (const s of list) add(id, { from: '(start)', tx: s[0], ty: s[1], dir: 'right', trig: 'seed' });
  /* ---- 2. per map ---- */
  const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const talkOk = (px0, py0, dir, a) => { const v = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[dir], px = px0 + v[0] * 13, py = py0 - 5 + v[1] * 11; return a.box ? (Math.abs(a.x - px) < a.box[0] + 6 && py - 6 > a.y - a.box[1] - 4 && py - 6 < a.y + 11) : (Math.abs(a.x - px) < 11 && Math.abs(a.y - 6 - py) < 11); };
  for (const [id, m] of Object.entries(maps)) {
    W.map = m; W.mapId = id;
    W.actors = (m.npcs || []).map(n => ({ solid: true, dir: 'down', ...n, x: n.x * 16 + 8, y: n.y * 16 + 15 }));
    const w = m.w, h = m.h, self = { id: 'player' };
    const stand = (x, y) => x >= 0 && y >= 0 && x < w && y < h && !W.blocked(x * 16 + 8, y * 16 + 15, self);
    const standNoActors = (x, y) => x >= 0 && y >= 0 && x < w && y < h && ![[-5, -3], [5, -3], [-5, 0], [5, 0]].some(([dx, dy]) => W.solidAt(x * 16 + 8 + dx, y * 16 + 15 + dy));
    const flood = (sx, sy, ok) => {
      const seen = new Uint8Array(w * h); if (sx < 0 || sy < 0 || sx >= w || sy >= h) return seen; const q = [[sx, sy]]; seen[sy * w + sx] = 1;
      for (let qi = 0; qi < q.length; qi++) { const [x, y] = q[qi]; for (const [dx, dy] of D4) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= w || ny >= h || seen[ny * w + nx] || !ok(nx, ny)) continue; if (W.blocked(x * 16 + 8 + dx * 8, y * 16 + 15 + dy * 8, self) && ok === stand) continue; seen[ny * w + nx] = 1; q.push([nx, ny]); } }
      return seen;
    };
    const main = mainRegion(m);
    const list = arr[id] || [];
    const union = new Uint8Array(w * h), perArr = [];
    const protectedTrig = t => /^back_|exit/.test(t.id || 'exit');
    if (!list.length) nfo('no-way-in', id, 'no exit or door in chapters 1-4 leads here (only reachable by a story script, or unused)');
    for (const a of list) {
      let tx = a.tx, ty = a.ty;
      const okp = (x, y) => stand(x, y) && (!main || main[y * w + x]);
      let moved = false;
      if (!okp(tx, ty)) { let best = null, bd = 1e9; for (let r = 1; r <= 12 && !best; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { if (Math.max(Math.abs(dx), Math.abs(dy)) !== r || !okp(tx + dx, ty + dy)) continue; const dd = dx * dx + dy * dy; if (dd < bd) { bd = dd; best = [tx + dx, ty + dy]; } } if (best) { moved = true; nfo('arrival-relocated', id, `from ${a.from} lands on ${a.tx},${a.ty} (solid or sealed) and is moved to ${best[0]},${best[1]}`); tx = best[0]; ty = best[1]; } else { iss('ARRIVAL-SEALED', id, `from ${a.from} lands on ${a.tx},${a.ty}: no walkable tile within 12 tiles`); continue; } }
      const reach = flood(tx, ty, stand); let n = 0; for (let i = 0; i < reach.length; i++) if (reach[i]) { n++; union[i] = 1; }
      perArr.push({ a, tx, ty, reach, n });
      /* arriving inside an exit zone that is not protected: sent straight back */
      for (const t of m.trig || []) {
        if (!t.run || !(t.exit || t.edge || t.to)) continue; if (tx < t.x || tx >= t.x + t.w || ty < t.y || ty >= t.y + t.h) continue;
        const prot = protectedTrig(t); let cond = true; try { cond = !t.if || !!t.if(); } catch (e) {}
        if (!prot && cond) iss('ARRIVAL-BOUNCE', id, `arriving from ${a.from} at ${tx},${ty} puts you inside the exit zone "${t.id || '-'}" (${t.x},${t.y} ${t.w}x${t.h}${t.edge ? ' edge strip' : ''}) -> you are sent straight back to ${t.to}`);
      }
      if (n < 25) iss('TINY-POCKET', id, `arrival from ${a.from} at ${tx},${ty} can only reach ${n} tiles`);
    }
    /* what is cut off? (compared with everything reachable from any arrival) */
    const reachable = list.length ? union : Uint8Array.from({ length: w * h }, (_, i) => main ? main[i] : 0);
    let total = 0; for (let i = 0; i < reachable.length; i++) if (reachable[i]) total++;
    out.stats[id] = { arrivals: list.length, reachableTiles: total, w, h };
    for (const t of m.trig || []) {
      if (!t.run) continue; let any = false;
      for (let y = t.y; y < t.y + t.h && !any; y++) for (let x = t.x; x < t.x + t.w; x++) if (x >= 0 && y >= 0 && x < w && y < h && reachable[y * w + x]) { any = true; break; }
      if (!any) { if (t.edge) continue; iss(t.exit || t.to || t.push ? 'EXIT-UNREACHABLE' : 'TRIGGER-UNREACHABLE', id, `"${t.id || '-'}" at ${t.x},${t.y} (${t.w}x${t.h})${t.to ? ' -> ' + t.to : ''} cannot be walked to`); }
    }
    for (const a of W.actors) {
      if (!a.talk) continue; const ax = Math.floor(a.x / 16), ay = Math.floor((a.y - 2) / 16); let ok = false;
      for (let dy = -3; dy <= 3 && !ok; dy++) for (let dx = -3; dx <= 3 && !ok; dx++) { const tx = ax + dx, ty = ay + dy; if (tx < 0 || ty < 0 || tx >= w || ty >= h || !reachable[ty * w + tx]) continue; for (const d of ['left', 'right', 'up', 'down']) if (talkOk(tx * 16 + 8, ty * 16 + 15, d, a)) ok = true; }
      if (!ok) {
        const sealed = !standNoActors(ax, ay) ? 'stands on a solid tile' : 'cannot be reached';
        const hid = a.hidden || (a.visible && (() => { try { return !a.visible(); } catch (e) { return false; } })());
        (hid ? nfo : iss)(hid ? 'npc-hidden-unreachable' : 'NPC-UNREACHABLE', id, `${a.id || a.spr} at ${ax},${ay} ${sealed}${hid ? ' (hidden for now)' : ''}`);
      }
    }
    /* does every arrival see a way out? */
    const exits = (m.trig || []).filter(t => (t.exit || t.to) && !t.edge);
    if (exits.length) for (const p of perArr) {
      let seesExit = false; for (const t of exits) { for (let y = t.y; y < t.y + t.h && !seesExit; y++) for (let x = t.x; x < t.x + t.w; x++) if (x >= 0 && y >= 0 && x < w && y < h && p.reach[y * w + x]) { seesExit = true; break; } if (seesExit) break; }
      if (!seesExit) iss('NO-WAY-OUT', id, `arrival from ${p.a.from} at ${p.tx},${p.ty} cannot reach any exit of this map`);
    }
  }
  W.map = savedMap; W.actors = savedActors; W.mapId = savedId; Game.stack.length = baseDepth;
  out.arrivals = Object.fromEntries(Object.entries(arr).map(([k, v]) => [k, v.map(o => `${o.from}@${o.tx},${o.ty}`)]));
  return out;
};
