'use strict';

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('camSentry', {
  getConfig: () => ipcRenderer.invoke('sentry:getConfig'),
  getSecurityState: () => ipcRenderer.invoke('security:getState'),
  setSecurityPin: (pin, confirmation) => ipcRenderer.invoke('security:setPin', { pin, confirmation }),
  verifySecurityPin: (pin) => ipcRenderer.invoke('security:verifyPin', pin),
  disableSecurityPin: (pin) => ipcRenderer.invoke('security:disablePin', pin),
  startMobileViewer: () => ipcRenderer.invoke('mobile:start'),
  stopMobileViewer: () => ipcRenderer.invoke('mobile:stop'),
  publishMobileFrame: (frame) => ipcRenderer.invoke('mobile:setFrame', frame),
  startIpCamera: (url) => ipcRenderer.invoke('sentry:startIpCamera', url),
  stopIpCamera: () => ipcRenderer.invoke('sentry:stopIpCamera'),
  getModelStatus: () => ipcRenderer.invoke('sentry:getModelStatus'),
  classifySnapshot: (snapshotDataUrl, minimumScore) => ipcRenderer.invoke('sentry:classifySnapshot', { snapshotDataUrl, minimumScore }),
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
  },
  onSecurityLock: (cb) => {
    const listener = () => cb();
    ipcRenderer.on('security:lock', listener);
    return () => ipcRenderer.removeListener('security:lock', listener);
  },
  onIpFrame: (cb) => {
    const listener = (_e, frame) => cb(frame);
    ipcRenderer.on('camera:ipFrame', listener);
    return () => ipcRenderer.removeListener('camera:ipFrame', listener);
  },
  onIpStatus: (cb) => {
    const listener = (_e, status) => cb(status);
    ipcRenderer.on('camera:ipStatus', listener);
    return () => ipcRenderer.removeListener('camera:ipStatus', listener);
  }
});
