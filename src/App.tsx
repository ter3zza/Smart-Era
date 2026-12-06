import React, { Component, ErrorInfo, ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpCircle,
  BookMarked,
  BookOpen,
  Coins,
  Download,
  Menu,
  RefreshCw,
  Search,
  Settings,
  ShoppingBag,
  Swords,
  Trophy,
  User,
  X,
} from 'lucide-react';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithCredential,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { ArenaView } from './components/ArenaView';
import { AuthScreen, OnboardingScreen } from './components/AuthOnboarding';
import {
  AvatarView,
  DISCORD_INVITE_URL,
  DiscordIcon,
  StyledNickname,
  WinStreakBadge,
} from './components/AvatarView';
import { FormulaReferenceModal } from './components/FormulaReferenceModal';
import { LeaderboardView } from './components/LeaderboardView';
import { LearningView } from './components/LearningView';
import { ProfileView } from './components/ProfileView';
import { SearchView, SettingsView } from './components/SearchSettingsView';
import { ShopQuestsView } from './components/ShopQuestsView';
import {
  applyFullscreenChange,
  applyResolutionChange,
  DisplaySettings,
  loadDisplaySettings,
  resolveTargetDimensions,
  saveDisplaySettings,
} from './lib/displaySettings';
import { auth, googleProvider, testFirestoreConnection } from './lib/firebase';
import { getSeasonRewardForRank } from './lib/seasons';
import { soundEngine } from './lib/sound';
import {
  APP_VERSION,
  checkGitHubUpdate,
  getDesktopBridge,
  GITHUB_RELEASES_URL,
  UpdateState,
} from './lib/updater';
import {
  buyShopItem,
  buyUsernameSlot,
  claimNewUsernameSlotHandle,
  claimQuestReward,
  claimSeasonReward,
  createNewAccount,
  DEFAULT_SETTINGS,
  equipCustomization,
  fetchAllPublicProfiles,
  fetchCloudAccount,
  fetchPlayerMatches,
  fetchSeasonResults,
  normalizeDailyQuests,
  persistLearningProgress,
  persistSettings,
  recordCompletedMatch,
  removeMistakeItem,
  renameOwnedUsername,
  saveMistakeItem,
  sealPreviousSeasonIfDue,
  switchActiveUsername,
  toggleFavoriteItem,
} from './lib/store';
import {
  AppSettings,
  LearningTopic,
  MatchRecord,
  NavSection,
  PracticeQuestion,
  PublicProfile,
  SavedPracticeItem,
  SeasonResult,
  ShopCategory,
  TrackId,
  UserPrivate,
} from './types/smartEra';

