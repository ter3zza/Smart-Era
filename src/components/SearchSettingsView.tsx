import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowUpCircle,
  CheckCircle2,
  Download,
  ExternalLink,
  Layers,
  Maximize2,
  Minimize2,
  Monitor,
  Moon,
  Palette,
  RefreshCw,
  Search,
  Sparkles,
  Sun,
  Trash2,
  Upload,
  UserCheck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { validateAvatarFile } from '../lib/avatarUpload';
import {
  DisplaySettings,
  RESOLUTION_PRESETS,
  ResolutionPreset,
} from '../lib/displaySettings';
import { formatCategoryLabel } from '../lib/elo';
import {
  getDesktopBridge,
  GITHUB_RELEASES_URL,
  GITHUB_REPO_SLUG,
  GITHUB_REPO_URL,
  UpdateState,
} from '../lib/updater';
import { TRACKS } from '../data/curriculum';
import { AppSettings, PublicProfile, ThemeMode, TrackId } from '../types/smartEra';
import { AvatarCropModal } from './AvatarCropModal';
import {
  AvatarView,
  DISCORD_INVITE_URL,
  DiscordIcon,
  StyledNickname,
  WinStreakBadge,
} from './AvatarView';

interface SearchViewProps {
  profiles: PublicProfile[];
  onInspectProfile: (profile: PublicProfile) => void;
}

