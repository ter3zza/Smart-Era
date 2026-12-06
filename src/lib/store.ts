import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { DAILY_QUESTS, WEEKLY_QUESTS } from '../data/shopCatalog';
import {
  computeLevelFromXp,
  getNextUsernameSlotPrice,
  MAX_USERNAME_SLOTS,
  validateUsernameHandle,
} from './economy';
import { getPeakEloCategory } from './elo';
import {
  getPreviousEndedSeasonInfo,
  getSeasonRewardForRank,
  SeasonRewardSpec,
} from './seasons';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  AppSettings,
  DuelQuestionItem,
  DuelRoom,
  EloCategory,
  MatchMode,
  MatchRecord,
  PublicProfile,
  QuestState,
  SavedPracticeItem,
  SeasonResult,
  SeasonWinnerEntry,
  TrackId,
  UserPrivate,
} from '../types/smartEra';

export const DEFAULT_SETTINGS: AppSettings = {
  themeMode: 'dark',
  glassEnabled: true,
  customAccent: '#0A84FF',
  soundEnabled: true,
};

export function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function createInitialQuestState(): QuestState {
  const daily: QuestState['daily'] = {};
  for (const q of DAILY_QUESTS) {
    daily[q.id] = { progress: 0, claimed: false };
  }
  const weekly: QuestState['weekly'] = {};
  for (const q of WEEKLY_QUESTS) {
    weekly[q.id] = { progress: 0, claimed: false };
  }
  return {
    dailyDateKey: getTodayKey(),
    daily,
    weekly,
    consecutiveCorrectPractice: 0,
  };
}

export function normalizeDailyQuests(questState: QuestState): QuestState {
  const today = getTodayKey();
  if (questState.dailyDateKey === today) return questState;
  const freshDaily: QuestState['daily'] = {};
  for (const q of DAILY_QUESTS) {
    freshDaily[q.id] = { progress: 0, claimed: false };
  }
  return {
    ...questState,
    dailyDateKey: today,
    daily: freshDaily,
    consecutiveCorrectPractice: 0,
  };
}

const RESERVED_HANDLES = new Set([
  'admin',
  'support',
  'smart_era',
  'moderator',
  'system',
]);

export async function isUsernameAvailable(
  handle: string
): Promise<{ available: boolean; reason?: string }> {
  const clean = handle.trim().toLowerCase();
  const v = validateUsernameHandle(clean);
  if (!v.valid) return { available: false, reason: v.error };

  if (RESERVED_HANDLES.has(clean)) {
    return { available: false, reason: 'Этот юзернейм зарезервирован системой' };
  }

  try {
    const snap = await getDoc(doc(db, 'usernames', clean));
    if (snap.exists()) {
      return { available: false, reason: 'Этот @username уже занят другим игроком' };
    }
    return { available: true };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `usernames/${clean}`);
  }
}

export interface AccountBundle {
  priv: UserPrivate;
  pub: PublicProfile;
  matches: MatchRecord[];
}

function normalizePublicProfile(p: PublicProfile): PublicProfile {
  return {
    ...p,
    avatarId: p.avatarId || 'default',
    customAvatarUrl: p.customAvatarUrl || '',
    nameStyleId: p.nameStyleId || 'namestyle_default',
  };
}

