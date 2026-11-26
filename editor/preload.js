'use strict';
/* the only door between the editor page and the disk: see editor/main.js */
const { contextBridge, ipcRenderer } = require('electron');
let index = { sig: '', index: null }, problem = '';
try { index = ipcRenderer.sendSync('index:get') || index; } catch (e) { problem = 'index: ' + e.message; }   // the editor still works (and saves) without the cached index
contextBridge.exposeInMainWorld('editorApi', {
  index,
  problem,
  storeIndex: c => ipcRenderer.invoke('index:store', c),
  save: body => ipcRenderer.invoke('save', body),
  run: body => ipcRenderer.invoke('run', body)
});
