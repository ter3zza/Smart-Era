const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('smartEraDesktop', {
  isElectron: true,
  platform: process.platform,
  loginWithGoogleExternal: () => ipcRenderer.invoke('smart-era:google-auth-external'),
  cancelGoogleAuthExternal: () => ipcRenderer.invoke('smart-era:google-auth-cancel'),
  checkForUpdates: () => ipcRenderer.invoke('smart-era:check-updates'),
  downloadUpdate: (assetUrl, fileName) =>
    ipcRenderer.invoke('smart-era:download-update', { assetUrl, fileName }),
  installUpdate: () => ipcRenderer.invoke('smart-era:install-update'),
  openReleasesPage: (url) => ipcRenderer.invoke('smart-era:open-releases', url),
  setFullscreen: (enabled) => ipcRenderer.invoke('smart-era:set-fullscreen', enabled),
  setWindowSize: (payload) => ipcRenderer.invoke('smart-era:set-window-size', payload),
  getWindowState: () => ipcRenderer.invoke('smart-era:get-window-state'),
  onFullscreenChanged: (callback) => {
    const listener = (_event, isFullscreen) => callback(Boolean(isFullscreen));
    ipcRenderer.on('smart-era:fullscreen-changed', listener);
    return () => ipcRenderer.removeListener('smart-era:fullscreen-changed', listener);
  },
  onUpdateStatus: (callback) => {
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on('smart-era:update-status', listener);
    return () => ipcRenderer.removeListener('smart-era:update-status', listener);
  },
});
