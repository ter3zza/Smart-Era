const { app, BrowserWindow, ipcMain, shell } = require('electron');
const { autoUpdater } = require('electron-updater');
const crypto = require('crypto');
const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

const GITHUB_OWNER = 'ter3zza';
const GITHUB_REPO = 'Smart-Era';
const RELEASES_URL = `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases`;
const LATEST_API_URL = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/releases/latest`;
const AUTH_RELAY_ORIGINS = [
  'https://healthy-rigging-14cnq.web.app',
  'https://ais-pre-dctbc2iim6sjh7afd5w7pl-540480134025.europe-west2.run.app',
];

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.ico': 'image/x-icon',
};

let localServer = null;
let localServerPort = 3000;
let mainWindow = null;
let downloadedManualPath = null;
let useNativeUpdater = false;
let activeAuthSession = null;

function focusMainWindow() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  if (mainWindow.isMinimized()) {
    mainWindow.restore();
  }
  mainWindow.show();
  mainWindow.setAlwaysOnTop(true);
  mainWindow.focus();
  mainWindow.setAlwaysOnTop(false);
}

function cancelActiveAuthSession(reason = 'cancelled') {
  if (!activeAuthSession) return;
  const session = activeAuthSession;
  activeAuthSession = null;
  clearTimeout(session.timer);
  try {
    session.server.close();
  } catch {
    // ignore
  }
  if (session.resolve) {
    session.resolve({ ok: false, cancelled: reason === 'cancelled', error: reason });
  }
}

function sendUpdateStatus(payload) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('smart-era:update-status', {
      currentVersion: app.getVersion(),
      ...payload,
    });
  }
}

function compareSemver(a, b) {
  const pa = String(a || '0.0.0').replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  const pb = String(b || '0.0.0').replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < 3; i++) {
    const diff = (pa[i] || 0) - (pb[i] || 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(
      url,
      {
        headers: {
          'User-Agent': `Smart-Era/${app.getVersion()}`,
          Accept: 'application/vnd.github+json',
        },
      },
      (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          fetchJson(res.headers.location).then(resolve).catch(reject);
          return;
        }
        let body = '';
        res.on('data', (chunk) => (body += chunk));
        res.on('end', () => {
          if (res.statusCode === 404) {
            resolve({ __notFound: true });
            return;
          }
          if (res.statusCode < 200 || res.statusCode >= 300) {
            reject(new Error(`GitHub HTTP ${res.statusCode}`));
            return;
          }
          try {
            resolve(JSON.parse(body));
          } catch (e) {
            reject(e);
          }
        });
      }
    );
    req.on('error', reject);
    req.setTimeout(10000, () => {
      req.destroy(new Error('Таймаут запроса к GitHub'));
    });
  });
}

function probeAuthorizedOrigin(originUrl) {
  return new Promise((resolve) => {
    const req = https.get(
      originUrl,
      { headers: { 'User-Agent': `Smart-Era/${app.getVersion()}` } },
      (res) => {
        if (res.statusCode !== 200) {
          res.resume();
          resolve(false);
          return;
        }
        let body = '';
        res.on('data', (chunk) => {
          if (body.length < 4096) body += chunk.toString('utf8');
        });
        res.on('end', () => {
          resolve(body.includes('Smart Era') || body.includes('id="root"'));
        });
      }
    );
    req.on('error', () => resolve(false));
    req.setTimeout(1500, () => {
      req.destroy();
      resolve(false);
    });
  });
}

async function resolveExternalAuthBaseUrl() {
  for (const origin of AUTH_RELAY_ORIGINS) {
    const ok = await probeAuthorizedOrigin(origin);
    if (ok) return origin;
  }
  return `http://localhost:${localServerPort}`;
}

