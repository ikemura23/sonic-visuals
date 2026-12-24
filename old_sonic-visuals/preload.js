const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('bridge', {
  onMessage: (fn) => ipcRenderer.on('msg', (_e, m) => fn(m)),
  audioEnded: () => ipcRenderer.send('audio-ended'),
});
