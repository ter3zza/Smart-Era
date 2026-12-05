import React, { useMemo } from 'react';
import { Award, Crown } from 'lucide-react';
import { formatCategoryLabel } from '../lib/elo';
import { PublicProfile } from '../types/smartEra';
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
  onInspectProfile: (profile: PublicProfile) => void;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  profiles,
  currentUid,
  onInspectProfile,
}) => {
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
  const hundredthElo = top100.length >= 100 ? top100[99].peakElo : null;
  const eloToTop100 =
    myRank && myRank > 100 && hundredthElo !== null && myProfile
      ? Math.max(1, hundredthElo - myProfile.peakElo + 1)
      : 0;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight">
          Таблица лидеров · Топ-100
        </h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Единый рейтинг игроков Smart Era: каждый участник представлен своим максимальным ELO с указанием лучшей категории.
        </p>
      </div>

      {/* Personal Rank Card — ALWAYS visible whether inside or outside Top 100 */}
      {myProfile && myRank && (
        <div className="se-card rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl se-accent-soft flex items-center justify-center font-mono-num text-lg font-bold">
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
                <span className="text-[11px] font-mono-num font-bold rounded-md bg-zinc-500/15 px-1.5 py-0.5">
                  ID #{myProfile.staticId ?? '—'}
                </span>
                <span className="text-xs font-mono-num text-zinc-500">
                  @{myProfile.activeUsername}
                </span>
              </div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                {myRank <= 100
                  ? `Вы входите в Топ-100 · Место #${myRank} из ${sorted.length}`
                  : `Ваше место: #${myRank} из ${sorted.length} · До Топ-100 осталось +${eloToTop100} ELO`}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <WinStreakBadge streak={myProfile.winStreak} />
            <div className="text-right">
              <div className="font-mono-num text-xl font-bold">{myProfile.peakElo}</div>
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
                  <th className="py-3.5 pl-5 pr-3 font-medium w-16">Место</th>
                  <th className="py-3.5 px-3 font-medium">Игрок</th>
                  <th className="py-3.5 px-3 font-medium">Лучшая категория</th>
                  <th className="py-3.5 px-3 font-medium text-right">Серия</th>
                  <th className="py-3.5 px-3 font-medium text-right">Победы / Игры</th>
                  <th className="py-3.5 pl-3 pr-5 font-medium text-right">Макс. ELO</th>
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
                      <td className="py-3 pl-5 pr-3 font-mono-num font-bold">
                        <span className="inline-flex items-center gap-1.5">
                          {rank === 1 && <Crown className="w-4 h-4 text-amber-500" />}
                          {rank === 2 && <Award className="w-4 h-4 text-zinc-400" />}
                          {rank === 3 && <Award className="w-4 h-4 text-amber-700" />}
                          <span>#{rank}</span>
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-3">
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
                                <span className="text-[11px] font-semibold se-accent-text">
                                  (Вы)
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-zinc-500 dark:text-zinc-400 truncate flex items-center gap-1.5">
                              <span className="font-mono-num font-semibold text-zinc-600 dark:text-zinc-300">
                                ID #{p.staticId ?? '—'}
                              </span>
                              <span>·</span>
                              <span className="font-mono-num">@{p.activeUsername}</span>
                              <span>·</span>
                              <StyledTitle titleId={p.titleId} />
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-xs text-zinc-600 dark:text-zinc-300 whitespace-nowrap">
                        {formatCategoryLabel(p.peakCategory)}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <WinStreakBadge streak={p.winStreak} compact />
                      </td>
                      <td className="py-3 px-3 text-right font-mono-num text-xs text-zinc-500 dark:text-zinc-400">
                        {p.wins} / {p.wins + p.losses}
                      </td>
                      <td className="py-3 pl-3 pr-5 text-right font-mono-num text-base font-bold">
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
    </div>
  );
};
