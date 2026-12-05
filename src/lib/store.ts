import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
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
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  AppSettings,
  MatchRecord,
  PublicProfile,
  QuestState,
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
      priv = privSnap.data() as UserPrivate;
      priv.questState = normalizeDailyQuests(priv.questState);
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

export async function persistLearningProgress(params: {
  priv: UserPrivate;
  pub: PublicProfile;
  xpGain: number;
  coinGain: number;
  solvedTopicId?: string;
  solvedPracticeId?: string;
  questState: QuestState;
}): Promise<{ priv: UserPrivate; pub: PublicProfile }> {
  const nextXp = params.priv.xp + params.xpGain;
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

  const nextPriv: UserPrivate = {
    ...params.priv,
    xp: nextXp,
    level,
    coins: params.priv.coins + params.coinGain,
    solvedTopicIds,
    solvedPracticeIds,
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
    batch.update(doc(db, 'users', params.priv.uid), {
      xp: nextPriv.xp,
      level: nextPriv.level,
      coins: nextPriv.coins,
      solvedTopicIds: nextPriv.solvedTopicIds,
      solvedPracticeIds: nextPriv.solvedPracticeIds,
      questState: nextPriv.questState,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'publicProfiles', params.pub.uid), {
      topicsCompleted: nextPub.topicsCompleted,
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
}): Promise<{ priv: UserPrivate; pub: PublicProfile; savedMatch: MatchRecord }> {
  const { priv, pub, match } = params;

  const eloGeneral =
    match.category === 'general' ? match.eloAfter : pub.eloGeneral;
  const eloMath = match.category === 'math' ? match.eloAfter : pub.eloMath;
  const eloPhysics =
    match.category === 'physics' ? match.eloAfter : pub.eloPhysics;

  const { peakElo, peakCategory } = getPeakEloCategory(
    eloGeneral,
    eloMath,
    eloPhysics
  );

  const nextWinStreak = match.won ? pub.winStreak + 1 : 0;
  const nextMaxWinStreak = Math.max(pub.maxWinStreak, nextWinStreak);
  const nextXp = priv.xp + match.xpEarned;
  const { level } = computeLevelFromXp(nextXp);

  const qs = normalizeDailyQuests(priv.questState);
  const nextDaily = { ...qs.daily };
  const nextWeekly = { ...qs.weekly };

  if (match.mode === 'blitz') {
    const prev = nextDaily.dq_blitz_2 || { progress: 0, claimed: false };
    nextDaily.dq_blitz_2 = { ...prev, progress: prev.progress + 1 };
  }
  if (match.mode === 'full' && match.won) {
    const prev = nextWeekly.wq_full_wins_3 || { progress: 0, claimed: false };
    nextWeekly.wq_full_wins_3 = { ...prev, progress: prev.progress + 1 };
  }
  const prevEloQ = nextWeekly.wq_elo_1200 || { progress: 0, claimed: false };
  nextWeekly.wq_elo_1200 = {
    ...prevEloQ,
    progress: Math.max(prevEloQ.progress, peakElo),
  };

  const nextQuestState: QuestState = {
    ...qs,
    daily: nextDaily,
    weekly: nextWeekly,
  };

  const nextPriv: UserPrivate = {
    ...priv,
    coins: priv.coins + match.coinsEarned,
    xp: nextXp,
    level,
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
    wins: pub.wins + (match.won ? 1 : 0),
    losses: pub.losses + (match.won ? 0 : 1),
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
