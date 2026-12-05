import { getDesktopBridge } from './updater';

export type ResolutionPreset =
  | 'auto'
  | '1280x720'
  | '1366x768'
  | '1440x900'
  | '1600x900'
  | '1920x1080'
  | 'custom';

export interface DisplaySettings {
  fullscreen: boolean;
  resolutionPreset: ResolutionPreset;
  customWidth: number;
  customHeight: number;
  uiScale: number; // 85..120
}

export const RESOLUTION_PRESETS: {
  id: ResolutionPreset;
  label: string;
  width?: number;
  height?: number;
}[] = [
  { id: 'auto', label: 'Авто (весь экран / окно)' },
  { id: '1280x720', label: '1280 × 720 (HD)', width: 1280, height: 720 },
  { id: '1366x768', label: '1366 × 768', width: 1366, height: 768 },
  { id: '1440x900', label: '1440 × 900', width: 1440, height: 900 },
  { id: '1600x900', label: '1600 × 900', width: 1600, height: 900 },
  { id: '1920x1080', label: '1920 × 1080 (Full HD)', width: 1920, height: 1080 },
  { id: 'custom', label: 'Своё разрешение' },
];

export const DEFAULT_DISPLAY_SETTINGS: DisplaySettings = {
  fullscreen: false,
  resolutionPreset: 'auto',
  customWidth: 1440,
  customHeight: 900,
  uiScale: 100,
};

const STORAGE_KEY = 'smart_era_display_settings_v1';

export function loadDisplaySettings(): DisplaySettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_DISPLAY_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<DisplaySettings>;
    return {
      fullscreen: Boolean(parsed.fullscreen),
      resolutionPreset: parsed.resolutionPreset || 'auto',
      customWidth: clampDim(parsed.customWidth, 800, 3840, 1440),
      customHeight: clampDim(parsed.customHeight, 600, 2160, 900),
      uiScale: clampDim(parsed.uiScale, 80, 125, 100),
    };
  } catch {
    return { ...DEFAULT_DISPLAY_SETTINGS };
  }
}

export function saveDisplaySettings(next: DisplaySettings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}

function clampDim(val: unknown, min: number, max: number, fallback: number): number {
  const n = typeof val === 'number' && Number.isFinite(val) ? Math.round(val) : fallback;
  return Math.max(min, Math.min(max, n));
}

export function resolveTargetDimensions(
  settings: DisplaySettings
): { auto: boolean; width: number; height: number } {
  if (settings.resolutionPreset === 'auto') {
    return { auto: true, width: 1440, height: 900 };
  }
  if (settings.resolutionPreset === 'custom') {
    return {
      auto: false,
      width: clampDim(settings.customWidth, 800, 3840, 1440),
      height: clampDim(settings.customHeight, 600, 2160, 900),
    };
  }
  const found = RESOLUTION_PRESETS.find((p) => p.id === settings.resolutionPreset);
  return {
    auto: false,
    width: found?.width || 1440,
    height: found?.height || 900,
  };
}

export async function applyFullscreenChange(enabled: boolean): Promise<{
  ok: boolean;
  fullscreen: boolean;
  note?: string;
}> {
  const bridge = getDesktopBridge();
  if (bridge?.setFullscreen) {
    const res = await bridge.setFullscreen(enabled);
    return { ok: res.ok, fullscreen: res.fullscreen };
  }

  try {
    if (enabled) {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
      return { ok: true, fullscreen: Boolean(document.fullscreenElement) };
    } else {
      if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      }
      return { ok: true, fullscreen: false };
    }
  } catch {
    return {
      ok: false,
      fullscreen: Boolean(document.fullscreenElement),
      note: 'Браузер ограничил автоматический полноэкранный режим — нажмите F11 или откройте в десктопной версии.',
    };
  }
}

export async function applyResolutionChange(settings: DisplaySettings): Promise<void> {
  const bridge = getDesktopBridge();
  const dims = resolveTargetDimensions(settings);
  if (bridge?.setWindowSize) {
    await bridge.setWindowSize(dims);
  }
}