export async function ensureCloudStaticId(
  priv: UserPrivate,
  pub: PublicProfile
): Promise<{ priv: UserPrivate; pub: PublicProfile }> {
  if (typeof priv.staticId === 'number' && typeof pub.staticId === 'number') {
    return { priv, pub };
  }

  try {
    const assignedId = await runTransaction(db, async (tx) => {
      const counterRef = doc(db, 'counters', 'users');
      const privRef = doc(db, 'users', priv.uid);
      const pubRef = doc(db, 'publicProfiles', pub.uid);

      const [counterSnap, privSnap, pubSnap] = await Promise.all([
        tx.get(counterRef),
        tx.get(privRef),
        tx.get(pubRef),
      ]);

      const existingPrivId = privSnap.exists() ? privSnap.data()?.staticId : undefined;
      const existingPubId = pubSnap.exists() ? pubSnap.data()?.staticId : undefined;

      let staticId: number;
      if (typeof existingPrivId === 'number') {
        staticId = existingPrivId;
      } else {
        const currentNext = counterSnap.exists() ? Number(counterSnap.data()?.nextId || 1) : 1;
        staticId = currentNext;
        if (!counterSnap.exists()) {
          tx.set(counterRef, { nextId: staticId + 1 });
        } else {
          tx.update(counterRef, { nextId: staticId + 1 });
        }
        tx.update(privRef, {
          staticId,
          updatedAt: serverTimestamp(),
        });
      }

      if (typeof existingPubId !== 'number') {
        tx.update(pubRef, {
          staticId,
          updatedAt: serverTimestamp(),
        });
      }

      return staticId;
    });

    return {
      priv: { ...priv, staticId: assignedId },
      pub: { ...pub, staticId: assignedId },
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${priv.uid}`);
  }
}

export async function fetchCloudAccount(uid: string): Promise<{
  priv: UserPrivate | null;
  pub: PublicProfile | null;
  matches: MatchRecord[];
}> {
  let priv: UserPrivate | null = null;
  let pub: PublicProfile | null = null;
  const matches: MatchRecord[] = [];

  try {
    const privSnap = await getDoc(doc(db, 'users', uid));
    if (privSnap.exists()) {
      const raw = privSnap.data() as UserPrivate;
      priv = {
        ...raw,
        mistakeBank: Array.isArray(raw.mistakeBank) ? raw.mistakeBank : [],
        favoriteBank: Array.isArray(raw.favoriteBank) ? raw.favoriteBank : [],
        streakDays: Array.isArray(raw.streakDays) ? raw.streakDays : [],
        currentStreak: typeof raw.currentStreak === 'number' ? raw.currentStreak : 0,
        longestStreak: typeof raw.longestStreak === 'number' ? raw.longestStreak : 0,
        claimedSeasonIds: Array.isArray(raw.claimedSeasonIds) ? raw.claimedSeasonIds : [],
        questState: normalizeDailyQuests(raw.questState),
      };
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `users/${uid}`);
  }

  try {
    const pubSnap = await getDoc(doc(db, 'publicProfiles', uid));
    if (pubSnap.exists()) {
      pub = normalizePublicProfile(pubSnap.data() as PublicProfile);
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `publicProfiles/${uid}`);
  }

  if (priv && pub && (typeof priv.staticId !== 'number' || typeof pub.staticId !== 'number')) {
    const ensured = await ensureCloudStaticId(priv, pub);
    priv = ensured.priv;
    pub = ensured.pub;
  }

  if (pub) {
    try {
      const q = query(
        collection(db, 'publicProfiles', uid, 'matches'),
        where('isPublic', '==', true),
        limit(30)
      );
      const snap = await getDocs(q);
      snap.forEach((d) => {
        const data = d.data();
        const createdAtMs =
          data.createdAt && typeof data.createdAt.toMillis === 'function'
            ? data.createdAt.toMillis()
            : Date.now();
        matches.push({
          id: d.id,
          ownerUid: data.ownerUid,
          isPublic: true,
          mode: data.mode,
          category: data.category,
          opponentName: data.opponentName,
          opponentUsername: data.opponentUsername,
          opponentElo: data.opponentElo,
          playerScore: data.playerScore,
          opponentScore: data.opponentScore,
          accuracy: data.accuracy,
          avgTimeSec: data.avgTimeSec,
          won: data.won,
          eloBefore: data.eloBefore,
          eloAfter: data.eloAfter,
          eloDelta: data.eloDelta,
          coinsEarned: data.coinsEarned,
          xpEarned: data.xpEarned,
          breakdown: data.breakdown,
          createdAtMs,
        });
      });
      matches.sort((a, b) => b.createdAtMs - a.createdAtMs);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, `publicProfiles/${uid}/matches`);
    }
  }

  return { priv, pub, matches };
}

export async function fetchAllPublicProfiles(): Promise<PublicProfile[]> {
  try {
    const q = query(
      collection(db, 'publicProfiles'),
      where('isPublic', '==', true),
      limit(200)
    );
    const snap = await getDocs(q);
    const cloudProfiles: PublicProfile[] = [];
    snap.forEach((docSnap) => {
      const p = normalizePublicProfile(docSnap.data() as PublicProfile);
      if (!p.isDemoBot) {
        cloudProfiles.push(p);
      }
    });
    return cloudProfiles;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'publicProfiles');
  }
}

export async function fetchPlayerMatches(uid: string): Promise<MatchRecord[]> {
  try {
    const q = query(
      collection(db, 'publicProfiles', uid, 'matches'),
      where('isPublic', '==', true),
      limit(30)
    );
    const snap = await getDocs(q);
    const list: MatchRecord[] = [];
    snap.forEach((d) => {
      const data = d.data();
      list.push({
        id: d.id,
        ownerUid: data.ownerUid,
        isPublic: true,
        mode: data.mode,
        category: data.category,
        opponentName: data.opponentName,
        opponentUsername: data.opponentUsername,
        opponentElo: data.opponentElo,
        playerScore: data.playerScore,
        opponentScore: data.opponentScore,
        accuracy: data.accuracy,
        avgTimeSec: data.avgTimeSec,
        won: data.won,
        eloBefore: data.eloBefore,
        eloAfter: data.eloAfter,
        eloDelta: data.eloDelta,
        coinsEarned: data.coinsEarned,
        xpEarned: data.xpEarned,
        breakdown: data.breakdown,
        createdAtMs:
          data.createdAt && typeof data.createdAt.toMillis === 'function'
            ? data.createdAt.toMillis()
            : Date.now(),
      });
    });
    list.sort((a, b) => b.createdAtMs - a.createdAtMs);
    return list;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, `publicProfiles/${uid}/matches`);
  }
}

export async function createNewAccount(params: {
  uid: string;
  email: string;
  username: string;
  displayName: string;
  trackId: TrackId;
  settings: AppSettings;
}): Promise<AccountBundle> {
  const handle = params.username.trim().toLowerCase();
  const questState = createInitialQuestState();

  const basePriv: UserPrivate = {
    uid: params.uid,
    email: params.email,
    coins: 100,
    xp: 0,
    level: 1,
    usernameSlotLimit: 1,
    ownedUsernames: [handle],
    purchasedItemIds: [
      'namestyle_default',
      'frame_none',
      'banner_minimal',
      'title_novice',
      'badge_spark',
    ],
    solvedTopicIds: [],
    solvedPracticeIds: [],
    mistakeBank: [],
    favoriteBank: [],
    streakDays: [],
    currentStreak: 0,
    longestStreak: 0,
    claimedSeasonIds: [],
    questState,
    settings: params.settings,
  };

  const basePub: PublicProfile = {
    uid: params.uid,
    isPublic: true,
    activeUsername: handle,
    ownedUsernames: [handle],
    displayName: params.displayName.trim(),
    trackId: params.trackId,
    eloGeneral: 1000,
    eloMath: 1000,
    eloPhysics: 1000,
    peakElo: 1000,
    peakCategory: 'general',
    winStreak: 0,
    maxWinStreak: 0,
    wins: 0,
    losses: 0,
    topicsCompleted: 0,
    xp: 0,
    level: 1,
    avatarId: 'default',
    customAvatarUrl: '',
    nameStyleId: 'namestyle_default',
    frameId: 'frame_none',
    bannerId: 'banner_minimal',
    titleId: 'title_novice',
    badgeId: 'badge_spark',
  };

  try {
    const assignedId = await runTransaction(db, async (tx) => {
      const counterRef = doc(db, 'counters', 'users');
      const claimRef = doc(db, 'usernames', handle);

      const [counterSnap, claimSnap] = await Promise.all([
        tx.get(counterRef),
        tx.get(claimRef),
      ]);

      if (claimSnap.exists()) {
        throw new Error('Этот @username только что заняли');
      }

      const staticId = counterSnap.exists() ? Number(counterSnap.data()?.nextId || 1) : 1;
      if (!counterSnap.exists()) {
        tx.set(counterRef, { nextId: staticId + 1 });
      } else {
        tx.update(counterRef, { nextId: staticId + 1 });
      }

      tx.set(claimRef, {
        ownerUid: params.uid,
        handle,
        claimedAt: serverTimestamp(),
      });

      tx.set(doc(db, 'users', params.uid), {
        ...basePriv,
        staticId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      tx.set(doc(db, 'publicProfiles', params.uid), {
        ...basePub,
        staticId,
        updatedAt: serverTimestamp(),
      });

      return staticId;
    });

    return {
      priv: { ...basePriv, staticId: assignedId },
      pub: { ...basePub, staticId: assignedId },
      matches: [],
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${params.uid}`);
  }
}

