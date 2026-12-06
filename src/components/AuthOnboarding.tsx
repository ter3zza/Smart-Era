import React, { useEffect, useState } from 'react';
import { Check, Loader2, ShieldCheck, X } from 'lucide-react';
import { TRACKS } from '../data/curriculum';
import { validateUsernameHandle } from '../lib/economy';
import { isUsernameAvailable } from '../lib/store';
import { TrackId } from '../types/smartEra';
import { DISCORD_INVITE_URL, DiscordIcon } from './AvatarView';

interface AuthScreenProps {
  onGoogleLogin: () => Promise<void>;
  onCancelLogin?: () => void;
  authLoading: boolean;
  authError: string | null;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  onGoogleLogin,
  onCancelLogin,
  authLoading,
  authError,
}) => {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--surface-canvas)] text-zinc-900 dark:text-zinc-100">
      <div className="w-full max-w-md se-card rounded-3xl p-8 shadow-xl">
        <div className="flex flex-col items-center text-center">
          <img
            src={`${import.meta.env.BASE_URL}assets/aistudio/icon_537f3e3e.png`}
            alt="Smart Era"
            referrerPolicy="no-referrer"
            className="w-16 h-16 object-contain mb-4 drop-shadow-md"
          />
          <h1 className="font-display text-2xl font-bold tracking-tight">Smart Era</h1>
          <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">
            Учебная и рейтинговая платформа 8–11 классов. Теория с формулами, задачи и ELO-дуэли по физике и математике.
          </p>
        </div>

        {authError && (
          <div className="mt-5 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-600 dark:text-rose-300 leading-relaxed">
            {authError}
          </div>
        )}

        <div className="mt-7 space-y-2.5">
          <button
            type="button"
            onClick={onGoogleLogin}
            disabled={authLoading}
            className="w-full flex items-center justify-center gap-3 rounded-2xl px-5 py-3.5 text-sm font-semibold se-accent-btn transition-all disabled:opacity-60 cursor-pointer"
          >
            {authLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27c3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10c5.35 0 9.25-3.67 9.25-9.09c0-1.15-.15-1.81-.15-1.81Z"
                />
              </svg>
            )}
            <span>{authLoading ? 'Ожидаем вход в браузере...' : 'Войти через Google'}</span>
          </button>

          {authLoading && onCancelLogin && (
            <button
              type="button"
              onClick={onCancelLogin}
              className="w-full rounded-2xl border border-zinc-200 dark:border-zinc-800 px-4 py-2 text-xs text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors cursor-pointer"
            >
              Отменить ожидание браузера
            </button>
          )}
        </div>

        <div className="mt-6 pt-5 border-t border-zinc-200/70 dark:border-zinc-800/80 space-y-3">
          <div className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center justify-center gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Личный ID (#1, #2...), стартовый ELO 1000 · Физмат</span>
          </div>
          <a
            href={DISCORD_INVITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold bg-[#5865F2] hover:bg-[#4752C4] text-white transition-colors"
          >
            <DiscordIcon className="w-4 h-4 shrink-0" />
            <span>Наш Discord</span>
          </a>
        </div>
      </div>
    </div>
  );
};

interface OnboardingScreenProps {
  email: string;
  onSubmit: (data: { username: string; displayName: string; trackId: TrackId }) => Promise<void>;
  onCancelSignOut: () => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  email,
  onSubmit,
  onCancelSignOut,
}) => {
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [trackId, setTrackId] = useState<TrackId>('fizmat');
  const [checking, setChecking] = useState(false);
  const [availState, setAvailState] = useState<{ checked: boolean; ok: boolean; msg?: string }>({
    checked: false,
    ok: false,
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    const clean = username.trim().toLowerCase();
    if (!clean) {
      setAvailState({ checked: false, ok: false });
      return;
    }
    const localCheck = validateUsernameHandle(clean);
    if (!localCheck.valid) {
      setAvailState({ checked: true, ok: false, msg: localCheck.error });
      return;
    }
    let active = true;
    setChecking(true);
    const timer = setTimeout(async () => {
      try {
        const res = await isUsernameAvailable(clean);
        if (active) {
          setAvailState({ checked: true, ok: res.available, msg: res.reason });
        }
      } catch {
        if (active) {
          setAvailState({ checked: true, ok: false, msg: 'Ошибка проверки доступности' });
        }
      } finally {
        if (active) setChecking(false);
      }
    }, 320);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [username]);

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!availState.ok || !displayName.trim()) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      await onSubmit({
        username: username.trim().toLowerCase(),
        displayName: displayName.trim(),
        trackId,
      });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Не удалось создать профиль');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--surface-canvas)] text-zinc-900 dark:text-zinc-100">
      <form
        onSubmit={handleConfirm}
        className="w-full max-w-lg se-card rounded-3xl p-8 shadow-xl space-y-6"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src={`${import.meta.env.BASE_URL}assets/aistudio/icon_537f3e3e.png`}
              alt="Smart Era"
              referrerPolicy="no-referrer"
              className="w-10 h-10 object-contain shrink-0"
            />
            <div>
              <h1 className="font-display text-xl font-bold">Создание профиля Smart Era</h1>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">{email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancelSignOut}
            className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer"
          >
            Выйти
          </button>
        </div>

        {/* Mandatory Unique @username */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Уникальный @username <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 font-mono-num text-sm text-zinc-400">
              @
            </span>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
              maxLength={20}
              placeholder="euler_pro"
              className="w-full rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-transparent pl-9 pr-10 py-3 text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-zinc-400/40"
              required
            />
            <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
              {checking && <Loader2 className="w-4 h-4 animate-spin text-zinc-400" />}
              {!checking && availState.checked && availState.ok && (
                <Check className="w-4 h-4 text-emerald-500" />
              )}
              {!checking && availState.checked && !availState.ok && (
                <X className="w-4 h-4 text-rose-500" />
              )}
            </div>
          </div>
          <p
            className={`mt-1.5 text-xs ${
              availState.checked
                ? availState.ok
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-rose-600 dark:text-rose-400'
                : 'text-zinc-500 dark:text-zinc-400'
            }`}
          >
            {availState.checked
              ? availState.ok
                ? `Отлично! @${username.trim().toLowerCase()} свободен.`
                : availState.msg
              : 'От 3 до 20 символов: латиница a-z, цифры и _'}
          </p>
        </div>

        {/* Mandatory Display Nickname (any language) */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Отображаемый ник (на любом языке) <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            maxLength={40}
            placeholder="Например, Гигачад / NeonFox / 暁"
            className="w-full rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-transparent px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-400/40"
            required
          />
          <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
            После регистрации вам автоматически присвоится постоянный статический ID (#1, #2, #3...).
          </p>
        </div>

        {/* Starting Track */}
        <div>
          <label className="block text-sm font-medium mb-2">Профиль обучения</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {TRACKS.map((t) => (
              <button
                key={t.id}
                type="button"
                disabled={!t.available}
                onClick={() => t.available && setTrackId(t.id)}
                className={`text-left rounded-2xl border p-4 transition-all ${
                  !t.available
                    ? 'opacity-50 cursor-not-allowed border-zinc-200 dark:border-zinc-800'
                    : trackId === t.id
                      ? 'border-zinc-900 dark:border-zinc-100 bg-zinc-900/5 dark:bg-white/10 cursor-pointer'
                      : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 cursor-pointer'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display font-semibold text-sm">{t.name}</span>
                  {!t.available && (
                    <span className="text-[11px] text-zinc-500">Скоро</span>
                  )}
                </div>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{t.subtitle}</p>
              </button>
            ))}
          </div>
        </div>

        {submitError && (
          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-600 dark:text-rose-300">
            {submitError}
          </div>
        )}

        <button
          type="submit"
          disabled={!availState.ok || checking || submitting || !displayName.trim()}
          className="w-full rounded-2xl py-3.5 px-6 text-sm font-semibold se-accent-btn transition-all disabled:opacity-45 cursor-pointer"
        >
          {submitting ? 'Создание аккаунта и выдача ID...' : 'Получить ID, занять @username и войти'}
        </button>
      </form>
    </div>
  );
};
