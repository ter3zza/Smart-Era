export const GITHUB_REPO_SLUG = 'ter3zza/Smart-Era';
export const GITHUB_REPO_URL = `https://github.com/${GITHUB_REPO_SLUG}`;
export const GITHUB_RELEASES_URL = `${GITHUB_REPO_URL}/releases`;
const GITHUB_LATEST_API = `https://api.github.com/repos/${GITHUB_REPO_SLUG}/releases/latest`;

declare const __APP_VERSION__: string | undefined;

export const APP_VERSION: string =
  typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.0.0';

export type UpdateStatusKind =
  | 'idle'
  | 'checking'
  | 'up-to-date'
  | 'available'
  | 'downloading'
  | 'downloaded'
  | 'error';

export interface UpdateState {
  status: UpdateStatusKind;
  currentVersion: string;
  latestVersion?: string;
  releaseNotes?: string;
  releaseUrl?: string;
  assetUrl?: string | null;
  assetName?: string | null;
  progress?: number;
  mode?: 'electron-updater' | 'manual-asset' | 'web';
  downloadedPath?: string;
  note?: string;
  error?: string;
  checkedAt?: number;
}

export interface SmartEraDesktopBridge {
  isElectron: boolean;
  platform: string;
  loginWithGoogleExternal?: () => Promise<{
    ok: boolean;
    idToken?: string;
    accessToken?: string;
    error?: string;
    cancelled?: boolean;
  }>;
  cancelGoogleAuthExternal?: () => Promise<{ ok: boolean }>;
  checkForUpdates?: () => Promise<Partial<UpdateState>>;
  downloadUpdate?: (
    assetUrl?: string | null,
    fileName?: string | null
  ) => Promise<{ ok: boolean; error?: string; downloadedPath?: string }>;
  installUpdate?: () => Promise<{ ok: boolean }>;
  openReleasesPage?: (url?: string) => Promise<{ ok: boolean }>;
  setFullscreen?: (enabled: boolean) => Promise<{ ok: boolean; fullscreen: boolean }>;
  setWindowSize?: (payload: {
    auto?: boolean;
    width: number;
    height: number;
  }) => Promise<{ ok: boolean; width?: number; height?: number }>;
  getWindowState?: () => Promise<{
    fullscreen: boolean;
    maximized: boolean;
    width: number;
    height: number;
  }>;
  onFullscreenChanged?: (cb: (isFullscreen: boolean) => void) => () => void;
  onUpdateStatus?: (cb: (payload: Partial<UpdateState>) => void) => () => void;
}

declare global {
  interface Window {
    smartEraDesktop?: SmartEraDesktopBridge;
  }
}

export function getDesktopBridge(): SmartEraDesktopBridge | null {
  if (typeof window !== 'undefined' && window.smartEraDesktop?.isElectron) {
    return window.smartEraDesktop;
  }
  return null;
}

export function compareSemver(a: string, b: string): number {
  const pa = a.replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  const pb = b.replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < 3; i++) {
    const diff = (pa[i] || 0) - (pb[i] || 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

export async function checkGitHubUpdate(): Promise<UpdateState> {
  const bridge = getDesktopBridge();
  if (bridge?.checkForUpdates) {
    const res = await bridge.checkForUpdates();
    return {
      status: res.status || 'up-to-date',
      currentVersion: res.currentVersion || APP_VERSION,
      latestVersion: res.latestVersion,
      releaseNotes: res.releaseNotes,
      releaseUrl: res.releaseUrl || GITHUB_RELEASES_URL,
      assetUrl: res.assetUrl,
      assetName: res.assetName,
      mode: res.mode || 'electron-updater',
      note: res.note,
      error: res.error,
      checkedAt: Date.now(),
    };
  }

  // Browser / Portable Node mode: query GitHub Releases REST API directly
  try {
    const resp = await fetch(GITHUB_LATEST_API, {
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (resp.status === 404) {
      return {
        status: 'up-to-date',
        currentVersion: APP_VERSION,
        latestVersion: APP_VERSION,
        releaseUrl: GITHUB_RELEASES_URL,
        mode: 'web',
        note: 'Релизы в репозитории ещё не опубликованы',
        checkedAt: Date.now(),
      };
    }
    if (!resp.ok) {
      throw new Error(`GitHub HTTP ${resp.status}`);
    }
    const data = await resp.json();
    const latestVersion = String(data.tag_name || data.name || '').replace(/^v/i, '');
    const assets: { name: string; browser_download_url: string }[] = Array.isArray(data.assets)
      ? data.assets
      : [];
    const preferred =
      assets.find((a) => /setup.*\.exe$/i.test(a.name)) ||
      assets.find((a) => /portable.*\.exe$/i.test(a.name)) ||
      assets.find((a) => /\.exe$/i.test(a.name)) ||
      assets.find((a) => /\.zip$/i.test(a.name));

    if (latestVersion && compareSemver(latestVersion, APP_VERSION) > 0) {
      return {
        status: 'available',
        currentVersion: APP_VERSION,
        latestVersion,
        releaseNotes: data.body || '',
        releaseUrl: data.html_url || GITHUB_RELEASES_URL,
        assetUrl: preferred?.browser_download_url || null,
        assetName: preferred?.name || null,
        mode: 'web',
        checkedAt: Date.now(),
      };
    }

    return {
      status: 'up-to-date',
      currentVersion: APP_VERSION,
      latestVersion: latestVersion || APP_VERSION,
      releaseUrl: data.html_url || GITHUB_RELEASES_URL,
      mode: 'web',
      checkedAt: Date.now(),
    };
  } catch (err) {
    return {
      status: 'error',
      currentVersion: APP_VERSION,
      releaseUrl: GITHUB_RELEASES_URL,
      mode: 'web',
      error: err instanceof Error ? err.message : 'Не удалось проверить GitHub',
      checkedAt: Date.now(),
    };
  }
}