class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Smart Era ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-zinc-950 text-zinc-100">
          <div className="max-w-md rounded-3xl border border-zinc-800 bg-zinc-900 p-6 space-y-4">
            <h2 className="font-display text-lg font-bold">Произошла ошибка</h2>
            <p className="text-xs text-zinc-400 break-words">{this.state.error.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-xl bg-white text-zinc-950 px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              Перезагрузить приложение
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function getContrastText(hex: string): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#ffffff';
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? '#09090b' : '#ffffff';
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(10, 132, 255, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function formatGoogleAuthErrorMessage(raw: string): string {
  if (raw.includes('auth/unauthorized-domain')) {
    return 'Домен запуска ещё не разрешён в Firebase Auth (auth/unauthorized-domain). Добавьте localhost в Firebase Console → Authentication → Settings → Authorized domains или опубликуйте веб-версию на healthy-rigging-14cnq.web.app.';
  }
  if (raw.includes('auth/popup-closed-by-user')) {
    return 'Окно входа Google было закрыто до завершения авторизации.';
  }
  return `Не удалось выполнить вход через Google (${raw}). Проверьте подключение к сети или настройки OAuth.`;
}

interface DesktopAuthParams {
  callback: string;
  state: string;
}

function parseDesktopAuthParams(): DesktopAuthParams | null {
  if (typeof window === 'undefined') return null;
  const sp = new URLSearchParams(window.location.search);
  if (sp.get('desktop_auth') !== '1') return null;
  const callback = sp.get('callback') || '';
  const state = sp.get('state') || '';
  try {
    const parsed = new URL(callback);
    if (
      parsed.protocol === 'http:' &&
      parsed.hostname === '127.0.0.1' &&
      parsed.pathname === '/auth-callback' &&
      state
    ) {
      return { callback: parsed.toString(), state };
    }
  } catch {
    return null;
  }
  return null;
}

const DesktopBrowserAuthScreen: React.FC<{ params: DesktopAuthParams }> = ({ params }) => {
  const [busy, setBusy] = useState(false);
  const [errMsg, setErrMsg] = useState<string | null>(null);
  const triggeredRef = useRef(false);

  const runBrowserSignIn = useCallback(async () => {
    setBusy(true);
    setErrMsg(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const cred = GoogleAuthProvider.credentialFromResult(result);
      const idToken = cred?.idToken || '';
      const accessToken = cred?.accessToken || '';
      if (!idToken && !accessToken) {
        throw new Error('Google не вернул токен авторизации');
      }
      const nextUrl = new URL(params.callback);
      nextUrl.searchParams.set('state', params.state);
      if (idToken) nextUrl.searchParams.set('id_token', idToken);
      if (accessToken) nextUrl.searchParams.set('access_token', accessToken);
      window.location.replace(nextUrl.toString());
    } catch (err) {
      const raw = err instanceof Error ? err.message : String(err);
      if (raw.includes('auth/popup-blocked')) {
        setErrMsg('Браузер заблокировал всплывающее окно. Нажмите кнопку ниже, чтобы войти.');
        setBusy(false);
        return;
      }
      setErrMsg(formatGoogleAuthErrorMessage(raw));
      setBusy(false);
    }
  }, [params.callback, params.state]);

  const sendErrorBackToApp = () => {
    const nextUrl = new URL(params.callback);
    nextUrl.searchParams.set('state', params.state);
    nextUrl.searchParams.set('error', errMsg || 'Авторизация отменена');
    window.location.replace(nextUrl.toString());
  };

  useEffect(() => {
    if (triggeredRef.current) return;
    triggeredRef.current = true;
    void runBrowserSignIn();
  }, [runBrowserSignIn]);

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-zinc-950 text-zinc-100">
      <div className="w-full max-w-md rounded-3xl border border-zinc-800 bg-zinc-900 p-8 shadow-2xl space-y-5 text-center">
        <img
          src={`${import.meta.env.BASE_URL}assets/aistudio/icon_537f3e3e.png`}
          alt="Smart Era"
          referrerPolicy="no-referrer"
          className="w-14 h-14 object-contain mx-auto"
        />
        <div className="space-y-1.5">
          <h1 className="font-display text-xl font-bold">Вход в Smart Era</h1>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Выберите Google-аккаунт в открывшемся окне — после входа браузер автоматически вернёт вас обратно в приложение.
          </p>
        </div>

        {errMsg && (
          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-300 text-left leading-relaxed">
            {errMsg}
          </div>
        )}

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={runBrowserSignIn}
            disabled={busy}
            className="w-full rounded-2xl bg-[#0A84FF] hover:bg-[#0070e0] text-white px-5 py-3 text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
          >
            {busy ? 'Открываем окно Google...' : 'Продолжить через Google'}
          </button>
          <button
            type="button"
            onClick={sendErrorBackToApp}
            className="w-full rounded-2xl border border-zinc-800 px-4 py-2.5 text-xs text-zinc-400 hover:text-zinc-100 transition-colors cursor-pointer"
          >
            Вернуться в приложение
          </button>
        </div>
      </div>
    </div>
  );
};

function SmartEraApp() {
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [pendingUser, setPendingUser] = useState<{
    uid: string;
    email: string;
  } | null>(null);

  const [priv, setPriv] = useState<UserPrivate | null>(null);
  const [pub, setPub] = useState<PublicProfile | null>(null);
  const [myMatches, setMyMatches] = useState<MatchRecord[]>([]);
  const [allProfiles, setAllProfiles] = useState<PublicProfile[]>([]);
  const [seasonResults, setSeasonResults] = useState<SeasonResult[]>([]);
  const [claimingBannerSeasonId, setClaimingBannerSeasonId] = useState<string | null>(null);

  const [nav, setNav] = useState<NavSection>('profile');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [inspectedProfile, setInspectedProfile] = useState<PublicProfile | null>(null);
  const [inspectedMatches, setInspectedMatches] = useState<MatchRecord[]>([]);
  const mainRef = useRef<HTMLElement | null>(null);
  const [localSettings, setLocalSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [displaySettings, setDisplaySettings] = useState<DisplaySettings>(() =>
    loadDisplaySettings()
  );
  const [displayNote, setDisplayNote] = useState<string | null>(null);
  const [updateState, setUpdateState] = useState<UpdateState>({
    status: 'idle',
    currentVersion: APP_VERSION,
    releaseUrl: GITHUB_RELEASES_URL,
  });
  const [updateBannerDismissed, setUpdateBannerDismissed] = useState(false);
  const [formulaModalOpen, setFormulaModalOpen] = useState(false);

  const activeSettings = priv?.settings || localSettings;

  // Apply themeMode, Glass mode, custom accent color, and sound setting
  useEffect(() => {
    const root = document.documentElement;
    const prefersDark =
      window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isDark =
      activeSettings.themeMode === 'dark' ||
      (activeSettings.themeMode === 'system' && prefersDark);

    root.classList.toggle('dark', isDark);
    root.classList.toggle('glass-mode', activeSettings.glassEnabled);

    // Ensure readable monochrome accent if user picks dark/light preset
    let accent = activeSettings.customAccent || '#0A84FF';
    if (accent.toLowerCase() === '#18181b' && isDark) {
      accent = '#f4f4f5';
    }
    root.style.setProperty('--accent-color', accent);
    root.style.setProperty('--accent-fg', getContrastText(accent));
    root.style.setProperty('--accent-soft', hexToRgba(accent, 0.14));

    soundEngine.enabled = activeSettings.soundEnabled;
  }, [activeSettings]);

  const refreshDirectory = useCallback(
    async (ownPub?: PublicProfile | null) => {
      try {
        const list = (await fetchAllPublicProfiles()).filter((p) => !p.isDemoBot);
        const curPub = ownPub ?? pub;
        if (curPub) {
          const filtered = list.filter((p) => p.uid !== curPub.uid);
          setAllProfiles([curPub, ...filtered]);
        } else {
          setAllProfiles(list);
        }
      } catch (err) {
        console.error('Failed to load directory:', err);
      }
    },
    [pub]
  );

  // Initial Firebase connection probe + Google Auth listener
  useEffect(() => {
    testFirestoreConnection();

    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        try {
          const data = await fetchCloudAccount(fbUser.uid);
          if (data.priv && data.pub) {
            setPriv(data.priv);
            setPub(data.pub);
            setMyMatches(data.matches);
            setPendingUser(null);
            await refreshDirectory(data.pub);
            try {
              await sealPreviousSeasonIfDue(fbUser.uid);
              const results = await fetchSeasonResults();
              setSeasonResults(results);
            } catch {
              // Non-blocking seasonal metadata refresh
            }
          } else {
            setPriv(null);
            setPub(null);
            setPendingUser({
              uid: fbUser.uid,
              email: fbUser.email || 'user@smart-era.app',
            });
          }
        } catch (err) {
          setAuthError(err instanceof Error ? err.message : 'Ошибка загрузки профиля');
        } finally {
          setAuthReady(true);
        }
      } else {
        setPriv(null);
        setPub(null);
        setPendingUser(null);
        setAuthReady(true);
      }
    });

    return () => unsub();
  }, []);

  // GitHub Auto-Updater: listen for Electron IPC progress and run startup check
  useEffect(() => {
    const bridge = getDesktopBridge();
    const unsub = bridge?.onUpdateStatus?.((payload) => {
      setUpdateState((prev) => ({
        ...prev,
        ...payload,
        currentVersion: payload.currentVersion || prev.currentVersion || APP_VERSION,
        releaseUrl: payload.releaseUrl || prev.releaseUrl || GITHUB_RELEASES_URL,
        checkedAt: Date.now(),
      }));
    });

    const runCheck = () => {
      checkGitHubUpdate()
        .then((res) => {
          setUpdateState((prev) => ({ ...prev, ...res }));
        })
        .catch(() => {
          // Silent background check failure should not interrupt UX
        });
    };

    runCheck();
    const timer = window.setInterval(runCheck, 30 * 60 * 1000);

    return () => {
      window.clearInterval(timer);
      if (unsub) unsub();
    };
  }, []);

  // Apply UI scale cleanly via root font-size (preserves sticky math)
  useEffect(() => {
    document.documentElement.style.fontSize = `${(16 * displaySettings.uiScale) / 100}px`;
  }, [displaySettings.uiScale]);

  // Sync fullscreen events (Esc/F11) and apply saved Electron desktop window preferences
  useEffect(() => {
    const bridge = getDesktopBridge();
    if (bridge) {
      if (displaySettings.fullscreen) {
        applyFullscreenChange(true);
      } else if (displaySettings.resolutionPreset !== 'auto') {
        applyResolutionChange(displaySettings);
      }
    }

    const unsubFs = bridge?.onFullscreenChanged?.((isFs) => {
      setDisplaySettings((prev) => {
        if (prev.fullscreen === isFs) return prev;
        const next = { ...prev, fullscreen: isFs };
        saveDisplaySettings(next);
        return next;
      });
    });

    const handleDomFs = () => {
      if (getDesktopBridge()) return;
      const isFs = Boolean(document.fullscreenElement);
      setDisplaySettings((prev) => {
        if (prev.fullscreen === isFs) return prev;
        const next = { ...prev, fullscreen: isFs };
        saveDisplaySettings(next);
        return next;
      });
    };

    document.addEventListener('fullscreenchange', handleDomFs);
    return () => {
      if (unsubFs) unsubFs();
      document.removeEventListener('fullscreenchange', handleDomFs);
    };
  }, []);

  // Reset main scroll position when switching sections
  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [nav]);

  const handleUpdateDisplaySettings = useCallback(
    async (next: DisplaySettings, changeType: 'fullscreen' | 'resolution' | 'scale') => {
      setDisplayNote(null);
      saveDisplaySettings(next);
      setDisplaySettings(next);

      if (changeType === 'fullscreen') {
        const res = await applyFullscreenChange(next.fullscreen);
        if (res.note) setDisplayNote(res.note);
        if (res.fullscreen !== next.fullscreen) {
          const synced = { ...next, fullscreen: res.fullscreen };
          saveDisplaySettings(synced);
          setDisplaySettings(synced);
        }
      } else if (changeType === 'resolution') {
        const updated = next.fullscreen ? { ...next, fullscreen: false } : next;
        if (next.fullscreen) {
          saveDisplaySettings(updated);
          setDisplaySettings(updated);
        }
        await applyResolutionChange(updated);
      }
    },
    []
  );

  const handleCheckUpdates = useCallback(async () => {
    setUpdateBannerDismissed(false);
    setUpdateState((prev) => ({ ...prev, status: 'checking', error: undefined }));
    const res = await checkGitHubUpdate();
    setUpdateState((prev) => ({ ...prev, ...res }));
  }, []);

  const handleDownloadUpdate = useCallback(async () => {
    const bridge = getDesktopBridge();
    if (bridge?.downloadUpdate) {
      setUpdateState((prev) => ({
        ...prev,
        status: 'downloading',
        progress: 0,
        error: undefined,
      }));
      const res = await bridge.downloadUpdate(updateState.assetUrl, updateState.assetName);
      if (!res.ok && res.error) {
        setUpdateState((prev) => ({ ...prev, status: 'error', error: res.error }));
      }
      return;
    }

    // Web / Portable browser fallback: trigger anchor navigation instead of window.open
    const target = updateState.assetUrl || updateState.releaseUrl || GITHUB_RELEASES_URL;
    const anchor = document.createElement('a');
    anchor.href = target;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    if (updateState.assetUrl && updateState.assetName) {
      anchor.download = updateState.assetName;
    }
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  }, [updateState.assetName, updateState.assetUrl, updateState.releaseUrl]);

  const handleInstallUpdate = useCallback(async () => {
    const bridge = getDesktopBridge();
    if (bridge?.installUpdate) {
      await bridge.installUpdate();
    }
  }, []);

  const handleGoogleLogin = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const bridge = getDesktopBridge();
      if (bridge?.loginWithGoogleExternal) {
        const res = await bridge.loginWithGoogleExternal();
        if (!res.ok) {
          if (!res.cancelled && res.error) {
            setAuthError(formatGoogleAuthErrorMessage(res.error));
          }
          return;
        }
        const credential = GoogleAuthProvider.credential(
          res.idToken || null,
          res.accessToken || null
        );
        await signInWithCredential(auth, credential);
        return;
      }

      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setAuthError(formatGoogleAuthErrorMessage(msg));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleCancelGoogleLogin = async () => {
    const bridge = getDesktopBridge();
    await bridge?.cancelGoogleAuthExternal?.();
    setAuthLoading(false);
  };

  const handleCompleteOnboarding = async (data: {
    username: string;
    displayName: string;
    trackId: TrackId;
  }) => {
    if (!pendingUser) return;
    const bundle = await createNewAccount({
      uid: pendingUser.uid,
      email: pendingUser.email,
      username: data.username,
      displayName: data.displayName,
      trackId: data.trackId,
      settings: localSettings,
    });
    setPriv(bundle.priv);
    setPub(bundle.pub);
    setMyMatches(bundle.matches);
    setPendingUser(null);
    await refreshDirectory(bundle.pub);
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setPriv(null);
    setPub(null);
    setPendingUser(null);
    setMyMatches([]);
    setInspectedProfile(null);
  };

  const sortedDirectory = useMemo(() => {
    const cleanList = allProfiles.filter((p) => !p.isDemoBot);
    const base = pub ? [pub, ...cleanList.filter((p) => p.uid !== pub.uid)] : cleanList;
    return [...base].sort((a, b) => {
      if (b.peakElo !== a.peakElo) return b.peakElo - a.peakElo;
      return b.wins - a.wins;
    });
  }, [allProfiles, pub]);

  const getRankOf = useCallback(
    (uid: string) => {
      const idx = sortedDirectory.findIndex((p) => p.uid === uid);
      return idx >= 0 ? idx + 1 : null;
    },
    [sortedDirectory]
  );

  const firstUnclaimedSeason = useMemo(() => {
    if (!priv || !pub) return null;
    const claimed = priv.claimedSeasonIds || [];
    for (const sr of seasonResults) {
      if (claimed.includes(sr.seasonId)) continue;
      const entry = sr.winners.find((w) => w.uid === pub.uid);
      if (!entry) continue;
      const reward = getSeasonRewardForRank(entry.rank);
      if (reward) return { sr, entry, reward };
    }
    return null;
  }, [priv, pub, seasonResults]);

  const handleInspectProfile = async (target: PublicProfile) => {
    if (pub && target.uid === pub.uid) {
      setInspectedProfile(null);
      setNav('profile');
      return;
    }
    setInspectedProfile(target);
    setInspectedMatches([]);
    setNav('profile');
    try {
      const list = await fetchPlayerMatches(target.uid);
      setInspectedMatches(list);
    } catch {
      setInspectedMatches([]);
    }
  };

  const toSavedPracticeItem = (
    topic: LearningTopic,
    question: PracticeQuestion
  ): SavedPracticeItem => ({
    id: question.id,
    topicId: topic.id,
    topicTitle: topic.title,
    grade: topic.grade,
    prompt: question.prompt,
    acceptedAnswers: [...question.acceptedAnswers],
    formatHint: question.formatHint,
    solutionSteps: [...question.solutionSteps],
    xpReward: question.xpReward,
    ...(typeof question.isOlympiad === 'boolean' ? { isOlympiad: question.isOlympiad } : {}),
    savedAtMs: Date.now(),
  });

  // Learning Handlers
  const handleSolvePractice = async (
    topic: LearningTopic,
    question: PracticeQuestion,
    isFirstAttemptCorrect: boolean,
    fromMistakeId?: string
  ) => {
    if (!priv || !pub) return;
    const qs = normalizeDailyQuests(priv.questState);
    const nextDaily = { ...qs.daily };

    const alreadySolved = priv.solvedPracticeIds.includes(question.id);
    const xpGain = alreadySolved ? 5 : question.xpReward;
    const coinGain = alreadySolved ? 2 : 10;

    // Update daily practice quests
    const pQ = nextDaily.dq_practice_5 || { progress: 0, claimed: false };
    nextDaily.dq_practice_5 = { ...pQ, progress: pQ.progress + 1 };
    const pQ15 = nextDaily.dq_practice_15 || { progress: 0, claimed: false };
    nextDaily.dq_practice_15 = { ...pQ15, progress: pQ15.progress + 1 };

    // Update consecutive correct streak quest
    const nextConsec = isFirstAttemptCorrect ? qs.consecutiveCorrectPractice + 1 : 0;
    const sQ = nextDaily.dq_streak_3 || { progress: 0, claimed: false };
    nextDaily.dq_streak_3 = { ...sQ, progress: Math.max(sQ.progress, nextConsec) };

    const res = await persistLearningProgress({
      priv,
      pub,
      xpGain,
      coinGain,
      solvedPracticeId: question.id,
      clearMistakeId: fromMistakeId,
      questState: { ...qs, daily: nextDaily, consecutiveCorrectPractice: nextConsec },
    });
    setPriv(res.priv);
    setPub(res.pub);
  };

  const handleRecordMistake = async (topic: LearningTopic, question: PracticeQuestion) => {
    if (!priv) return;
    const nextPriv = await saveMistakeItem({
      priv,
      item: toSavedPracticeItem(topic, question),
    });
    setPriv(nextPriv);
  };

  const handleRemoveMistake = async (itemId: string) => {
    if (!priv) return;
    const nextPriv = await removeMistakeItem({ priv, itemId });
    setPriv(nextPriv);
  };

  const handleToggleFavorite = async (topic: LearningTopic, question: PracticeQuestion) => {
    if (!priv) return;
    const nextPriv = await toggleFavoriteItem({
      priv,
      item: toSavedPracticeItem(topic, question),
    });
    setPriv(nextPriv);
  };

  const handleMarkTopicCompleted = async (topic: LearningTopic) => {
    if (!priv || !pub || priv.solvedTopicIds.includes(topic.id)) return;
    const qs = normalizeDailyQuests(priv.questState);
    const nextDaily = { ...qs.daily };
    const nextWeekly = { ...qs.weekly };

    if (topic.subject === 'physics') {
      const cur = nextDaily.dq_physics_1 || { progress: 0, claimed: false };
      nextDaily.dq_physics_1 = { ...cur, progress: cur.progress + 1 };
      const curW = nextWeekly.wq_physics_5 || { progress: 0, claimed: false };
      nextWeekly.wq_physics_5 = { ...curW, progress: curW.progress + 1 };
    }
    if (topic.subject === 'algebra') {
      const cur = nextWeekly.wq_algebra_5 || { progress: 0, claimed: false };
      nextWeekly.wq_algebra_5 = { ...cur, progress: cur.progress + 1 };
    }

    const res = await persistLearningProgress({
      priv,
      pub,
      xpGain: 50,
      coinGain: 20,
      solvedTopicId: topic.id,
      questState: { ...qs, daily: nextDaily, weekly: nextWeekly },
    });
    soundEngine.playReward();
    setPriv(res.priv);
    setPub(res.pub);
  };

  // Match Completion Handler
  const handleCompleteMatch = async (
    match: Omit<MatchRecord, 'id' | 'createdAtMs'>,
    options?: { isFriendly?: boolean }
  ) => {
    if (!priv || !pub) return;
    const res = await recordCompletedMatch({
      priv,
      pub,
      match,
      isFriendly: options?.isFriendly,
    });
    setPriv(res.priv);
    setPub(res.pub);
    setMyMatches((prev) => [res.savedMatch, ...prev]);
  };

  const handleClaimSeasonReward = async (seasonResult: SeasonResult) => {
    if (!priv || !pub) return;
    setClaimingBannerSeasonId(seasonResult.seasonId);
    try {
      const res = await claimSeasonReward({ priv, pub, seasonResult });
      setPriv(res.priv);
      setPub(res.pub);
      soundEngine.playReward();
    } finally {
      setClaimingBannerSeasonId(null);
    }
  };

  // Loading Screen
  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--surface-canvas)] text-zinc-500 text-sm">
        Загрузка Smart Era...
      </div>
    );
  }

  // Pending Onboarding Screen
  if (pendingUser) {
    return (
      <OnboardingScreen
        email={pendingUser.email}
        onSubmit={handleCompleteOnboarding}
        onCancelSignOut={handleSignOut}
      />
    );
  }

  // Auth Screen (Google Auth only)
  if (!priv || !pub) {
    return (
      <AuthScreen
        onGoogleLogin={handleGoogleLogin}
        onCancelLogin={getDesktopBridge()?.cancelGoogleAuthExternal ? handleCancelGoogleLogin : undefined}
        authLoading={authLoading}
        authError={authError}
      />
    );
  }

  const navItems: { id: NavSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'profile', label: 'Мой профиль', icon: User },
    { id: 'learning', label: 'Обучение и практика', icon: BookOpen },
    { id: 'arena', label: 'Соревнования', icon: Swords },
    { id: 'leaderboard', label: 'Таблица лидеров', icon: Trophy },
    { id: 'shop', label: 'Задания и магазин', icon: ShoppingBag },
    { id: 'search', label: 'Поиск игроков', icon: Search },
    { id: 'settings', label: 'Настройки', icon: Settings },
  ];

  const handleSelectNav = (id: NavSection) => {
    if (id === 'profile') setInspectedProfile(null);
    setNav(id);
    setMobileNavOpen(false);
  };

  const activeProfileToShow = nav === 'profile' && inspectedProfile ? inspectedProfile : pub;
  const isInspectingOther = nav === 'profile' && Boolean(inspectedProfile);

  const isElectronEnv = Boolean(getDesktopBridge());
  const useCustomWebStage =
    !isElectronEnv &&
    displaySettings.resolutionPreset !== 'auto' &&
    !displaySettings.fullscreen;
  const stageDims = resolveTargetDimensions(displaySettings);

  return (
    <div
      className={`min-h-screen w-full bg-[var(--surface-canvas)] text-zinc-900 dark:text-zinc-100 relative overflow-x-clip ${
        useCustomWebStage ? 'flex items-center justify-center p-2 sm:p-4 bg-zinc-950/90' : ''
      }`}
    >
      {/* Subtle Ambient Backdrop only visible in Glass Mode */}
      {activeSettings.glassEnabled && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 overflow-hidden z-0"
        >
          <div
            className="absolute -top-32 -left-24 w-[460px] h-[460px] rounded-full blur-3xl opacity-20 dark:opacity-15"
            style={{ backgroundColor: activeSettings.customAccent }}
          />
          <div className="absolute bottom-0 right-0 w-[520px] h-[520px] rounded-full blur-3xl opacity-15 dark:opacity-10 bg-indigo-500" />
        </div>
      )}

      <div
        className={`flex w-full bg-[var(--surface-canvas)] relative z-10 ${
          useCustomWebStage
            ? 'rounded-3xl border border-zinc-300/60 dark:border-zinc-800 shadow-2xl overflow-hidden'
            : 'min-h-screen lg:h-screen lg:overflow-hidden'
        }`}
        style={
          useCustomWebStage
            ? {
                maxWidth: `${stageDims.width}px`,
                height: `min(calc(100vh - 2rem), ${stageDims.height}px)`,
              }
            : undefined
        }
      >
        {/* Left Sidebar: stretches full height of screen and stays anchored */}
        <aside
          className={`fixed inset-y-0 left-0 z-40 w-[264px] p-3.5 shrink-0 flex flex-col transition-transform duration-200 lg:static lg:h-full lg:translate-x-0 ${
            mobileNavOpen ? 'translate-x-0 bg-[var(--surface-canvas)]' : '-translate-x-full'
          }`}
        >
          <div className="se-card rounded-3xl p-4 h-full flex flex-col justify-between gap-4 overflow-y-auto">
            <div className="space-y-4">
              {/* Brand Logo (transparent PNG without white box) */}
              <div className="flex items-center justify-between px-2 pt-1">
                <div className="flex items-center gap-3">
                  <img
                    src={`${import.meta.env.BASE_URL}assets/aistudio/icon_537f3e3e.png`}
                    alt="Smart Era"
                    referrerPolicy="no-referrer"
                    className="w-9 h-9 object-contain shrink-0 drop-shadow-sm"
                  />
                  <div>
                    <div className="font-display font-bold text-base tracking-tight leading-none">
                      Smart Era
                    </div>
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
                      Физмат и Химбио · 8–11 кл.
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  className="lg:hidden p-1.5 rounded-xl text-zinc-500 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Navigation */}
              <nav className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = nav === item.id && !(item.id === 'profile' && isInspectingOther);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectNav(item.id)}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-[13px] font-medium transition-all cursor-pointer whitespace-nowrap ${
                        active
                          ? 'se-accent-btn shadow-sm'
                          : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-500/10 hover:text-zinc-900 dark:hover:text-zinc-100'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Bottom Compact Formula Button + Discord CTA + Player Summary */}
            <div className="pt-3 border-t border-zinc-200/70 dark:border-zinc-800/80 space-y-2.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setFormulaModalOpen(true);
                  setMobileNavOpen(false);
                }}
                className="w-full flex items-center justify-center gap-2 rounded-2xl border border-zinc-200 dark:border-zinc-800 px-3.5 py-2 text-xs font-semibold hover:bg-zinc-500/10 transition-colors cursor-pointer"
              >
                <BookMarked className="w-4 h-4 shrink-0" />
                <span>Справочник формул</span>
              </button>

              <a
                href={DISCORD_INVITE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 rounded-2xl px-3.5 py-2 text-xs font-semibold bg-[#5865F2] hover:bg-[#4752C4] text-white transition-colors shadow-sm"
              >
                <DiscordIcon className="w-4 h-4 shrink-0" />
                <span>Наш Discord</span>
              </a>

              <div className="flex items-center justify-between px-1">
                <WinStreakBadge streak={pub.winStreak} compact />
                <div className="inline-flex items-center gap-1 text-xs font-mono-num font-bold text-amber-500">
                  <Coins className="w-3.5 h-3.5" />
                  <span>{priv.coins.toLocaleString('ru-RU')}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleSelectNav('profile')}
                className="w-full flex items-center gap-2.5 rounded-2xl p-2 hover:bg-zinc-500/10 transition-colors text-left cursor-pointer"
              >
                <AvatarView
                  customAvatarUrl={pub.customAvatarUrl}
                  frameId={pub.frameId}
                  size="sm"
                  displayName={pub.displayName}
                />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold truncate">
                    <StyledNickname name={pub.displayName} nameStyleId={pub.nameStyleId} />
                  </div>
                  <div className="text-[11px] font-mono-num text-zinc-500 dark:text-zinc-400 truncate">
                    #{pub.staticId ?? '—'} · @{pub.activeUsername} · {pub.peakElo} ELO
                  </div>
                </div>
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="flex-1 min-w-0 min-h-0 relative z-10 flex flex-col">
          {/* Mobile Header */}
          <header className="lg:hidden flex items-center justify-between px-5 py-3.5 border-b border-zinc-200/70 dark:border-zinc-800/80 shrink-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <span className="font-display font-bold text-base">Smart Era</span>
            <span className="font-mono-num text-xs font-bold text-amber-500">
              {priv.coins} ◈
            </span>
          </header>

          <main ref={mainRef} className="flex-1 min-h-0 px-5 sm:px-8 py-6 overflow-y-auto">
          {!updateBannerDismissed &&
            (updateState.status === 'available' ||
              updateState.status === 'downloading' ||
              updateState.status === 'downloaded') && (
              <div className="max-w-5xl mx-auto mb-5 se-card rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 border border-emerald-500/35 bg-emerald-500/5">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0">
                    {updateState.status === 'downloading' ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <ArrowUpCircle className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">
                      {updateState.status === 'available' &&
                        `Доступно обновление Smart Era v${updateState.latestVersion || ''}`}
                      {updateState.status === 'downloading' &&
                        `Загрузка обновления Smart Era... ${updateState.progress ?? 0}%`}
                      {updateState.status === 'downloaded' &&
                        `Обновление v${updateState.latestVersion || ''} скачано и готово к установке`}
                    </div>
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                      Текущая версия v{updateState.currentVersion} · GitHub ter3zza/Smart-Era
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {updateState.status === 'available' && (
                    <button
                      type="button"
                      onClick={handleDownloadUpdate}
                      className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold se-accent-btn cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Обновить</span>
                    </button>
                  )}
                  {updateState.status === 'downloaded' && getDesktopBridge() && (
                    <button
                      type="button"
                      onClick={handleInstallUpdate}
                      className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-500 cursor-pointer"
                    >
                      <ArrowUpCircle className="w-3.5 h-3.5" />
                      <span>Установить и перезапустить</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setNav('settings')}
                    className="rounded-xl border border-zinc-200 dark:border-zinc-800 px-2.5 py-1.5 text-xs hover:bg-zinc-500/10 cursor-pointer"
                  >
                    Подробнее
                  </button>
                  <button
                    type="button"
                    onClick={() => setUpdateBannerDismissed(true)}
                    className="p-1.5 rounded-xl text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
                    aria-label="Скрыть уведомление об обновлении"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

          {firstUnclaimedSeason && nav !== 'leaderboard' && (
            <div className="max-w-5xl mx-auto mb-5 se-card rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 border border-amber-400/45 bg-amber-500/10">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-500 flex items-center justify-center shrink-0">
                  <Trophy className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">
                    Доступна награда за Сезон #{firstUnclaimedSeason.sr.seasonNumber} (место #
                    {firstUnclaimedSeason.entry.rank})
                  </div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-300 font-mono-num truncate">
                    +{firstUnclaimedSeason.reward.coins.toLocaleString('ru-RU')} ◈ · +
                    {firstUnclaimedSeason.reward.xp.toLocaleString('ru-RU')} XP
                    {firstUnclaimedSeason.reward.badgeName
                      ? ` · ${firstUnclaimedSeason.reward.badgeName}`
                      : ''}
                    {firstUnclaimedSeason.reward.specialItemName
                      ? ` · ${firstUnclaimedSeason.reward.specialItemName}`
                      : ''}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={claimingBannerSeasonId === firstUnclaimedSeason.sr.seasonId}
                  onClick={() => handleClaimSeasonReward(firstUnclaimedSeason.sr)}
                  className="rounded-xl px-3.5 py-1.5 text-xs font-bold text-zinc-950 bg-gradient-to-r from-amber-300 to-amber-500 hover:brightness-105 cursor-pointer disabled:opacity-50"
                >
                  {claimingBannerSeasonId === firstUnclaimedSeason.sr.seasonId
                    ? 'Начисление...'
                    : 'Забрать награду'}
                </button>
                <button
                  type="button"
                  onClick={() => setNav('leaderboard')}
                  className="rounded-xl border border-zinc-200 dark:border-zinc-800 px-2.5 py-1.5 text-xs hover:bg-zinc-500/10 cursor-pointer"
                >
                  Рейтинг
                </button>
              </div>
            </div>
          )}

          {nav === 'profile' && (
            <ProfileView
              profile={activeProfileToShow}
              isOwnProfile={!isInspectingOther}
              priv={!isInspectingOther ? priv : undefined}
              matches={isInspectingOther ? inspectedMatches : myMatches}
              globalRank={getRankOf(activeProfileToShow.uid)}
              totalPlayers={sortedDirectory.length}
              onBackFromInspect={
                isInspectingOther ? () => setInspectedProfile(null) : undefined
              }
              onSwitchActiveUsername={async (handle) => {
                const nextPub = await switchActiveUsername({
                  priv,
                  pub,
                  handle,
                });
                setPub(nextPub);
              }}
              onRenameUsername={async (oldHandle, newHandle) => {
                const res = await renameOwnedUsername({
                  priv,
                  pub,
                  oldHandle,
                  newHandle,
                });
                setPriv(res.priv);
                setPub(res.pub);
              }}
              onClaimNewUsername={async (newHandle) => {
                const res = await claimNewUsernameSlotHandle({
                  priv,
                  pub,
                  newHandle,
                });
                setPriv(res.priv);
                setPub(res.pub);
              }}
              onUpdateCustomAvatar={async (dataUrl) => {
                const nextPub = await equipCustomization({
                  pub,
                  patch: { customAvatarUrl: dataUrl },
                });
                setPub(nextPub);
              }}
              onGoToShop={() => setNav('shop')}
            />
          )}

          {nav === 'learning' && (
            <LearningView
              activeTrackId={pub.trackId}
              solvedTopicIds={priv.solvedTopicIds}
              solvedPracticeIds={priv.solvedPracticeIds}
              mistakeBank={priv.mistakeBank || []}
              favoriteBank={priv.favoriteBank || []}
              onSolvePractice={handleSolvePractice}
              onMarkTopicCompleted={handleMarkTopicCompleted}
              onRecordMistake={handleRecordMistake}
              onRemoveMistake={handleRemoveMistake}
              onToggleFavorite={handleToggleFavorite}
              onOpenFormulaSheet={() => setFormulaModalOpen(true)}
            />
          )}

          {nav === 'arena' && (
            <ArenaView profile={pub} onCompleteMatch={handleCompleteMatch} />
          )}

          {nav === 'leaderboard' && (
            <LeaderboardView
              profiles={sortedDirectory}
              currentUid={pub.uid}
              seasonResults={seasonResults}
              claimedSeasonIds={priv.claimedSeasonIds || []}
              onClaimSeasonReward={handleClaimSeasonReward}
              onInspectProfile={handleInspectProfile}
            />
          )}

          {nav === 'shop' && (
            <ShopQuestsView
              priv={priv}
              pub={pub}
              onBuyItem={async (itemId, price) => {
                const nextPriv = await buyShopItem({
                  priv,
                  itemId,
                  price,
                });
                setPriv(nextPriv);
              }}
              onEquipItem={async (category: ShopCategory, itemId: string) => {
                const patch =
                  category === 'nameStyle'
                    ? { nameStyleId: itemId }
                    : category === 'frame'
                      ? { frameId: itemId }
                      : category === 'banner'
                        ? { bannerId: itemId }
                        : category === 'title'
                          ? { titleId: itemId }
                          : { badgeId: itemId };
                const nextPub = await equipCustomization({
                  pub,
                  patch,
                });
                setPub(nextPub);
              }}
              onBuyUsernameSlot={async () => {
                const nextPriv = await buyUsernameSlot({ priv });
                setPriv(nextPriv);
              }}
              onClaimQuest={async (questId, type, xpReward, coinReward) => {
                const res = await claimQuestReward({
                  priv,
                  pub,
                  questId,
                  questType: type,
                  xpReward,
                  coinReward,
                });
                setPriv(res.priv);
                setPub(res.pub);
              }}
            />
          )}

          {nav === 'search' && (
            <SearchView
              profiles={sortedDirectory}
              onInspectProfile={handleInspectProfile}
            />
          )}

          {nav === 'settings' && (
            <SettingsView
              settings={activeSettings}
              displayName={pub.displayName}
              trackId={pub.trackId}
              customAvatarUrl={pub.customAvatarUrl}
              frameId={pub.frameId}
              email={priv.email}
              staticId={pub.staticId}
              onUpdateSettings={async (next) => {
                setLocalSettings(next);
                const nextPriv = await persistSettings({
                  priv,
                  settings: next,
                });
                setPriv(nextPriv);
              }}
              onUpdateDisplayName={async (name) => {
                const nextPub = await equipCustomization({
                  pub,
                  patch: { displayName: name },
                });
                setPub(nextPub);
              }}
              onUpdateTrack={async (trackId) => {
                const nextPub = await equipCustomization({
                  pub,
                  patch: { trackId },
                });
                setPub(nextPub);
              }}
              onUpdateCustomAvatar={async (dataUrl) => {
                const nextPub = await equipCustomization({
                  pub,
                  patch: { customAvatarUrl: dataUrl },
                });
                setPub(nextPub);
              }}
              onSignOut={handleSignOut}
              updateState={updateState}
              onCheckUpdates={handleCheckUpdates}
              onDownloadUpdate={handleDownloadUpdate}
              onInstallUpdate={handleInstallUpdate}
              displaySettings={displaySettings}
              displayNote={displayNote}
              onChangeDisplaySettings={handleUpdateDisplaySettings}
            />
          )}
        </main>
        </div>
      </div>

      <FormulaReferenceModal
        open={formulaModalOpen}
        onClose={() => setFormulaModalOpen(false)}
      />
    </div>
  );
}

export default function App() {
  const desktopAuthParams = useMemo(() => parseDesktopAuthParams(), []);
  return (
    <ErrorBoundary>
      {desktopAuthParams ? (
        <DesktopBrowserAuthScreen params={desktopAuthParams} />
      ) : (
        <SmartEraApp />
      )}
    </ErrorBoundary>
  );
}
