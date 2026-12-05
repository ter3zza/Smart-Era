const MAX_DATA_URL_LEN = 45000;

export interface AvatarCropOptions {
  zoom: number; // 1 .. 4
  offsetX: number; // -1 .. 1 relative to cover overflow/radius
  offsetY: number; // -1 .. 1
  removeWhiteBg: boolean;
  whiteThreshold?: number; // 210..250
}

export function validateAvatarFile(file: File): void {
  if (!file.type.startsWith('image/')) {
    throw new Error('Выберите файл изображения (PNG, JPG, WebP или GIF)');
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('Файл слишком большой (максимум 10 МБ)');
  }
}

export async function loadAvatarImage(file: File): Promise<{ img: HTMLImageElement; cleanup: () => void }> {
  validateAvatarFile(file);
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Не удалось прочитать изображение'));
      el.src = objectUrl;
    });
    return { img, cleanup: () => URL.revokeObjectURL(objectUrl) };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}

/**
 * Flood-fills near-white low-saturation pixels starting strictly from the canvas edges
 * so interior white details (eyes, highlights, collars) stay intact.
 */
function stripExteriorWhiteBg(ctx: CanvasRenderingContext2D, size: number, lumThreshold = 232): void {
  const imgData = ctx.getImageData(0, 0, size, size);
  const d = imgData.data;
  const total = size * size;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const isBgCandidate = (idx: number): boolean => {
    const p = idx * 4;
    const a = d[p + 3];
    if (a < 16) return true;
    const r = d[p];
    const g = d[p + 1];
    const b = d[p + 2];
    const mx = Math.max(r, g, b);
    const mn = Math.min(r, g, b);
    const sat = mx - mn;
    const lum = (r + g + b) / 3;
    return sat < 32 && lum >= lumThreshold;
  };

  const pushIfValid = (idx: number) => {
    if (visited[idx]) return;
    if (isBgCandidate(idx)) {
      visited[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < size; x++) {
    pushIfValid(x);
    pushIfValid((size - 1) * size + x);
  }
  for (let y = 1; y < size - 1; y++) {
    pushIfValid(y * size);
    pushIfValid(y * size + (size - 1));
  }

  while (head < tail) {
    const cur = queue[head++];
    const p = cur * 4;
    d[p + 3] = 0;

    const x = cur % size;
    const y = (cur - x) / size;
    if (x > 0) pushIfValid(cur - 1);
    if (x + 1 < size) pushIfValid(cur + 1);
    if (y > 0) pushIfValid(cur - size);
    if (y + 1 < size) pushIfValid(cur + size);
  }

  // Soften 1px fringe adjacent to cleared pixels
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const idx = y * size + x;
      if (visited[idx]) continue;
      if (
        visited[idx - 1] ||
        visited[idx + 1] ||
        visited[idx - size] ||
        visited[idx + size]
      ) {
        const p = idx * 4;
        const r = d[p];
        const g = d[p + 1];
        const b = d[p + 2];
        const sat = Math.max(r, g, b) - Math.min(r, g, b);
        const lum = (r + g + b) / 3;
        if (sat < 42 && lum > 205) {
          d[p + 3] = Math.round(d[p + 3] * 0.45);
        }
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
}

export function drawAvatarToCanvas(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  size: number,
  options: AvatarCropOptions
): void {
  const natW = img.naturalWidth || img.width;
  const natH = img.naturalHeight || img.height;
  const baseScale = Math.max(size / natW, size / natH);
  const scale = baseScale * Math.max(1, Math.min(4, options.zoom));
  const drawW = natW * scale;
  const drawH = natH * scale;

  const maxOffsetX = Math.max(0, (drawW - size) / 2);
  const maxOffsetY = Math.max(0, (drawH - size) / 2);

  // Also allow shifting slightly beyond cover bounds when zoomed at 1x to trim border margins cleanly
  const extraShift = size * 0.12;
  const dx = (size - drawW) / 2 + options.offsetX * (maxOffsetX + extraShift);
  const dy = (size - drawH) / 2 + options.offsetY * (maxOffsetY + extraShift);

  ctx.clearRect(0, 0, size, size);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, dx, dy, drawW, drawH);

  if (options.removeWhiteBg) {
    stripExteriorWhiteBg(ctx, size, options.whiteThreshold ?? 232);
  }
}

export function exportCroppedAvatarDataUrl(
  img: HTMLImageElement,
  options: AvatarCropOptions
): string {
  const sizes = [160, 128, 96];
  const qualities = [0.86, 0.72, 0.58, 0.44];

  for (const size of sizes) {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Не удалось обработать изображение');

    drawAvatarToCanvas(ctx, img, size, options);

    for (const q of qualities) {
      const webp = canvas.toDataURL('image/webp', q);
      if (webp.startsWith('data:image/webp') && webp.length <= MAX_DATA_URL_LEN) {
        return webp;
      }
      if (!options.removeWhiteBg) {
        const jpeg = canvas.toDataURL('image/jpeg', q);
        if (jpeg.length <= MAX_DATA_URL_LEN) {
          return jpeg;
        }
      }
    }

    if (options.removeWhiteBg) {
      const png = canvas.toDataURL('image/png');
      if (png.length <= MAX_DATA_URL_LEN) {
        return png;
      }
    }
  }

  throw new Error('Не удалось сжать изображение для профиля. Выберите другой файл.');
}

export async function compressAvatarFile(file: File): Promise<string> {
  const { img, cleanup } = await loadAvatarImage(file);
  try {
    return exportCroppedAvatarDataUrl(img, {
      zoom: 1,
      offsetX: 0,
      offsetY: 0,
      removeWhiteBg: true,
    });
  } finally {
    cleanup();
  }
}