export async function claimNewUsernameSlotHandle(params: {
  priv: UserPrivate;
  pub: PublicProfile;
  newHandle: string;
}): Promise<{ priv: UserPrivate; pub: PublicProfile }> {
  const clean = params.newHandle.trim().toLowerCase();
  if (params.priv.ownedUsernames.length >= params.priv.usernameSlotLimit) {
    throw new Error('Все слоты @username заняты. Купите дополнительный слот в магазине.');
  }
  const avail = await isUsernameAvailable(clean);
  if (!avail.available) {
    throw new Error(avail.reason || 'Юзернейм недоступен');
  }

  const nextOwned = [...params.priv.ownedUsernames, clean];
  const nextPriv = { ...params.priv, ownedUsernames: nextOwned };
  const nextPub = { ...params.pub, ownedUsernames: nextOwned, activeUsername: clean };

  try {
    await runTransaction(db, async (tx) => {
      const claimRef = doc(db, 'usernames', clean);
      const claimSnap = await tx.get(claimRef);
      if (claimSnap.exists()) {
        throw new Error('Этот @username только что заняли');
      }
      tx.set(claimRef, {
        ownerUid: params.priv.uid,
        handle: clean,
        claimedAt: serverTimestamp(),
      });
      tx.update(doc(db, 'users', params.priv.uid), {
        ownedUsernames: nextOwned,
        updatedAt: serverTimestamp(),
      });
      tx.update(doc(db, 'publicProfiles', params.pub.uid), {
        ownedUsernames: nextOwned,
        activeUsername: clean,
        updatedAt: serverTimestamp(),
      });
    });
    return { priv: nextPriv, pub: nextPub };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `usernames/${clean}`);
  }
}

export async function renameOwnedUsername(params: {
  priv: UserPrivate;
  pub: PublicProfile;
  oldHandle: string;
  newHandle: string;
}): Promise<{ priv: UserPrivate; pub: PublicProfile }> {
  const cleanNew = params.newHandle.trim().toLowerCase();
  const cleanOld = params.oldHandle.trim().toLowerCase();
  if (cleanNew === cleanOld) return { priv: params.priv, pub: params.pub };

  const avail = await isUsernameAvailable(cleanNew);
  if (!avail.available) {
    throw new Error(avail.reason || 'Новый @username недоступен');
  }

  const nextOwned = params.priv.ownedUsernames.map((h) => (h === cleanOld ? cleanNew : h));
  const nextActive = params.pub.activeUsername === cleanOld ? cleanNew : params.pub.activeUsername;
  const nextPriv = { ...params.priv, ownedUsernames: nextOwned };
  const nextPub = { ...params.pub, ownedUsernames: nextOwned, activeUsername: nextActive };

  try {
    await runTransaction(db, async (tx) => {
      const newRef = doc(db, 'usernames', cleanNew);
      const oldRef = doc(db, 'usernames', cleanOld);
      const newSnap = await tx.get(newRef);
      if (newSnap.exists()) {
        throw new Error('Этот @username уже занят');
      }
      tx.set(newRef, {
        ownerUid: params.priv.uid,
        handle: cleanNew,
        claimedAt: serverTimestamp(),
      });
      tx.delete(oldRef);
      tx.update(doc(db, 'users', params.priv.uid), {
        ownedUsernames: nextOwned,
        updatedAt: serverTimestamp(),
      });
      tx.update(doc(db, 'publicProfiles', params.pub.uid), {
        ownedUsernames: nextOwned,
        activeUsername: nextActive,
        updatedAt: serverTimestamp(),
      });
    });
    return { priv: nextPriv, pub: nextPub };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `usernames/${cleanNew}`);
  }
}

export async function switchActiveUsername(params: {
  priv: UserPrivate;
  pub: PublicProfile;
  handle: string;
}): Promise<PublicProfile> {
  if (!params.priv.ownedUsernames.includes(params.handle)) {
    throw new Error('Этот @username не принадлежит вашему аккаунту');
  }
  const nextPub = { ...params.pub, activeUsername: params.handle };

  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'publicProfiles', params.pub.uid), {
      activeUsername: params.handle,
      ownedUsernames: params.priv.ownedUsernames,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return nextPub;
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `publicProfiles/${params.pub.uid}`);
  }
}