function buildBrowserResultPage(title, subtitle, autoClose = true) {
  return `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8" />
  <title>Smart Era — Авторизация</title>
  <style>
    body {
      margin: 0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #0b0b0e;
      color: #f4f4f5;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Roboto, sans-serif;
    }
    .card {
      max-width: 420px;
      padding: 28px;
      border-radius: 22px;
      background: #141419;
      border: 1px solid #27272a;
      text-align: center;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.45);
    }
    h1 { font-size: 18px; margin: 0 0 8px; }
    p { font-size: 13px; color: #a1a1aa; margin: 0 0 18px; line-height: 1.5; }
    a.btn {
      display: inline-block;
      padding: 10px 18px;
      border-radius: 12px;
      background: #0a84ff;
      color: #fff;
      text-decoration: none;
      font-size: 13px;
      font-weight: 600;
    }
  </style>
</head>
<body>
  <div class="card">
    <h1>${title}</h1>
    <p>${subtitle}</p>
    <a class="btn" href="smartera://focus">Вернуться в Smart Era</a>
  </div>
  ${
    autoClose
      ? '<script>setTimeout(function () { try { window.close(); } catch (e) {} }, 900);</script>'
      : ''
  }
</body>
</html>`;
}

function downloadFileWithProgress(url, destPath) {
  return new Promise((resolve, reject) => {
    const requestUrl = (targetUrl, depth = 0) => {
      if (depth > 5) {
        reject(new Error('Слишком много редиректов'));
        return;
      }
      const client = targetUrl.startsWith('https') ? https : http;
      const req = client.get(
        targetUrl,
        { headers: { 'User-Agent': `Smart-Era/${app.getVersion()}` } },
        (res) => {
          if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
            requestUrl(res.headers.location, depth + 1);
            return;
          }
          if (res.statusCode < 200 || res.statusCode >= 300) {
            reject(new Error(`Ошибка скачивания HTTP ${res.statusCode}`));
            return;
          }
          const total = parseInt(res.headers['content-length'] || '0', 10);
          let received = 0;
          const out = fs.createWriteStream(destPath);
          res.on('data', (chunk) => {
            received += chunk.length;
            if (total > 0) {
              const pct = Math.min(100, Math.round((received / total) * 100));
              sendUpdateStatus({ status: 'downloading', progress: pct });
            }
          });
          res.pipe(out);
          out.on('finish', () => {
            out.close(() => resolve(destPath));
          });
          out.on('error', (err) => {
            fs.unlink(destPath, () => {});
            reject(err);
          });
        }
      );
      req.on('error', reject);
    };
    requestUrl(url);
  });
}

async function checkViaGitHubApi() {
  sendUpdateStatus({ status: 'checking' });
  const data = await fetchJson(LATEST_API_URL);
  if (data.__notFound) {
    const res = {
      status: 'up-to-date',
      currentVersion: app.getVersion(),
      note: 'Релизы на GitHub ещё не опубликованы',
    };
    sendUpdateStatus(res);
    return res;
  }
  const isPortable = Boolean(process.env.PORTABLE_EXECUTABLE_FILE);
  const latestVersion = String(data.tag_name || data.name || '').replace(/^v/i, '');
  const assets = Array.isArray(data.assets) ? data.assets : [];
  const preferred = isPortable
    ? assets.find((a) => /portable.*\.exe$/i.test(a.name)) ||
      assets.find((a) => /setup.*\.exe$/i.test(a.name)) ||
      assets.find((a) => /\.exe$/i.test(a.name)) ||
      assets.find((a) => /\.zip$/i.test(a.name))
    : assets.find((a) => /setup.*\.exe$/i.test(a.name)) ||
      assets.find((a) => /portable.*\.exe$/i.test(a.name)) ||
      assets.find((a) => /\.exe$/i.test(a.name)) ||
      assets.find((a) => /\.zip$/i.test(a.name));

  if (latestVersion && compareSemver(latestVersion, app.getVersion()) > 0) {
    const res = {
      status: 'available',
      currentVersion: app.getVersion(),
      latestVersion,
      releaseUrl: data.html_url || RELEASES_URL,
      releaseNotes: data.body || '',
      assetUrl: preferred ? preferred.browser_download_url : null,
      assetName: preferred ? preferred.name : null,
      mode: 'manual-asset',
    };
    sendUpdateStatus(res);
    return res;
  }

  const res = {
    status: 'up-to-date',
    currentVersion: app.getVersion(),
    latestVersion: latestVersion || app.getVersion(),
  };
  sendUpdateStatus(res);
  return res;
}

