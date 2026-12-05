import { MatchMode } from '../types/smartEra';

export const MAX_USERNAME_SLOTS = 100;

/**
 * Progressive price curve for buying the next @username slot (2..100).
 * Slot #1 is free during onboarding.
 * Slot #2 = 200 coins
 * Slot #5 = ~2,400 coins
 * Slot #10 = ~12,150 coins
 * Slot #50 = ~360,150 coins
 * Slot #100 = ~1,470,150 coins (true endgame flex)
 */
export function getNextUsernameSlotPrice(currentSlotLimit: number): number | null {
  if (currentSlotLimit >= MAX_USERNAME_SLOTS) return null;
  const nextSlotIndex = currentSlotLimit + 1; // 2..100
  const n = nextSlotIndex - 1; // 1..99
  return Math.round(150 * Math.pow(n, 2) + 50 * n);
}

export function computeLevelFromXp(xp: number): {
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPct: number;
} {
  let level = 1;
  let remaining = Math.max(0, xp);
  let threshold = 120;

  while (remaining >= threshold && level < 500) {
    remaining -= threshold;
    level += 1;
    threshold = Math.round(120 + (level - 1) * 65);
  }

  return {
    level,
    currentLevelXp: remaining,
    nextLevelXp: threshold,
    progressPct: Math.min(100, Math.round((remaining / threshold) * 100)),
  };
}

export function computeMatchRewards(params: {
  mode: MatchMode;
  won: boolean;
  accuracy: number; // 0..1
  newWinStreak: number;
}): { coinsEarned: number; xpEarned: number } {
  const { mode, won, accuracy, newWinStreak } = params;

  if (mode === 'blitz') {
    if (won) {
      const streakBonus = Math.min(15, Math.max(0, newWinStreak - 1) * 3);
      const precisionBonus = accuracy >= 0.9 ? 5 : 0;
      return {
        coinsEarned: 25 + streakBonus + precisionBonus,
        xpEarned: 60 + Math.round(accuracy * 30),
      };
    }
    return {
      coinsEarned: accuracy >= 0.7 ? 10 : 5,
      xpEarned: 25 + Math.round(accuracy * 15),
    };
  }

  // Full match (3 deep tasks, 5-15 min each)
  if (won) {
    const streakBonus = Math.min(30, Math.max(0, newWinStreak - 1) * 6);
    const precisionBonus = accuracy >= 0.95 ? 15 : accuracy >= 0.66 ? 5 : 0;
    return {
      coinsEarned: 60 + streakBonus + precisionBonus,
      xpEarned: 140 + Math.round(accuracy * 60),
    };
  }

  return {
    coinsEarned: accuracy >= 0.66 ? 18 : 8,
    xpEarned: 55 + Math.round(accuracy * 30),
  };
}

export function validateUsernameHandle(handle: string): { valid: boolean; error?: string } {
  const clean = handle.trim().toLowerCase();
  if (clean.length < 3) {
    return { valid: false, error: 'Минимум 3 символа' };
  }
  if (clean.length > 20) {
    return { valid: false, error: 'Максимум 20 символов' };
  }
  if (!/^[a-z0-9_]{3,20}$/.test(clean)) {
    return {
      valid: false,
      error: 'Только латинские буквы (a-z), цифры (0-9) и подчёркивание (_)',
    };
  }
  return { valid: true };
}
