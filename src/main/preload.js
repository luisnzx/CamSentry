'use strict';

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('camSentry', {
  getConfig: () => ipcRenderer.invoke('sentry:getConfig'),
  saveConfig: (partial) => ipcRenderer.invoke('sentry:saveConfig', partial),
  getEvents: () => ipcRenderer.invoke('sentry:getEvents'),
  recordMotionEvent: (payload) => ipcRenderer.invoke('sentry:recordMotionEvent', payload),
  saveClip: (id, arrayBuffer) => ipcRenderer.invoke('sentry:saveClip', { id, buffer: Buffer.from(arrayBuffer) }),
  deleteEvent: (id) => ipcRenderer.invoke('sentry:deleteEvent', id),
  clearEvents: () => ipcRenderer.invoke('sentry:clearEvents'),
  testAlerts: (snapshotDataUrl) => ipcRenderer.invoke('sentry:testAlerts', snapshotDataUrl),
  openRecordingsDir: () => ipcRenderer.invoke('sentry:openRecordingsDir'),
  showFileInFolder: (filePath) => ipcRenderer.invoke('sentry:showFileInFolder', filePath),
  onArmedChanged: (cb) => {
    const listener = (_e, armed) => cb(armed);
    ipcRenderer.on('sentry:armed', listener);
    return () => ipcRenderer.removeListener('sentry:armed', listener);
  }
});
