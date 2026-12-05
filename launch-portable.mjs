import http from 'http';
import fs from 'fs';
import path from 'path';
import { exec } from 'child_process';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(__dirname, 'dist');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.ico': 'image/x-icon',
};

if (!fs.existsSync(path.join(distDir, 'index.html'))) {
  console.error('Папка dist/ не найдена. Выполните npm run build.');
  process.exit(1);
}

const server = http.createServer((req, res) => {
  const cleanUrl = (req.url || '/').split('?')[0];
  let filePath = path.join(distDir, cleanUrl === '/' ? 'index.html' : cleanUrl);
  if (!filePath.startsWith(distDir) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(distDir, 'index.html');
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(3000, '127.0.0.1', () => {
  const appUrl = 'http://localhost:3000';
  console.log('Smart Era Portable запущен.');
  if (process.platform === 'win32') {
    exec(`start "" msedge --app=${appUrl}`, (err) => {
      if (err) {
        exec(`start "" chrome --app=${appUrl}`, (err2) => {
          if (err2) exec(`start "" "${appUrl}"`);
        });
      }
    });
  } else if (process.platform === 'darwin') {
    exec(`open "${appUrl}"`);
  } else {
    exec(`xdg-open "${appUrl}"`);
  }
});
