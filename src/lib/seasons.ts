// Biweekly (every 14 days) competitive leaderboard season schedule & reward definitions

export const TWO_WEEKS_MS = 14 * 24 * 60 * 60 * 1000;
// Anchor: Monday 2026-11-30 00:00:00 UTC
export const SEASON_EPOCH_START_MS = Date.UTC(2026, 10, 30, 0, 0, 0);

export interface SeasonInfo {
  seasonId: string;
  seasonNumber: number;
  startMs: number;
  endMs: number;
  remainingMs: number;
  dateRangeLabel: string;
}

export interface SeasonRewardSpec {
  rankLabel: string;
  minRank: number;
  maxRank: number;
  coins: number;
  xp: number;
  badgeId: string | null;
  badgeName: string | null;
  specialItemId: string | null;
  specialItemName: string | null;
  tierName: string;
}

export const SEASON_REWARD_TIERS: SeasonRewardSpec[] = [
  {
    rankLabel: '1 место',
    minRank: 1,
    maxRank: 1,
    coins: 10000,
    xp: 10000,
    badgeId: 'badge_season_top1',
    badgeName: 'Корона Лидера #1',
    specialItemId: 'banner_season_sovereign',
    specialItemName: 'Баннер «Триумф Суверена»',
    tierName: 'Абсолютный чемпион сезона',
  },
  {
    rankLabel: '2 место',
    minRank: 2,
    maxRank: 2,
    coins: 5000,
    xp: 5000,
    badgeId: 'badge_season_top2',
    badgeName: 'Серебряный Триумф #2',
    specialItemId: null,
    specialItemName: null,
    tierName: 'Серебряный призёр сезона',
  },
  {
    rankLabel: '3 место',
    minRank: 3,
    maxRank: 3,
    coins: 3000,
    xp: 3000,
    badgeId: 'badge_season_top3',
    badgeName: 'Бронзовый Титан #3',
    specialItemId: null,
    specialItemName: null,
    tierName: 'Бронзовый призёр сезона',
  },
  {
    rankLabel: '4–5 место',
    minRank: 4,
    maxRank: 5,
    coins: 1000,
    xp: 1000,
    badgeId: 'badge_season_top5',
    badgeName: 'Элита Топ-5',
    specialItemId: null,
    specialItemName: null,
    tierName: 'Элита Топ-5',
  },
  {
    rankLabel: '6–100 место',
    minRank: 6,
    maxRank: 100,
    coins: 100,
    xp: 100,
    badgeId: null,
    badgeName: null,
    specialItemId: null,
    specialItemName: null,
    tierName: 'Призёр Топ-100',
  },
];

function formatShortRuDate(ms: number): string {
  return new Date(ms).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
}

export function getSeasonInfoForNumber(seasonNumber: number, nowMs = Date.now()): SeasonInfo {
  const num = Math.max(1, seasonNumber);
  const startMs = SEASON_EPOCH_START_MS + (num - 1) * TWO_WEEKS_MS;
  const endMs = startMs + TWO_WEEKS_MS;
  return {
    seasonId: `s${num}`,
    seasonNumber: num,
    startMs,
    endMs,
    remainingMs: Math.max(0, endMs - nowMs),
    dateRangeLabel: `${formatShortRuDate(startMs)} — ${formatShortRuDate(endMs)}`,
  };
}

export function getCurrentSeasonInfo(nowMs = Date.now()): SeasonInfo {
  const elapsed = Math.max(0, nowMs - SEASON_EPOCH_START_MS);
  const seasonNumber = Math.floor(elapsed / TWO_WEEKS_MS) + 1;
  return getSeasonInfoForNumber(seasonNumber, nowMs);
}

export function getPreviousEndedSeasonInfo(nowMs = Date.now()): SeasonInfo | null {
  const current = getCurrentSeasonInfo(nowMs);
  if (current.seasonNumber <= 1) return null;
  return getSeasonInfoForNumber(current.seasonNumber - 1, nowMs);
}

export function getSeasonRewardForRank(rank: number): SeasonRewardSpec | null {
  if (!Number.isFinite(rank) || rank < 1 || rank > 100) return null;
  return (
    SEASON_REWARD_TIERS.find((tier) => rank >= tier.minRank && rank <= tier.maxRank) || null
  );
}

export function formatCountdownDHMS(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return `${days}д ${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
