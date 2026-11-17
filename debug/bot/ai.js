'use strict';
/* The bot's brain. Runs inside the page, once per frame, BEFORE the game's own loop (see page.js).
   It only ever "presses keys" (Input.hit / Input.down) like a player, plus a few reads of game state to decide what to press. */
(() => {
  const B = window.__bot;
  const R = B.report = { maps: {}, battles: [], choices: [], minis: [], chapters: {}, loops: [], talks: {} };
  const press = k => { Input.hit[k] = true; };
  const hold = k => { Input.down[k] = true; };
  const top = () => Game.stack[Game.stack.length - 1];
  const nm = s => (s && s.constructor && s.constructor.name) || '?';
  const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const DIRN = { '1,0': 'right', '-1,0': 'left', '0,1': 'down', '0,-1': 'up' };
  const S = { mapId: null, mapObj: null, visits: {}, sig: '', done: new Set(), bad: new Set(), edgeUse: {}, edgeDest: {}, goal: null, path: null, pi: 0, still: 0, lx: 0, ly: 0, stuckN: 0, lastProg: 0, dlgSeen: new WeakSet(), dlgCount: {}, act: null, tries: {}, chosen: {}, talkN: {}, idle: 0, hooked: false, runs: 0, frame: 0, lastScene: '', unknownN: 0, choiceN: {} };
  B.S = S;
  B.opts = { stopAt: 5, noProgressMs: 420000, wantTalk: true };
  const halt = (why) => { if (!B.halted) { B.halted = why; B.note('HALT', why); } };

  /* ---------------- hooks ---------------- */
  function hook() {
    if (S.hooked || typeof W === 'undefined' || !W) return; S.hooked = true;
    const r0 = W.run.bind(W); W.run = fn => { S.runs++; if (S.goal) { if (S.goal.t && fn === S.goal.t.run) S.goal.fired = true; else if (!S.act) S.goal.hit = (S.goal.hit || 0) + 1; } return r0(fn); };
    const p0 = Game.pop.bind(Game);
    Game.pop = function (s, v) {
      if (s && nm(s) === 'Battle' && s.__rec) { const r = s.__rec; r.result = v && v.result; r.turns = s.turn; r.tEnd = B.vt() / 1000; r.hpEnd = hpSum(); r.mercy = Math.round(s.mercy); S.lastProg = B.vt(); }
      return p0(s, v);
    };
  }
  const hpSum = () => G.party.reduce((a, id) => a + G.hpOf(id), 0);
  const hpMax = () => G.party.reduce((a, id) => a + G.maxHpOf(id), 0);
  const sigOf = () => G.chapter + '|' + Object.keys(G.flags).sort().join(',') + '|' + G.party.join(',') + '|' + Object.keys(G.items).filter(k => G.items[k] > 0).sort().join(',');

  /* ---------------- the per-frame entry point ---------------- */
  B.tickFn = function () {
    S.frame++;
    if (typeof Input === 'undefined' || typeof Game === 'undefined' || !Game.stack.length) return;
    hook(); Input.down = {};
    if (B.halted) return;
    if (G.chapter !== S.ch) { S.ch = G.chapter; R.chapters[G.chapter] = { t: +(B.vt() / 1000).toFixed(1), lv: G.lv }; S.lastProg = B.vt(); if (G.chapter >= B.opts.stopAt) return halt('chapter ' + G.chapter + ' reached'); }
    if (B.vt() - S.lastProg > B.opts.noProgressMs) return halt('no progress for ' + Math.round((B.vt() - S.lastProg) / 1000) + 's');
    const t = top(), n = nm(t);
    if (n !== S.lastScene) { S.lastScene = n; S.sceneAt = B.vt(); }
    switch (n) {
      case 'World': return worldTick();
      case 'Dialog': return dialogTick(t);
      case 'Choice': return choiceTick(t);
      case 'Card': case 'Notice': case 'Intro': return press('ok');
      case 'Battle': return battleTick(t);
      case 'Title': return halt('title screen');
      case 'Pause': case 'Options': return press('cancel');
      default:
        if (t instanceof Mini) return miniTick(t);
        if (B.vt() - S.sceneAt > 1500) { press('ok'); if (B.vt() - S.sceneAt > 60000 && !S.unk) { S.unk = 1; B.note('unknown-scene', n); } }
    }
  };

  /* ---------------- dialogue ---------------- */
  function dialogTick(d) {
    if (!S.dlgSeen.has(d)) {
      S.dlgSeen.add(d);
      const l = d.lines[0], txt = (l && l.t) ? tr(l.t) : '?'; const k = (W.mapId || '') + '|' + (S.visits[W.mapId] || 0) + '|' + (S.goal ? S.goal.key : '') + '|' + txt.slice(0, 60);
      S.dlgCount[k] = (S.dlgCount[k] || 0) + 1;
      if (S.dlgCount[k] === 6) { const o = B.note('LOOP', 'same dialogue opened 6 times in one visit: "' + txt.slice(0, 70) + '"', { tile: tileStr() }); R.loops.push(o); }
    }
    press('ok');
  }
  function choiceTick(c) {
    const q = c.q ? c.q.join(' ').slice(0, 80) : '', k = (W.mapId || '') + '|' + q;
    S.choiceN[k] = (S.choiceN[k] || 0);
    if (!c.__seen) { c.__seen = 1; const idx = S.choiceN[k] % c.opts.length; S.choiceN[k]++; c.i = idx; c.__idx = idx; R.choices.push({ map: W.mapId, q, opts: c.opts, pick: idx }); if (S.choiceN[k] > 8) { B.note('LOOP', 'choice asked ' + S.choiceN[k] + ' times: ' + q); } }
    c.i = c.__idx; press('ok');
  }
  const tileStr = () => { try { return Math.floor(W.p.x / 16) + ',' + Math.floor((W.p.y - 2) / 16); } catch (e) { return '?'; } };

  /* ---------------- walking the world ---------------- */
  function onNewMap() {
    const prev = S.mapId; S.mapId = W.mapId; S.mapObj = W.map; S.visits[S.mapId] = (S.visits[S.mapId] || 0) + 1;
    const r = R.maps[S.mapId] || (R.maps[S.mapId] = { visits: 0, talked: 0, trigs: 0, edges: 0 }); r.visits++;
    if (S.visits[S.mapId] === 1) S.lastProg = B.vt();
    if (S.goal && S.goal.kind === 'edge') { S.edgeUse[S.goal.key] = (S.edgeUse[S.goal.key] || 0) + 1; if (prev && prev !== S.mapId) S.edgeDest[S.goal.key] = S.mapId; }
    S.goal = null; S.path = null; S.act = null; S.stuckN = 0;
  }
  function worldTick() {
    if (S.act && S.runs > S.act.runs) { S.act.ok = true; }   // a script started since we pressed / stepped: it worked
    if (W.locked || Game.fadeTween || Game.fadeA > 0.01 || !W.map || W.p.path) return;
    if (W.mapId !== S.mapId || W.map !== S.mapObj) onNewMap();
    const sg = sigOf(); if (sg !== S.sig) { S.sig = sg; S.done.clear(); S.bad.clear(); S.lastProg = B.vt(); }
    if (S.goal && S.goal.hit > 3 && !S.act) { const g = S.goal; S.bad.add(g.key); B.note('GOAL-LOOP', g.kind + ' ' + g.key + ': another script interrupted the walk ' + g.hit + ' times (a trigger zone that fires every time you pass, probably on top of it)', { tile: tileStr() }); S.goal = null; S.path = null; return; }
    if (S.goal && S.goal.fired && !S.act) { finishGoal(true); return; }   // the trigger went off on the way (we did not need to stand still on it)
    if (S.act) return actTick();
    if (!S.goal) {
      S.goal = decide(); S.path = null; S.stuckN = 0;
      if (!S.goal) { if (++S.idle > 240) { halt('nothing left to do on map ' + W.mapId + ' at ' + tileStr()); } return; }
      S.idle = 0;
      if (S.goal.kind !== 'stepoff') {   // the same goal picked again and again without ever completing: something keeps getting in the way
        const ck = S.goal.key + '|' + S.sig.length; S.chosen[ck] = (S.chosen[ck] || 0) + 1;
        if (S.chosen[ck] > 4) { S.bad.add(S.goal.key); B.note('GOAL-LOOP', S.goal.kind + ' ' + S.goal.key + ' was attempted ' + S.chosen[ck] + ' times without completing (something interrupts it, e.g. a trigger zone that fires every time)', { tile: tileStr() }); S.goal = null; return; }
      }
    }
    follow();
  }
  /* standing on the target: do the thing (talk / wait for the trigger) and see whether a script started */
  function actTick() {
    const a = S.act, g = S.goal; a.f++;
    if (a.ok) { finishGoal(true); return; }
    if (g.kind === 'npc') {
      if (a.f === 1) W.p.dir = g.dir; else if (a.f === 2) press('ok');
    }
    if (a.f > 12) { finishGoal(false); }
  }
  function finishGoal(ok) {
    const g = S.goal, a = S.act; S.act = null; S.goal = null; S.path = null;
    if (!g) return;
    const key = g.key, r = R.maps[S.mapId];
    if (g.kind === 'edge') { S.edgeUse[key] = (S.edgeUse[key] || 0) + 1; if (r) r.edges++; if (!ok) { S.bad.add(key); B.note('exit-no-fire', 'stood on exit ' + key + ' (' + (g.t.to || '?') + ') but nothing happened', { tile: tileStr() }); } }
    else if (g.kind === 'npc') {
      if (ok) { S.done.add(key); S.talkN[key] = (S.talkN[key] || 0) + 1; if (r) r.talked++; (R.talks[S.mapId] = R.talks[S.mapId] || []).push(g.a.id || '?'); }
      else { S.tries[key] = (S.tries[key] || 0) + 1; if (S.tries[key] >= 2) { S.done.add(key); B.note('talk-failed', 'pressed OK facing ' + (g.a.id || '?') + ' from ' + g.tx + ',' + g.ty + ' (' + g.dir + ') and nothing happened'); } }
    } else if (g.kind === 'trig') { S.done.add(key); if (r) r.trigs++; if (!ok && pending(g.t, S.mapId)) B.note('trigger-no-fire', 'stood in trigger ' + key + ' (id ' + (g.t.id || '-') + ') and no script started (if=' + (g.t.if ? String(!!g.t.if()) : 'none') + ')', { tile: tileStr() }); }
    else if (g.kind === 'stepoff') { /* nothing */ }
  }

  const solidOnly = (x, y) => [[-5, -3], [5, -3], [-5, 0], [5, 0]].some(([dx, dy]) => W.solidAt(x + dx, y + dy));
  function bfs(ignoreActors) {
    const m = W.map, w = m.w, h = m.h, p = W.p, sx = Math.floor(p.x / 16), sy = Math.floor((p.y - 2) / 16);
    const blk = ignoreActors ? solidOnly : (x, y) => W.blocked(x, y, p);
    const dist = new Int32Array(w * h).fill(-1), prev = new Int32Array(w * h).fill(-1), okc = new Int8Array(w * h).fill(-1);
    const st = (x, y) => { if (x < 0 || y < 0 || x >= w || y >= h) return false; const i = y * w + x; if (okc[i] < 0) okc[i] = blk(x * 16 + 8, y * 16 + 15) ? 0 : 1; return okc[i] === 1; };
    const q = [[sx, sy]]; let qi = 0; if (sx < 0 || sy < 0 || sx >= w || sy >= h) return null; dist[sy * w + sx] = 0;
    while (qi < q.length) {
      const [x, y] = q[qi++];
      for (const [dx, dy] of D4) {
        const nx = x + dx, ny = y + dy; if (!st(nx, ny) || dist[ny * w + nx] >= 0) continue;
        if (blk(x * 16 + 8 + dx * 8, y * 16 + 15 + dy * 8)) continue;
        dist[ny * w + nx] = dist[y * w + x] + 1; prev[ny * w + nx] = y * w + x; q.push([nx, ny]);
      }
    }
    return { dist, prev, w, h, sx, sy, st };
  }
  const pathTo = (b, tx, ty) => { const out = []; let i = ty * b.w + tx; while (i >= 0 && i !== b.sy * b.w + b.sx) { out.push([i % b.w, Math.floor(i / b.w)]); i = b.prev[i]; } return out.reverse(); };
  const talkOk = (px0, py0, dir, a) => {
    const v = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[dir], px = px0 + v[0] * 13, py = py0 - 5 + v[1] * 11;
    return a.box ? (Math.abs(a.x - px) < a.box[0] + 6 && py - 6 > a.y - a.box[1] - 4 && py - 6 < a.y + 11) : (Math.abs(a.x - px) < 11 && Math.abs(a.y - 6 - py) < 11);
  };
  const isEdge = t => !!(t.exit || t.edge || t.to || t.push);
  const pending = (t, id, i) => { if (t.if && !t.if()) return false; if (!t.repeat && G.flags[id + ':' + (t.id || t.x + '_' + t.y)]) return false; return true; };

  function decide() {
    const m = W.map, id = W.mapId, b = bfs(); if (!b) return null; S.bfs = b;
    const reach = (x, y) => x >= 0 && y >= 0 && x < b.w && y < b.h && b.dist[y * b.w + x] >= 0;
    const cands = [];
    /* people to talk to */
    W.actors.forEach((a, i) => {
      if (!a.talk || a.hidden || (a.visible && !a.visible())) return;
      const key = id + ':n:' + (a.id || i); if (S.done.has(key) || S.bad.has(key)) return;
      if ((S.talkN[key] || 0) >= 3) return;   // enough: some people keep a counter and would otherwise have us re-visit everyone after every flag
      const ax = Math.floor(a.x / 16), ay = Math.floor((a.y - 2) / 16); let best = null;
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
        const tx = ax + dx, ty = ay + dy; if (!reach(tx, ty)) continue;
        for (const dir of ['left', 'right', 'up', 'down']) if (talkOk(tx * 16 + 8, ty * 16 + 15, dir, a)) { const d = b.dist[ty * b.w + tx]; if (!best || d < best.d) best = { d, tx, ty, dir }; }
      }
      if (!best) {
        if (!S['nr' + key + S.sig.length]) {
          S['nr' + key + S.sig.length] = 1; const b2 = bfs(true); let free = false;
          if (b2) for (let dy = -3; dy <= 3 && !free; dy++) for (let dx = -3; dx <= 3 && !free; dx++) { const tx = ax + dx, ty = ay + dy; if (tx < 0 || ty < 0 || tx >= b2.w || ty >= b2.h || b2.dist[ty * b2.w + tx] < 0) continue; for (const dir of ['left', 'right', 'up', 'down']) if (talkOk(tx * 16 + 8, ty * 16 + 15, dir, a)) free = true; }
          B.note(free ? 'npc-blocked-now' : 'NPC-UNREACHABLE', (a.id || i) + ' at ' + ax + ',' + ay + (free ? ' (reachable if other people/actors moved away)' : ' cannot be talked to from any reachable tile'), { tile: tileStr() });
        }
        S.bad.add(key); return;
      }
      cands.push({ kind: 'npc', key, a, tx: best.tx, ty: best.ty, dir: best.dir, d: best.d });
    });
    /* scripted floor triggers */
    (m.trig || []).forEach((t, i) => {
      if (!t.run || isEdge(t)) return; const key = id + ':t:' + i; if (S.done.has(key) || S.bad.has(key)) return;
      if (!pending(t, id, i)) return; const tile = nearestIn(b, t); if (!tile) { if (!S['tr' + key + S.sig.length]) { S['tr' + key + S.sig.length] = 1; const b2 = bfs(true), free = b2 && nearestIn(b2, t); B.note(free ? 'trigger-blocked-now' : 'TRIGGER-UNREACHABLE', 'trigger ' + (t.id || (t.x + ',' + t.y)) + ' (' + t.x + ',' + t.y + ' ' + t.w + 'x' + t.h + ') ' + (free ? 'blocked by an actor for now' : 'cannot be reached on foot'), { tile: tileStr() }); } S.bad.add(key); return; }
      cands.push({ kind: 'trig', key, t, tx: tile[0], ty: tile[1], d: tile[2] });
    });
    if (cands.length) { cands.sort((p, q) => p.d - q.d); return cands[0]; }
    /* ways out */
    const edges = [];
    (m.trig || []).forEach((t, i) => {
      if (!t.run || !isEdge(t)) return; const key = id + ':e:' + i; if (S.bad.has(key)) return; if (!pending(t, id, i)) return;
      const dest = t.to || S.edgeDest[key], tile = nearestIn(b, t, W.spawnTrig && W.spawnTrig.includes(t)); if (!tile) return;
      edges.push({ kind: 'edge', key, t, tx: tile[0], ty: tile[1], d: tile[2], rank: (dest && S.visits[dest] ? 1 : 0) * 1000 + (S.edgeUse[key] || 0) * 100 + Math.min(99, tile[2]) });
    });
    if (!edges.length) return null;
    edges.sort((p, q) => p.rank - q.rank); const e = edges[0];
    /* standing on a door you arrived through: step off it first, the door only works once you have left it */
    const px = Math.floor(W.p.x / 16), py = Math.floor((W.p.y - 2) / 16);
    if (px >= e.t.x && px < e.t.x + e.t.w && py >= e.t.y && py < e.t.y + e.t.h) {
      let best = null; for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const d = b.dist[y * b.w + x]; if (d < 0 || d === 0) continue; if (x >= e.t.x && x < e.t.x + e.t.w && y >= e.t.y && y < e.t.y + e.t.h) continue; if (!best || d < best.d) best = { d, x, y }; }
      if (best) return { kind: 'stepoff', key: 'so', tx: best.x, ty: best.y, d: best.d, then: e };
    }
    return e;
  }
  function nearestIn(b, t, notHere) {
    let best = null; const px = b.sx, py = b.sy;
    for (let y = t.y; y < t.y + t.h; y++) for (let x = t.x; x < t.x + t.w; x++) { if (x < 0 || y < 0 || x >= b.w || y >= b.h) continue; const d = b.dist[y * b.w + x]; if (d < 0) continue; if (notHere && x === px && y === py) continue; if (!best || d < best[2]) best = [x, y, d]; }
    return best;
  }
  function follow() {
    const g = S.goal, p = W.p;
    if (!S.path) {
      const b = bfs(); if (!b) { S.goal = null; return; }
      if (b.dist[g.ty * b.w + g.tx] < 0) { S.bad.add(g.key); B.note('path-lost', 'no path to ' + g.kind + ' ' + g.key + ' tile ' + g.tx + ',' + g.ty, { tile: tileStr() }); S.goal = null; return; }
      S.path = pathTo(b, g.tx, g.ty); S.pi = 0; S.still = 0;
    }
    if (S.pi >= S.path.length) {   // arrived
      const cx = g.tx * 16 + 8, cy = g.ty * 16 + 15;
      if (Math.abs(cx - p.x) > 1.3 || Math.abs(cy - p.y) > 1.3) { steer(cx, cy); return; }
      if (g.kind === 'stepoff') { S.goal = g.then; S.path = null; return; }
      S.act = { f: 0, runs: S.runs, ok: false }; return;
    }
    const [wx, wy] = S.path[S.pi], cx = wx * 16 + 8, cy = wy * 16 + 15;
    if (Math.abs(cx - p.x) <= 1.3 && Math.abs(cy - p.y) <= 1.3) { S.pi++; return; }
    steer(cx, cy);
    /* not moving although we are pushing? */
    if (Math.hypot(p.x - S.lx, p.y - S.ly) < 0.2) S.still++; else S.still = 0; S.lx = p.x; S.ly = p.y;
    if (S.still > 50) {
      S.still = 0; S.stuckN++;
      if (S.stuckN >= 3) {
        const why = [[-5, -3], [5, -3], [-5, 0], [5, 0]].map(([dx, dy]) => W.solidAt(cx + dx, cy + dy) ? 'solid@' + (dx) + ',' + dy : '').filter(Boolean).join(' ') || 'tile centre is free';
        const blockers = W.actors.filter(a => a.solid && !a.hidden && Math.abs(a.x - cx) < 24 && Math.abs(a.y - cy) < 24).map(a => (a.id || a.spr) + '@' + Math.floor(a.x / 16) + ',' + Math.floor((a.y - 2) / 16)).join(' ');
        B.note('WALK-STUCK', 'cannot walk to ' + wx + ',' + wy + ' (heading to ' + g.kind + ' ' + g.key + ' tile ' + g.tx + ',' + g.ty + '); ' + why + (blockers ? '; actors near: ' + blockers : ''), { tile: tileStr() + ' px=' + p.x.toFixed(1) + ',' + p.y.toFixed(1) + ' dir=' + p.dir + ' leftBlocked=' + W.blocked(p.x - 1.5, p.y, p) + ' rightBlocked=' + W.blocked(p.x + 1.5, p.y, p) + ' upBlocked=' + W.blocked(p.x, p.y - 1.5, p) + ' downBlocked=' + W.blocked(p.x, p.y + 1.5, p) }); S.bad.add(g.key); S.goal = null; S.path = null; S.stuckN = 0; }
      else S.path = null;
    }
  }
  function steer(cx, cy) {
    const p = W.p, dx = cx - p.x, dy = cy - p.y;
    if (S.stuckN >= 1) {   // wedged against something: wiggle sideways like a person would, so a knife-edge hit box lets go
      const horiz = Math.abs(dx) >= Math.abs(dy), ph = Math.floor(S.frame / 6) % 4;
      if (horiz) { if (ph === 0 || ph === 1) hold('up'); else hold('down'); } else { if (ph === 0 || ph === 1) hold('left'); else hold('right'); }
    }
    /* rest within 0.74 px of the tile centre: any further off and a corner of the 10-px-wide body can clip the next wall tile */
    if (dx > .74) hold('right'); else if (dx < -.74) hold('left');
    if (dy > .74) hold('down'); else if (dy < -.74) hold('up');
  }

  /* ---------------- battles ---------------- */
  function battleTick(b) {
    if (!b.__rec) {
      const rec = { id: b.def.id || tr(b.def.name), name: tr(b.def.name), ch: G.chapter, map: W.mapId, party: G.party.slice(), lv: G.lv, hpStart: hpSum(), hpMax: hpMax(), t0: +(B.vt() / 1000).toFixed(1), result: null, policy: 'fight', boss: !!b.def.noFlee };
      b.__rec = rec; R.battles.push(rec); b.__used = new Set(); b.__lst = 0; b.__t0 = B.vt();
    }
    if (B.vt() - b.__t0 > 900000) { halt('battle ' + b.__rec.id + ' lasted more than 15 virtual minutes'); return; }
    const m = b.mode;
    switch (m.type) {
      case 'text': case 'speech': case 'dead': press('ok'); break;
      case 'cmd': {
        b.__lst = 0; b.__intent = null;
        const fr = G.party.filter(id => G.alive(id)).map(id => G.hpOf(id) / G.maxHpOf(id));
        const heals = Object.keys(G.items).filter(k => G.items[k] > 0 && typeof ITEMS !== 'undefined' && ITEMS[k] && ITEMS[k].heal);
        let c = 0;
        if (b.mercy >= 100 && !b.def.noSpare) { c = 3; b.__intent = 'spare'; }
        else if (fr.some(f => f < .45) && heals.length) { c = 2; b.__intent = 'item'; }
        else if (B.opts.policy === 'mercy' && b.turn >= 18) { if (b.__rec.policy !== 'fight') { b.__rec.policy = 'fight'; B.note('MERCY-STUCK', 'could not spare ' + b.__rec.id + ' within 18 rounds (mercy ' + Math.round(b.mercy) + '/100); fighting instead'); } }
        else if (B.opts.policy === 'mercy' || b.turn >= 12 || b.__rec.policy === 'mercy') { b.__rec.policy = 'mercy'; c = 1; b.__intent = 'act'; }
        b.cmdIdx = c; press('ok'); break;
      }
      case 'list': {
        const it = b.__intent; b.__lst++;
        if (it === 'spare') m.idx = 0;
        else if (it === 'item') {
          if (b.__lst === 1) { const keys = Object.keys(G.items).filter(k => G.items[k] > 0); const h = keys.findIndex(k => ITEMS[k] && ITEMS[k].heal); m.idx = Math.max(0, h); }
          else { let bi = 0, bf = 9; G.party.forEach((id, i) => { const f = G.alive(id) ? G.hpOf(id) / G.maxHpOf(id) : 9; if (f < bf) { bf = f; bi = i; } }); m.idx = bi; }
        } else if (it === 'act' && b.__lst > 1) {   // a question inside an act (the Tempter's quiz...): wrong answers are cheap, so just rotate through the answers until one works
          const k = m.items.join('|'); b.__nest = b.__nest || {}; b.__nest[k] = (b.__nest[k] === undefined ? -1 : b.__nest[k]) + 1; m.idx = b.__nest[k] % m.items.length;
        } else if (it === 'act') {
          const acts = b.availableActs(); let pick = -1;
          for (let i = 1; i < acts.length; i++) { if (m.dis.includes(i)) continue; const a = acts[i]; if (a.member || b.__used.has(i)) continue; pick = i; break; }
          if (pick < 0) for (let i = 1; i < acts.length; i++) { if (m.dis.includes(i)) continue; pick = i; break; }
          if (pick < 0) pick = 0; b.__used.add(pick); m.idx = pick;
        } else m.idx = 0;
        press('ok'); break;
      }
      case 'bar': if (!m.stop) { const pn = m.p + 1 / 60 / 1.15; if (Math.abs(pn - .5) < .011) press('ok'); } break;
      case 'bullets': dodge(b); break;
    }
  }
  const DIRS = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [.707, .707], [.707, -.707], [-.707, .707], [-.707, -.707]];
  function dodge(b) {
    const s = b.soul, bw = b.boxW, bh = b.boxH, sm = (b.slowMul || 1) * b.spdMul, SP = 78;
    const bl = b.bul.filter(q => q.kind !== 'warn' && q.kind !== 'fake' && q.kind !== 'good' && !q.dead);
    let best = DIRS[0], bc = 1e18;
    for (const d of DIRS) {
      let cost = 0; const mv = !!(d[0] || d[1]);
      for (let t = .04; t <= .42; t += .04) {
        const sx = clamp(s.x + d[0] * SP * t, 4, bw - 4), sy = clamp(s.y + d[1] * SP * t, 4, bh - 4);
        for (const q of bl) {
          if (q.kind === 'blue' && !mv) continue; if (q.kind === 'orange' && mv) continue;
          const td = t - (q.delay > 0 ? q.delay : 0); if (td < 0) continue;
          const bx = q.x + q.vx * td * sm + .5 * (q.ax || 0) * td * td, by = q.y + q.vy * td * sm + .5 * (q.ay || 0) * td * td;
          let dd; if (q.rect) dd = Math.hypot(Math.max(bx - sx, 0, sx - (bx + q.w)), Math.max(by - sy, 0, sy - (by + q.h))) - 2; else dd = Math.hypot(sx - bx, sy - by) - q.r - 2;
          if (dd < 0) cost += 400 / (t + .08); else if (dd < 9) cost += (9 - dd) * (9 - dd) * .35;
        }
        if (t > .4) { const cx = bw / 2 - sx, cy = bh / 2 - sy; cost += Math.hypot(cx, cy) * .04; }
      }
      if (B.lastDir === d) cost -= .6;
      if (cost < bc) { bc = cost; best = d; }
    }
    B.lastDir = best;
    if (best[0] > 0) hold('right'); else if (best[0] < 0) hold('left'); if (best[1] > 0) hold('down'); else if (best[1] < 0) hold('up');
  }

  /* ---------------- mini-games ---------------- */
  function miniTick(m) {
    const k = nm(m);
    if (!m.__rec) { m.__rec = { kind: k, ch: G.chapter, map: W.mapId, t0: +(B.vt() / 1000).toFixed(1) }; R.minis.push(m.__rec); m.__t0 = B.vt(); }
    if (B.vt() - m.__t0 > 240000) { halt('minigame ' + k + ' did not end within 4 virtual minutes'); return; }
    if (m.state === 'intro') { press('ok'); return; }
    if (m.state === 'end') { m.__rec.res = JSON.stringify(m.res); press('ok'); return; }
    if (m.state !== 'play') return;
    if (m.__rec.plays === undefined) m.__rec.plays = 0;
    switch (k) {
      case 'KnockGame': if (m.pos !== undefined && Math.abs(m.pos - .5) < m.zone * .28) press('ok'); break;
      case 'PourGame': if (m.lv > .86 && m.lv < .93) press('ok'); break;
      case 'FishGame': { const c = m.net + 26; if (m.fish < c - m.vel * .12) hold('ok'); break; }
      case 'BalanceGame': { const v = m.x + m.v * .35; if (v > .02) hold('right'); else if (v < -.02) hold('left'); break; }
      case 'LocustGame': {
        const good = m.items.filter(i => i.k !== 't' && i.y > 20), thorns = m.items.filter(i => i.k === 't');
        const safe = good.filter(g => !thorns.some(t => Math.abs(t.x - g.x) < 30 && Math.abs(t.y - g.y) < 90));
        const list = (safe.length ? safe : good).sort((a, b) => b.y - a.y), tgt = list[0];
        let want = tgt ? tgt.x : m.x; const dx = want - m.x; if (dx > 5) hold('right'); else if (dx < -5) hold('left'); break;
      }
      case 'DashGame': {
        if (S.frame % 3) break;
        const clear = l => { let c = 400; for (const o of m.obs) if (o.lane === l && o.x > 36) c = Math.min(c, o.x - 56); return c; };
        let bl = m.lane, bs = -1e9; for (let l = 0; l < 4; l++) { const sc = Math.min(clear(l), 170) - Math.abs(l - m.lane) * 22; if (sc > bs) { bs = sc; bl = l; } }
        if (bl < m.lane) press('up'); else if (bl > m.lane) press('down'); break;
      }
      case 'SheepGame': {
        const p = m.p, pen = m.pen, pc = { x: pen.x + pen.w / 2, y: pen.y + pen.h / 2 };
        const out = m.sheep.filter(s => !s.in); if (!out.length) break;
        out.sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)); const s = out[0];
        const ux = pc.x - s.x, uy = pc.y - s.y, ul = Math.hypot(ux, uy) || 1, tx = s.x - ux / ul * 34, ty = s.y - uy / ul * 34;
        let gx = tx, gy = ty; if (Math.hypot(p.x - tx, p.y - ty) < 14) { gx = pc.x; gy = pc.y; }
        const dx = gx - p.x, dy = gy - p.y; if (dx > 3) hold('right'); else if (dx < -3) hold('left'); if (dy > 3) hold('down'); else if (dy < -3) hold('up'); break;
      }
      case 'WineGame': {
        if (m.phase === 'fill') {
          const j = m.jars[m.sel];
          if (j.done) { const nx = m.jars.findIndex(x => !x.done); if (nx >= 0) { if (S.frame % 4 === 0) press(nx > m.sel ? 'right' : 'left'); } }
          else if (m.armed && !m.lock) { if (j.lv < .9) hold('ok'); }   // the game only starts pouring after the key has been let go once
        } else if (m.phase === 'serve') {
          if (S.frame % 3) break; const j = m.jars[m.sel];
          if (j.ladles <= 0) { const nx = m.jars.findIndex(x => x.ladles > 0); if (nx >= 0) press(nx > m.sel ? 'right' : 'left'); } else if (m.cool <= 0) press('ok');
        }
        break;
      }
      default: if (S.frame % 20 === 0) press('ok');
    }
  }

  B.status = () => {
    const t = top(); let tl = null; try { tl = W && W.map ? tileStr() : null; } catch (e) {}
    return { vt: +(B.vt() / 1000).toFixed(0), frames: B.frames, ch: G.chapter, lv: G.lv, scene: nm(t), map: W && W.mapId, tile: tl, goal: S.goal ? S.goal.kind + ':' + S.goal.key : null, hp: hpSum() + '/' + hpMax(), party: G.party.join(','), flags: Object.keys(G.flags).length, halted: B.halted || null, errors: B.errors.length, battles: R.battles.length };
  };
})();
