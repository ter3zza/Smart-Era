import fs from 'fs';
import path from 'path';

const releaseDir = path.resolve('release');
const setupDir = path.join(releaseDir, 'Setup');
const portableDir = path.join(releaseDir, 'Portable');

if (!fs.existsSync(releaseDir)) {
  process.exit(0);
}

const files = fs.readdirSync(releaseDir);
for (const name of files) {
  const fullPath = path.join(releaseDir, name);
  if (!fs.statSync(fullPath).isFile()) continue;

  if (/setup.*\.exe$/i.test(name)) {
    fs.mkdirSync(setupDir, { recursive: true });
    fs.copyFileSync(fullPath, path.join(setupDir, name));
  } else if (/portable.*\.exe$/i.test(name)) {
    fs.mkdirSync(portableDir, { recursive: true });
    fs.copyFileSync(fullPath, path.join(portableDir, name));
  }
}

console.log('Smart Era: Setup -> release/Setup/, Portable -> release/Portable/');