function setupAutoUpdater() {
  autoUpdater.autoDownload = false;
  autoUpdater.autoInstallOnAppQuit = true;

  autoUpdater.on('checking-for-update', () => {
    sendUpdateStatus({ status: 'checking' });
  });

  autoUpdater.on('update-available', (info) => {
    useNativeUpdater = true;
    sendUpdateStatus({
      status: 'available',
      latestVersion: info.version,
      releaseNotes: typeof info.releaseNotes === 'string' ? info.releaseNotes : '',
      releaseUrl: RELEASES_URL,
      mode: 'electron-updater',
    });
  });

  autoUpdater.on('update-not-available', (info) => {
    sendUpdateStatus({
      status: 'up-to-date',
      latestVersion: info.version,
    });
  });

  autoUpdater.on('download-progress', (p) => {
    sendUpdateStatus({
      status: 'downloading',
      progress: Math.round(p.percent || 0),
    });
  });

  autoUpdater.on('update-downloaded', (info) => {
    sendUpdateStatus({
      status: 'downloaded',
      latestVersion: info.version,
      mode: 'electron-updater',
    });
  });

  autoUpdater.on('error', () => {
    // Silent fallback handled in check-updates handler
  });
}

function startStaticServer(distDir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || '/').split('?')[0];
      let filePath = path.join(distDir, cleanUrl === '/' ? 'index.html' : cleanUrl);

      if (!filePath.startsWith(distDir) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        filePath = path.join(distDir, 'index.html');
      }

      const ext = path.extname(filePath).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';

      fs.readFile(filePath, (err, content) => {
        if (err) {
          res.writeHead(500);
          res.end('Internal server error');
          return;
        }
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(content);
      });
    });

    server.once('error', () => {
      server.listen(0, '127.0.0.1', () => {
        const addr = server.address();
        resolve({ server, port: addr.port });
      });
    });

    server.listen(3000, '127.0.0.1', () => {
      resolve({ server, port: 3000 });
    });
  });
}

async function createWindow() {
  const distDir = path.join(__dirname, '..', 'dist');
  const winIconPath = path.join(__dirname, '..', 'public', 'assets', 'aistudio', 'smart-era.ico');
  const pngIconPath = path.join(__dirname, '..', 'public', 'assets', 'aistudio', 'icon_537f3e3e.png');
  const iconPath =
    process.platform === 'win32' && fs.existsSync(winIconPath) ? winIconPath : pngIconPath;

  const { server, port } = await startStaticServer(distDir);
  localServer = server;
  localServerPort = port;

  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 800,
    minHeight: 600,
    title: 'Smart Era',
    icon: fs.existsSync(iconPath) ? iconPath : undefined,
    autoHideMenuBar: true,
    backgroundColor: '#0b0b0e',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.setMenuBarVisibility(false);
  mainWindow.removeMenu();

  mainWindow.on('enter-full-screen', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('smart-era:fullscreen-changed', true);
    }
  });

  mainWindow.on('leave-full-screen', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('smart-era:fullscreen-changed', false);
    }
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.loadURL(`http://localhost:${port}`);
}

