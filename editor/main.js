'use strict';
/* Map editor for The Way: an Electron app, no server.
   The editor screen is editor/ui (HTML/JS, drawn with the game's own code). This file is the part that touches the disk:
     * opens editor/ui/index.html straight from disk (file://),
     * saves the patch file js/mapedits.js (atomically) when the editor asks,
     * launches the game on the map being edited ("Run"),
     * keeps a small index of the game's maps (editor/.cache/index.json) so the editor opens fast.
   Start it with the shortcut made by editor/make-shortcut.ps1, or:  node_modules\electron\dist\electron.exe editor\main.js */
const { app, BrowserWindow, Menu, ipcMain, dialog } = require('electron');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const EDITS = path.join(ROOT, 'js', 'mapedits.js');
const CACHE_DIR = path.join(__dirname, '.cache');
const CACHE = path.join(CACHE_DIR, 'index.json');
const HEADER = '/* Written by the map editor (editor/). Do not edit by hand; see js/mapedit.js for the format. */\n';
const INDEX_SCHEMA = 1; // bump when the shape of the index (see editor/ui/editor.js) changes

app.setName('The Way Map Editor');
app.setAppUserModelId('The Way Map Editor');

// ---------------------------------------------------------------- the patch file js/mapedits.js

/* `window.MAP_EDITS = { ...json... };` : the object between the first `{` and the last `}` */
function loadEdits() {
  let text;
  try { text = fs.readFileSync(EDITS, 'utf8'); } catch (e) { return {}; }
  const i = text.indexOf('MAP_EDITS'); if (i < 0) return {};
  const body = text.slice(i), a = body.indexOf('{'), b = body.lastIndexOf('}');
  if (a < 0 || b <= a) return {};
  try { const v = JSON.parse(body.slice(a, b + 1)); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
  catch (e) { console.error('WARNING: ' + EDITS + ' could not be read (' + e.message + '); it will be rewritten from what you save.'); return {}; }
}
/* keys sorted at every level: small, stable diffs in git */
const canon = v => Array.isArray(v) ? v.map(canon) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, canon(v[k])])) : v;
function saveEdits(edits) {
  const keys = Object.keys(edits).sort();
  let out = HEADER + 'window.MAP_EDITS = {\n';
  keys.forEach((k, i) => { out += JSON.stringify(k) + ': ' + JSON.stringify(canon(edits[k])) + (i + 1 < keys.length ? ',' : '') + '\n'; });
  out += '};\n';
  const tmp = EDITS + '.tmp';
  fs.writeFileSync(tmp, out); fs.renameSync(tmp, EDITS);
}
const validId = id => typeof id === 'string' && id.length > 0 && id.length <= 64 && /^[A-Za-z0-9_-]+$/.test(id);
const edits = loadEdits();

// ---------------------------------------------------------------- the map index (what makes the editor open fast)

/* changes whenever any file the maps are built from changes (mapedits.js is a patch, not part of the base maps) */
function signature() {
  const h = crypto.createHash('sha1').update('v' + INDEX_SCHEMA);
  const files = [];
  for (const f of fs.readdirSync(path.join(ROOT, 'js'))) if (f.endsWith('.js') && f !== 'mapedits.js') files.push(path.join(ROOT, 'js', f));
  files.push(path.join(__dirname, 'ui', 'editor.js'));
  for (const f of files.sort()) { try { const s = fs.statSync(f); h.update(path.basename(f) + ':' + s.size + ':' + Math.floor(s.mtimeMs) + ';'); } catch (e) { } }
  return h.digest('hex');
}
ipcMain.on('index:get', e => {
  const sig = signature(); let index = null;
  try { const c = JSON.parse(fs.readFileSync(CACHE, 'utf8')); if (c && c.sig === sig && c.index) index = c.index; } catch (err) { }
  e.returnValue = { sig, index };
});
ipcMain.handle('index:store', (e, c) => {
  try { if (!c || typeof c.sig !== 'string' || !c.index) return false; fs.mkdirSync(CACHE_DIR, { recursive: true }); fs.writeFileSync(CACHE, JSON.stringify(c)); return true; }
  catch (err) { return false; }
});

