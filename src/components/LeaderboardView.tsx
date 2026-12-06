import React, { useEffect, useMemo, useState } from 'react';
import { Award, CalendarClock, Crown, Gift, Sparkles, Trophy } from 'lucide-react';
import { formatCategoryLabel } from '../lib/elo';
import {
  formatCountdownDHMS,
  getCurrentSeasonInfo,
  getSeasonRewardForRank,
  SEASON_REWARD_TIERS,
} from '../lib/seasons';
import { soundEngine } from '../lib/sound';
import { PublicProfile, SeasonResult } from '../types/smartEra';
import {
  AvatarView,
  StyledBadge,
  StyledNickname,
  StyledTitle,
  WinStreakBadge,
} from './AvatarView';

interface LeaderboardViewProps {
  profiles: PublicProfile[];
  currentUid: string;
  seasonResults: SeasonResult[];
  claimedSeasonIds: string[];
  onClaimSeasonReward: (seasonResult: SeasonResult) => Promise<void>;
  onInspectProfile: (profile: PublicProfile) => void;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  profiles,
  currentUid,
  seasonResults,
  claimedSeasonIds,
  onClaimSeasonReward,
  onInspectProfile,
}) => {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [claimingSeasonId, setClaimingSeasonId] = useState<string | null>(null);
  const [claimError, setClaimError] = useState<string | null>(null);
  const [selectedArchiveId, setSelectedArchiveId] = useState<string>('');

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const currentSeason = useMemo(() => getCurrentSeasonInfo(nowMs), [nowMs]);

  const sorted = useMemo(() => {
    return profiles
      .filter((p) => !p.isDemoBot)
      .sort((a, b) => {
        if (b.peakElo !== a.peakElo) return b.peakElo - a.peakElo;
        return b.wins - a.wins;
      });
  }, [profiles]);

  const top100 = sorted.slice(0, 100);
  const myIndex = sorted.findIndex((p) => p.uid === currentUid);
  const myRank = myIndex >= 0 ? myIndex + 1 : null;
  const myProfile = myIndex >= 0 ? sorted[myIndex] : null;
  const myProjectedReward = myRank ? getSeasonRewardForRank(myRank) : null;
  const hundredthElo = top100.length >= 100 ? top100[99].peakElo : null;
  const eloToTop100 =
    myRank && myRank > 100 && hundredthElo !== null && myProfile
      ? Math.max(1, hundredthElo - myProfile.peakElo + 1)
      : 0;

  const unclaimedClaims = useMemo(() => {
    return seasonResults
      .map((sr) => {
        if (claimedSeasonIds.includes(sr.seasonId)) return null;
        const entry = sr.winners.find((w) => w.uid === currentUid);
        if (!entry) return null;
        const reward = getSeasonRewardForRank(entry.rank);
        if (!reward) return null;
        return { seasonResult: sr, entry, reward };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [claimedSeasonIds, currentUid, seasonResults]);

  const activeArchive = useMemo(() => {
    if (seasonResults.length === 0) return null;
    return (
      seasonResults.find((s) => s.seasonId === selectedArchiveId) || seasonResults[0]
    );
  }, [seasonResults, selectedArchiveId]);

  const handleClaim = async (sr: SeasonResult) => {
    setClaimError(null);
    setClaimingSeasonId(sr.seasonId);
    try {
      await onClaimSeasonReward(sr);
      soundEngine.playReward();
    } catch (err) {
      setClaimError(err instanceof Error ? err.message : 'Не удалось получить награду');
    } finally {
      setClaimingSeasonId(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight">
            Таблица лидеров · Топ-100
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Единый рейтинг игроков Smart Era и сезонные награды каждые 2 недели по итогам Топ-100.
          </p>
        </div>
        <div className="text-right font-mono-num">
          <div className="text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Сезон #{currentSeason.seasonNumber} · {currentSeason.dateRangeLabel}
          </div>
          <div className="text-base font-bold text-amber-500 tabular-nums mt-0.5 inline-flex items-center gap-1.5">
            <CalendarClock className="w-4 h-4" />
            <span>{formatCountdownDHMS(currentSeason.remainingMs)}</span>
          </div>
        </div>
      </div>

      {/* Unclaimed Biweekly Season Rewards */}
      {unclaimedClaims.map(({ seasonResult, entry, reward }) => (
        <div
          key={seasonResult.seasonId}
          className="se-card rounded-3xl p-5 border-amber-400/50 bg-gradient-to-r from-amber-500/12 via-yellow-500/8 to-transparent flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-amber-500/20 text-amber-500 flex items-center justify-center shrink-0">
              <Gift className="w-5 h-5" />
            </div>
            <div>
              <div className="font-display font-bold text-base">
                Награда за Сезон #{seasonResult.seasonNumber} — место #{entry.rank}
              </div>
              <div className="text-xs text-zinc-600 dark:text-zinc-300 mt-1 font-mono-num">
                +{reward.coins.toLocaleString('ru-RU')} ◈ · +{reward.xp.toLocaleString('ru-RU')} XP
                {reward.badgeName ? ` · Бейджик «${reward.badgeName}»` : ''}
                {reward.specialItemName ? ` · ${reward.specialItemName}` : ''}
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={claimingSeasonId === seasonResult.seasonId}
            onClick={() => handleClaim(seasonResult)}
            className="rounded-2xl px-5 py-2.5 text-xs font-bold text-zinc-950 bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 hover:brightness-105 transition-all cursor-pointer shrink-0 disabled:opacity-50"
          >
            {claimingSeasonId === seasonResult.seasonId ? 'Начисление...' : 'Забрать награду'}
          </button>
        </div>
      ))}

      {claimError && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-500">
          {claimError}
        </div>
      )}

      {/* Biweekly Season Reward Tiers Panel */}
      <div className="se-card rounded-3xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-500" />
            <h3 className="font-display text-sm font-bold">
              Призовой фонд 2-недельного сезона
            </h3>
          </div>
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            Фиксация рейтинга происходит автоматически каждые 14 дней
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {SEASON_REWARD_TIERS.map((tier) => {
            const isHighlighted =
              myRank !== null && myRank >= tier.minRank && myRank <= tier.maxRank;
            return (
              <div
                key={tier.rankLabel}
                className={`rounded-2xl border p-3.5 space-y-1.5 transition-colors ${
                  isHighlighted
                    ? 'border-amber-400/70 bg-amber-500/10'
                    : 'border-zinc-200/80 dark:border-zinc-800 bg-zinc-500/[0.03]'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-display text-xs font-bold">{tier.rankLabel}</span>
                  {tier.minRank === 1 && <Crown className="w-3.5 h-3.5 text-amber-500" />}
                  {isHighlighted && (
                    <span className="text-[10px] font-semibold text-amber-600 dark:text-amber-300">
                      Ваш ранг
                    </span>
                  )}
                </div>
                <div className="font-mono-num text-sm font-bold text-amber-500 tabular-nums">
                  +{tier.coins.toLocaleString('ru-RU')} ◈
                </div>
                <div className="font-mono-num text-xs text-zinc-600 dark:text-zinc-300 tabular-nums">
                  +{tier.xp.toLocaleString('ru-RU')} XP
                </div>
                {(tier.badgeId || tier.specialItemId) && (
                  <div className="pt-1 border-t border-zinc-200/60 dark:border-zinc-800/80 text-[11px] text-zinc-500 dark:text-zinc-400 space-y-0.5 leading-snug">
                    {tier.badgeId && (
                      <div className="flex items-center gap-1.5">
                        <StyledBadge badgeId={tier.badgeId} size="xs" />
                        <span className="truncate">Бейджик</span>
                      </div>
                    )}
                    {tier.specialItemName && (
                      <div className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-300 font-medium">
                        <Sparkles className="w-3 h-3 shrink-0" />
                        <span className="truncate">Особый баннер</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Personal Rank Card — ALWAYS visible whether inside or outside Top 100 */}
      {myProfile && myRank && (
        <div className="se-card rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl se-accent-soft flex items-center justify-center font-mono-num text-lg font-bold tabular-nums">
              #{myRank}
            </div>
            <AvatarView
              customAvatarUrl={myProfile.customAvatarUrl}
              frameId={myProfile.frameId}
              size="md"
              displayName={myProfile.displayName}
            />
            <div>
              <div className="font-semibold flex items-center gap-2 flex-wrap">
                <StyledNickname
                  name={myProfile.displayName}
                  nameStyleId={myProfile.nameStyleId}
                />
                <span className="text-[11px] font-mono-num font-bold text-zinc-500">
                  ID #{myProfile.staticId ?? '—'} · @{myProfile.activeUsername}
                </span>
              </div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                {myRank <= 100 && myProjectedReward
                  ? `В Топ-100 · Прогноз награды: +${myProjectedReward.coins.toLocaleString('ru-RU')} ◈ / +${myProjectedReward.xp.toLocaleString('ru-RU')} XP`
                  : `Ваше место: #${myRank} из ${sorted.length} · До Топ-100 осталось +${eloToTop100} ELO`}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <WinStreakBadge streak={myProfile.winStreak} />
            <div className="text-right">
              <div className="font-mono-num text-xl font-bold tabular-nums">
                {myProfile.peakElo}
              </div>
              <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                {formatCategoryLabel(myProfile.peakCategory)}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Unified Top-100 Table */}
      <div className="se-card rounded-3xl overflow-hidden">
        {top100.length === 0 ? (
          <div className="p-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
            Пока в таблице только зарегистрированные участники. Сыграйте матч на арене, чтобы задать ориентир!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-zinc-200/80 dark:border-zinc-800 text-xs text-zinc-500 dark:text-zinc-400">
                  <th className="py-3.5 pl-5 pr-2 font-medium w-16">Место</th>
                  <th className="py-3.5 px-2.5 font-medium">Игрок</th>
                  <th className="py-3.5 px-2.5 font-medium">Лучшая категория</th>
                  <th className="py-3.5 px-2.5 font-medium text-right">Серия</th>
                  <th className="py-3.5 px-2.5 font-medium text-right whitespace-nowrap">Победы / Игры</th>
                  <th className="py-3.5 pl-2.5 pr-5 font-medium text-right whitespace-nowrap">Макс. ELO</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200/50 dark:divide-zinc-800/60">
                {top100.map((p, idx) => {
                  const rank = idx + 1;
                  const isMe = p.uid === currentUid;

                  return (
                    <tr
                      key={p.uid}
                      onClick={() => onInspectProfile(p)}
                      className={`cursor-pointer transition-colors ${
                        isMe
                          ? 'bg-zinc-900/5 dark:bg-white/10'
                          : 'hover:bg-zinc-500/5'
                      }`}
                    >
                      <td className="py-3 pl-5 pr-2 font-mono-num font-bold tabular-nums whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5">
                          {rank === 1 && <Crown className="w-4 h-4 text-amber-500" />}
                          {rank === 2 && <Award className="w-4 h-4 text-zinc-400" />}
                          {rank === 3 && <Award className="w-4 h-4 text-amber-700" />}
                          <span>#{rank}</span>
                        </span>
                      </td>
                      <td className="py-3 px-2.5 max-w-[260px] sm:max-w-[300px]">
                        <div className="flex items-center gap-3 min-w-0">
                          <AvatarView
                            customAvatarUrl={p.customAvatarUrl}
                            frameId={p.frameId}
                            size="sm"
                            displayName={p.displayName}
                          />
                          <div className="min-w-0">
                            <div className="font-medium flex items-center gap-1.5 truncate">
                              <StyledNickname
                                name={p.displayName}
                                nameStyleId={p.nameStyleId}
                                className="truncate"
                              />
                              <StyledBadge badgeId={p.badgeId} size="xs" />
                              {isMe && (
                                <span className="text-[11px] font-semibold se-accent-text shrink-0">
                                  (Вы)
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-zinc-500 dark:text-zinc-400 truncate flex items-center gap-1.5">
                              <span className="font-mono-num font-semibold text-zinc-600 dark:text-zinc-300 shrink-0">
                                ID #{p.staticId ?? '—'}
                              </span>
                              <span>·</span>
                              <span className="font-mono-num shrink-0">@{p.activeUsername}</span>
                              <span>·</span>
                              <StyledTitle titleId={p.titleId} className="truncate" />
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-2.5 text-xs text-zinc-600 dark:text-zinc-300 whitespace-nowrap">
                        {formatCategoryLabel(p.peakCategory)}
                      </td>
                      <td className="py-3 px-2.5 text-right whitespace-nowrap">
                        <WinStreakBadge streak={p.winStreak} compact />
                      </td>
                      <td className="py-3 px-2.5 text-right font-mono-num text-xs text-zinc-500 dark:text-zinc-400 tabular-nums whitespace-nowrap">
                        {p.wins} / {p.wins + p.losses}
                      </td>
                      <td className="py-3 pl-2.5 pr-5 text-right font-mono-num text-base font-bold tabular-nums whitespace-nowrap">
                        {p.peakElo}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Sealed Past Seasons Archive */}
      {activeArchive && (
        <div className="se-card rounded-3xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-sm font-bold">
                Итоги прошлых сезонов
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Зафиксированные призёры предыдущих 2-недельных циклов
              </p>
            </div>
            {seasonResults.length > 1 && (
              <select
                value={activeArchive.seasonId}
                onChange={(e) => setSelectedArchiveId(e.target.value)}
                className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-1.5 text-xs font-semibold"
              >
                {seasonResults.map((s) => (
                  <option key={s.seasonId} value={s.seasonId} className="bg-zinc-900 text-white">
                    Сезон #{s.seasonNumber}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {activeArchive.winners.slice(0, 5).map((w) => (
              <div
                key={`${activeArchive.seasonId}_${w.uid}`}
                className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-3 space-y-1"
              >
                <div className="font-mono-num text-xs font-bold text-amber-500">
                  #{w.rank} место
                </div>
                <div className="font-semibold text-xs truncate">{w.displayName}</div>
                <div className="font-mono-num text-[11px] text-zinc-500 truncate">
                  @{w.activeUsername} · {w.peakElo} ELO
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