ipcMain.handle('smart-era:google-auth-external', async () => {
  cancelActiveAuthSession('replaced');

  return new Promise((resolve) => {
    const state = crypto.randomBytes(16).toString('hex');
    const cbServer = http.createServer((req, res) => {
      try {
        const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
        if (reqUrl.pathname !== '/auth-callback') {
          res.writeHead(404);
          res.end('Not found');
          return;
        }

        const cbState = reqUrl.searchParams.get('state');
        if (cbState !== state) {
          res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(
            buildBrowserResultPage(
              'Сессия входа устарела',
              'Закройте эту вкладку и попробуйте войти снова в Smart Era.',
              true
            )
          );
          return;
        }

        const idToken = reqUrl.searchParams.get('id_token') || '';
        const accessToken = reqUrl.searchParams.get('access_token') || '';
        const errText = reqUrl.searchParams.get('error') || '';

        if (activeAuthSession) {
          clearTimeout(activeAuthSession.timer);
          activeAuthSession = null;
        }

        try {
          cbServer.close();
        } catch {
          // ignore
        }

        if (errText) {
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(
            buildBrowserResultPage(
              'Вход не завершён',
              'Возвращаем вас обратно в приложение Smart Era.',
              true
            )
          );
          focusMainWindow();
          resolve({ ok: false, error: errText });
          return;
        }

        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(
          buildBrowserResultPage(
            'Вход через Google выполнен!',
            'Можете закрыть эту вкладку — приложение Smart Era уже открылось.',
            true
          )
        );
        focusMainWindow();
        resolve({ ok: true, idToken, accessToken });
      } catch {
        res.writeHead(500);
        res.end('Auth callback error');
      }
    });

    cbServer.listen(0, '127.0.0.1', async () => {
      const addr = cbServer.address();
      const cbPort = addr && typeof addr === 'object' ? addr.port : 0;
      const callbackUrl = `http://127.0.0.1:${cbPort}/auth-callback`;

      const timer = setTimeout(() => {
        cancelActiveAuthSession('Таймаут ожидания входа через браузер');
      }, 3 * 60 * 1000);

      activeAuthSession = { server: cbServer, timer, resolve };

      try {
        const baseUrl = await resolveExternalAuthBaseUrl();
        const authUrl = `${baseUrl}/?desktop_auth=1&callback=${encodeURIComponent(callbackUrl)}&state=${encodeURIComponent(state)}`;
        await shell.openExternal(authUrl);
      } catch (err) {
        cancelActiveAuthSession(
          err instanceof Error ? err.message : 'Не удалось открыть системный браузер'
        );
      }
    });

    cbServer.on('error', (err) => {
      resolve({
        ok: false,
        error: err instanceof Error ? err.message : 'Ошибка локального callback-сервера',
      });
    });
  });
});

ipcMain.handle('smart-era:google-auth-cancel', async () => {
  cancelActiveAuthSession('cancelled');
  return { ok: true };
});

ipcMain.handle('smart-era:check-updates', async () => {
  downloadedManualPath = null;
  useNativeUpdater = false;
  const isPortable = Boolean(process.env.PORTABLE_EXECUTABLE_FILE);
  if (app.isPackaged && !isPortable) {
    try {
      const result = await autoUpdater.checkForUpdates();
      if (result && result.updateInfo) {
        const ver = result.updateInfo.version;
        const hasNew = compareSemver(ver, app.getVersion()) > 0;
        return {
          status: hasNew ? 'available' : 'up-to-date',
          currentVersion: app.getVersion(),
          latestVersion: ver,
          mode: 'electron-updater',
          releaseUrl: RELEASES_URL,
        };
      }
    } catch {
      // Fallback to GitHub Releases REST API when latest.yml is absent
    }
  }
  try {
    return await checkViaGitHubApi();
  } catch (err) {
    const res = {
      status: 'error',
      currentVersion: app.getVersion(),
      error: err instanceof Error ? err.message : 'Не удалось проверить обновления',
    };
    sendUpdateStatus(res);
    return res;
  }
});