// ---------------------------------------------------------------- save and run

/* body: { id: '<map id>', doc: { patch } | null }   (null: forget every edit of that map) */
ipcMain.handle('save', (e, body) => {
  try {
    const id = body && body.id;
    if (!validId(id)) return { ok: false, error: 'bad map id' };
    const d = body.doc;
    if (d && typeof d === 'object' && !Array.isArray(d) && Object.keys(d).length) edits[id] = d;
    else if (d === null || (d && typeof d === 'object' && !Array.isArray(d))) delete edits[id];
    else return { ok: false, error: 'doc must be an object or null' };
    saveEdits(edits);
    return { ok: true, maps: Object.keys(edits).length };
  } catch (err) { return { ok: false, error: 'cannot write js/mapedits.js: ' + err.message }; }
});

let gameWin = null;
/* body: { map, x, y, dir, ch, lang } : open the game on that map, standing on that tile */
ipcMain.handle('run', (e, v) => {
  v = v || {};
  if (!validId(v.map)) return { ok: false, error: 'bad map id' };
  const num = (x, d) => Math.min(9999, Math.max(0, Number.isFinite(+x) ? Math.trunc(+x) : d));
  const query = {
    editmap: v.map, x: String(num(v.x, 2)), y: String(num(v.y, 2)),
    dir: ['up', 'down', 'left', 'right'].includes(v.dir) ? v.dir : 'down',
    ch: String(Math.max(1, num(v.ch, 1))), lang: v.lang === 'fr' ? 'fr' : 'en', nointro: '1'
  };
  if (!gameWin || gameWin.isDestroyed()) {
    gameWin = new BrowserWindow({
      width: 1280, height: 800, show: false, backgroundColor: '#000000', autoHideMenuBar: true,
      title: 'The Way', icon: path.join(ROOT, 'icon.ico'), webPreferences: { autoplayPolicy: 'no-user-gesture-required' }
    });
    gameWin.once('ready-to-show', () => gameWin.show());
    gameWin.webContents.on('before-input-event', (ev, i) => {
      if (i.type !== 'keyDown') return;
      if (i.key === 'F11') gameWin.setFullScreen(!gameWin.isFullScreen());
      if (i.key === 'F12') gameWin.webContents.toggleDevTools();
    });
  }
  gameWin.loadFile(path.join(ROOT, 'index.html'), { query });
  if (gameWin.isMinimized()) gameWin.restore();
  gameWin.focus();
  return { ok: true };
});

// ---------------------------------------------------------------- the editor window

let editorWin = null;
function createWindow() {
  Menu.setApplicationMenu(null);
  const win = editorWin = new BrowserWindow({
    width: 1400, height: 860, show: false, backgroundColor: '#16181d', autoHideMenuBar: true,
    title: 'The Way - Map Editor', icon: path.join(__dirname, 'icon.ico'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, backgroundThrottling: false }
  });
  win.maximize();
  win.once('ready-to-show', () => win.show());
  win.loadFile(path.join(__dirname, 'ui', 'index.html'));
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('before-input-event', (ev, i) => { if (i.type === 'keyDown' && i.key === 'F12') win.webContents.toggleDevTools(); });
  // the page asks before it is closed with unsaved changes (beforeunload): turn that into a dialog
  win.webContents.on('will-prevent-unload', ev => {
    const choice = dialog.showMessageBoxSync(win, { type: 'warning', buttons: ['Close without saving', 'Cancel'], defaultId: 1, cancelId: 1, title: 'Unsaved changes', message: 'Some maps have unsaved changes.' });
    if (choice === 0) ev.preventDefault(); // ignore the page's objection: close
  });
}

/* one editor at a time (two would overwrite each other's js/mapedits.js): a second start just brings the running window forward */
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!editorWin || editorWin.isDestroyed()) return;
    if (editorWin.isMinimized()) editorWin.restore();
    editorWin.show(); editorWin.maximize(); editorWin.focus();
  });
  app.whenReady().then(createWindow);
}
app.on('window-all-closed', () => app.quit());
