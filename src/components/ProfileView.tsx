import React, { useState } from 'react';
import {
  ArrowLeft,
  AtSign,
  Calendar,
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  Coins,
  Edit3,
  Flame,
  History,
  Plus,
  Sparkles,
  Trash2,
  Trophy,
} from 'lucide-react';
import { validateAvatarFile } from '../lib/avatarUpload';
import { computeLevelFromXp, MAX_USERNAME_SLOTS } from '../lib/economy';
import { formatCategoryLabel } from '../lib/elo';
import { MatchRecord, PublicProfile, UserPrivate } from '../types/smartEra';
import { AvatarCropModal } from './AvatarCropModal';
import {
  AvatarView,
  BannerArtwork,
  StyledBadge,
  StyledNickname,
  StyledTitle,
  WinStreakBadge,
} from './AvatarView';

interface ProfileViewProps {
  profile: PublicProfile;
  isOwnProfile: boolean;
  priv?: UserPrivate;
  matches: MatchRecord[];
  globalRank: number | null;
  totalPlayers: number;
  onBackFromInspect?: () => void;
  onSwitchActiveUsername?: (handle: string) => Promise<void>;
  onRenameUsername?: (oldHandle: string, newHandle: string) => Promise<void>;
  onClaimNewUsername?: (newHandle: string) => Promise<void>;
  onUpdateCustomAvatar?: (dataUrl: string) => Promise<void>;
  onGoToShop?: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  isOwnProfile,
  priv,
  matches,
  globalRank,
  totalPlayers,
  onBackFromInspect,
  onSwitchActiveUsername,
  onRenameUsername,
  onClaimNewUsername,
  onUpdateCustomAvatar,
  onGoToShop,
}) => {
  const xpProgress = computeLevelFromXp(profile.xp);
  const totalGames = profile.wins + profile.losses;
  const winRate = totalGames > 0 ? Math.round((profile.wins / totalGames) * 100) : 0;

  // Avatar upload states
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [pendingAvatarFile, setPendingAvatarFile] = useState<File | null>(null);

  // Username slot manager states (only on own profile)
  const [renamingHandle, setRenamingHandle] = useState<string | null>(null);
  const [renameInput, setRenameInput] = useState('');
  const [newSlotInput, setNewSlotInput] = useState('');
  const [slotError, setSlotError] = useState<string | null>(null);
  const [slotBusy, setSlotBusy] = useState(false);
  const [usernamesExpanded, setUsernamesExpanded] = useState(false);

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !onUpdateCustomAvatar) return;
    setAvatarError(null);
    try {
      validateAvatarFile(file);
      setPendingAvatarFile(file);
    } catch (err) {
      setAvatarError(err instanceof Error ? err.message : 'Не удалось загрузить аватар');
    }
  };

  const handleRenameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renamingHandle || !onRenameUsername) return;
    setSlotError(null);
    setSlotBusy(true);
    try {
      await onRenameUsername(renamingHandle, renameInput);
      setRenamingHandle(null);
      setRenameInput('');
    } catch (err) {
      setSlotError(err instanceof Error ? err.message : 'Ошибка переименования');
    } finally {
      setSlotBusy(false);
    }
  };

  const handleClaimSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onClaimNewUsername) return;
    setSlotError(null);
    setSlotBusy(true);
    try {
      await onClaimNewUsername(newSlotInput);
      setNewSlotInput('');
    } catch (err) {
      setSlotError(err instanceof Error ? err.message : 'Ошибка добавления юзернейма');
    } finally {
      setSlotBusy(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {pendingAvatarFile && onUpdateCustomAvatar && (
        <AvatarCropModal
          file={pendingAvatarFile}
          onCancel={() => setPendingAvatarFile(null)}
          onConfirm={async (dataUrl) => {
            setAvatarBusy(true);
            try {
              await onUpdateCustomAvatar(dataUrl);
              setPendingAvatarFile(null);
            } finally {
              setAvatarBusy(false);
            }
          }}
        />
      )}

      {!isOwnProfile && onBackFromInspect && (
        <button
          type="button"
          onClick={onBackFromInspect}
          className="inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Назад к поиску / таблице</span>
        </button>
      )}

      {/* Showcase Banner Card */}
      <div className="se-card rounded-3xl overflow-hidden">
        <BannerArtwork bannerId={profile.bannerId} className="h-36 sm:h-44 w-full" />

        <div className="px-6 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 relative z-10">
            <div className="flex items-end gap-4">
              <div className="relative rounded-full p-1 bg-[var(--surface-card)]">
                <AvatarView
                  customAvatarUrl={profile.customAvatarUrl}
                  frameId={profile.frameId}
                  size="xl"
                  displayName={profile.displayName}
                />
                {isOwnProfile && onUpdateCustomAvatar && (
                  <div className="absolute -bottom-1 -right-1 flex items-center gap-1 z-20">
                    <label
                      className={`w-8 h-8 rounded-full border border-zinc-200 dark:border-zinc-700 bg-[var(--surface-card)] shadow-md flex items-center justify-center cursor-pointer hover:scale-105 transition-transform ${
                        avatarBusy ? 'opacity-50 pointer-events-none' : ''
                      }`}
                      title="Загрузить свой аватар"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarFileChange}
                        className="hidden"
                      />
                    </label>
                    {profile.customAvatarUrl && (
                      <button
                        type="button"
                        disabled={avatarBusy}
                        onClick={() => onUpdateCustomAvatar('')}
                        className="w-7 h-7 rounded-full border border-rose-500/30 bg-[var(--surface-card)] text-rose-500 shadow-md flex items-center justify-center cursor-pointer hover:bg-rose-500/10"
                        title="Удалить фото (вернуть монограмму)"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                )}
              </div>
              <div className="pb-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-2xl font-bold tracking-tight">
                    <StyledNickname
                      name={profile.displayName}
                      nameStyleId={profile.nameStyleId}
                    />
                  </h2>
                  <StyledBadge badgeId={profile.badgeId} size="sm" />
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
                  <span className="font-mono-num rounded-md bg-zinc-500/15 px-1.5 py-0.5 text-[11px] font-bold text-zinc-700 dark:text-zinc-200">
                    ID #{profile.staticId ?? '—'}
                  </span>
                  <span className="font-mono-num text-zinc-700 dark:text-zinc-300 font-medium">
                    @{profile.activeUsername}
                  </span>
                  <span aria-hidden="true">·</span>
                  <StyledTitle titleId={profile.titleId} />
                  <span aria-hidden="true">·</span>
                  <span>Профиль {profile.trackId === 'fizmat' ? 'Физмат' : 'Химбио'}</span>
                  {globalRank && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num font-semibold text-zinc-800 dark:text-zinc-200">
                        Место #{globalRank} из {totalPlayers}
                      </span>
                    </>
                  )}
                </div>
                {avatarError && (
                  <p className="mt-1.5 text-xs text-rose-500">{avatarError}</p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pb-1">
              <WinStreakBadge streak={profile.winStreak} />
              {isOwnProfile && priv && (
                <div className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 px-3 py-1.5 text-xs font-mono-num font-semibold">
                  <Coins className="w-3.5 h-3.5 text-amber-500" />
                  <span>{priv.coins.toLocaleString('ru-RU')}</span>
                </div>
              )}
            </div>
          </div>

          {/* Level & XP progress */}
          <div className="mt-6 pt-5 border-t border-zinc-200/70 dark:border-zinc-800/80">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-medium">
                Уровень <span className="font-mono-num font-bold">{xpProgress.level}</span>
              </span>
              <span className="font-mono-num text-zinc-500 dark:text-zinc-400">
                {xpProgress.currentLevelXp} / {xpProgress.nextLevelXp} XP (всего {profile.xp})
              </span>
            </div>
            <div className="h-2 rounded-full bg-zinc-200/70 dark:bg-zinc-800 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${xpProgress.progressPct}%`,
                  backgroundColor: 'var(--accent-color)',
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Category ELO Ratings & General Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="se-card rounded-2xl p-5">
          <div className="text-xs text-zinc-500 dark:text-zinc-400">Пиковый ELO (лидерборд)</div>
          <div className="mt-2 font-mono-num text-3xl font-bold">{profile.peakElo}</div>
          <div className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Лучшая: {formatCategoryLabel(profile.peakCategory)}
          </div>
        </div>

        <div className="se-card rounded-2xl p-5">
          <div className="text-xs text-zinc-500 dark:text-zinc-400">ELO · Общее (Физмат)</div>
          <div className="mt-2 font-mono-num text-2xl font-bold">{profile.eloGeneral}</div>
          <div className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">Математика + Физика</div>
        </div>

        <div className="se-card rounded-2xl p-5">
          <div className="text-xs text-zinc-500 dark:text-zinc-400">ELO · Математика</div>
          <div className="mt-2 font-mono-num text-2xl font-bold">{profile.eloMath}</div>
          <div className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">Алгебра и Геометрия</div>
        </div>

        <div className="se-card rounded-2xl p-5">
          <div className="text-xs text-zinc-500 dark:text-zinc-400">ELO · Физика</div>
          <div className="mt-2 font-mono-num text-2xl font-bold">{profile.eloPhysics}</div>
          <div className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">Механика, ток, оптика</div>
        </div>
      </div>

      {/* Summary metrics strip */}
      <div className="se-card rounded-2xl p-5 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center sm:text-left">
        <div>
          <div className="text-xs text-zinc-500 dark:text-zinc-400">Победы / Поражения</div>
          <div className="mt-1 font-mono-num text-lg font-semibold">
            {profile.wins} / {profile.losses}
          </div>
        </div>
        <div>
          <div className="text-xs text-zinc-500 dark:text-zinc-400">Винрейт</div>
          <div className="mt-1 font-mono-num text-lg font-semibold">{winRate}%</div>
        </div>
        <div>
          <div className="text-xs text-zinc-500 dark:text-zinc-400">Макс. винстрик</div>
          <div className="mt-1 font-mono-num text-lg font-semibold">{profile.maxWinStreak}</div>
        </div>
        <div>
          <div className="text-xs text-zinc-500 dark:text-zinc-400">Изучено тем</div>
          <div className="mt-1 font-mono-num text-lg font-semibold">{profile.topicsCompleted}</div>
        </div>
      </div>

      {/* Daily Activity Streak Calendar (Own profile) */}
      {isOwnProfile && priv && (() => {
        const streakSet = new Set(priv.streakDays || []);
        const todayKey = new Date().toISOString().slice(0, 10);
        const activeToday = streakSet.has(todayKey);
        const days28 = Array.from({ length: 28 }, (_, idx) => {
          const offset = 27 - idx;
          const dt = new Date();
          dt.setUTCDate(dt.getUTCDate() - offset);
          const key = dt.toISOString().slice(0, 10);
          return {
            key,
            dayNum: dt.getUTCDate(),
            active: streakSet.has(key),
            isToday: offset === 0,
          };
        });

        return (
          <div className="se-card rounded-3xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-semibold flex items-center gap-2">
                  <Calendar className="w-4 h-4 opacity-70" />
                  <span>Календарь активности (28 дней)</span>
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Решайте хотя бы 1 задачу или сыграйте дуэль каждый день, чтобы получать бонус XP и монет за серию.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-mono-num font-semibold text-amber-600 dark:text-amber-300">
                  <Flame className="w-3.5 h-3.5" />
                  <span>Серия: {priv.currentStreak || 0} дн.</span>
                </div>
                <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 px-3 py-1.5 text-xs font-mono-num text-zinc-600 dark:text-zinc-300">
                  Рекорд: {priv.longestStreak || 0} дн.
                </div>
                <span
                  className={`rounded-xl px-2.5 py-1.5 text-[11px] font-semibold ${
                    activeToday
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                      : 'bg-zinc-500/10 text-zinc-500 dark:text-zinc-400'
                  }`}
                >
                  {activeToday ? 'Сегодня отмечено ✓' : 'Сегодня ещё не отмечено'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-2">
              {days28.map((d) => (
                <div
                  key={d.key}
                  title={`${d.key}${d.active ? ' · Активный день' : ''}`}
                  className={`h-10 rounded-xl border flex flex-col items-center justify-center text-xs font-mono-num transition-all ${
                    d.active
                      ? 'border-emerald-500/40 bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-bold'
                      : d.isToday
                        ? 'border-dashed border-zinc-400 dark:border-zinc-600 text-zinc-600 dark:text-zinc-300'
                        : 'border-zinc-200/70 dark:border-zinc-800 bg-zinc-500/5 text-zinc-400'
                  }`}
                >
                  <span>{d.dayNum}</span>
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {/* Username Slot Manager (Own profile) */}
      {isOwnProfile && priv && (
        <div className="se-card rounded-3xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-lg font-semibold flex items-center gap-2">
                <AtSign className="w-4 h-4 opacity-70" />
                <span>Мои @username слоты</span>
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Занято <span className="font-mono-num font-semibold">{priv.ownedUsernames.length}</span> из{' '}
                <span className="font-mono-num font-semibold">{priv.usernameSlotLimit}</span> (максимум {MAX_USERNAME_SLOTS}). Можно переименовать старый ник или занять новый.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {priv.ownedUsernames.length > 10 && (
                <button
                  type="button"
                  onClick={() => setUsernamesExpanded((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800/70 transition-colors cursor-pointer"
                >
                  {usernamesExpanded ? (
                    <>
                      <ChevronUp className="w-3.5 h-3.5" />
                      <span>Свернуть (@username)</span>
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-3.5 h-3.5" />
                      <span>Показать все ({priv.ownedUsernames.length})</span>
                    </>
                  )}
                </button>
              )}
              {onGoToShop && priv.usernameSlotLimit < MAX_USERNAME_SLOTS && (
                <button
                  type="button"
                  onClick={onGoToShop}
                  className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800/70 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Купить ещё слот в магазине</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {(() => {
              const allHandles = priv.ownedUsernames;
              const shouldCollapse = allHandles.length > 10 && !usernamesExpanded;
              const ordered = shouldCollapse
                ? [
                    profile.activeUsername,
                    ...allHandles.filter((h) => h !== profile.activeUsername),
                  ].slice(0, 10)
                : allHandles;
              return ordered.map((handle) => {
                const isActive = handle === profile.activeUsername;
                return (
                  <div
                    key={handle}
                    className={`flex items-center gap-2 rounded-2xl border px-3.5 py-2 text-xs ${
                      isActive
                        ? 'border-zinc-900 dark:border-zinc-100 bg-zinc-900/5 dark:bg-white/10'
                        : 'border-zinc-200 dark:border-zinc-800'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => !isActive && onSwitchActiveUsername?.(handle)}
                      className="font-mono-num font-semibold flex items-center gap-1.5 cursor-pointer"
                      title={isActive ? 'Основной активный ник' : 'Сделать основным'}
                    >
                      {isActive && <Check className="w-3.5 h-3.5 text-emerald-500" />}
                      <span>@{handle}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRenamingHandle(handle);
                        setRenameInput(handle);
                        setSlotError(null);
                      }}
                      className="p-1 text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer"
                      title="Переименовать этот слот"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              });
            })()}
          </div>

          {priv.ownedUsernames.length > 10 && !usernamesExpanded && (
            <button
              type="button"
              onClick={() => setUsernamesExpanded(true)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 cursor-pointer"
            >
              <ChevronDown className="w-3.5 h-3.5" />
              <span>Показано 10 из {priv.ownedUsernames.length} — развернуть остальные</span>
            </button>
          )}

          {renamingHandle && (
            <form onSubmit={handleRenameSubmit} className="flex flex-wrap items-center gap-2 pt-2">
              <span className="text-xs text-zinc-500">Переименовать @{renamingHandle} в:</span>
              <input
                type="text"
                value={renameInput}
                onChange={(e) => setRenameInput(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                maxLength={20}
                placeholder="новый_ник"
                className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-1.5 text-xs font-mono-num focus:outline-none"
                required
              />
              <button
                type="submit"
                disabled={slotBusy}
                className="rounded-xl px-3.5 py-1.5 text-xs font-semibold se-accent-btn cursor-pointer"
              >
                Сохранить
              </button>
              <button
                type="button"
                onClick={() => setRenamingHandle(null)}
                className="rounded-xl px-3 py-1.5 text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer"
              >
                Отмена
              </button>
            </form>
          )}

          {priv.ownedUsernames.length < priv.usernameSlotLimit && (
            <form onSubmit={handleClaimSubmit} className="flex flex-wrap items-center gap-2 pt-2">
              <input
                type="text"
                value={newSlotInput}
                onChange={(e) => setNewSlotInput(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                maxLength={20}
                placeholder="Занять новый @username"
                className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-transparent px-3.5 py-2 text-xs font-mono-num focus:outline-none w-56"
                required
              />
              <button
                type="submit"
                disabled={slotBusy}
                className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold se-accent-btn cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Занять слот</span>
              </button>
            </form>
          )}

          {slotError && (
            <p className="text-xs text-rose-600 dark:text-rose-400">{slotError}</p>
          )}
        </div>
      )}

      {/* Match History */}
      <div className="se-card rounded-3xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-lg font-semibold flex items-center gap-2">
            <History className="w-4 h-4 opacity-70" />
            <span>История последних матчей</span>
          </h3>
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            Всего записей: <span className="font-mono-num">{matches.length}</span>
          </span>
        </div>

        {matches.length === 0 ? (
          <div className="py-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
            <Trophy className="w-8 h-8 mx-auto mb-2 opacity-40" />
            Пока нет сыгранных матчей. Запустите «Блиц» или «Полный матч» во вкладке Соревнования!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-zinc-200/70 dark:border-zinc-800 text-xs text-zinc-500 dark:text-zinc-400">
                  <th className="py-2.5 pr-4 font-medium">Режим / Категория</th>
                  <th className="py-2.5 pr-4 font-medium">Соперник</th>
                  <th className="py-2.5 pr-4 font-medium text-right">Счёт</th>
                  <th className="py-2.5 pr-4 font-medium text-right">Точность</th>
                  <th className="py-2.5 pr-4 font-medium text-right">Δ ELO</th>
                  <th className="py-2.5 font-medium text-right">Дата</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200/50 dark:divide-zinc-800/60">
                {matches.map((m) => {
                  const isFriendlyMatch =
                    m.eloDelta === 0 && Boolean(m.breakdown?.summary?.includes('без учёта ELO'));
                  return (
                    <tr key={m.id} className="hover:bg-zinc-500/5 transition-colors">
                      <td className="py-3 pr-4">
                        <div className="font-medium">
                          {m.mode === 'blitz' ? 'Блиц' : 'Полный матч'} ·{' '}
                          {formatCategoryLabel(m.category)}
                        </div>
                        <div className="text-xs text-zinc-500 dark:text-zinc-400 truncate max-w-xs">
                          {m.breakdown?.summary}
                        </div>
                      </td>
                      <td className="py-3 pr-4">
                        <div className="font-medium">{m.opponentName}</div>
                        <div className="text-xs font-mono-num text-zinc-500 dark:text-zinc-400">
                          @{m.opponentUsername} · {m.opponentElo} ELO
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-right font-mono-num font-semibold">
                        <span className={m.won ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                          {m.won ? 'Победа' : 'Поражение'}
                        </span>{' '}
                        ({m.playerScore}:{m.opponentScore})
                      </td>
                      <td className="py-3 pr-4 text-right font-mono-num">
                        {Math.round(m.accuracy)}%
                      </td>
                      <td className="py-3 pr-4 text-right font-mono-num font-semibold">
                        {isFriendlyMatch ? (
                          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                            Без ELO
                          </span>
                        ) : (
                          <>
                            <span className={m.eloDelta >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                              {m.eloDelta >= 0 ? `+${m.eloDelta}` : m.eloDelta}
                            </span>{' '}
                            <span className="text-xs text-zinc-400">({m.eloAfter})</span>
                          </>
                        )}
                      </td>
                      <td className="py-3 text-right text-xs font-mono-num text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
                        {new Date(m.createdAtMs).toLocaleDateString('ru-RU', {
                          day: '2-digit',
                          month: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
