import { EloBreakdown, EloCategory, MatchMode } from '../types/smartEra';

export interface EloComputationInput {
  playerElo: number;
  opponentElo: number;
  won: boolean;
  isDraw?: boolean;
  correctCount: number;
  totalCount: number;
  avgTimeSec: number;
  parTimeSec: number;
  mode: MatchMode;
}

export interface EloComputationResult {
  eloBefore: number;
  eloAfter: number;
  delta: number;
  breakdown: EloBreakdown;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function computeDynamicElo(input: EloComputationInput): EloComputationResult {
  const {
    playerElo,
    opponentElo,
    won,
    isDraw = false,
    correctCount,
    totalCount,
    avgTimeSec,
    parTimeSec,
    mode,
  } = input;

  const accuracy = totalCount > 0 ? clamp(correctCount / totalCount, 0, 1) : 0;
  const expectedScore = 1 / (1 + Math.pow(10, (opponentElo - playerElo) / 400));
  const actualOutcome = isDraw ? 0.5 : won ? 1 : 0;

  // Base K scales slightly by mode intensity
  const kFactor = mode === 'full' ? 38 : 30;
  const baseDelta = Math.round(kFactor * (actualOutcome - expectedScore));

  // Accuracy factor: high precision boosts gains and softens losses
  const accuracyBonus =
    accuracy >= 0.9
      ? 8
      : accuracy >= 0.75
        ? 4
        : accuracy >= 0.5
          ? 0
          : -5;

  // Speed factor: faster than par time grants extra points when accurate
  const speedRatio = parTimeSec > 0 ? avgTimeSec / parTimeSec : 1;
  const speedBonus =
    accuracy >= 0.5
      ? speedRatio <= 0.55
        ? 7
        : speedRatio <= 0.85
          ? 4
          : speedRatio <= 1.1
            ? 1
            : -2
      : -3;

  let rawDelta = baseDelta + accuracyBonus + speedBonus;
  let mercyAdjustment = 0;
  let mercyApplied = false;

  if (won) {
    // Ensure a true win always gives at least +6 up to +50
    rawDelta = clamp(Math.max(6, rawDelta), 6, 50);
  } else if (isDraw) {
    rawDelta = clamp(rawDelta, -12, 18);
  } else {
    // Special mercy rule for a defeated player with near-perfect accuracy and brisk pace
    if (accuracy >= 0.9 && speedRatio <= 1.05) {
      mercyAdjustment = Math.abs(rawDelta) > 1 ? Math.abs(rawDelta) - 1 : 0;
      rawDelta = -1;
      mercyApplied = true;
    } else if (accuracy >= 0.8) {
      const softened = Math.max(-8, rawDelta + 5);
      mercyAdjustment = Math.max(0, softened - rawDelta);
      rawDelta = softened;
      mercyApplied = mercyAdjustment > 0;
    } else {
      rawDelta = clamp(Math.min(-2, rawDelta), -50, -2);
    }
  }

  const delta = clamp(rawDelta, -50, 50);
  const eloAfter = Math.max(100, playerElo + delta);

  const summaryParts = [
    won ? 'Победа в матче' : isDraw ? 'Ничья' : 'Поражение в матче',
    `Точность ${Math.round(accuracy * 100)}% (${accuracyBonus >= 0 ? '+' : ''}${accuracyBonus})`,
    `Темп ${Math.round(avgTimeSec)}с (${speedBonus >= 0 ? '+' : ''}${speedBonus})`,
  ];
  if (mercyApplied) {
    summaryParts.push('Смягчение штрафа за высокую точность');
  }

  return {
    eloBefore: playerElo,
    eloAfter,
    delta,
    breakdown: {
      baseDelta,
      accuracyBonus,
      speedBonus,
      mercyAdjustment,
      mercyApplied,
      summary: summaryParts.join(' · '),
    },
  };
}

export interface AdaptiveBotProfile {
  name: string;
  username: string;
  elo: number;
  tierLabel: string;
  accuracyProb: number;
  avgBlitzDelayMs: number;
  fullSolveProb: number;
  fullAvgSolveSec: number;
}

const BOT_PERSONAS = [
  { name: 'Ада Гаусс', username: 'gauss_bot' },
  { name: 'Макс Эйлер', username: 'euler_ai' },
  { name: 'Тео Максвелл', username: 'maxwell_sim' },
  { name: 'Нора Нётер', username: 'noether_core' },
  { name: 'Лев Ландау-AI', username: 'landau_bot' },
];

export function getBotDifficultyTierLabel(elo: number): string {
  if (elo >= 1800) return 'Гроссмейстер';
  if (elo >= 1500) return 'Мастер';
  if (elo >= 1250) return 'Продвинутый';
  if (elo >= 1050) return 'Уверенный';
  return 'Новичок';
}

export function createAdaptiveBot(playerElo: number, category: EloCategory): AdaptiveBotProfile {
  const persona = BOT_PERSONAS[Math.floor(Math.random() * BOT_PERSONAS.length)];
  const offset = Math.round((Math.random() - 0.35) * 110);
  const botElo = Math.max(800, Math.min(2600, playerElo + offset));
  // Skill scales smoothly from 0 (800 ELO) to 1 (2000+ ELO)
  const normalizedSkill = clamp((botElo - 800) / 1200, 0.05, 1);

  const categorySuffix =
    category === 'math' ? ' · Мат' : category === 'physics' ? ' · Физ' : '';

  return {
    name: `${persona.name}${categorySuffix}`,
    username: persona.username,
    elo: botElo,
    tierLabel: getBotDifficultyTierLabel(botElo),
    accuracyProb: clamp(0.46 + normalizedSkill * 0.50, 0.44, 0.96),
    avgBlitzDelayMs: Math.round(9200 - normalizedSkill * 6300),
    fullSolveProb: clamp(0.42 + normalizedSkill * 0.53, 0.4, 0.95),
    fullAvgSolveSec: Math.round(260 - normalizedSkill * 185),
  };
}

export interface StreakVisualTier {
  level: number;
  label: string;
  badgeClass: string;
  glowClass: string;
  textClass: string;
  borderClass: string;
}

export function getWinStreakTier(streak: number): StreakVisualTier {
  if (streak <= 0) {
    return {
      level: 0,
      label: 'Серия 0',
      badgeClass: 'bg-zinc-100 dark:bg-zinc-800/80',
      glowClass: '',
      textClass: 'text-zinc-500 dark:text-zinc-400',
      borderClass: 'border-zinc-200 dark:border-zinc-700/70',
    };
  }
  if (streak <= 2) {
    return {
      level: 1,
      label: 'Разгон',
      badgeClass: 'bg-amber-500/15 dark:bg-amber-500/20',
      glowClass: 'shadow-[0_0_16px_-4px_rgba(245,158,11,0.45)]',
      textClass: 'text-amber-600 dark:text-amber-400',
      borderClass: 'border-amber-400/50',
    };
  }
  if (streak <= 4) {
    return {
      level: 2,
      label: 'Пламя',
      badgeClass: 'bg-gradient-to-r from-orange-500/20 to-rose-500/20',
      glowClass: 'shadow-[0_0_22px_-3px_rgba(249,115,22,0.6)]',
      textClass: 'text-orange-600 dark:text-orange-400',
      borderClass: 'border-orange-500/60',
    };
  }
  if (streak <= 7) {
    return {
      level: 3,
      label: 'Плазма',
      badgeClass: 'bg-gradient-to-r from-fuchsia-500/25 via-purple-500/25 to-rose-500/25',
      glowClass: 'shadow-[0_0_26px_-2px_rgba(192,38,211,0.65)]',
      textClass: 'text-fuchsia-600 dark:text-fuchsia-300',
      borderClass: 'border-fuchsia-500/70',
    };
  }
  return {
    level: 4,
    label: 'Сверхновая',
    badgeClass:
      'bg-gradient-to-r from-cyan-500/25 via-blue-500/25 via-purple-500/25 to-amber-400/25 animate-streak-shimmer',
    glowClass: 'shadow-[0_0_32px_-2px_rgba(6,182,212,0.75)]',
    textClass: 'text-cyan-600 dark:text-cyan-300',
    borderClass: 'border-cyan-400/80',
  };
}

export function getPeakEloCategory(
  eloGeneral: number,
  eloMath: number,
  eloPhysics: number
): { peakElo: number; peakCategory: EloCategory } {
  const entries: { cat: EloCategory; val: number }[] = [
    { cat: 'general', val: eloGeneral },
    { cat: 'math', val: eloMath },
    { cat: 'physics', val: eloPhysics },
  ];
  entries.sort((a, b) => b.val - a.val);
  return { peakElo: entries[0].val, peakCategory: entries[0].cat };
}

export function formatCategoryLabel(cat: EloCategory): string {
  switch (cat) {
    case 'math':
      return 'Математика';
    case 'physics':
      return 'Физика';
    case 'general':
    default:
      return 'Общее (Физмат)';
  }
}
