'use strict';
/* ===================== BOSS BULLET PATTERNS for chapters 5-12 (each one is built around the boss's story) ===================== */
Object.assign(P, {
  /* HYPOCRISY — pairs of bullets fall together: one is real, one is a painted mask (harmless, faint). Which one is the fake changes. */
  masks(o = {}) {
    const { iv = 1.0, spd = 62, dur = 6.5, w = 150, h = 76 } = o;
    return { dur, box: [w, h], tick(b, t, dt) { b.every('a', iv, dt, () => {
      const x = rnd(18, w - 18), gap = rnd(16, 30), real = Math.random() < .5 ? 0 : 1;
      for (let i = 0; i < 2; i++) b.spawn({ x: x + (i ? gap : -gap) / 2, y: -4, vy: spd, r: 3.5, kind: i === real ? 'white' : 'fake' });
      if (Math.random() < .45) b.spawn({ x: b.soul.x + rnd(-10, 10), y: -4, vy: spd * .8, r: 3, kind: 'fake' });
    }); b.every('b', iv * 2.3, dt, () => { const y = rnd(10, h - 10); b.spawn({ x: -4, y, vx: spd * 1.1, r: 3 }); b.spawn({ x: w + 4, y: h - y, vx: -spd * 1.1, r: 3 }); }); } };
  },
  /* THORNS — a seed drops, a warning blinks, then a thorny vine grows up from the soil and lingers. */
  thorns(o = {}) {
    const { iv = 1.3, grow = 70, life = 1.5, dur = 6.5, w = 150, h = 76, th = 9 } = o;
    return { dur, box: [w, h], tick(b, t, dt) { b.every('a', iv, dt, () => {
      const x = Math.random() < .55 ? clamp(b.soul.x - th / 2 + rnd(-14, 14), 2, w - th - 2) : rnd(2, w - th - 2);
      b.spawn({ x, y: h - 3, w: th, h: 3, rect: true, kind: 'warn', life: .8 });
      b.spawn({ x: x + th / 2, y: -4, vy: 80, r: 2.5, life: .55 });
      const v = { x, y: h, w: th, h: 0, rect: true, delay: .8, life: life + .5, upd(bb, d) { if (bb.h < h * .78) { bb.h += grow * d; bb.y = h - bb.h; } } }; b.spawn(v);
    }); b.every('b', iv * .7, dt, () => b.spawn({ x: rnd(4, w - 4), y: -4, vy: 46, vx: rnd(-14, 14), r: 2 })); } };
  },
  /* MAMMON — gold coins rain down (bounce once). Golden ones are safe to touch and charge your Faith; black "debts" hurt. */
  coins(o = {}) {
    const { iv = .55, spd = 58, dur = 6.5, w = 150, h = 76 } = o;
    return { dur, box: [w, h], tick(b, t, dt) { b.every('a', iv, dt, () => {
      const x = rnd(8, w - 8), good = Math.random() < .38;
      b.spawn({ x, y: -4, vy: spd * rnd(.8, 1.3), vx: rnd(-10, 10), r: good ? 3 : 3.2, kind: good ? 'good' : 'white', col: '#7a6a20', v: 5 });
    }); b.every('b', iv * 4, dt, () => { for (let i = 0; i < 4; i++) b.spawn({ x: rnd(10, w - 10), y: -6 - i * 6, vy: 120, r: 4, delay: .5, ghost: true, col: '#caa030' }); }); } };
  },
  /* THE GRAVE — a great stone rolls across the box (jump the gap) while strips of burial cloth wave through it. */
  boulder(o = {}) {
    const { iv = 2.6, spd = 54, dur = 7, w = 150, h = 76, r = 15 } = o; let k = 0;
    return { dur, box: [w, h], tick(b, t, dt) {
      b.every('a', iv, dt, () => { k++; const left = k % 2, y = rnd(h * .35, h - r - 4);
        b.spawn({ x: left ? -r : w + r, y, vx: (left ? 1 : -1) * spd, r, kind: 'white', col: '#cfc6b0' }); });
      b.every('b', .22, dt, () => { const ph = b.patT * 3; for (let i = 0; i < 2; i++) b.spawn({ x: -4, y: h / 2 + Math.sin(ph + i * 3.14) * (h * .32), vx: 50, r: 2 }); });
    } };
  },
  /* THE MARKET — overturned tables slide in from the sides with a gap; coins and doves scatter (doves are harmless). */
  tables(o = {}) {
    const { iv = 1.7, spd = 56, gap = 26, dur = 7, w = 150, h = 76 } = o; let k = 0;
    return { dur, box: [w, h], tick(b, t, dt) {
      b.every('a', iv, dt, () => { k++; const left = k % 2, gy = rnd(6, h - gap - 6), x = left ? -16 : w;
        if (gy > 8) b.spawn({ x, y: 0, w: 16, h: gy, rect: true, vx: (left ? 1 : -1) * spd, col: '#8a5a2a' });
        if (gy + gap < h - 8) b.spawn({ x, y: gy + gap, w: 16, h: h - gy - gap, rect: true, vx: (left ? 1 : -1) * spd, col: '#8a5a2a' });
        for (let i = 0; i < 5; i++) b.spawn({ x: left ? 4 : w - 4, y: gy + gap / 2, vx: (left ? 1 : -1) * rnd(20, 60), vy: rnd(-40, 40), r: 2, delay: .25 + i * .06 }); });
      b.every('b', .5, dt, () => b.spawn({ x: rnd(0, w), y: rnd(0, h), vx: rnd(-30, 30), vy: -30, r: 2.5, kind: 'fake', life: 1.4 }));
    } };
  },
  /* THE WATCH — "could you not keep watch one hour?" Eyelids close from above and below. Press Z to keep them open. */
  lids(o = {}) {
    const { close = 22, dur = 7.5, w = 150, h = 76, iv = 1.8 } = o; let lid = 0;
    return { dur, box: [w, h],
      init(b) { lid = 0; b.spawn({ x: 0, y: -h, w, h, rect: true, keep: true, upd(bb) { bb.y = -h + lid; } }); b.spawn({ x: 0, y: h, w, h, rect: true, keep: true, upd(bb) { bb.y = h - lid; } }); },
      tick(b, t, dt) {
        if (Input.pressed('ok')) { lid = Math.max(0, lid - 14); Sound.sfx('move'); }
        lid = Math.min(h * .42, lid + close * dt);
        b.every('a', iv, dt, () => { for (let i = 0; i < 3; i++) b.spawn({ x: rnd(6, w - 6), y: -4, vy: 50, r: 2.5, delay: i * .12 }); });
      } };
  },
  /* THE MOB — a long whip-line sweeps round from a corner like a pendulum; stones fly in between. */
  sweeper(o = {}) {
    const { iv = 2.4, dur = 7, w = 150, h = 76, len = 64, spd = 1.5 } = o; let a = 0, dir = 1;
    return { dur, box: [w, h], init() { a = -.1; },
      tick(b, t, dt) {
        a += dir * spd * dt; if (a > 1.7) dir = -1; if (a < -.1) dir = 1;
        b.every('s', .05, dt, () => { for (let r = 8; r < len; r += 7) b.spawn({ x: 4 + Math.cos(a) * r, y: 4 + Math.sin(a) * r, vx: 0, vy: 0, r: 2.3, life: .18 }); });
        b.every('a', iv, dt, () => { const y = rnd(10, h - 10); b.spawn({ x: w + 4, y, vx: -66, vy: rnd(-12, 12), r: 3 }); });
      } };
  },
  /* THE RUMOUR — a whisper that spreads: every bullet splits in two after a moment. */
  rumor(o = {}) {
    const { iv = 1.9, dur = 7, w = 150, h = 76, spd = 36, gen = 2 } = o;
    const split = (b, x, y, vx, vy, g) => b.spawn({ x, y, vx, vy, r: 2.6, life: 2.4, t0: 0, g, upd(bb, d, bt) { bb.t0 += d; if (bb.t0 > .7 && bb.g > 0 && !bb.done) { bb.done = true; bb.dead = true; const a = Math.atan2(bb.vy, bb.vx), s = Math.hypot(bb.vx, bb.vy); for (const da of [-.6, .6]) split(bt, bb.x, bb.y, Math.cos(a + da) * s * 1.1, Math.sin(a + da) * s * 1.1, bb.g - 1); } } });
    return { dur, box: [w, h], tick(b, t, dt) { b.every('a', iv, dt, () => { const x = rnd(15, w - 15), a = Math.atan2(b.soul.y + 10, b.soul.x - x); split(b, x, -4, Math.cos(a) * spd, Math.sin(a) * spd, gen); }); } };
  },
  /* THE DAWN — the darkness thins: ring after ring of faded bullets that mostly can't hurt, then a few real ones. Light grows. */
  dawn(o = {}) {
    const { iv = .9, dur = 7, w = 160, h = 76, n = 16 } = o; let k = 0;
    return { dur, box: [w, h], tick(b, t, dt) { b.every('a', iv, dt, () => { k++; const cx = w / 2 + Math.sin(k) * 40, cy = h / 2, off = rnd(0, 6.28);
      for (let i = 0; i < n; i++) { const a = off + i * 6.283 / n; b.spawn({ x: cx, y: cy, vx: Math.cos(a) * 44, vy: Math.sin(a) * 44, r: 2.6, kind: (i + k) % 3 === 0 ? 'white' : 'fake', col: '#fff0b0' }); } }); } };
  }
});

