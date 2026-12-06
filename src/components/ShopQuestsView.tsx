import React, { useEffect, useMemo, useState } from 'react';
import {
  AtSign,
  Check,
  Clock,
  Coins,
  Gift,
  Palette,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { DAILY_QUESTS, SHOP_ITEMS, WEEKLY_QUESTS } from '../data/shopCatalog';
import { getNextUsernameSlotPrice, MAX_USERNAME_SLOTS } from '../lib/economy';
import { soundEngine } from '../lib/sound';
import { PublicProfile, ShopCategory, ShopRarity, UserPrivate } from '../types/smartEra';
import {
  AvatarView,
  BannerArtwork,
  StyledBadge,
  StyledNickname,
  StyledTitle,
  WinStreakBadge,
} from './AvatarView';

interface ShopQuestsViewProps {
  priv: UserPrivate;
  pub: PublicProfile;
  onBuyItem: (itemId: string, price: number) => Promise<void>;
  onEquipItem: (category: ShopCategory, itemId: string) => Promise<void>;
  onBuyUsernameSlot: () => Promise<void>;
  onClaimQuest: (questId: string, type: 'daily' | 'weekly', xp: number, coins: number) => Promise<void>;
}

const RARITY_STYLES: Record<ShopRarity, { label: string; border: string; text: string; bg: string }> = {
  common: {
    label: 'Базовый',
    border: 'border-zinc-300/70 dark:border-zinc-700',
    text: 'text-zinc-500 dark:text-zinc-400',
    bg: 'bg-zinc-500/10',
  },
  rare: {
    label: 'Редкий',
    border: 'border-sky-400/50',
    text: 'text-sky-600 dark:text-sky-300',
    bg: 'bg-sky-500/12',
  },
  epic: {
    label: 'Эпический',
    border: 'border-fuchsia-400/55',
    text: 'text-fuchsia-600 dark:text-fuchsia-300',
    bg: 'bg-fuchsia-500/12',
  },
  legendary: {
    label: 'Легендарный',
    border: 'border-amber-400/65',
    text: 'text-amber-600 dark:text-amber-300',
    bg: 'bg-amber-500/15',
  },
  mythic: {
    label: 'Мифический',
    border: 'border-cyan-400/70',
    text: 'text-cyan-600 dark:text-cyan-300',
    bg: 'bg-gradient-to-r from-cyan-500/15 via-purple-500/15 to-pink-500/15',
  },
};

function getSecondsUntilUtcMidnight(): number {
  const now = new Date();
  const midnight = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0)
  );
  return Math.max(0, Math.floor((midnight.getTime() - now.getTime()) / 1000));
}