export async function buyUsernameSlot(params: {
  priv: UserPrivate;
}): Promise<UserPrivate> {
  const price = getNextUsernameSlotPrice(params.priv.usernameSlotLimit);
  if (price === null || params.priv.usernameSlotLimit >= MAX_USERNAME_SLOTS) {
    throw new Error('Достигнут максимальный лимит 100 слотов под @username');
  }
  if (params.priv.coins < price) {
    throw new Error(`Недостаточно монет (нужно ${price})`);
  }

  const nextPriv: UserPrivate = {
    ...params.priv,
    coins: params.priv.coins - price,
    usernameSlotLimit: params.priv.usernameSlotLimit + 1,
  };

  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', params.priv.uid), {
      coins: nextPriv.coins,
      usernameSlotLimit: nextPriv.usernameSlotLimit,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return nextPriv;
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${params.priv.uid}`);
  }
}

export async function buyShopItem(params: {
  priv: UserPrivate;
  itemId: string;
  price: number;
}): Promise<UserPrivate> {
  if (params.priv.purchasedItemIds.includes(params.itemId)) return params.priv;
  if (params.priv.coins < params.price) {
    throw new Error('Недостаточно монет для покупки');
  }

  const nextPriv: UserPrivate = {
    ...params.priv,
    coins: params.priv.coins - params.price,
    purchasedItemIds: [...params.priv.purchasedItemIds, params.itemId],
  };

  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', params.priv.uid), {
      coins: nextPriv.coins,
      purchasedItemIds: nextPriv.purchasedItemIds,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return nextPriv;
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${params.priv.uid}`);
  }
}

export async function equipCustomization(params: {
  pub: PublicProfile;
  patch: Partial<
    Pick<
      PublicProfile,
      | 'displayName'
      | 'trackId'
      | 'avatarId'
      | 'customAvatarUrl'
      | 'nameStyleId'
      | 'frameId'
      | 'bannerId'
      | 'titleId'
      | 'badgeId'
    >
  >;
}): Promise<PublicProfile> {
  const nextPub: PublicProfile = { ...params.pub, ...params.patch };

  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'publicProfiles', params.pub.uid), {
      ...params.patch,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return nextPub;
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `publicProfiles/${params.pub.uid}`);
  }
}

export async function persistSettings(params: {
  priv: UserPrivate;
  settings: AppSettings;
}): Promise<UserPrivate> {
  const nextPriv: UserPrivate = { ...params.priv, settings: params.settings };

  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', params.priv.uid), {
      settings: params.settings,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return nextPriv;
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${params.priv.uid}`);
  }
}

function getYesterdayKey(todayKey: string): string {
  const [y, m, d] = todayKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() - 1);
  return dt.toISOString().slice(0, 10);
}

export function computeUpdatedStreak(priv: UserPrivate): {
  streakDays: string[];
  currentStreak: number;
  longestStreak: number;
  streakBonusXp: number;
  streakBonusCoins: number;
  isNewDay: boolean;
} {
  const today = getTodayKey();
  const prevDays = Array.isArray(priv.streakDays) ? priv.streakDays : [];
  if (prevDays.includes(today)) {
    const cur = Math.max(1, priv.currentStreak || 1);
    const best = Math.max(cur, priv.longestStreak || 0);
    return {
      streakDays: prevDays.slice(-400),
      currentStreak: cur,
      longestStreak: best,
      streakBonusXp: 0,
      streakBonusCoins: 0,
      isNewDay: false,
    };
  }

  const yesterday = getYesterdayKey(today);
  const hadYesterday = prevDays.includes(yesterday);
  const nextCurrent = hadYesterday ? (priv.currentStreak || 0) + 1 : 1;
  const nextLongest = Math.max(priv.longestStreak || 0, nextCurrent);
  const nextDays = [...prevDays, today].slice(-400);

  return {
    streakDays: nextDays,
    currentStreak: nextCurrent,
    longestStreak: nextLongest,
    streakBonusXp: Math.min(50, 10 + (nextCurrent - 1) * 5),
    streakBonusCoins: Math.min(25, 5 + (nextCurrent - 1) * 2),
    isNewDay: true,
  };
}

function sanitizeSavedPracticeItem(item: SavedPracticeItem): SavedPracticeItem {
  const clean: SavedPracticeItem = {
    id: item.id,
    topicId: item.topicId,
    topicTitle: item.topicTitle,
    grade: item.grade,
    prompt: item.prompt,
    acceptedAnswers: [...item.acceptedAnswers],
    formatHint: item.formatHint,
    solutionSteps: [...item.solutionSteps],
    xpReward: item.xpReward,
    savedAtMs: item.savedAtMs,
  };
  if (typeof item.isOlympiad === 'boolean') {
    clean.isOlympiad = item.isOlympiad;
  }
  if (typeof item.wrongCount === 'number') {
    clean.wrongCount = item.wrongCount;
  }
  return clean;
}

export async function saveMistakeItem(params: {
  priv: UserPrivate;
  item: SavedPracticeItem;
}): Promise<UserPrivate> {
  const existingList = Array.isArray(params.priv.mistakeBank) ? params.priv.mistakeBank : [];
  const foundIdx = existingList.findIndex((x) => x.id === params.item.id);
  let nextList: SavedPracticeItem[];
  if (foundIdx >= 0) {
    const prev = existingList[foundIdx];
    const updated = sanitizeSavedPracticeItem({
      ...params.item,
      wrongCount: (prev.wrongCount || 1) + 1,
      savedAtMs: Date.now(),
    });
    nextList = [updated, ...existingList.filter((x) => x.id !== params.item.id)].slice(0, 60);
  } else {
    const created = sanitizeSavedPracticeItem({
      ...params.item,
      wrongCount: params.item.wrongCount || 1,
      savedAtMs: Date.now(),
    });
    nextList = [created, ...existingList].slice(0, 60);
  }

  const nextPriv: UserPrivate = { ...params.priv, mistakeBank: nextList };
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', params.priv.uid), {
      mistakeBank: nextList,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return nextPriv;
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${params.priv.uid}`);
  }
}