export const SearchView: React.FC<SearchViewProps> = ({ profiles, onInspectProfile }) => {
  const [queryStr, setQueryStr] = useState('');

  const results = useMemo(() => {
    const cleanProfiles = profiles.filter((p) => !p.isDemoBot);
    const raw = queryStr.trim().toLowerCase();
    const q = raw.replace(/^@/, '');
    const idMatch = raw.match(/^(?:id\s*[:#]?\s*|#)(\d+)$/i) || raw.match(/^(\d+)$/);
    const numericId = idMatch ? Number(idMatch[1]) : null;
    const digitsOnly = idMatch ? idMatch[1] : null;

    const list = !raw
      ? cleanProfiles.slice(0, 24)
      : cleanProfiles.filter((p) => {
          const idHit =
            numericId !== null &&
            typeof p.staticId === 'number' &&
            (p.staticId === numericId || String(p.staticId).includes(digitsOnly!));
          const textHit =
            p.activeUsername.toLowerCase().includes(q) ||
            p.ownedUsernames.some((h) => h.toLowerCase().includes(q)) ||
            p.displayName.toLowerCase().includes(raw);
          return idHit || textHit;
        });

    return [...list]
      .sort((a, b) => {
        if (numericId !== null) {
          const aExact = a.staticId === numericId ? 1 : 0;
          const bExact = b.staticId === numericId ? 1 : 0;
          if (aExact !== bExact) return bExact - aExact;
        }
        return b.peakElo - a.peakElo;
      })
      .slice(0, 30);
  }, [profiles, queryStr]);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight">Поиск игроков</h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Найдите участника по статическому ID (#1, #2...), @username или отображаемому нику.
        </p>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={queryStr}
          onChange={(e) => setQueryStr(e.target.value)}
          placeholder="Введите ID (#1), @username или ник..."
          className="w-full se-card rounded-2xl pl-11 pr-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-400/40"
        />
      </div>

      {results.length === 0 ? (
        <div className="se-card rounded-2xl p-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
          {queryStr.trim()
            ? `Игроки по запросу «${queryStr}» не найдены.`
            : 'Пока нет зарегистрированных игроков для отображения.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {results.map((p) => (
            <button
              key={p.uid}
              type="button"
              onClick={() => onInspectProfile(p)}
              className="text-left se-card rounded-2xl p-4 flex items-center justify-between gap-3 hover:-translate-y-0.5 transition-all cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <AvatarView
                  customAvatarUrl={p.customAvatarUrl}
                  frameId={p.frameId}
                  size="md"
                  displayName={p.displayName}
                />
                <div className="min-w-0">
                  <div className="font-semibold text-sm flex items-center gap-1.5 truncate">
                    <StyledNickname name={p.displayName} nameStyleId={p.nameStyleId} className="truncate" />
                    <span className="text-[11px] font-mono-num font-bold rounded-md bg-zinc-500/15 px-1.5 py-0.5 shrink-0">
                      #{p.staticId ?? '—'}
                    </span>
                  </div>
                  <div className="text-xs font-mono-num text-zinc-500 dark:text-zinc-400 truncate">
                    @{p.activeUsername}
                  </div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                    Пик: {p.peakElo} ({formatCategoryLabel(p.peakCategory)})
                  </div>
                </div>
              </div>
              <WinStreakBadge streak={p.winStreak} compact />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

interface SettingsViewProps {
  settings: AppSettings;
  displayName: string;
  trackId: TrackId;
  customAvatarUrl?: string;
  frameId?: string;
  email: string;
  staticId?: number;
  onUpdateSettings: (next: AppSettings) => Promise<void>;
  onUpdateDisplayName: (name: string) => Promise<void>;
  onUpdateTrack: (trackId: TrackId) => Promise<void>;
  onUpdateCustomAvatar: (dataUrl: string) => Promise<void>;
  onSignOut: () => Promise<void>;
  updateState: UpdateState;
  onCheckUpdates: () => Promise<void>;
  onDownloadUpdate: () => Promise<void>;
  onInstallUpdate: () => Promise<void>;
  displaySettings: DisplaySettings;
  displayNote: string | null;
  onChangeDisplaySettings: (
    next: DisplaySettings,
    changeType: 'fullscreen' | 'resolution' | 'scale'
  ) => Promise<void>;
}

const ACCENT_PRESETS = [
  { name: 'Графит / Моно', hex: '#18181b' },
  { name: 'Океан Синий', hex: '#0A84FF' },
  { name: 'Изумруд', hex: '#10B981' },
  { name: 'Индиго', hex: '#6366F1' },
  { name: 'Аметист', hex: '#A855F7' },
  { name: 'Коралл', hex: '#F43F5E' },
  { name: 'Янтарь', hex: '#F59E0B' },
];

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  displayName,
  trackId,
  customAvatarUrl,
  frameId = 'frame_none',
  email,
  staticId,
  onUpdateSettings,
  onUpdateDisplayName,
  onUpdateTrack,
  onUpdateCustomAvatar,
  onSignOut,
  updateState,
  onCheckUpdates,
  onDownloadUpdate,
  onInstallUpdate,
  displaySettings,
  displayNote,
  onChangeDisplaySettings,
}) => {
  const [nameInput, setNameInput] = useState(displayName);
  const [savedToast, setSavedToast] = useState(false);
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [avatarMsg, setAvatarMsg] = useState<string | null>(null);
  const [pendingAvatarFile, setPendingAvatarFile] = useState<File | null>(null);
  const [customWInput, setCustomWInput] = useState(String(displaySettings.customWidth));
  const [customHInput, setCustomHInput] = useState(String(displaySettings.customHeight));

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    await onUpdateDisplayName(nameInput.trim());
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setAvatarMsg(null);
    try {
      validateAvatarFile(file);
      setPendingAvatarFile(file);
    } catch (err) {
      setAvatarMsg(err instanceof Error ? err.message : 'Ошибка загрузки файла');
    }
  };

  const handleApplyCustomResolution = async (e: React.FormEvent) => {
    e.preventDefault();
    const w = Math.max(800, Math.min(3840, parseInt(customWInput, 10) || 1440));
    const h = Math.max(600, Math.min(2160, parseInt(customHInput, 10) || 900));
    setCustomWInput(String(w));
    setCustomHInput(String(h));
    await onChangeDisplaySettings(
      {
        ...displaySettings,
        resolutionPreset: 'custom',
        customWidth: w,
        customHeight: h,
      },
      'resolution'
    );
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {pendingAvatarFile && (
        <AvatarCropModal
          file={pendingAvatarFile}
          onCancel={() => setPendingAvatarFile(null)}
          onConfirm={async (dataUrl) => {
            setAvatarBusy(true);
            try {
              await onUpdateCustomAvatar(dataUrl);
              setPendingAvatarFile(null);
              setAvatarMsg('Аватар обновлён');
            } finally {
              setAvatarBusy(false);
            }
          }}
        />
      )}

      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight">Настройки</h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Тема оформления, экран и разрешение, персональные цвета, звук и обновления.
        </p>
      </div>

      {/* Theme Mode & Glassmorphism */}
      <div className="se-card rounded-3xl p-6 space-y-5">
        <div>
          <h3 className="font-display text-base font-semibold">Тема оформления</h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Чистая белая, глубокая тёмная или системная палитра в современном минималистичном стиле.
          </p>
          <div className="grid grid-cols-3 gap-3 mt-3">
            {(
              [
                { id: 'light', label: 'Белая', icon: Sun },
                { id: 'dark', label: 'Чёрная', icon: Moon },
                { id: 'system', label: 'Системная', icon: Layers },
              ] as { id: ThemeMode; label: string; icon: React.ComponentType<{ className?: string }> }[]
            ).map((opt) => {
              const Icon = opt.icon;
              const active = settings.themeMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateSettings({ ...settings, themeMode: opt.id })}
                  className={`flex items-center justify-center gap-2 rounded-2xl border py-3 px-4 text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'se-accent-btn border-transparent'
                      : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800/70'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Glass Toggle */}
        <div className="pt-4 border-t border-zinc-200/70 dark:border-zinc-800/80 flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold flex items-center gap-2">
              <Sparkles className="w-4 h-4 opacity-75" />
              <span>Стеклянный режим (Glass)</span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Полупрозрачные матовые карточки с размытием фона поверх выбранной темы.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onUpdateSettings({ ...settings, glassEnabled: !settings.glassEnabled })
            }
            className={`w-12 h-7 rounded-full transition-colors p-1 cursor-pointer ${
              settings.glassEnabled ? 'bg-emerald-500' : 'bg-zinc-300 dark:bg-zinc-700'
            }`}
            aria-label="Переключить стеклянный режим"
          >
            <div
              className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                settings.glassEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Custom Colors */}
        <div className="pt-4 border-t border-zinc-200/70 dark:border-zinc-800/80 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold flex items-center gap-2">
                <Palette className="w-4 h-4 opacity-75" />
                <span>Свой акцентный цвет</span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Меняет цвет кнопок, активных вкладок и прогресса по всему приложению.
              </p>
            </div>
            <label className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 dark:border-zinc-800 px-3 py-1.5 text-xs font-mono-num cursor-pointer">
              <input
                type="color"
                value={settings.customAccent}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, customAccent: e.target.value })
                }
                className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent p-0"
              />
              <span>{settings.customAccent.toUpperCase()}</span>
            </label>
          </div>

          <div className="flex flex-wrap gap-2">
            {ACCENT_PRESETS.map((preset) => (
              <button
                key={preset.hex}
                type="button"
                onClick={() => onUpdateSettings({ ...settings, customAccent: preset.hex })}
                className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs transition-all cursor-pointer ${
                  settings.customAccent.toLowerCase() === preset.hex.toLowerCase()
                    ? 'border-zinc-900 dark:border-zinc-100 font-semibold'
                    : 'border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400'
                }`}
              >
                <span
                  className="w-3 h-3 rounded-full border border-black/15"
                  style={{ backgroundColor: preset.hex }}
                />
                <span>{preset.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Sound Effects */}
        <div className="pt-4 border-t border-zinc-200/70 dark:border-zinc-800/80 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            {settings.soundEnabled ? (
              <Volume2 className="w-4 h-4 opacity-75" />
            ) : (
              <VolumeX className="w-4 h-4 opacity-75" />
            )}
            <div>
              <div className="text-sm font-semibold">Звуковые эффекты</div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Таймеры, ответы, оповещение о 2x ускорении и награды.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              onUpdateSettings({ ...settings, soundEnabled: !settings.soundEnabled })
            }
            className={`w-12 h-7 rounded-full transition-colors p-1 cursor-pointer ${
              settings.soundEnabled ? 'bg-emerald-500' : 'bg-zinc-300 dark:bg-zinc-700'
            }`}
            aria-label="Переключить звук"
          >
            <div
              className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                settings.soundEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Screen, Fullscreen & Resolution Controls */}
      <div className="se-card rounded-3xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-semibold flex items-center gap-2">
              <Monitor className="w-4 h-4 opacity-75" />
              <span>Экран, полноэкранный режим и разрешение</span>
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              {getDesktopBridge()
                ? 'Управляет размером окна и полноэкранным режимом десктопного приложения Smart Era.'
                : 'Полноэкранный режим, масштаб и область просмотра (в десктоп-версии меняет размер окна).'}
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              onChangeDisplaySettings(
                { ...displaySettings, fullscreen: !displaySettings.fullscreen },
                'fullscreen'
              )
            }
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold transition-all cursor-pointer ${
              displaySettings.fullscreen
                ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                : 'se-accent-btn'
            }`}
          >
            {displaySettings.fullscreen ? (
              <>
                <Minimize2 className="w-4 h-4" />
                <span>Выйти из полноэкранного режима</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-4 h-4" />
                <span>Полноэкранный режим</span>
              </>
            )}
          </button>
        </div>

        {displayNote && (
          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-600 dark:text-amber-300">
            {displayNote}
          </div>
        )}

        <div className="pt-4 border-t border-zinc-200/70 dark:border-zinc-800/80 space-y-3">
          <div className="text-xs font-semibold text-zinc-600 dark:text-zinc-300">
            Разрешение окна / области отображения
          </div>
          <div className="flex flex-wrap gap-2">
            {RESOLUTION_PRESETS.map((preset) => {
              const active = displaySettings.resolutionPreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    const next: DisplaySettings = {
                      ...displaySettings,
                      resolutionPreset: preset.id as ResolutionPreset,
                      ...(preset.width && preset.height
                        ? { customWidth: preset.width, customHeight: preset.height }
                        : {}),
                    };
                    if (preset.width && preset.height) {
                      setCustomWInput(String(preset.width));
                      setCustomHInput(String(preset.height));
                    }
                    onChangeDisplaySettings(next, 'resolution');
                  }}
                  className={`rounded-xl border px-3 py-2 text-xs font-mono-num transition-all cursor-pointer ${
                    active
                      ? 'se-accent-btn border-transparent font-semibold'
                      : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-500/10'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <form onSubmit={handleApplyCustomResolution} className="flex flex-wrap items-center gap-2.5 pt-1">
            <span className="text-xs text-zinc-500 dark:text-zinc-400">Своё разрешение:</span>
            <input
              type="number"
              min={800}
              max={3840}
              value={customWInput}
              onChange={(e) => setCustomWInput(e.target.value)}
              className="w-24 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-1.5 text-xs font-mono-num focus:outline-none"
              aria-label="Ширина в пикселях"
            />
            <span className="text-xs text-zinc-400">×</span>
            <input
              type="number"
              min={600}
              max={2160}
              value={customHInput}
              onChange={(e) => setCustomHInput(e.target.value)}
              className="w-24 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-1.5 text-xs font-mono-num focus:outline-none"
              aria-label="Высота в пикселях"
            />
            <button
              type="submit"
              className="rounded-xl border border-zinc-200 dark:border-zinc-800 px-3.5 py-1.5 text-xs font-semibold hover:bg-zinc-500/10 cursor-pointer"
            >
              Применить
            </button>
          </form>
        </div>

        <div className="pt-4 border-t border-zinc-200/70 dark:border-zinc-800/80 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-semibold">Масштаб интерфейса</div>
            <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Пропорционально регулирует размер шрифта, кнопок и карточек.
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[85, 95, 100, 110, 120].map((scale) => (
              <button
                key={scale}
                type="button"
                onClick={() =>
                  onChangeDisplaySettings({ ...displaySettings, uiScale: scale }, 'scale')
                }
                className={`rounded-xl border px-3 py-1.5 text-xs font-mono-num transition-all cursor-pointer ${
                  displaySettings.uiScale === scale
                    ? 'se-accent-btn border-transparent font-semibold'
                    : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-500/10'
                }`}
              >
                {scale}%
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Profile Management */}
      <div className="se-card rounded-3xl p-6 space-y-5">
        <h3 className="font-display text-base font-semibold">Управление аккаунтом</h3>

        <div className="flex flex-wrap items-center gap-4 pb-4 border-b border-zinc-200/70 dark:border-zinc-800/80">
          <AvatarView
            customAvatarUrl={customAvatarUrl}
            frameId={frameId}
            size="lg"
            displayName={displayName}
          />
          <div className="flex-1 min-w-[200px] space-y-1.5">
            <div className="text-sm font-semibold">Свой аватар профиля</div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Загрузите любое изображение (автоматически обрежется в квадрат и сожмётся).
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <label
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold se-accent-btn cursor-pointer ${
                  avatarBusy ? 'opacity-50 pointer-events-none' : ''
                }`}
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{avatarBusy ? 'Загрузка...' : 'Загрузить фото'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </label>
              {customAvatarUrl && (
                <button
                  type="button"
                  disabled={avatarBusy}
                  onClick={async () => {
                    await onUpdateCustomAvatar('');
                    setAvatarMsg('Фото удалено');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 px-3 py-2 text-xs text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Удалить фото</span>
                </button>
              )}
              {avatarMsg && (
                <span className="text-xs text-emerald-600 dark:text-emerald-400">{avatarMsg}</span>
              )}
            </div>
          </div>
        </div>

        <form onSubmit={handleSaveName} className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            maxLength={40}
            className="flex-1 min-w-[200px] rounded-xl border border-zinc-200 dark:border-zinc-800 bg-transparent px-4 py-2.5 text-sm focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-xl px-5 py-2.5 text-xs font-semibold se-accent-btn cursor-pointer"
          >
            Сохранить имя
          </button>
          {savedToast && (
            <span className="inline-flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" /> Сохранено
            </span>
          )}
        </form>

        {/* Active Track Switcher */}
        <div className="pt-4 border-t border-zinc-200/70 dark:border-zinc-800/80 space-y-2.5">
          <div>
            <div className="text-sm font-semibold">Учебный профиль</div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Основной профиль по умолчанию в разделе «Обучение и практика» и отображаемый профиль в анкете.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {TRACKS.map((tr) => {
              const active = trackId === tr.id;
              return (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() => onUpdateTrack(tr.id)}
                  className={`text-left rounded-2xl border p-3.5 transition-all cursor-pointer ${
                    active
                      ? 'border-zinc-900 dark:border-zinc-100 bg-zinc-900/5 dark:bg-white/10'
                      : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-500/10'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span>{tr.name}</span>
                    {active && (
                      <span className="text-emerald-600 dark:text-emerald-400">Активен ✓</span>
                    )}
                  </div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
                    {tr.subtitle}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-3 border-t border-zinc-200/70 dark:border-zinc-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="text-zinc-500 dark:text-zinc-400 flex items-center gap-2">
            <UserCheck className="w-4 h-4" />
            <span>
              Аккаунт: <strong>Google Auth · Firebase Cloud</strong> ({email}) ·{' '}
              <span className="font-mono-num font-semibold">ID #{staticId ?? '—'}</span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onSignOut}
              className="rounded-xl border border-rose-500/30 text-rose-600 dark:text-rose-400 px-3.5 py-2 font-medium hover:bg-rose-500/10 cursor-pointer"
            >
              Выйти
            </button>
          </div>
        </div>
      </div>

      {/* GitHub Auto-Updater */}
      <div className="se-card rounded-3xl p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display text-base font-semibold">
                Обновления Smart Era (GitHub)
              </h3>
              <span className="rounded-lg bg-zinc-500/10 px-2 py-0.5 text-[11px] font-mono-num font-semibold">
                v{updateState.currentVersion}
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              Автоматическая проверка новых версий в репозитории{' '}
              <a
                href={GITHUB_REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono-num underline underline-offset-2 hover:text-zinc-900 dark:hover:text-zinc-100"
              >
                {GITHUB_REPO_SLUG}
              </a>
              .
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={DISCORD_INVITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-semibold bg-[#5865F2] hover:bg-[#4752C4] text-white transition-colors"
            >
              <DiscordIcon className="w-3.5 h-3.5" />
              <span>Наш Discord</span>
            </a>

            <button
              type="button"
              disabled={updateState.status === 'checking' || updateState.status === 'downloading'}
              onClick={onCheckUpdates}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 px-3.5 py-2 text-xs font-semibold hover:bg-zinc-500/10 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${updateState.status === 'checking' ? 'animate-spin' : ''}`}
              />
              <span>
                {updateState.status === 'checking' ? 'Проверка...' : 'Проверить обновления'}
              </span>
            </button>

            <a
              href={updateState.releaseUrl || GITHUB_RELEASES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 px-3.5 py-2 text-xs font-medium hover:bg-zinc-500/10"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Релизы</span>
            </a>
          </div>
        </div>

        {/* Live Update Status Box */}
        <div className="rounded-2xl border border-zinc-200/70 dark:border-zinc-800 bg-zinc-500/5 p-4 space-y-3">
          {updateState.status === 'idle' && (
            <div className="text-xs text-zinc-500 dark:text-zinc-400">
              Проверка обновлений с GitHub выполняется автоматически при запуске приложения.
            </div>
          )}

          {updateState.status === 'checking' && (
            <div className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-300">
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Проверяем последний релиз на GitHub...</span>
            </div>
          )}

          {updateState.status === 'up-to-date' && (
            <div className="flex items-start gap-2 text-xs text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold">
                  Установлена актуальная версия (v{updateState.latestVersion || updateState.currentVersion})
                </div>
                {updateState.note && (
                  <div className="text-zinc-500 dark:text-zinc-400 mt-0.5">{updateState.note}</div>
                )}
              </div>
            </div>
          )}

          {updateState.status === 'available' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  <ArrowUpCircle className="w-4 h-4" />
                  <span>
                    Доступна новая версия v{updateState.latestVersion}
                    {updateState.assetName ? ` (${updateState.assetName})` : ''}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onDownloadUpdate}
                  className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold se-accent-btn cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Скачать обновление</span>
                </button>
              </div>
              {updateState.releaseNotes && (
                <div className="rounded-xl bg-zinc-950/5 dark:bg-white/5 p-3 text-[11px] text-zinc-600 dark:text-zinc-300 whitespace-pre-wrap max-h-32 overflow-y-auto">
                  {updateState.releaseNotes}
                </div>
              )}
            </div>
          )}

          {updateState.status === 'downloading' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span>Скачивание обновления...</span>
                <span className="font-mono-num">{updateState.progress ?? 0}%</span>
              </div>
              <div className="h-2 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                <div
                  className="h-full bg-emerald-500 transition-all duration-200"
                  style={{ width: `${Math.min(100, Math.max(4, updateState.progress ?? 0))}%` }}
                />
              </div>
            </div>
          )}

          {updateState.status === 'downloaded' && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs space-y-0.5">
                <div className="font-semibold text-emerald-600 dark:text-emerald-400">
                  Обновление скачано и готово к установке
                </div>
                {updateState.downloadedPath && (
                  <div className="text-[11px] font-mono-num text-zinc-500 dark:text-zinc-400 break-all">
                    {updateState.downloadedPath}
                  </div>
                )}
              </div>
              {getDesktopBridge() && (
                <button
                  type="button"
                  onClick={onInstallUpdate}
                  className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-500 cursor-pointer"
                >
                  <ArrowUpCircle className="w-3.5 h-3.5" />
                  <span>Установить и перезапустить</span>
                </button>
              )}
            </div>
          )}

          {updateState.status === 'error' && (
            <div className="flex items-start gap-2 text-xs text-rose-500">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>Ошибка проверки обновлений: {updateState.error || 'Неизвестная ошибка'}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