/* ===================== NEW PATTERNS (replace the removed spiral, and add variety) ===================== */
Object.assign(P, {
  /* TRAFFIC — horizontal lanes; every other lane flows the opposite way. Cross them in the gaps. */
  lanes(o = {}) {
    const { iv = .5, spd = 52, lanes = 4, dur = 6.5, w = 150, h = 76, p = .5 } = o;
    return { dur, box: [w, h], tick(b, t, dt) { b.every('a', iv, dt, () => { const lh = h / lanes; for (let l = 0; l < lanes; l++) { if (Math.random() > p) continue; const right = l % 2 === 0; b.spawn({ x: right ? -4 : w + 4, y: lh * (l + .5), vx: (right ? 1 : -1) * spd * (1 + l * .08), r: 3 }); } }); } };
  },
  /* SPRINKLER — an emitter glides along the top and sprays a loose, swaying cone of bullets downward. */
  sprinkler(o = {}) {
    const { rate = 9, spd = 56, sway = 22, dur = 6, w = 150, h = 76 } = o;
    return { dur, box: [w, h], tick(b, t, dt) { b.every('a', 1 / rate, dt, () => { const x = w / 2 + Math.sin(t * 1.25) * (w / 2 - 14); b.spawn({ x, y: -2, vx: Math.sin(t * 4.3) * sway, vy: spd }); }); } };
  },
  /* PULSE — a faint dot marks a spot, then it bursts into two rings, one right after the other. */
  pulse(o = {}) {
    const { iv = 1.6, n = 12, spd = 50, warn = .85, dur = 6.5, w = 140, h = 76 } = o;
    return { dur, box: [w, h], tick(b, t, dt) { b.every('a', iv, dt, () => {
      const cx = clamp(b.soul.x + rnd(-34, 34), 14, w - 14), cy = clamp(b.soul.y + rnd(-18, 18), 12, h - 12), off = rnd(0, 6.28);
      b.spawn({ x: cx, y: cy, r: 6, kind: 'fake', life: warn });
      for (let ring = 0; ring < 2; ring++) for (let i = 0; i < n; i++) { const a = off + ring * Math.PI / n + i * 6.283 / n, s = spd * (1 + ring * .35); b.spawn({ x: cx, y: cy, vx: Math.cos(a) * s, vy: Math.sin(a) * s, delay: warn + ring * .22, ghost: ring === 0 }); }
    }); } };
  },
  /* TILES — the floor is a grid. Some tiles flash, then slam. Stand on one that stays dark. */
  tiles(o = {}) {
    const { iv = 1.8, warn = .85, life = .35, cols = 5, rows = 2, fill = .5, dur = 6.5, w = 150, h = 76 } = o;
    return { dur, box: [w, h], tick(b, t, dt) { b.every('a', iv, dt, () => {
      const cw = w / cols, ch = h / rows, cells = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cells.push([c, r]);
      for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
      for (const [c, r] of cells.slice(0, Math.round(cells.length * fill))) { b.spawn({ x: c * cw, y: r * ch, w: cw, h: ch, rect: true, kind: 'warn', life: warn }); b.spawn({ x: c * cw, y: r * ch, w: cw, h: ch, rect: true, delay: warn, life }); }
    }); } };
  },
  /* BOOMERANG — thrown in from a wall, slows, turns around and comes back the same way. */
  boomerang(o = {}) {
    const { iv = 1.0, spd = 85, reach = 80, dur = 6, w = 150, h = 76 } = o, ac = spd * spd / (2 * reach);
    return { dur, box: [w, h], tick(b, t, dt) { b.every('a', iv, dt, () => { const left = Math.random() < .5, y = rnd(8, h - 8); b.spawn({ x: left ? -4 : w + 4, y, vx: (left ? 1 : -1) * spd, ax: (left ? -1 : 1) * ac, r: 3.5, life: 5 }); }); } };
  },
  /* SERPENT — a snake slithers across, leaving a wavy body that lingers for a moment. */
  serpent(o = {}) {
    const { iv = 2.0, spd = 62, amp = 18, freq = 3.2, dur = 6, w = 150, h = 76 } = o; const heads = [];
    return { dur, box: [w, h], tick(b, t, dt) {
      b.every('a', iv, dt, () => { const dir = Math.random() < .5 ? 1 : -1; heads.push({ x: dir > 0 ? -4 : w + 4, y0: rnd(amp + 6, h - amp - 6), ph: rnd(0, 6.28), dir, age: 0, acc: 0 }); });
      for (let i = heads.length - 1; i >= 0; i--) { const s = heads[i]; s.age += dt; s.x += s.dir * spd * dt; s.acc += dt; if (s.acc > .06) { s.acc = 0; b.spawn({ x: s.x, y: s.y0 + Math.sin(s.age * freq + s.ph) * amp, r: 2.6, life: .85 }); } if (s.x < -10 || s.x > w + 10) heads.splice(i, 1); }
    } };
  }
});

