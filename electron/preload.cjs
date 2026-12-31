const { contextBridge, ipcRenderer } = require('electron');

// Restricted, context-isolated bridge between renderer and Electron main process.
// Zero direct Node.js, filesystem, or raw SQL execution APIs are exposed.
contextBridge.exposeInMainWorld('electronAPI', {
  isElectron: true,
  platform: process.platform,
  getAppVersion: () => ipcRenderer.invoke('bimdt:get-app-version'),
  getAppInfo: () => ipcRenderer.invoke('bimdt:get-app-info'),
  toggleFullscreen: () => ipcRenderer.invoke('bimdt:toggle-fullscreen'),
  printCurrentWindow: (options) => ipcRenderer.invoke('bimdt:print-current-window', options),
  exportPdf: (options) => ipcRenderer.invoke('bimdt:export-pdf', options),
  db: {
    getStats: () => ipcRenderer.invoke('bimdt:db-get-stats'),
    kvGetAll: () => ipcRenderer.invoke('bimdt:db-kv-get-all'),
    kvSet: (key, value) => ipcRenderer.invoke('bimdt:db-kv-set', key, value),
    kvSyncAll: (snapshot) => ipcRenderer.invoke('bimdt:db-kv-sync-all', snapshot),
    verifyUser: (username, password) => ipcRenderer.invoke('bimdt:db-verify-user', username, password),
  },
  backup: {
    create: () => ipcRenderer.invoke('bimdt:backup-create'),
    auto: () => ipcRenderer.invoke('bimdt:backup-auto'),
    list: () => ipcRenderer.invoke('bimdt:backup-list'),
    restore: () => ipcRenderer.invoke('bimdt:backup-restore'),
  },
  files: {
    save: (payload) => ipcRenderer.invoke('bimdt:files-save', payload),
    openDataFolder: () => ipcRenderer.invoke('bimdt:open-data-folder'),
  },
});
