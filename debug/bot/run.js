'use strict';
/* Playtest bot driver.
   usage: node debug/bot/run.js [--jump=ch1] [--stop=5] [--lv=1] [--timeout=600] [--speed=1] [--out=report.json] [--shot=halt.png]
   Starts headless Chrome (Playwright's copy), loads index.html on a virtual clock, lets the bot play, prints progress and a report. */
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const args = Object.fromEntries(process.argv.slice(2).map(a => { const m = /^--([^=]+)(?:=(.*))?$/.exec(a); return [m[1], m[2] === undefined ? true : m[2]]; }));
const root = path.resolve(__dirname, '..', '..');
const CHROME = args.chrome || path.join(process.env.LOCALAPPDATA || '', 'ms-playwright', 'chromium-1243', 'chrome-win64', 'chrome.exe');
const port = 9300 + Math.floor(Math.random() * 500);
const udd = fs.mkdtempSync(path.join(os.tmpdir(), 'theway-bot-'));
const url = 'file:///' + root.replace(/\\/g, '/') + '/index.html?jump=' + (args.jump || 'ch1') + '&lv=' + (args.lv || 1) + (args.lang ? '&lang=' + args.lang : '&lang=en');
const sleepMs = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const proc = cp.spawn(CHROME, ['--headless=new', '--remote-debugging-port=' + port, '--user-data-dir=' + udd, '--mute-audio', '--no-first-run', '--no-default-browser-check',
    '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required', '--window-size=960,720', 'about:blank'], { stdio: 'ignore' });
  let ws = null;
  const cleanup = () => { try { ws && ws.close(); } catch (e) {} try { proc.kill(); } catch (e) {} setTimeout(() => { try { fs.rmSync(udd, { recursive: true, force: true }); } catch (e) {} }, 500); };
  process.on('exit', cleanup);
  let targets = null;
  for (let i = 0; i < 60 && !targets; i++) { try { targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); } catch (e) { await sleepMs(250); } }
  if (!targets) { console.error('Chrome did not start'); cleanup(); process.exit(2); }
  const page = targets.find(t => t.type === 'page');
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const pend = new Map();
  ws.onmessage = ev => { const m = JSON.parse(ev.data); if (m.id && pend.has(m.id)) { const { res, rej } = pend.get(m.id); pend.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); } };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async expr => { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception && r.exceptionDetails.exception.description || 'eval error'); return r.result.value; };

  await send('Page.enable'); await send('Runtime.enable');
  const src = fs.readFileSync(path.join(__dirname, 'page.js'), 'utf8') + '\n' + fs.readFileSync(path.join(__dirname, 'ai.js'), 'utf8') + '\n' + (args.extra ? fs.readFileSync(args.extra, 'utf8') : '');
  await send('Page.addScriptToEvaluateOnNewDocument', { source: src + '\n' + fs.readFileSync(path.join(__dirname, 'static.js'), 'utf8') });
  if (args.static) {
    /* walkability of every map of chapters 1-4, no playing */
    const first = +args.from || 1, last = +args.to || 4, ids = new Set();
    for (let c = first; c <= last; c++) { const s = fs.readFileSync(path.join(root, 'js', 'ch' + c + '.js'), 'utf8'); for (const m of s.matchAll(/MAPS\.(\w+)\s*=/g)) ids.add(m[1]); for (const m of s.matchAll(/MAPS\['(\w+)'\]\s*=/g)) ids.add(m[1]); }
    const seeds = {}; const sd = (id, x, y) => (seeds[id] = seeds[id] || []).push([x, y]);
    /* places the story scripts put you down (W.load in scripts, checkpoints, the start of each chapter) */
    [['road', 2, 9], ['road', 8, 9], ['nazareth', 34, 12], ['jordan', 2, 13], ['jordan', 12, 13], ['jordan', 28, 13], ['jordan', 38, 20], ['wild', 11, 11], ['wild', 12, 11], ['wild10', 18, 7], ['wild20', 18, 7], ['galilee', 2, 11], ['galilee', 20, 16], ['nazarethroad', 36, 11], ['cana', 8, 10], ['capernaum', 19, 11], ['capernaum', 18, 12], ['capernaum', 31, 13], ['peterhouse', 10, 12], ['gerasalanding', 12, 9], ['pasture', 22, 10], ['gerasatown', 18, 11], ['jairushouse', 8, 9], ['capstreet', 34, 9], ['hillside', 19, 12], ['gennesaret', 6, 12], ['hermon', 16, 27], ['spiritfoot', 20, 6], ['house', 8, 8], ['wild40', 3, 16]].forEach(a => sd(...a));
    await send('Page.navigate', { url: 'file:///' + root.replace(/\\/g, '/') + '/index.html?lang=en' });
    await sleepMs(3000); await ev('window.__bot.on = false; 0');
    const res = await ev(`window.__static(${JSON.stringify([...ids])}, ${JSON.stringify(seeds)}).then(r => JSON.stringify(r))`);
    const o = JSON.parse(res); const by = {}; o.issues.forEach(i => (by[i.kind] = by[i.kind] || []).push(i));
    console.log(`${ids.size} maps checked (chapters ${first}-${last}); ${o.issues.length} issue(s)\n`);
    for (const k of Object.keys(by)) { console.log(`## ${k} (${by[k].length})`); by[k].forEach(i => console.log(`  [${i.map}] ${i.msg}`)); console.log(''); }
    const ib = {}; o.info.forEach(i => (ib[i.kind] = ib[i.kind] || []).push(i)); for (const k of Object.keys(ib)) { console.log(`-- info: ${k} (${ib[k].length})`); ib[k].forEach(i => console.log(`  [${i.map}] ${i.msg}`)); }
    fs.writeFileSync(args.out || path.join(__dirname, 'static-report.json'), JSON.stringify(o, null, 1));
    cleanup(); setTimeout(() => process.exit(0), 700); return;
  }
  await send('Page.navigate', { url });
  await sleepMs(1500);
  if (args.eval) {   // debugging helper: run an expression (or a file of JS) in the page and print the result
    await sleepMs(1500); const code = fs.existsSync(args.eval) ? fs.readFileSync(args.eval, 'utf8') : args.eval;
    console.log(typeof (await ev(code)) === 'string' ? await ev(code) : JSON.stringify(await ev(code), null, 1)); cleanup(); setTimeout(() => process.exit(0), 700); return;
  }
  await ev(`window.__bot.opts.stopAt =${+args.stop || 5}; window.__bot.opts.policy = ${JSON.stringify(args.policy || 'fight')}; window.__bot.on = true; 0`);

  const t0 = Date.now(), limit = (+args.timeout || 600) * 1000; let last = '', lastNotes = 0, why = 'timeout';
  for (; ;) {
    await sleepMs(1500);
    let st; try { st = await ev('JSON.stringify(window.__bot.status())'); } catch (e) { why = 'page error: ' + e.message; break; }
    const s = JSON.parse(st), line = `[${((Date.now() - t0) / 1000).toFixed(0)}s real | ${s.vt}s game] ch${s.ch} lv${s.lv} ${s.map || '-'} ${s.tile || ''} ${s.scene} goal=${s.goal || '-'} hp=${s.hp} fights=${s.battles} err=${s.errors}`;
    if (line.replace(/^\[[^\]]*\]/, '') !== last) { console.log(line); last = line.replace(/^\[[^\]]*\]/, ''); }
    const notes = JSON.parse(await ev('JSON.stringify(window.__bot.notes.slice(' + lastNotes + '))')); lastNotes += notes.length;
    notes.forEach(n => console.log('   !! ' + n.kind + ' [' + n.map + '] ' + n.msg + (n.tile ? ' @' + n.tile : '')));
    if (s.halted) { why = s.halted; break; }
    if (Date.now() - t0 > limit) break;
  }
  console.log('\n=== stopped: ' + why);
  const rep = JSON.parse(await ev('JSON.stringify({status: window.__bot.status(), notes: window.__bot.notes, report: window.__bot.report, errors: window.__bot.errors})'));
  if (args.shot) { try { const r = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(args.shot, Buffer.from(r.data, 'base64')); } catch (e) {} }
  rep.why = why; rep.args = args;
  const outp = args.out || path.join(__dirname, 'last-report.json'); fs.writeFileSync(outp, JSON.stringify(rep, null, 1));
  console.log('report written to ' + outp);
  const bt = rep.report.battles; console.log('\nBATTLES (' + bt.length + '):'); bt.forEach(b => console.log(`  ch${b.ch} ${b.map} ${b.id} [${b.policy}] -> ${b.result} turns=${b.turns} hp ${b.hpStart}->${b.hpEnd}/${b.hpMax}`));
  console.log('\nMAPS visited: ' + Object.keys(rep.report.maps).join(', '));
  console.log('\nJS errors: ' + rep.errors.length); rep.errors.slice(0, 10).forEach(e => console.log('  ' + e.slice(0, 300)));
  cleanup(); setTimeout(() => process.exit(0), 700);
})().catch(e => { console.error(e); process.exit(1); });