export async function removeMistakeItem(params: {
  priv: UserPrivate;
  itemId: string;
}): Promise<UserPrivate> {
  const existingList = Array.isArray(params.priv.mistakeBank) ? params.priv.mistakeBank : [];
  if (!existingList.some((x) => x.id === params.itemId)) return params.priv;
  const nextList = existingList.filter((x) => x.id !== params.itemId).map(sanitizeSavedPracticeItem);
  const nextPriv: UserPrivate = { ...params.priv, mistakeBank: nextList };
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', params.priv.uid), {
      mistakeBank: nextList,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return nextPriv;
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${params.priv.uid}`);
  }
}

export async function toggleFavoriteItem(params: {
  priv: UserPrivate;
  item: SavedPracticeItem;
}): Promise<UserPrivate> {
  const existingList = Array.isArray(params.priv.favoriteBank) ? params.priv.favoriteBank : [];
  const exists = existingList.some((x) => x.id === params.item.id);
  const nextList = exists
    ? existingList.filter((x) => x.id !== params.item.id).map(sanitizeSavedPracticeItem)
    : [sanitizeSavedPracticeItem({ ...params.item, savedAtMs: Date.now() }), ...existingList].slice(0, 60);

  const nextPriv: UserPrivate = { ...params.priv, favoriteBank: nextList };
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', params.priv.uid), {
      favoriteBank: nextList,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return nextPriv;
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${params.priv.uid}`);
  }
}