/* ===================== SOUL-RULE PATTERNS (the heart plays by different rules; they use the move / pre / post / heart hooks of the engine) ===================== */
Object.assign(P, {
  /* THE SHIELD OF FAITH (Eph 6:16) — the heart is fixed in the centre; arrows turn the shield to face Up / Right / Down / Left.
     Fair by construction: every arrow takes the same time to arrive, and two arrows are never closer together than .55s. No warning of the lane. */
  shield(o = {}) {
    const { gap = .85, dur = 7, w = 104, h = 92, fly = .9 } = o, cx = w / 2, cy = h / 2, sparks = []; let face = 0, nxt = .7;
    const drawArrow = (c, u) => { c.save(); c.translate(Math.round(u.x), Math.round(u.y)); c.rotate(Math.atan2(u.vy, u.vx)); c.fillStyle = '#8a6a3a'; c.fillRect(-7, -1, 10, 1); c.fillStyle = '#e0e4ec'; c.fillRect(3, -2, 3, 3); c.fillRect(6, -1, 2, 1); c.restore(); };
    return { dur, box: [w, h], heart: '#2bd84a',
      init(b) { face = 0; nxt = .7; sparks.length = 0; },
      move(b, dt, dir) { b.soul.x = cx; b.soul.y = cy; if (dir.y < 0) face = 0; else if (dir.x > 0) face = 1; else if (dir.y > 0) face = 2; else if (dir.x < 0) face = 3; },
      tick(b, t, dt) {
        nxt -= dt;
        if (nxt <= 0 && t < dur - 1.1) {
          nxt = Math.max(.55, (gap - t * .04) / (b.diff || 1)) + rnd(0, .25);
          const d = rint(0, 3), px = [cx, w + 4, cx, -4][d], py = [-4, cy, h + 4, cy][d], dist = Math.hypot(cx - px, cy - py), a = Math.atan2(cy - py, cx - px);
          b.spawn({ x: px, y: py, vx: Math.cos(a) * dist / fly, vy: Math.sin(a) * dist / fly, r: 2, arrow: true, dir: d, draw: drawArrow });
        }
        for (const u of b.bul) { if (!u.arrow || u.dead || u.delay > 0) continue; if (u.dir === face && Math.hypot(u.x - cx, u.y - cy) < 14) { u.dead = true; sparks.push({ x: u.x, y: u.y, t: .25 }); b.tp = Math.min(100, b.tp + 2); Sound.sfx('move'); } }
        for (const q of sparks) q.t -= dt; while (sparks.length && sparks[0].t <= 0) sparks.shift();
      },
      pre(c) { c.strokeStyle = 'rgba(43,216,74,.22)'; c.lineWidth = 1; c.beginPath(); c.arc(cx, cy, 12, 0, 6.283); c.stroke(); },
      post(c) {
        c.fillStyle = '#2bd84a';
        if (face === 0) c.fillRect(cx - 9, cy - 14, 18, 3); else if (face === 1) c.fillRect(cx + 11, cy - 9, 3, 18); else if (face === 2) c.fillRect(cx - 9, cy + 11, 18, 3); else c.fillRect(cx - 14, cy - 9, 3, 18);
        c.fillStyle = '#fff'; for (const q of sparks) c.fillRect(Math.round(q.x) - 1, Math.round(q.y) - 1, 3, 3);
      } };
  },
  /* THE WEB OF RUMOUR — three threads; the purple heart is stuck on one (Up / Down hop between them, Left / Right slide).
     One rumour at a time: it runs along a thread, and at the first knot it passes it spreads onto ONE other thread (so never more than two threads at once; one is always free). */
  web(o = {}) {
    const { spd = 60, dur = 6.5, w = 150, h = 76, rest = .35 } = o, ys = [14, 38, 62], K = [w / 3, w * 2 / 3]; let th = 1, cool = .5;
    const mk = (b, x, y, vx, i, child, delay) => b.spawn({ x, y, vx, r: 2.8, col: '#e8c8ff', web: true, th: i, kid: child, delay, ghost: true, upd(bb, d, bt) {
      if ((bb.vx > 0 && bb.x > w + 6) || (bb.vx < 0 && bb.x < -6)) { bb.dead = true; return; }   // gone: the next rumour may start
      if (bb.kid || bb.dead) return; const kx = bb.vx > 0 ? K[0] : K[1];
      if (bb.vx > 0 ? bb.x >= kx : bb.x <= kx) { bb.kid = true; const nt = bb.th === 1 ? (Math.random() < .5 ? 0 : 2) : 1; mk(bt, kx, ys[nt], bb.vx, nt, true, .35); }
    } });
    return { dur, box: [w, h], heart: '#c050ff',
      init(b) { th = 1; cool = .5; b.soul.y = ys[1]; },
      move(b, dt, dir, sp) { const s = b.soul; if (Input.pressed('up')) th = Math.max(0, th - 1); if (Input.pressed('down')) th = Math.min(2, th + 1); s.y = ys[th]; s.x = clamp(s.x + dir.x * sp * dt, 4, w - 4); },
      tick(b, t, dt) {
        if (b.bul.some(u => u.web && !u.dead)) return;
        cool -= dt; if (cool > 0 || t > dur - 1.4) return; cool = rest;
        const left = Math.random() < .5; mk(b, left ? -4 : w + 4, ys[rint(0, 2)], (left ? 1 : -1) * spd, 0, false, 0);
      },
      pre(c) { c.fillStyle = 'rgba(192,80,255,.7)'; for (const y of ys) c.fillRect(0, y, w, 1); c.fillStyle = '#e0b0ff'; for (const k of K) for (const y of ys) c.fillRect(Math.round(k) - 1, y - 1, 3, 3); } };
  },
  /* TWO BY TWO (Emmaus) — two hearts, one pair of hands. The right heart mirrors your left / right. One arena goes calm as the Stranger joins. */
  twin(o = {}) {
    const { dur = 7, w = 190, h = 76 } = o, mid = w / 2; let nl = .4, nr = 1.1;
    return { dur, box: [w, h], heart: '#ff7aa8',
      init(b) { b.soul.x = mid / 2; b.soul.y = h / 2; b.extra = [{ x: mid + mid / 2, y: h / 2 }]; nl = .4; nr = 1.2; },
      move(b, dt, dir, sp) {
        const a = b.soul, c = b.extra[0], l = Math.hypot(dir.x, dir.y) || 1, m = sp * dt;
        a.x = clamp(a.x + dir.x / l * m, 4, mid - 6); a.y = clamp(a.y + dir.y / l * m, 4, h - 4);
        c.x = clamp(c.x - dir.x / l * m, mid + 6, w - 4); c.y = clamp(c.y + dir.y / l * m, 4, h - 4);
      },
      tick(b, t, dt) {
        const k = 1 / (b.diff || 1), c = b.extra[0];
        nl -= dt; if (nl <= 0) { nl = Math.max(.42, (.55 + t * .1) * k); b.spawn({ x: rnd(5, mid - 8), y: -4, vy: 48 }); }
        nr -= dt; if (nr <= 0) { nr = Math.max(.9, 1.25 * k); const x = rnd(mid + 8, w - 5), a = Math.atan2(c.y + 4, c.x - x); b.spawn({ x, y: -4, vx: Math.cos(a) * 54, vy: Math.sin(a) * 54 }); }
      },
      post(c, b) { const a = b.soul, e = b.extra[0]; c.strokeStyle = 'rgba(255,122,168,.55)'; c.lineWidth = 1; c.setLineDash([2, 2]); c.beginPath(); c.moveTo(a.x + 4, a.y); c.lineTo(e.x - 4, e.y); c.stroke(); c.setLineDash([]); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(Math.round(mid), 0, 1, h); } };
  },
  /* THE CURRENT (Jordan) — a steady sideways flow pushes the heart; stronger in the middle strip. It reverses every 3s. Fish swim against it. */
  current(o = {}) {
    const { iv = .8, flip = 3, dur = 7, w = 150, h = 76 } = o; let cd = 1, c0 = 1;
    const fl = y => (y > 24 && y < 52 ? 34 : 16);
    const fish = (c, u) => { const x = Math.round(u.x), y = Math.round(u.y), d = u.vx > 0 ? 1 : -1; c.fillStyle = '#9cc8e8'; c.fillRect(x - 3, y - 2, 7, 4); c.fillRect(x - d * 5 - 1, y - 3, 3, 6); c.fillStyle = '#10202a'; c.fillRect(x + d * 2, y - 1, 1, 1); };
    return { dur, box: [w, h],
      init() { c0 = cd = Math.random() < .5 ? 1 : -1; },
      move(b, dt, dir, sp) { b.stepSoul(dir, sp, dt); const s = b.soul; s.x = clamp(s.x + fl(s.y) * cd * dt, 4, w - 4); },
      tick(b, t, dt) {
        cd = Math.floor(t / flip) % 2 ? -c0 : c0;
        b.every('a', iv, dt, () => {
          const sx = cd > 0 ? w + 4 : -4; let y = rnd(6, h - 6), n = 0;
          while (n++ < 10 && Math.abs(y - b.soul.y) < 18 && Math.abs(sx - b.soul.x) < 70) y = rnd(6, h - 6);   // never appear on top of the heart that the flow pins against that wall
          b.spawn({ x: sx, y, vx: -cd * 46, r: 3, draw: fish });
        });
      },
      pre(c, b) {
        const t = b.patT; c.fillStyle = 'rgba(120,180,255,.28)';
        for (let i = 0; i < 9; i++) { const y = 6 + i * 8, sp = fl(y) * cd, x = (((t * sp + i * 37) % 170) + 170) % 170 - 10; c.fillRect(x, y, 14, 1); }
        c.fillStyle = 'rgba(160,200,255,.5)'; c.font = '6px monospace'; c.fillText(cd > 0 ? '>>>' : '<<<', 6, 8);
      } };
  },
  /* THE ROCKING BOAT (Mark 4) — the whole box slides across the screen on the swell and the deck tilts: the heart is carried with the slope.
     Water splashes up from the low side. The sway is slow (max ~19px/s) so you can always out-walk it, and splashes never launch right under the heart. */
  boat(o = {}) {
    const { dur = 7, w = 130, h = 76, amp = 22 } = o; let base = 0, last = 0, a = 0;
    return { dur, box: [w, h],
      init(b) { base = b.bt.x; last = 0; a = 0; },
      tick(b, t, dt) {
        const ox = Math.sin(t * 1.1) * amp * Math.min(1, t / 1.2); a = Math.sin(t * 1.1 + .6) * .1 * Math.min(1, t / 1.2);
        b.bt.x = base + ox; const s = b.soul;   // the heart stays where it is on the screen, so the moving box pushes it
        s.x = clamp(s.x - (ox - last) * .8 + Math.sin(a) * 90 * dt, 4, w - 4); last = ox;
        b.every('a', .5, dt, () => {
          let x = a > 0 ? rnd(w - 40, w - 6) : rnd(6, 40), n = 0;
          while (n++ < 8 && Math.abs(x - s.x) < 16 && s.y > h - 34) x = a > 0 ? rnd(w - 40, w - 6) : rnd(6, 40);
          b.spawn({ x, y: h + 2, vx: rnd(-12, 12), vy: -rnd(70, 100), ay: 90, r: 3 });
        });
        b.every('b', 1.3, dt, () => b.spawn({ x: rnd(6, w - 6), y: -4, vy: 44 }));
      },
      pre(c) { c.strokeStyle = 'rgba(120,180,255,.5)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, h - 3 - Math.tan(a) * w / 2 * -1); c.lineTo(w, h - 3 + Math.tan(a) * w / 2 * -1); c.stroke(); } };
  },
  /* HOSANNA BEAT — a metronome. Columns of voices slam on the beat (4/4, then 3/4 with an accent, then syncopated). Each column is warned .5s ahead.
     Two columns of one beat are always at least 54px apart, so there is always a wide gap. */
  beat(o = {}) {
    const { B = .5, lead = .9, dur = 8, w = 150, h = 76, cw = 24 } = o, ev = []; let ei = 0, lastBeat = -1;
    const add = (bt, n) => ev.push({ t: lead + bt * B, n });
    for (let i = 0; i < 4; i++) add(i, 1);
    for (let bar = 0; bar < 2; bar++) for (let k = 0; k < 3; k++) add(4 + bar * 3 + k, k === 0 ? 2 : 1);
    for (const off of [0, 1.5, 2, 3.5]) add(10 + off, 1);
    return { dur, box: [w, h],
      init() { ei = 0; lastBeat = -1; },
      tick(b, t) {
        while (ei < ev.length && t >= ev[ei].t - .5) {
          const e = ev[ei++], xs = [rnd(4, w - cw - 4)];
          if (e.n > 1) { const lo = xs[0] - 54, hi = xs[0] + 54, opts = []; if (lo >= 4) opts.push(rnd(4, lo)); if (hi <= w - cw - 4) opts.push(rnd(hi, w - cw - 4)); xs.push(opts[rint(0, opts.length - 1)]); }
          for (const x of xs) { b.spawn({ x, y: 0, w: cw, h, rect: true, kind: 'warn', life: .5 }); b.spawn({ x, y: 0, w: cw, h, rect: true, delay: .5, life: .2 }); }
        }
        const bi = Math.floor((t - lead) / B); if (bi !== lastBeat && t >= lead - B) { lastBeat = bi; Sound.sfx('move'); }
      },
      post(c, b) { const t = b.patT - lead; if (t < -B) return; const ph = ((t / B) % 1 + 1) % 1; if (ph < .25) { c.strokeStyle = 'rgba(255,233,122,' + (1 - ph / .25) * .9 + ')'; c.lineWidth = 2; c.strokeRect(1, 1, w - 2, h - 2); } } };
  },
  /* THE WEDDING DANCE (Cana) — the floor is a 4x3 grid. The dance is shown once, then repeats at speed: only the lit tile is safe, all the others slam.
     Each step moves to a NEIGHBOURING tile (never more than one tile away, diagonals included), so there is always time to get there. */
  dance(o = {}) {
    const { len = 3, step = 1.3, warn = .65, show = .5, w = 160, h = 90, cols = 4, rows = 3 } = o, cw = w / cols, ch = h / rows;
    const dur = o.dur || .6 + len * show + .7 + len * step + .4; let lit = -1, ev = [], ei = 0;
    const tile = i => ({ x: (i % cols) * cw, y: Math.floor(i / cols) * ch, w: cw, h: ch });
    return { dur, box: [w, h],
      init() {
        const seq = [rint(0, cols * rows - 1)];
        while (seq.length < len) { const p = seq[seq.length - 1], pc = p % cols, pr = Math.floor(p / cols), n = []; for (let k = 0; k < cols * rows; k++) if (k !== p && Math.abs(k % cols - pc) <= 1 && Math.abs(Math.floor(k / cols) - pr) <= 1) n.push(k); seq.push(n[rint(0, n.length - 1)]); }
        lit = -1; ei = 0; ev = []; let tt = .6;
        seq.forEach((k, i) => ev.push({ t: tt + i * show, f: () => { lit = k; } })); ev.push({ t: tt + len * show, f: () => { lit = -1; } }); tt += len * show + .7;
        seq.forEach((k, i) => {
          const T = tt + i * step;
          ev.push({ t: T - warn, f: b => { lit = k; for (let j = 0; j < cols * rows; j++) if (j !== k) b.spawn({ ...tile(j), rect: true, kind: 'warn', life: warn }); } });
          ev.push({ t: T, f: b => { for (let j = 0; j < cols * rows; j++) if (j !== k) b.spawn({ ...tile(j), rect: true, life: .3 }); } });
          ev.push({ t: T + .35, f: () => { lit = -1; } });
        });
      },
      tick(b, t) { while (ei < ev.length && t >= ev[ei].t) ev[ei++].f(b); },
      pre(c, b) {
        c.strokeStyle = 'rgba(80,140,90,.5)'; c.lineWidth = 1;
        for (let i = 1; i < cols; i++) { c.beginPath(); c.moveTo(i * cw, 0); c.lineTo(i * cw, h); c.stroke(); }
        for (let j = 1; j < rows; j++) { c.beginPath(); c.moveTo(0, j * ch); c.lineTo(w, j * ch); c.stroke(); }
        if (lit >= 0) { const r = tile(lit); c.fillStyle = 'rgba(255,215,60,' + (.3 + .15 * Math.sin(b.t * 14)) + ')'; c.fillRect(r.x, r.y, r.w, r.h); c.strokeStyle = '#ffd23a'; c.strokeRect(r.x + .5, r.y + .5, r.w - 1, r.h - 1); }
      } };
  }
});
