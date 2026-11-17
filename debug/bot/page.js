'use strict';
/* Playtest bot, injected into the page BEFORE the game loads (Page.addScriptToEvaluateOnNewDocument).
   1. replaces timers / requestAnimationFrame / performance.now with a virtual clock (1 frame = 1/60 s) so the game runs far faster than real time
   2. exposes window.__bot: a controller that plays the game by pressing the same keys a player would. */
(() => {
  /* ---------------- virtual clock ---------------- */
  let vt = 0, tid = 1, frames = 0; const timers = [], raf = [];
  const realNow = performance.now.bind(performance);
  performance.now = () => vt;
  window.setTimeout = (f, ms = 0, ...a) => { const h = tid++; timers.push({ h, at: vt + (+ms || 0), f, a }); return h; };
  window.setInterval = (f, ms = 0, ...a) => { const h = tid++; timers.push({ h, at: vt + Math.max(1, +ms || 1), f, a, every: Math.max(1, +ms || 1) }); return h; };
  window.clearTimeout = window.clearInterval = h => { const i = timers.findIndex(t => t.h === h); if (i >= 0) timers.splice(i, 1); };
  window.requestAnimationFrame = f => { raf.push(f); return raf.length; };
  const mc = new MessageChannel();
  const B = window.__bot = {
    on: false, speed: 1, frames: 0, vt: () => vt, errors: [], notes: [], report: {}, tickFn: null, running: true, perPump: 1,
    note(kind, msg, extra) { const o = { kind, msg, t: +(vt / 1000).toFixed(1), map: (typeof W !== 'undefined' && W && W.mapId) || null, ch: (typeof G !== 'undefined' && G.chapter) || null, ...extra }; this.notes.push(o); if (this.notes.length > 4000) this.notes.shift(); return o; }
  };
  function pump() {
    if (!B.running) return;
    for (let k = 0; k < B.perPump; k++) {
      vt += 1000 / 60; frames++; B.frames = frames;
      for (let guard = 0; guard < 500; guard++) {   // fire due timers in time order
        let bi = -1; for (let i = 0; i < timers.length; i++) if (timers[i].at <= vt && (bi < 0 || timers[i].at < timers[bi].at)) bi = i;
        if (bi < 0) break; const t = timers[bi]; if (t.every) t.at += t.every; else timers.splice(bi, 1);
        try { t.f(...t.a); } catch (e) { B.errors.push('timer: ' + (e && e.stack || e)); }
      }
      if (B.on && B.tickFn) { try { B.tickFn(); } catch (e) { B.errors.push('bot: ' + (e && e.stack || e)); } }
      const cbs = raf.splice(0); for (const f of cbs) { try { f(vt); } catch (e) { B.errors.push('raf: ' + (e && e.stack || e)); } }
      if (k < B.perPump - 1) break;   // microtasks must flush between frames, so only ever one frame per message
    }
    mc.port2.postMessage(0);
  }
  mc.port1.onmessage = pump;
  window.addEventListener('load', () => mc.port2.postMessage(0));
  window.addEventListener('error', e => { B.errors.push('error: ' + e.message + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno); });
  window.addEventListener('unhandledrejection', e => { B.errors.push('reject: ' + (e.reason && e.reason.stack || e.reason)); });
  const ce = console.error.bind(console); console.error = (...a) => { B.errors.push('console: ' + a.map(x => (x && x.stack) || String(x)).join(' ').slice(0, 600)); ce(...a); };
  try { localStorage.setItem('theway_muted', '1'); localStorage.setItem('theway_intro', '1'); } catch (e) {}
})();