export async function persistLearningProgress(params: {
  priv: UserPrivate;
  pub: PublicProfile;
  xpGain: number;
  coinGain: number;
  solvedTopicId?: string;
  solvedPracticeId?: string;
  clearMistakeId?: string;
  questState: QuestState;
}): Promise<{ priv: UserPrivate; pub: PublicProfile; isNewStreakDay: boolean }> {
  const streak = computeUpdatedStreak(params.priv);
  const nextXp = params.priv.xp + params.xpGain + streak.streakBonusXp;
  const { level } = computeLevelFromXp(nextXp);

  const solvedTopicIds =
    params.solvedTopicId && !params.priv.solvedTopicIds.includes(params.solvedTopicId)
      ? [...params.priv.solvedTopicIds, params.solvedTopicId]
      : params.priv.solvedTopicIds;

  const rawPracticeId = params.solvedPracticeId?.slice(0, 60);
  const solvedPracticeIds =
    rawPracticeId && !params.priv.solvedPracticeIds.includes(rawPracticeId)
      ? [...params.priv.solvedPracticeIds, rawPracticeId].slice(-1600)
      : params.priv.solvedPracticeIds;

  const currentMistakes = Array.isArray(params.priv.mistakeBank) ? params.priv.mistakeBank : [];
  const nextMistakes = params.clearMistakeId
    ? currentMistakes.filter((m) => m.id !== params.clearMistakeId).map(sanitizeSavedPracticeItem)
    : currentMistakes;

  const nextPriv: UserPrivate = {
    ...params.priv,
    xp: nextXp,
    level,
    coins: params.priv.coins + params.coinGain + streak.streakBonusCoins,
    solvedTopicIds,
    solvedPracticeIds,
    mistakeBank: nextMistakes,
    streakDays: streak.streakDays,
    currentStreak: streak.currentStreak,
    longestStreak: streak.longestStreak,
    questState: params.questState,
  };

  const nextPub: PublicProfile = {
    ...params.pub,
    xp: nextXp,
    level,
    topicsCompleted: solvedTopicIds.length,
  };

  try {
    const batch = writeBatch(db);
    const userPatch: Record<string, unknown> = {
      xp: nextPriv.xp,
      level: nextPriv.level,
      coins: nextPriv.coins,
      solvedTopicIds: nextPriv.solvedTopicIds,
      solvedPracticeIds: nextPriv.solvedPracticeIds,
      streakDays: nextPriv.streakDays,
      currentStreak: nextPriv.currentStreak,
      longestStreak: nextPriv.longestStreak,
      questState: nextPriv.questState,
      updatedAt: serverTimestamp(),
    };
    if (params.clearMistakeId) {
      userPatch.mistakeBank = nextMistakes;
    }
    batch.update(doc(db, 'users', params.priv.uid), userPatch);
    batch.update(doc(db, 'publicProfiles', params.pub.uid), {
      topicsCompleted: nextPub.topicsCompleted,
      xp: nextPub.xp,
      level: nextPub.level,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return { priv: nextPriv, pub: nextPub, isNewStreakDay: streak.isNewDay };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${params.priv.uid}`);
  }
}

export async function claimQuestReward(params: {
  priv: UserPrivate;
  pub: PublicProfile;
  questId: string;
  questType: 'daily' | 'weekly';
  xpReward: number;
  coinReward: number;
}): Promise<{ priv: UserPrivate; pub: PublicProfile }> {
  const qs = { ...params.priv.questState };
  if (params.questType === 'daily') {
    const cur = qs.daily[params.questId] || { progress: 0, claimed: false };
    qs.daily = { ...qs.daily, [params.questId]: { ...cur, claimed: true } };
  } else {
    const cur = qs.weekly[params.questId] || { progress: 0, claimed: false };
    qs.weekly = { ...qs.weekly, [params.questId]: { ...cur, claimed: true } };
  }

  const nextXp = params.priv.xp + params.xpReward;
  const { level } = computeLevelFromXp(nextXp);
  const nextPriv: UserPrivate = {
    ...params.priv,
    coins: params.priv.coins + params.coinReward,
    xp: nextXp,
    level,
    questState: qs,
  };
  const nextPub: PublicProfile = {
    ...params.pub,
    xp: nextXp,
    level,
  };

  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', params.priv.uid), {
      coins: nextPriv.coins,
      xp: nextPriv.xp,
      level: nextPriv.level,
      questState: nextPriv.questState,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'publicProfiles', params.pub.uid), {
      xp: nextPub.xp,
      level: nextPub.level,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return { priv: nextPriv, pub: nextPub };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${params.priv.uid}`);
  }
}

export async function recordCompletedMatch(params: {
  priv: UserPrivate;
  pub: PublicProfile;
  match: Omit<MatchRecord, 'id' | 'createdAtMs'>;
  isFriendly?: boolean;
}): Promise<{ priv: UserPrivate; pub: PublicProfile; savedMatch: MatchRecord }> {
  const { priv, pub, match, isFriendly = false } = params;

  const eloGeneral =
    !isFriendly && match.category === 'general' ? match.eloAfter : pub.eloGeneral;
  const eloMath = !isFriendly && match.category === 'math' ? match.eloAfter : pub.eloMath;
  const eloPhysics =
    !isFriendly && match.category === 'physics' ? match.eloAfter : pub.eloPhysics;

  const { peakElo, peakCategory } = isFriendly
    ? { peakElo: pub.peakElo, peakCategory: pub.peakCategory }
    : getPeakEloCategory(eloGeneral, eloMath, eloPhysics);

  const streak = computeUpdatedStreak(priv);
  const nextWinStreak = isFriendly ? pub.winStreak : match.won ? pub.winStreak + 1 : 0;
  const nextMaxWinStreak = isFriendly
    ? pub.maxWinStreak
    : Math.max(pub.maxWinStreak, nextWinStreak);
  const nextXp = priv.xp + match.xpEarned + streak.streakBonusXp;
  const { level } = computeLevelFromXp(nextXp);

  const qs = normalizeDailyQuests(priv.questState);
  const nextDaily = { ...qs.daily };
  const nextWeekly = { ...qs.weekly };

  if (match.mode === 'blitz') {
    const prev = nextDaily.dq_blitz_2 || { progress: 0, claimed: false };
    nextDaily.dq_blitz_2 = { ...prev, progress: prev.progress + 1 };
  }
  if (!isFriendly && match.mode === 'full' && match.won) {
    const prev = nextWeekly.wq_full_wins_3 || { progress: 0, claimed: false };
    nextWeekly.wq_full_wins_3 = { ...prev, progress: prev.progress + 1 };
  }
  if (!isFriendly) {
    const prevEloQ = nextWeekly.wq_elo_1200 || { progress: 0, claimed: false };
    nextWeekly.wq_elo_1200 = {
      ...prevEloQ,
      progress: Math.max(prevEloQ.progress, peakElo),
    };
  }

  const nextQuestState: QuestState = {
    ...qs,
    daily: nextDaily,
    weekly: nextWeekly,
  };

  const nextPriv: UserPrivate = {
    ...priv,
    coins: priv.coins + match.coinsEarned + streak.streakBonusCoins,
    xp: nextXp,
    level,
    streakDays: streak.streakDays,
    currentStreak: streak.currentStreak,
    longestStreak: streak.longestStreak,
    questState: nextQuestState,
  };

  const nextPub: PublicProfile = {
    ...pub,
    eloGeneral,
    eloMath,
    eloPhysics,
    peakElo,
    peakCategory,
    winStreak: nextWinStreak,
    maxWinStreak: nextMaxWinStreak,
    wins: isFriendly ? pub.wins : pub.wins + (match.won ? 1 : 0),
    losses: isFriendly ? pub.losses : pub.losses + (match.won ? 0 : 1),
    xp: nextXp,
    level,
  };

  const matchId = `m_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const savedMatch: MatchRecord = {
    ...match,
    id: matchId,
    createdAtMs: Date.now(),
  };

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'publicProfiles', pub.uid, 'matches', matchId), {
      ...match,
      createdAt: serverTimestamp(),
    });
    batch.update(doc(db, 'users', priv.uid), {
      coins: nextPriv.coins,
      xp: nextPriv.xp,
      level: nextPriv.level,
      streakDays: nextPriv.streakDays,
      currentStreak: nextPriv.currentStreak,
      longestStreak: nextPriv.longestStreak,
      questState: nextPriv.questState,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'publicProfiles', pub.uid), {
      eloGeneral: nextPub.eloGeneral,
      eloMath: nextPub.eloMath,
      eloPhysics: nextPub.eloPhysics,
      peakElo: nextPub.peakElo,
      peakCategory: nextPub.peakCategory,
      winStreak: nextPub.winStreak,
      maxWinStreak: nextPub.maxWinStreak,
      wins: nextPub.wins,
      losses: nextPub.losses,
      xp: nextPub.xp,
      level: nextPub.level,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return { priv: nextPriv, pub: nextPub, savedMatch };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `publicProfiles/${pub.uid}/matches/${matchId}`);
  }
}

// --- Real-Time Invite-Code PvP Duel Rooms ---
function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function sanitizeDuelQuestion(q: DuelQuestionItem): DuelQuestionItem {
  const clean: DuelQuestionItem = {
    id: q.id,
    kind: q.kind,
    subjectLabel: q.subjectLabel,
    prompt: q.prompt,
    explanation: q.explanation,
  };
  if (typeof q.title === 'string') clean.title = q.title;
  if (Array.isArray(q.options)) clean.options = [...q.options];
  if (typeof q.correctIndex === 'number') clean.correctIndex = q.correctIndex;
  if (Array.isArray(q.acceptedAnswers)) clean.acceptedAnswers = [...q.acceptedAnswers];
  if (typeof q.formatHint === 'string') clean.formatHint = q.formatHint;
  if (typeof q.isOlympiad === 'boolean') clean.isOlympiad = q.isOlympiad;
  return clean;
}

export async function createDuelRoom(params: {
  pub: PublicProfile;
  elo: number;
  mode: MatchMode;
  category: EloCategory;
  questions: DuelQuestionItem[];
}): Promise<DuelRoom> {
  const cleanQuestions = params.questions.map(sanitizeDuelQuestion);
  const clampedElo = Math.max(100, Math.min(5000, Math.round(params.elo)));

  for (let attempt = 0; attempt < 5; attempt++) {
    const roomCode = generateRoomCode();
    const roomRef = doc(db, 'duelRooms', roomCode);
    try {
      const created = await runTransaction(db, async (tx) => {
        const snap = await tx.get(roomRef);
        if (snap.exists()) return null;

        const roomData: DuelRoom = {
          roomCode,
          hostUid: params.pub.uid,
          hostName: params.pub.displayName.slice(0, 40),
          hostUsername: params.pub.activeUsername,
          hostElo: clampedElo,
          hostAvatarUrl: params.pub.customAvatarUrl || '',
          hostFrameId: params.pub.frameId || 'frame_none',
          guestUid: '',
          guestName: '',
          guestUsername: '',
          guestElo: 1000,
          guestAvatarUrl: '',
          guestFrameId: 'frame_none',
          mode: params.mode,
          category: params.category,
          status: 'waiting',
          questions: cleanQuestions,
          hostProgress: 0,
          guestProgress: 0,
          hostScore: 0,
          guestScore: 0,
          hostAccuracy: 0,
          guestAccuracy: 0,
          hostAvgTimeSec: 0,
          guestAvgTimeSec: 0,
          hostFinished: false,
          guestFinished: false,
        };

        tx.set(roomRef, {
          ...roomData,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        return { ...roomData, createdAtMs: Date.now() };
      });
      if (created) return created;
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `duelRooms/${roomCode}`);
    }
  }
  throw new Error('Не удалось сгенерировать свободный код комнаты. Попробуйте ещё раз.');
}

export async function joinDuelRoom(params: {
  roomCode: string;
  pub: PublicProfile;
  elo: number;
}): Promise<DuelRoom> {
  const cleanCode = params.roomCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (cleanCode.length !== 6) {
    throw new Error('Код комнаты должен состоять ровно из 6 символов.');
  }

  const roomRef = doc(db, 'duelRooms', cleanCode);
  const clampedElo = Math.max(100, Math.min(5000, Math.round(params.elo)));

  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) {
        throw new Error('Комната с таким кодом не найдена.');
      }
      const data = snap.data() as DuelRoom;
      if (data.hostUid === params.pub.uid) {
        throw new Error('Нельзя подключиться к собственной комнате.');
      }
      if (data.status !== 'waiting' || data.guestUid !== '') {
        throw new Error('Комната уже занята или матч завершён.');
      }

      const patch = {
        guestUid: params.pub.uid,
        guestName: params.pub.displayName.slice(0, 40),
        guestUsername: params.pub.activeUsername,
        guestElo: clampedElo,
        guestAvatarUrl: params.pub.customAvatarUrl || '',
        guestFrameId: params.pub.frameId || 'frame_none',
        status: 'active' as const,
        updatedAt: serverTimestamp(),
      };

      tx.update(roomRef, patch);
      return {
        ...data,
        ...patch,
      };
    });
  } catch (err) {
    if (err instanceof Error && (
      err.message.includes('Комната') ||
      err.message.includes('собственной') ||
      err.message.includes('Код комнаты')
    )) {
      throw err;
    }
    handleFirestoreError(err, OperationType.UPDATE, `duelRooms/${cleanCode}`);
  }
}

export async function cancelDuelRoom(roomCode: string): Promise<void> {
  const cleanCode = roomCode.trim().toUpperCase();
  if (!cleanCode) return;
  try {
    await runTransaction(db, async (tx) => {
      const ref = doc(db, 'duelRooms', cleanCode);
      const snap = await tx.get(ref);
      if (!snap.exists()) return;
      const data = snap.data() as DuelRoom;
      if (data.status !== 'waiting') return;
      tx.update(ref, {
        status: 'cancelled',
        updatedAt: serverTimestamp(),
      });
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `duelRooms/${cleanCode}`);
  }
}

// --- Biweekly Leaderboard Seasons & Reward Claims ---
export async function fetchSeasonResults(): Promise<SeasonResult[]> {
  try {
    const q = query(
      collection(db, 'seasonResults'),
      where('isPublic', '==', true),
      limit(20)
    );
    const snap = await getDocs(q);
    const list: SeasonResult[] = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data();
      list.push({
        seasonId: data.seasonId,
        seasonNumber: Number(data.seasonNumber || 1),
        isPublic: true,
        startMs: Number(data.startMs || 0),
        endMs: Number(data.endMs || 0),
        winners: Array.isArray(data.winners) ? (data.winners as SeasonWinnerEntry[]) : [],
        sealedByUid: String(data.sealedByUid || ''),
        createdAtMs:
          data.createdAt && typeof data.createdAt.toMillis === 'function'
            ? data.createdAt.toMillis()
            : Date.now(),
      });
    });
    list.sort((a, b) => b.seasonNumber - a.seasonNumber);
    return list;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'seasonResults');
  }
}

export async function sealPreviousSeasonIfDue(callerUid: string): Promise<SeasonResult | null> {
  const prev = getPreviousEndedSeasonInfo();
  if (!prev) return null;

  const ref = doc(db, 'seasonResults', prev.seasonId);
  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      const data = existingSnap.data();
      return {
        seasonId: data.seasonId,
        seasonNumber: Number(data.seasonNumber || prev.seasonNumber),
        isPublic: true,
        startMs: Number(data.startMs || prev.startMs),
        endMs: Number(data.endMs || prev.endMs),
        winners: Array.isArray(data.winners) ? (data.winners as SeasonWinnerEntry[]) : [],
        sealedByUid: String(data.sealedByUid || ''),
        createdAtMs:
          data.createdAt && typeof data.createdAt.toMillis === 'function'
            ? data.createdAt.toMillis()
            : Date.now(),
      };
    }

    const allProfiles = await fetchAllPublicProfiles();
    const sorted = allProfiles
      .filter((p) => !p.isDemoBot)
      .sort((a, b) => {
        if (b.peakElo !== a.peakElo) return b.peakElo - a.peakElo;
        return b.wins - a.wins;
      })
      .slice(0, 100);

    const winners: SeasonWinnerEntry[] = sorted.map((p, idx) => ({
      uid: p.uid,
      rank: idx + 1,
      displayName: p.displayName,
      activeUsername: p.activeUsername,
      peakElo: p.peakElo,
      wins: p.wins,
    }));

    await runTransaction(db, async (tx) => {
      const checkSnap = await tx.get(ref);
      if (checkSnap.exists()) return;
      tx.set(ref, {
        seasonId: prev.seasonId,
        seasonNumber: prev.seasonNumber,
        isPublic: true,
        startMs: prev.startMs,
        endMs: prev.endMs,
        winners,
        sealedByUid: callerUid,
        createdAt: serverTimestamp(),
      });
    });

    return {
      seasonId: prev.seasonId,
      seasonNumber: prev.seasonNumber,
      isPublic: true,
      startMs: prev.startMs,
      endMs: prev.endMs,
      winners,
      sealedByUid: callerUid,
      createdAtMs: Date.now(),
    };
  } catch (err) {
    console.warn('Season snapshot check skipped:', err);
    return null;
  }
}

export async function claimSeasonReward(params: {
  priv: UserPrivate;
  pub: PublicProfile;
  seasonResult: SeasonResult;
}): Promise<{
  priv: UserPrivate;
  pub: PublicProfile;
  reward: SeasonRewardSpec;
  rank: number;
}> {
  const { priv, pub, seasonResult } = params;
  const alreadyClaimed = Array.isArray(priv.claimedSeasonIds)
    ? priv.claimedSeasonIds
    : [];
  if (alreadyClaimed.includes(seasonResult.seasonId)) {
    throw new Error('Награда за этот 2-недельный сезон уже получена');
  }

  const entry = seasonResult.winners.find((w) => w.uid === priv.uid);
  if (!entry) {
    throw new Error('Вы не вошли в Топ-100 этого сезона');
  }

  const reward = getSeasonRewardForRank(entry.rank);
  if (!reward) {
    throw new Error('Для этого места награда не предусмотрена');
  }

  const nextCoins = priv.coins + reward.coins;
  const nextXp = priv.xp + reward.xp;
  const { level } = computeLevelFromXp(nextXp);

  const itemsToGrant = [reward.specialItemId, reward.badgeId].filter(
    (id): id is string => Boolean(id) && !priv.purchasedItemIds.includes(id as string)
  );
  const nextPurchasedItemIds = [...priv.purchasedItemIds, ...itemsToGrant];
  const nextClaimedSeasonIds = [...alreadyClaimed, seasonResult.seasonId].slice(-100);

  const nextPriv: UserPrivate = {
    ...priv,
    coins: nextCoins,
    xp: nextXp,
    level,
    purchasedItemIds: nextPurchasedItemIds,
    claimedSeasonIds: nextClaimedSeasonIds,
  };

  const nextPub: PublicProfile = {
    ...pub,
    xp: nextXp,
    level,
  };

  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', priv.uid), {
      coins: nextPriv.coins,
      xp: nextPriv.xp,
      level: nextPriv.level,
      purchasedItemIds: nextPriv.purchasedItemIds,
      claimedSeasonIds: nextPriv.claimedSeasonIds,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'publicProfiles', pub.uid), {
      xp: nextPub.xp,
      level: nextPub.level,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return { priv: nextPriv, pub: nextPub, reward, rank: entry.rank };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${priv.uid}`);
  }
}