function formatHms(totalSec: number): string {
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

export const ShopQuestsView: React.FC<ShopQuestsViewProps> = ({
  priv,
  pub,
  onBuyItem,
  onEquipItem,
  onBuyUsernameSlot,
  onClaimQuest,
}) => {
  const [section, setSection] = useState<'shop' | 'quests'>('shop');
  const [shopCat, setShopCat] = useState<'all' | ShopCategory>('all');
  const [previewPatch, setPreviewPatch] = useState<{
    nameStyleId?: string;
    frameId?: string;
    bannerId?: string;
    titleId?: string;
    badgeId?: string;
  }>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [countdownSec, setCountdownSec] = useState(getSecondsUntilUtcMidnight());

  useEffect(() => {
    const t = setInterval(() => setCountdownSec(getSecondsUntilUtcMidnight()), 1000);
    return () => clearInterval(t);
  }, []);

  const nextSlotPrice = getNextUsernameSlotPrice(priv.usernameSlotLimit);
  const previewProfile = useMemo(() => ({ ...pub, ...previewPatch }), [pub, previewPatch]);

  const visibleItems = useMemo(() => {
    return SHOP_ITEMS.filter((i) => shopCat === 'all' || i.category === shopCat);
  }, [shopCat]);

  const isEquipped = (cat: ShopCategory, id: string): boolean => {
    switch (cat) {
      case 'nameStyle':
        return (pub.nameStyleId || 'namestyle_default') === id;
      case 'frame':
        return pub.frameId === id;
      case 'banner':
        return pub.bannerId === id;
      case 'title':
        return pub.titleId === id;
      case 'badge':
        return pub.badgeId === id;
    }
  };

  const handlePreview = (cat: ShopCategory, id: string) => {
    setPreviewPatch((prev) => ({
      ...prev,
      ...(cat === 'nameStyle' ? { nameStyleId: id } : {}),
      ...(cat === 'frame' ? { frameId: id } : {}),
      ...(cat === 'banner' ? { bannerId: id } : {}),
      ...(cat === 'title' ? { titleId: id } : {}),
      ...(cat === 'badge' ? { badgeId: id } : {}),
    }));
  };

  const handleBuyOrEquip = async (itemId: string, cat: ShopCategory, price: number) => {
    setActionError(null);
    setBusyId(itemId);
    try {
      const owned = priv.purchasedItemIds.includes(itemId);
      if (!owned) {
        await onBuyItem(itemId, price);
        soundEngine.playReward();
      }
      await onEquipItem(cat, itemId);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Ошибка операции');
    } finally {
      setBusyId(null);
    }
  };

  const handleBuySlot = async () => {
    setActionError(null);
    setBusyId('username_slot');
    try {
      await onBuyUsernameSlot();
      soundEngine.playReward();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Недостаточно монет');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto lg:h-[calc(100vh-3rem)] lg:flex lg:flex-col lg:overflow-hidden space-y-5 lg:space-y-4">
      {/* Static Top Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 shrink-0 pb-1">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight">
            Задания и магазин кастомизации
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Выполняйте квесты, зарабатывайте монеты и собирайте выразительный профиль Smart Era.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-2xl border border-amber-500/35 bg-amber-500/10 px-4 py-2 text-sm font-mono-num font-bold text-amber-600 dark:text-amber-300">
            <Coins className="w-4 h-4" />
            <span>{priv.coins.toLocaleString('ru-RU')}</span>
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-500/5">
            <button
              type="button"
              onClick={() => setSection('shop')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                section === 'shop' ? 'se-accent-btn' : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Магазин</span>
            </button>
            <button
              type="button"
              onClick={() => setSection('quests')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                section === 'quests' ? 'se-accent-btn' : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              <Gift className="w-3.5 h-3.5" />
              <span>Задания</span>
            </button>
          </div>
        </div>
      </div>

      {actionError && (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-600 dark:text-rose-300 shrink-0">
          {actionError}
        </div>
      )}

      {section === 'shop' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start lg:flex-1 lg:min-h-0">
          {/* Left Static Live Preview + Username Slot Upgrade (4 cols) */}
          <div className="lg:col-span-4 space-y-4 lg:h-full lg:overflow-y-auto lg:pr-1">
            <div className="rounded-3xl overflow-hidden border border-zinc-200/80 dark:border-zinc-800 bg-zinc-950 text-white shadow-2xl">
              <BannerArtwork bannerId={previewProfile.bannerId} className="h-28 w-full" />
              <div className="px-5 pb-5">
                <div className="flex items-end justify-between -mt-10 relative z-10">
                  <div className="rounded-full p-1 bg-zinc-950">
                    <AvatarView
                      customAvatarUrl={previewProfile.customAvatarUrl}
                      frameId={previewProfile.frameId}
                      size="lg"
                      displayName={previewProfile.displayName}
                    />
                  </div>
                  <WinStreakBadge streak={previewProfile.winStreak} compact />
                </div>

                <div className="mt-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <StyledNickname
                      name={previewProfile.displayName}
                      nameStyleId={previewProfile.nameStyleId}
                      className="text-lg font-bold"
                    />
                    <StyledBadge badgeId={previewProfile.badgeId} size="sm" />
                  </div>
                  <div className="text-xs text-zinc-400 mt-0.5 flex items-center gap-1.5 flex-wrap">
                    <span className="font-mono-num font-semibold text-zinc-300">
                      #{previewProfile.staticId ?? '—'}
                    </span>
                    <span>·</span>
                    <span className="font-mono-num">@{previewProfile.activeUsername}</span>
                    <span>·</span>
                    <StyledTitle titleId={previewProfile.titleId} />
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-zinc-400">
                  <span>Предпросмотр карточки</span>
                  {Object.keys(previewPatch).length > 0 && (
                    <button
                      type="button"
                      onClick={() => setPreviewPatch({})}
                      className="text-sky-400 hover:underline cursor-pointer"
                    >
                      Сбросить
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Progressive Username Slots Card (up to 100 slots) */}
            <div className="rounded-3xl p-5 border border-indigo-500/35 bg-gradient-to-br from-indigo-600/15 via-purple-600/10 to-cyan-500/15 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-display font-bold text-sm">
                  <AtSign className="w-4 h-4 text-indigo-400" />
                  <span>Слоты под @username</span>
                </div>
                <span className="font-mono-num text-xs font-bold px-2 py-0.5 rounded-lg bg-indigo-500/20 text-indigo-600 dark:text-indigo-300">
                  {priv.usernameSlotLimit} / {MAX_USERNAME_SLOTS}
                </span>
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                Занимайте дополнительные уникальные ники и переключайтесь между ними. Каждый новый слот дороже предыдущего — сотый слот доступен только элите экономики.
              </p>

              {nextSlotPrice !== null ? (
                <button
                  type="button"
                  disabled={busyId === 'username_slot' || priv.coins < nextSlotPrice}
                  onClick={handleBuySlot}
                  className="w-full rounded-2xl py-2.5 px-4 text-xs font-bold text-white bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:brightness-110 transition-all disabled:opacity-45 cursor-pointer flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>
                    Купить слот #{priv.usernameSlotLimit + 1} за{' '}
                    {nextSlotPrice.toLocaleString('ru-RU')} монет
                  </span>
                </button>
              ) : (
                <div className="text-xs font-semibold text-emerald-500 text-center py-1">
                  Все 100 слотов разблокированы!
                </div>
              )}
            </div>
          </div>

          {/* Right Expressive Shop Grid (8 cols, scrolls independently on desktop) */}
          <div className="lg:col-span-8 lg:h-full lg:flex lg:flex-col lg:min-h-0 space-y-4">
            <div className="flex flex-wrap gap-1.5 p-1 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-500/5 w-fit shrink-0">
              {[
                { id: 'all', label: 'Всё' },
                { id: 'nameStyle', label: 'Стили ников' },
                { id: 'banner', label: 'Баннеры' },
                { id: 'frame', label: 'Рамки' },
                { id: 'title', label: 'Титулы' },
                { id: 'badge', label: 'Бейджи' },
              ].map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setShopCat(cat.id as typeof shopCat)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                    shopCat === cat.id
                      ? 'se-accent-btn'
                      : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:flex-1 lg:min-h-0 lg:overflow-y-auto lg:pr-1 pb-2">
              {visibleItems.map((item) => {
                const owned = priv.purchasedItemIds.includes(item.id);
                const equipped = isEquipped(item.category, item.id);
                const rarity = RARITY_STYLES[item.rarity];
                const isSeasonExclusive = Boolean(item.seasonExclusive);
                const canAfford = !isSeasonExclusive && priv.coins >= item.price;

                return (
                  <div
                    key={item.id}
                    onMouseEnter={() => handlePreview(item.category, item.id)}
                    className={`rounded-3xl border p-4 flex flex-col justify-between gap-4 transition-all hover:-translate-y-0.5 bg-[var(--surface-card)] ${rarity.border}`}
                  >
                    <div className="space-y-3">
                      {/* Expressive Visual Preview Box */}
                      <div
                        className={`h-28 rounded-2xl overflow-hidden relative flex items-center justify-center border border-white/10 bg-zinc-950 text-white ${
                          item.category === 'frame' || item.category === 'badge' ? 'pt-5' : ''
                        }`}
                      >
                        {item.category === 'banner' && (
                          <BannerArtwork bannerId={item.id} className="w-full h-full" />
                        )}
                        {item.category === 'nameStyle' && (
                          <div className="px-4 text-center max-w-full">
                            <StyledNickname
                              name={pub.displayName}
                              nameStyleId={item.id}
                              className="text-xl font-bold block truncate"
                            />
                          </div>
                        )}
                        {item.category === 'frame' && (
                          <AvatarView
                            customAvatarUrl={pub.customAvatarUrl}
                            frameId={item.id}
                            size="lg"
                            displayName={pub.displayName}
                          />
                        )}
                        {item.category === 'title' && (
                          <div className="px-4 text-center">
                            <StyledTitle titleId={item.id} className="text-lg font-bold" />
                          </div>
                        )}
                        {item.category === 'badge' && (
                          <StyledBadge badgeId={item.id} size="lg" />
                        )}

                        <div className="absolute top-2.5 right-2.5 z-20 flex items-center gap-1.5 pointer-events-none">
                          {item.animated && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-black/75 text-cyan-300 border border-cyan-400/35 backdrop-blur-md shadow-sm">
                              Аним.
                            </span>
                          )}
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-lg backdrop-blur-md shadow-sm ${rarity.bg} ${rarity.text}`}
                          >
                            {rarity.label}
                          </span>
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="font-display font-bold text-sm">{item.name}</h4>
                          <span className="font-mono-num text-xs font-bold text-amber-500 whitespace-nowrap">
                            {isSeasonExclusive
                              ? 'Сезонная'
                              : item.price === 0
                                ? 'Бесплатно'
                                : `${item.price} ◈`}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handlePreview(item.category, item.id)}
                        className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-2 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer"
                        title="Примерить на карточке"
                      >
                        <Palette className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        disabled={
                          busyId === item.id ||
                          equipped ||
                          (!owned && (isSeasonExclusive || !canAfford))
                        }
                        onClick={() => handleBuyOrEquip(item.id, item.category, item.price)}
                        className={`flex-1 rounded-xl py-2 px-3 text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                          equipped
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 cursor-default'
                            : owned
                              ? 'se-accent-btn cursor-pointer'
                              : isSeasonExclusive
                                ? 'bg-amber-500/10 text-amber-600 dark:text-amber-300 border border-amber-500/25 cursor-not-allowed'
                                : canAfford
                                  ? 'text-white bg-gradient-to-r from-indigo-500 to-fuchsia-500 hover:brightness-110 cursor-pointer'
                                  : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-400 cursor-not-allowed'
                        }`}
                      >
                        {equipped ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Применено</span>
                          </>
                        ) : owned ? (
                          <span>Применить</span>
                        ) : isSeasonExclusive ? (
                          <span>Награда 2-нед. сезона</span>
                        ) : canAfford ? (
                          <span>Купить и надеть</span>
                        ) : (
                          <span>Нужно {item.price}</span>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {section === 'quests' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:flex-1 lg:min-h-0 lg:overflow-y-auto pr-1 pb-2">
          {/* Daily Quests */}
          <div className="se-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-bold">Ежедневные задания</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Обновляются каждые 24 часа
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs font-mono-num text-zinc-500 dark:text-zinc-400">
                <Clock className="w-3.5 h-3.5" />
                <span>{formatHms(countdownSec)}</span>
              </div>
            </div>

            <div className="space-y-3">
              {DAILY_QUESTS.map((q) => {
                const st = priv.questState.daily[q.id] || { progress: 0, claimed: false };
                const pct = Math.min(100, Math.round((st.progress / q.target) * 100));
                const ready = st.progress >= q.target && !st.claimed;

                return (
                  <div
                    key={q.id}
                    className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-semibold text-sm">{q.title}</div>
                        <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                          {q.description}
                        </div>
                      </div>
                      <div className="text-right font-mono-num text-xs shrink-0">
                        <div className="text-amber-500 font-bold">+{q.coinReward} ◈</div>
                        <div className="text-zinc-400">+{q.xpReward} XP</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-2 rounded-full bg-zinc-200/70 dark:bg-zinc-800 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${pct}%`, backgroundColor: 'var(--accent-color)' }}
                        />
                      </div>
                      <span className="font-mono-num text-xs text-zinc-500">
                        {Math.min(st.progress, q.target)}/{q.target}
                      </span>
                      <button
                        type="button"
                        disabled={!ready || busyId === q.id}
                        onClick={async () => {
                          setBusyId(q.id);
                          try {
                            await onClaimQuest(q.id, 'daily', q.xpReward, q.coinReward);
                            soundEngine.playReward();
                          } finally {
                            setBusyId(null);
                          }
                        }}
                        className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
                          st.claimed
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 cursor-default'
                            : ready
                              ? 'se-accent-btn cursor-pointer'
                              : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-400 cursor-not-allowed'
                        }`}
                      >
                        {st.claimed ? 'Забрано ✓' : 'Забрать награду'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Weekly / Long-term Achievements */}
          <div className="se-card rounded-3xl p-6 space-y-4">
            <div>
              <h3 className="font-display text-lg font-bold">Долгосрочные достижения</h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Крупные награды за стабильный прогресс в обучении и рейтинге
              </p>
            </div>

            <div className="space-y-3">
              {WEEKLY_QUESTS.map((q) => {
                const st = priv.questState.weekly[q.id] || { progress: 0, claimed: false };
                const currentVal =
                  q.metric === 'reach_elo_1200'
                    ? Math.max(st.progress, pub.peakElo)
                    : st.progress;
                const pct = Math.min(100, Math.round((currentVal / q.target) * 100));
                const ready = currentVal >= q.target && !st.claimed;

                return (
                  <div
                    key={q.id}
                    className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-semibold text-sm">{q.title}</div>
                        <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                          {q.description}
                        </div>
                      </div>
                      <div className="text-right font-mono-num text-xs shrink-0">
                        <div className="text-amber-500 font-bold">+{q.coinReward} ◈</div>
                        <div className="text-zinc-400">+{q.xpReward} XP</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-2 rounded-full bg-zinc-200/70 dark:bg-zinc-800 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${pct}%`, backgroundColor: 'var(--accent-color)' }}
                        />
                      </div>
                      <span className="font-mono-num text-xs text-zinc-500">
                        {Math.min(currentVal, q.target)}/{q.target}
                      </span>
                      <button
                        type="button"
                        disabled={!ready || busyId === q.id}
                        onClick={async () => {
                          setBusyId(q.id);
                          try {
                            await onClaimQuest(q.id, 'weekly', q.xpReward, q.coinReward);
                            soundEngine.playReward();
                          } finally {
                            setBusyId(null);
                          }
                        }}
                        className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
                          st.claimed
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 cursor-default'
                            : ready
                              ? 'se-accent-btn cursor-pointer'
                              : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-400 cursor-not-allowed'
                        }`}
                      >
                        {st.claimed ? 'Забрано ✓' : 'Забрать награду'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