ipcMain.handle('smart-era:download-update', async (_event, payload) => {
  if (useNativeUpdater && app.isPackaged) {
    try {
      await autoUpdater.downloadUpdate();
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'Ошибка загрузки' };
    }
  }

  const assetUrl = payload && payload.assetUrl;
  const fileName = (payload && payload.fileName) || 'Smart-Era-Update.exe';
  if (!assetUrl) {
    shell.openExternal(RELEASES_URL);
    return { ok: true, openedBrowser: true };
  }

  try {
    sendUpdateStatus({ status: 'downloading', progress: 0 });
    const safeName = path.basename(fileName);
    const dest = path.join(app.getPath('downloads'), safeName);
    await downloadFileWithProgress(assetUrl, dest);
    downloadedManualPath = dest;
    sendUpdateStatus({
      status: 'downloaded',
      mode: 'manual-asset',
      downloadedPath: dest,
    });
    return { ok: true, downloadedPath: dest };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Не удалось скачать файл';
    sendUpdateStatus({ status: 'error', error: msg });
    return { ok: false, error: msg };
  }
});

ipcMain.handle('smart-era:install-update', async () => {
  if (useNativeUpdater && app.isPackaged) {
    autoUpdater.quitAndInstall();
    return { ok: true };
  }
  if (downloadedManualPath && fs.existsSync(downloadedManualPath)) {
    await shell.openPath(downloadedManualPath);
    return { ok: true };
  }
  shell.openExternal(RELEASES_URL);
  return { ok: true };
});

ipcMain.handle('smart-era:open-releases', async (_event, url) => {
  await shell.openExternal(url || RELEASES_URL);
  return { ok: true };
});

ipcMain.handle('smart-era:set-fullscreen', async (_event, enabled) => {
  if (!mainWindow || mainWindow.isDestroyed()) return { ok: false, fullscreen: false };
  const target = Boolean(enabled);
  mainWindow.setFullScreen(target);
  return { ok: true, fullscreen: mainWindow.isFullScreen() };
});

ipcMain.handle('smart-era:set-window-size', async (_event, payload) => {
  if (!mainWindow || mainWindow.isDestroyed()) return { ok: false };
  if (mainWindow.isFullScreen()) {
    mainWindow.setFullScreen(false);
  }
  if (payload && payload.auto) {
    mainWindow.maximize();
    const [w, h] = mainWindow.getSize();
    return { ok: true, width: w, height: h, maximized: true };
  }
  if (mainWindow.isMaximized()) {
    mainWindow.unmaximize();
  }
  const rawW = Number(payload && payload.width) || 1440;
  const rawH = Number(payload && payload.height) || 900;
  const width = Math.max(800, Math.min(3840, Math.round(rawW)));
  const height = Math.max(600, Math.min(2160, Math.round(rawH)));
  mainWindow.setSize(width, height);
  mainWindow.center();
  return { ok: true, width, height, maximized: false };
});

ipcMain.handle('smart-era:get-window-state', async () => {
  if (!mainWindow || mainWindow.isDestroyed()) {
    return { fullscreen: false, maximized: false, width: 1440, height: 900 };
  }
  const [width, height] = mainWindow.getSize();
  return {
    fullscreen: mainWindow.isFullScreen(),
    maximized: mainWindow.isMaximized(),
    width,
    height,
  };
});

if (process.defaultApp && process.argv.length >= 2) {
  app.setAsDefaultProtocolClient('smartera', process.execPath, [path.resolve(process.argv[1])]);
} else {
  app.setAsDefaultProtocolClient('smartera');
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    focusMainWindow();
  });

  app.on('open-url', (event) => {
    event.preventDefault();
    focusMainWindow();
  });

  setupAutoUpdater();
  app.whenReady().then(createWindow);

  app.on('window-all-closed', () => {
    cancelActiveAuthSession('closed');
    if (localServer) {
      localServer.close();
      localServer = null;
    }
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });
}