export function subscribeDuelRoom(
  roomCode: string,
  onRoom: (room: DuelRoom | null) => void,
  onError?: (err: Error) => void
): () => void {
  const cleanCode = roomCode.trim().toUpperCase();
  const ref = doc(db, 'duelRooms', cleanCode);
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onRoom(null);
        return;
      }
      const data = snap.data();
      onRoom({
        ...(data as DuelRoom),
        createdAtMs:
          data.createdAt && typeof data.createdAt.toMillis === 'function'
            ? data.createdAt.toMillis()
            : Date.now(),
      });
    },
    (err) => {
      if (onError) {
        onError(err);
      } else {
        console.error('Duel room snapshot error:', err);
      }
    }
  );
}

export async function updateDuelParticipantProgress(params: {
  roomCode: string;
  role: 'host' | 'guest';
  progress: number;
  score: number;
  accuracy: number;
  avgTimeSec: number;
  finished: boolean;
}): Promise<void> {
  const cleanCode = params.roomCode.trim().toUpperCase();
  const roomRef = doc(db, 'duelRooms', cleanCode);

  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return;
      const data = snap.data() as DuelRoom;
      if (data.status !== 'active') return;

      const bothFinished =
        params.role === 'host'
          ? params.finished && Boolean(data.guestFinished)
          : params.finished && Boolean(data.hostFinished);
      const nextStatus = bothFinished ? 'finished' : 'active';

      const clampedAcc = Math.max(0, Math.min(100, Math.round(params.accuracy)));
      const clampedAvg = Math.max(0, Math.min(3600, Math.round(params.avgTimeSec * 10) / 10));

      if (params.role === 'host') {
        tx.update(roomRef, {
          hostProgress: params.progress,
          hostScore: params.score,
          hostAccuracy: clampedAcc,
          hostAvgTimeSec: clampedAvg,
          hostFinished: params.finished,
          status: nextStatus,
          updatedAt: serverTimestamp(),
        });
      } else {
        tx.update(roomRef, {
          guestProgress: params.progress,
          guestScore: params.score,
          guestAccuracy: clampedAcc,
          guestAvgTimeSec: clampedAvg,
          guestFinished: params.finished,
          status: nextStatus,
          updatedAt: serverTimestamp(),
        });
      }
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `duelRooms/${cleanCode}`);
  }
}
