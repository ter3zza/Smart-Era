import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Bot,
  Check,
  CheckCircle2,
  Clock,
  Coins,
  Copy,
  FastForward,
  KeyRound,
  Loader2,
  Play,
  SkipForward,
  Swords,
  Timer,
  Trophy,
  Users,
  X,
  Zap,
} from 'lucide-react';
import {
  generateBlitzMatchSet,
  generateFullMatchSet,
} from '../data/generators';
import { computeMatchRewards } from '../lib/economy';
import {
  AdaptiveBotProfile,
  computeDynamicElo,
  createAdaptiveBot,
  EloComputationResult,
  formatCategoryLabel,
  getBotDifficultyTierLabel,
} from '../lib/elo';
import { soundEngine } from '../lib/sound';
import {
  cancelDuelRoom,
  createDuelRoom,
  joinDuelRoom,
  subscribeDuelRoom,
  updateDuelParticipantProgress,
} from '../lib/store';
import {
  BlitzQuestion,
  DuelQuestionItem,
  DuelRoom,
  EloCategory,
  FullProblem,
  MatchMode,
  MatchRecord,
  PublicProfile,
} from '../types/smartEra';
import { AvatarView, WinStreakBadge } from './AvatarView';
import { DiagramView } from './DiagramView';
import { MathText } from './MathText';

interface ArenaViewProps {
  profile: PublicProfile;
  onCompleteMatch: (
    match: Omit<MatchRecord, 'id' | 'createdAtMs'>,
    options?: { isFriendly?: boolean }
  ) => Promise<void>;
}

function formatClock(sec: number): string {
  const s = Math.max(0, Math.ceil(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

function normalizeExpr(v: string): string {
  return v.trim().toLowerCase().replace(',', '.').replace(/\s+/g, '');
}

interface PostMatchState {
  mode: MatchMode;
  category: EloCategory;
  bot: AdaptiveBotProfile;
  playerScore: number;
  botScore: number;
  accuracy: number;
  avgTimeSec: number;
  won: boolean;
  eloResult: EloComputationResult;
  coinsEarned: number;
  xpEarned: number;
  newStreak: number;
  isFriendly?: boolean;
}

export const ArenaView: React.FC<ArenaViewProps> = ({ profile, onCompleteMatch }) => {
  const [selectedCategory, setSelectedCategory] = useState<EloCategory>('general');
  const [stage, setStage] = useState<'lobby' | 'blitz' | 'full' | 'pvp' | 'summary'>('lobby');
  const [bot, setBot] = useState<AdaptiveBotProfile | null>(null);
  const [postMatch, setPostMatch] = useState<PostMatchState | null>(null);

  // --- ONLINE PVP DUEL STATE ---
  const [pvpMode, setPvpMode] = useState<MatchMode>('blitz');
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [pvpBusy, setPvpBusy] = useState(false);
  const [pvpError, setPvpError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [activeRoomCode, setActiveRoomCode] = useState<string | null>(null);
  const [duelRoom, setDuelRoom] = useState<DuelRoom | null>(null);
  const [pvpIdx, setPvpIdx] = useState(0);
  const [pvpMyScore, setPvpMyScore] = useState(0);
  const [pvpMyFinished, setPvpMyFinished] = useState(false);
  const [pvpTimes, setPvpTimes] = useState<number[]>([]);
  const [pvpWrongAttempts, setPvpWrongAttempts] = useState(0);
  const [pvpChosenIdx, setPvpChosenIdx] = useState<number | null>(null);
  const [pvpFullInput, setPvpFullInput] = useState('');
  const [pvpFullFeedback, setPvpFullFeedback] = useState<string | null>(null);
  const [pvpQuestionStartMs, setPvpQuestionStartMs] = useState(0);
  const pvpSettledRoomRef = useRef<string | null>(null);
  const pvpAdvanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // --- BLITZ STATE (10 questions) ---
  const [blitzQuestions, setBlitzQuestions] = useState<BlitzQuestion[]>([]);
  const [blitzIdx, setBlitzIdx] = useState(0);
  const [blitzPlayerScore, setBlitzPlayerScore] = useState(0);
  const [blitzBotScore, setBlitzBotScore] = useState(0);
  const [blitzCorrectCount, setBlitzCorrectCount] = useState(0);
  const [blitzTimes, setBlitzTimes] = useState<number[]>([]);
  const [blitzChosenIdx, setBlitzChosenIdx] = useState<number | null>(null);
  const [blitzBotAnswered, setBlitzBotAnswered] = useState<'pending' | 'correct' | 'wrong'>('pending');
  const [blitzQuestionStartMs, setBlitzQuestionStartMs] = useState(0);
  const blitzAdvanceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const blitzPendingAdvanceFnRef = useRef<(() => void) | null>(null);

  // --- FULL MATCH STATE (3 problems, 5-15 min each, 2x acceleration) ---
  const [fullProblems, setFullProblems] = useState<FullProblem[]>([]);
  const [fullIdx, setFullIdx] = useState(0);
  const [fullTimeRemaining, setFullTimeRemaining] = useState(0);
  const [fullSpeedMultiplier, setFullSpeedMultiplier] = useState<1 | 2>(1);
  const [fullAlertMsg, setFullAlertMsg] = useState<string | null>(null);
  const [fullPlayerSolved, setFullPlayerSolved] = useState(false);
  const [fullBotSolved, setFullBotSolved] = useState(false);
  const [fullPlayerScore, setFullPlayerScore] = useState(0);
  const [fullBotScore, setFullBotScore] = useState(0);
  const [fullAttempts, setFullAttempts] = useState(0);
  const [fullWrongCount, setFullWrongCount] = useState(0);
  const [fullSolveTimes, setFullSolveTimes] = useState<number[]>([]);
  const [fullInput, setFullInput] = useState('');
  const [fullWrongBanner, setFullWrongBanner] = useState<string | null>(null);
  const fullTaskElapsedRef = useRef(0);
  const fullBotTargetSecRef = useRef(9999);
  const fullBotWillSolveRef = useRef(false);

  const currentCategoryElo = useMemo(() => {
    if (selectedCategory === 'math') return profile.eloMath;
    if (selectedCategory === 'physics') return profile.eloPhysics;
    return profile.eloGeneral;
  }, [profile, selectedCategory]);

  const getEloForCategory = (cat: EloCategory): number => {
    if (cat === 'math') return profile.eloMath;
    if (cat === 'physics') return profile.eloPhysics;
    return profile.eloGeneral;
  };

  const resetPvpMatchState = () => {
    if (pvpAdvanceTimerRef.current) {
      clearTimeout(pvpAdvanceTimerRef.current);
      pvpAdvanceTimerRef.current = null;
    }
    setPvpIdx(0);
    setPvpMyScore(0);
    setPvpMyFinished(false);
    setPvpTimes([]);
    setPvpWrongAttempts(0);
    setPvpChosenIdx(null);
    setPvpFullInput('');
    setPvpFullFeedback(null);
    setPvpQuestionStartMs(Date.now());
  };

  // Subscribe to real-time DuelRoom updates
  useEffect(() => {
    if (!activeRoomCode) return;
    const unsub = subscribeDuelRoom(
      activeRoomCode,
      (room) => {
        if (!room) {
          setDuelRoom(null);
          setActiveRoomCode(null);
          setPvpError('Комната была удалена или не найдена.');
          setStage('lobby');
          return;
        }
        setDuelRoom(room);
        if (room.status === 'cancelled') {
          setActiveRoomCode(null);
          setDuelRoom(null);
          setStage('lobby');
          return;
        }
        if (room.status === 'active') {
          setStage((prev) => {
            if (prev === 'lobby') {
              resetPvpMatchState();
              return 'pvp';
            }
            return prev;
          });
        }
      },
      (err) => {
        setPvpError(err.message);
      }
    );
    return () => unsub();
  }, [activeRoomCode]);

  // Settle PvP match once both participants finish
  useEffect(() => {
    if (stage !== 'pvp' || !duelRoom || duelRoom.status !== 'finished') return;
    if (pvpSettledRoomRef.current === duelRoom.roomCode) return;
    pvpSettledRoomRef.current = duelRoom.roomCode;

    const isHost = duelRoom.hostUid === profile.uid;
    const myScore = isHost ? duelRoom.hostScore : duelRoom.guestScore;
    const oppScore = isHost ? duelRoom.guestScore : duelRoom.hostScore;
    const myAcc = isHost ? duelRoom.hostAccuracy : duelRoom.guestAccuracy;
    const myAvgTime = isHost ? duelRoom.hostAvgTimeSec : duelRoom.guestAvgTimeSec;
    const oppName = isHost ? duelRoom.guestName : duelRoom.hostName;
    const oppUsername = isHost ? duelRoom.guestUsername : duelRoom.hostUsername;
    const oppElo = isHost ? duelRoom.guestElo : duelRoom.hostElo;

    const won = myScore > oppScore;
    const baseElo = getEloForCategory(duelRoom.category);

    const eloResult: EloComputationResult = {
      eloBefore: baseElo,
      eloAfter: baseElo,
      delta: 0,
      breakdown: {
        baseDelta: 0,
        accuracyBonus: 0,
        speedBonus: 0,
        mercyAdjustment: 0,
        mercyApplied: false,
        summary: 'Дружеская дуэль (без учёта ELO)',
      },
    };

    const newStreak = profile.winStreak;
    const rewards = computeMatchRewards({
      mode: duelRoom.mode,
      won,
      accuracy: myAcc / 100,
      newWinStreak: newStreak,
    });

    if (won) soundEngine.playVictory();

    const finishAsync = async () => {
      await onCompleteMatch(
        {
          ownerUid: profile.uid,
          isPublic: true,
          mode: duelRoom.mode,
          category: duelRoom.category,
          opponentName: oppName || 'Соперник',
          opponentUsername: oppUsername || 'friend',
          opponentElo: oppElo,
          playerScore: myScore,
          opponentScore: oppScore,
          accuracy: Math.round(myAcc),
          avgTimeSec: Math.round(myAvgTime * 10) / 10,
          won,
          eloBefore: eloResult.eloBefore,
          eloAfter: eloResult.eloAfter,
          eloDelta: 0,
          coinsEarned: rewards.coinsEarned,
          xpEarned: rewards.xpEarned,
          breakdown: eloResult.breakdown,
        },
        { isFriendly: true }
      );

      setPostMatch({
        mode: duelRoom.mode,
        category: duelRoom.category,
        bot: {
          name: oppName || 'Соперник',
          username: oppUsername || 'friend',
          elo: oppElo,
          tierLabel: getBotDifficultyTierLabel(oppElo),
          accuracyProb: 0.7,
          avgBlitzDelayMs: 4000,
          fullSolveProb: 0.7,
          fullAvgSolveSec: 120,
        },
        playerScore: myScore,
        botScore: oppScore,
        accuracy: Math.round(myAcc),
        avgTimeSec: Math.round(myAvgTime),
        won,
        eloResult,
        coinsEarned: rewards.coinsEarned,
        xpEarned: rewards.xpEarned,
        newStreak,
        isFriendly: true,
      });
      setActiveRoomCode(null);
      setDuelRoom(null);
      setStage('summary');
    };

    void finishAsync();
  }, [stage, duelRoom, profile.uid, profile.winStreak]);

  const handleCreatePvpRoom = async () => {
    setPvpError(null);
    setPvpBusy(true);
    try {
      const questions: DuelQuestionItem[] =
        pvpMode === 'blitz'
          ? generateBlitzMatchSet(selectedCategory, 10, currentCategoryElo).map((bq) => ({
              id: bq.id,
              kind: 'blitz',
              subjectLabel: bq.subjectLabel,
              prompt: bq.prompt,
              options: bq.options,
              correctIndex: bq.correctIndex,
              explanation: bq.explanation,
              ...(typeof bq.isOlympiad === 'boolean' ? { isOlympiad: bq.isOlympiad } : {}),
            }))
          : generateFullMatchSet(selectedCategory, 3, currentCategoryElo).map((fp) => ({
              id: fp.id,
              kind: 'full',
              subjectLabel: fp.subjectLabel,
              title: fp.title,
              prompt: fp.prompt,
              acceptedAnswers: fp.acceptedAnswers,
              formatHint: fp.formatHint,
              explanation: fp.solutionSummary,
              ...(typeof fp.isOlympiad === 'boolean' ? { isOlympiad: fp.isOlympiad } : {}),
            }));

      pvpSettledRoomRef.current = null;
      const room = await createDuelRoom({
        pub: profile,
        elo: currentCategoryElo,
        mode: pvpMode,
        category: selectedCategory,
        questions,
      });
      setDuelRoom(room);
      setActiveRoomCode(room.roomCode);
    } catch (err) {
      setPvpError(err instanceof Error ? err.message : 'Не удалось создать комнату');
    } finally {
      setPvpBusy(false);
    }
  };

  const handleJoinPvpRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setPvpError(null);
    setPvpBusy(true);
    try {
      const cleanCode = joinCodeInput.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
      const joined = await joinDuelRoom({
        roomCode: cleanCode,
        pub: profile,
        elo: getEloForCategory(selectedCategory),
      });
      pvpSettledRoomRef.current = null;
      setDuelRoom(joined);
      setActiveRoomCode(joined.roomCode);
      resetPvpMatchState();
      setStage('pvp');
    } catch (err) {
      setPvpError(err instanceof Error ? err.message : 'Не удалось войти в комнату');
    } finally {
      setPvpBusy(false);
    }
  };

  const handleCancelWaitingRoom = async () => {
    if (!duelRoom) return;
    const code = duelRoom.roomCode;
    setActiveRoomCode(null);
    setDuelRoom(null);
    await cancelDuelRoom(code);
  };

  const submitPvpStep = async (isCorrect: boolean) => {
    if (!duelRoom || pvpMyFinished) return;
    const role: 'host' | 'guest' = duelRoom.hostUid === profile.uid ? 'host' : 'guest';
    const total = duelRoom.questions.length;
    const elapsedSec = Math.max(0.8, (Date.now() - pvpQuestionStartMs) / 1000);
    const nextTimes = [...pvpTimes, elapsedSec];
    const nextScore = pvpMyScore + (isCorrect ? 1 : 0);
    const nextProgress = pvpIdx + 1;
    const isFinished = nextProgress >= total;
    const avgTime = nextTimes.reduce((a, b) => a + b, 0) / nextTimes.length;
    const denom = duelRoom.mode === 'blitz' ? nextProgress : nextProgress + pvpWrongAttempts;
    const accuracy = Math.round((nextScore / Math.max(1, denom)) * 100);

    setPvpTimes(nextTimes);
    setPvpMyScore(nextScore);

    await updateDuelParticipantProgress({
      roomCode: duelRoom.roomCode,
      role,
      progress: nextProgress,
      score: nextScore,
      accuracy,
      avgTimeSec: avgTime,
      finished: isFinished,
    });

    if (isFinished) {
      setPvpMyFinished(true);
    } else {
      setPvpIdx(nextProgress);
      setPvpChosenIdx(null);
      setPvpFullInput('');
      setPvpFullFeedback(null);
      setPvpQuestionStartMs(Date.now());
    }
  };

  const handlePvpBlitzAnswer = (optIdx: number) => {
    if (!duelRoom || pvpChosenIdx !== null || pvpMyFinished) return;
    const q = duelRoom.questions[pvpIdx];
    const isCorrect = optIdx === q.correctIndex;
    setPvpChosenIdx(optIdx);
    if (isCorrect) {
      soundEngine.playCorrect();
    } else {
      soundEngine.playWrong();
    }
    pvpAdvanceTimerRef.current = setTimeout(() => {
      void submitPvpStep(isCorrect);
    }, isCorrect ? 950 : 2100);
  };

  const handlePvpFullSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!duelRoom || pvpMyFinished) return;
    const q = duelRoom.questions[pvpIdx];
    const norm = normalizeExpr(pvpFullInput);
    if (!norm) return;
    const ok = (q.acceptedAnswers || []).some((ans) => normalizeExpr(ans) === norm);
    if (ok) {
      soundEngine.playCorrect();
      void submitPvpStep(true);
    } else {
      soundEngine.playWrong();
      setPvpWrongAttempts((w) => w + 1);
      setPvpFullFeedback('Ответ неверный. Попробуйте ещё раз или пропустите задачу.');
    }
  };

  // Start Blitz Match
  const startBlitz = () => {
    if (blitzAdvanceRef.current) clearTimeout(blitzAdvanceRef.current);
    const questions10 = generateBlitzMatchSet(selectedCategory, 10, currentCategoryElo);
    const adaptiveBot = createAdaptiveBot(currentCategoryElo, selectedCategory);

    setBot(adaptiveBot);
    setBlitzQuestions(questions10);
    setBlitzIdx(0);
    setBlitzPlayerScore(0);
    setBlitzBotScore(0);
    setBlitzCorrectCount(0);
    setBlitzTimes([]);
    setBlitzChosenIdx(null);
    setBlitzBotAnswered('pending');
    setBlitzQuestionStartMs(Date.now());
    setStage('blitz');
  };

  // Bot simulation during Blitz question
  useEffect(() => {
    if (stage !== 'blitz' || !bot || blitzChosenIdx !== null) return;
    setBlitzBotAnswered('pending');
    const delay = Math.max(1800, bot.avgBlitzDelayMs + (Math.random() - 0.5) * 2000);
    const timer = setTimeout(() => {
      const botOk = Math.random() < bot.accuracyProb;
      setBlitzBotAnswered(botOk ? 'correct' : 'wrong');
      if (botOk) {
        setBlitzBotScore((s) => s + 1);
      }
    }, delay);
    return () => clearTimeout(timer);
  }, [stage, blitzIdx, bot, blitzChosenIdx]);

  const handleBlitzAnswer = async (optionIdx: number) => {
    if (blitzChosenIdx !== null || !bot) return;
    const q = blitzQuestions[blitzIdx];
    const elapsedSec = Math.max(0.8, (Date.now() - blitzQuestionStartMs) / 1000);
    const isCorrect = optionIdx === q.correctIndex;

    setBlitzChosenIdx(optionIdx);
    if (isCorrect) {
      soundEngine.playCorrect();
      setBlitzPlayerScore((s) => s + 1);
      setBlitzCorrectCount((c) => c + 1);
    } else {
      soundEngine.playWrong();
    }

    const nextTimes = [...blitzTimes, elapsedSec];
    setBlitzTimes(nextTimes);

    const nextPlayerScore = blitzPlayerScore + (isCorrect ? 1 : 0);
    const nextCorrectCount = blitzCorrectCount + (isCorrect ? 1 : 0);

    // If bot hasn't answered yet, resolve its turn immediately on transition
    let finalBotScore = blitzBotScore;
    if (blitzBotAnswered === 'pending') {
      const botOk = Math.random() < bot.accuracyProb;
      if (botOk) finalBotScore += 1;
      setBlitzBotAnswered(botOk ? 'correct' : 'wrong');
      setBlitzBotScore(finalBotScore);
    }

    const advanceNow = async () => {
      if (blitzAdvanceRef.current) {
        clearTimeout(blitzAdvanceRef.current);
        blitzAdvanceRef.current = null;
      }
      blitzPendingAdvanceFnRef.current = null;

      if (blitzIdx + 1 < blitzQuestions.length) {
        setBlitzIdx((i) => i + 1);
        setBlitzChosenIdx(null);
        setBlitzBotAnswered('pending');
        setBlitzQuestionStartMs(Date.now());
      } else {
        // Match complete
        const avgTime =
          nextTimes.reduce((acc, t) => acc + t, 0) / Math.max(1, nextTimes.length);
        const isDraw = nextPlayerScore === finalBotScore;
        const won = nextPlayerScore > finalBotScore;
        const eloResult = computeDynamicElo({
          playerElo: currentCategoryElo,
          opponentElo: bot.elo,
          won,
          isDraw,
          correctCount: nextCorrectCount,
          totalCount: 10,
          avgTimeSec: avgTime,
          parTimeSec: 8,
          mode: 'blitz',
        });

        const newStreak = won ? profile.winStreak + 1 : 0;
        const rewards = computeMatchRewards({
          mode: 'blitz',
          won,
          accuracy: nextCorrectCount / 10,
          newWinStreak: newStreak,
        });

        if (won) soundEngine.playVictory();

        await onCompleteMatch({
          ownerUid: profile.uid,
          isPublic: true,
          mode: 'blitz',
          category: selectedCategory,
          opponentName: bot.name,
          opponentUsername: bot.username,
          opponentElo: bot.elo,
          playerScore: nextPlayerScore,
          opponentScore: finalBotScore,
          accuracy: Math.round((nextCorrectCount / 10) * 100),
          avgTimeSec: Math.round(avgTime * 10) / 10,
          won,
          eloBefore: eloResult.eloBefore,
          eloAfter: eloResult.eloAfter,
          eloDelta: eloResult.delta,
          coinsEarned: rewards.coinsEarned,
          xpEarned: rewards.xpEarned,
          breakdown: eloResult.breakdown,
        });

        setPostMatch({
          mode: 'blitz',
          category: selectedCategory,
          bot,
          playerScore: nextPlayerScore,
          botScore: finalBotScore,
          accuracy: Math.round((nextCorrectCount / 10) * 100),
          avgTimeSec: Math.round(avgTime),
          won,
          eloResult,
          coinsEarned: rewards.coinsEarned,
          xpEarned: rewards.xpEarned,
          newStreak,
        });
        setStage('summary');
      }
    };

    blitzPendingAdvanceFnRef.current = advanceNow;
    blitzAdvanceRef.current = setTimeout(advanceNow, isCorrect ? 1100 : 2800);
  };

  // Start Full Match (3 deep problems)
  const setupFullTask = (problem: FullProblem, adaptiveBot: AdaptiveBotProfile) => {
    setFullTimeRemaining(problem.timeLimitSec);
    setFullSpeedMultiplier(1);
    setFullAlertMsg(null);
    setFullPlayerSolved(false);
    setFullBotSolved(false);
    setFullInput('');
    setFullWrongBanner(null);
    fullTaskElapsedRef.current = 0;

    // Decide realistically if and when bot solves this task
    const willSolve = Math.random() < adaptiveBot.fullSolveProb;
    fullBotWillSolveRef.current = willSolve;
    // Scale bot solve time inside task limit (typically 25s..240s so user can see 2x acceleration!)
    fullBotTargetSecRef.current = willSolve
      ? Math.max(18, Math.min(problem.timeLimitSec - 15, adaptiveBot.fullAvgSolveSec + (Math.random() - 0.5) * 60))
      : 999999;
  };

  const startFullMatch = () => {
    const problems3 = generateFullMatchSet(selectedCategory, 3, currentCategoryElo);
    const adaptiveBot = createAdaptiveBot(currentCategoryElo, selectedCategory);

    setBot(adaptiveBot);
    setFullProblems(problems3);
    setFullIdx(0);
    setFullPlayerScore(0);
    setFullBotScore(0);
    setFullAttempts(0);
    setFullWrongCount(0);
    setFullSolveTimes([]);
    setupFullTask(problems3[0], adaptiveBot);
    setStage('full');
  };

  // Full Match 1-second timer tick (supports 2x acceleration!)
  useEffect(() => {
    if (stage !== 'full' || !bot || fullProblems.length === 0) return;
    const problem = fullProblems[fullIdx];
    if (!problem) return;

    const interval = setInterval(() => {
      fullTaskElapsedRef.current += 1;

      // Check if bot solves on this tick
      if (
        !fullBotSolved &&
        fullBotWillSolveRef.current &&
        fullTaskElapsedRef.current >= fullBotTargetSecRef.current
      ) {
        setFullBotSolved(true);
        setFullBotScore((s) => s + 1);
        if (!fullPlayerSolved) {
          setFullSpeedMultiplier(2);
          setFullAlertMsg(
            `${bot.name} первым дал верный ответ! Ваше оставшееся время на эту задачу ускорено в 2 раза.`
          );
          soundEngine.playAlert2x();
        }
      }

      setFullTimeRemaining((prev) => {
        const next = prev - fullSpeedMultiplier;
        if (next <= 0) return 0;
        if (next <= 15 && fullSpeedMultiplier === 2) {
          soundEngine.playTick();
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [stage, fullIdx, bot, fullProblems, fullBotSolved, fullPlayerSolved, fullSpeedMultiplier]);

  // Advance Full Match when both solved OR timer hits 0
  useEffect(() => {
    if (stage !== 'full' || !bot || fullProblems.length === 0) return;
    if (fullTimeRemaining === 0 || (fullPlayerSolved && fullBotSolved)) {
      const timeout = setTimeout(() => {
        advanceFullTask(fullPlayerScore, fullBotScore, fullSolveTimes);
      }, 900);
      return () => clearTimeout(timeout);
    }
  }, [fullTimeRemaining, fullPlayerSolved, fullBotSolved]);

  const advanceFullTask = async (
    pScore: number,
    bScore: number,
    solveTimes: number[]
  ) => {
    if (!bot) return;
    if (fullIdx + 1 < fullProblems.length) {
      const nextI = fullIdx + 1;
      setFullIdx(nextI);
      setupFullTask(fullProblems[nextI], bot);
      return;
    }

    // Complete 3-task Full Match
    const totalAttempts = Math.max(3, fullAttempts);
    const accuracyRatio = Math.max(0, Math.min(1, pScore / Math.max(pScore + fullWrongCount, 3)));
    const avgTime =
      solveTimes.length > 0
        ? solveTimes.reduce((a, b) => a + b, 0) / solveTimes.length
        : 400;
    const isDraw = pScore === bScore;
    const won = pScore > bScore;

    const eloResult = computeDynamicElo({
      playerElo: currentCategoryElo,
      opponentElo: bot.elo,
      won,
      isDraw,
      correctCount: pScore,
      totalCount: Math.max(3, pScore + fullWrongCount),
      avgTimeSec: avgTime,
      parTimeSec: 210,
      mode: 'full',
    });

    const newStreak = won ? profile.winStreak + 1 : 0;
    const rewards = computeMatchRewards({
      mode: 'full',
      won,
      accuracy: accuracyRatio,
      newWinStreak: newStreak,
    });

    if (won) soundEngine.playVictory();

    await onCompleteMatch({
      ownerUid: profile.uid,
      isPublic: true,
      mode: 'full',
      category: selectedCategory,
      opponentName: bot.name,
      opponentUsername: bot.username,
      opponentElo: bot.elo,
      playerScore: pScore,
      opponentScore: bScore,
      accuracy: Math.round(accuracyRatio * 100),
      avgTimeSec: Math.round(avgTime),
      won,
      eloBefore: eloResult.eloBefore,
      eloAfter: eloResult.eloAfter,
      eloDelta: eloResult.delta,
      coinsEarned: rewards.coinsEarned,
      xpEarned: rewards.xpEarned,
      breakdown: eloResult.breakdown,
    });

    setPostMatch({
      mode: 'full',
      category: selectedCategory,
      bot,
      playerScore: pScore,
      botScore: bScore,
      accuracy: Math.round(accuracyRatio * 100),
      avgTimeSec: Math.round(avgTime),
      won,
      eloResult,
      coinsEarned: rewards.coinsEarned,
      xpEarned: rewards.xpEarned,
      newStreak,
    });
    setStage('summary');
    void totalAttempts;
  };

  const handleFullSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (fullPlayerSolved || !bot) return;
    const problem = fullProblems[fullIdx];
    const norm = normalizeExpr(fullInput);
    if (!norm) return;

    setFullAttempts((a) => a + 1);
    const ok = problem.acceptedAnswers.some((ans) => normalizeExpr(ans) === norm);

    if (ok) {
      soundEngine.playCorrect();
      setFullPlayerSolved(true);
      setFullWrongBanner(null);
      const nextPScore = fullPlayerScore + 1;
      setFullPlayerScore(nextPScore);
      const nextTimes = [...fullSolveTimes, Math.max(5, fullTaskElapsedRef.current)];
      setFullSolveTimes(nextTimes);

      if (!fullBotSolved) {
        setFullSpeedMultiplier(2);
        setFullAlertMsg(
          'Вы решили задачу первым! Оставшееся время соперника ускорено в 2 раза.'
        );
      }
    } else {
      soundEngine.playWrong();
      setFullWrongCount((w) => w + 1);
      setFullWrongBanner('Ответ неверный. Проверьте формат ввода и пересчитайте решение.');
    }
  };

  // ================= RENDER LOBBY =================
  if (stage === 'lobby') {
    return (
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight">Соревнования 1 на 1</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Выберите дисциплину и формат матча. Умный бот подбирает сложность и темп под ваш текущий ELO.
          </p>
        </div>

        {/* Category Selector (Math / Physics / General) */}
        <div className="se-card rounded-3xl p-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span>Категория рейтинга ELO</span>
            <span>
              Сложность бота для <strong className="font-mono-num text-zinc-800 dark:text-zinc-200">{currentCategoryElo} ELO</strong>:{' '}
              <strong className="text-zinc-900 dark:text-zinc-100">{getBotDifficultyTierLabel(currentCategoryElo)}</strong>
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {(
              [
                {
                  id: 'general',
                  title: 'Общее (Физмат)',
                  desc: 'Смешанные задания по математике и физике',
                  elo: profile.eloGeneral,
                },
                {
                  id: 'math',
                  title: 'Только Математика',
                  desc: 'Алгебра и геометрия 8–11 классов',
                  elo: profile.eloMath,
                },
                {
                  id: 'physics',
                  title: 'Только Физика',
                  desc: 'Механика, электродинамика и оптика',
                  elo: profile.eloPhysics,
                },
              ] as { id: EloCategory; title: string; desc: string; elo: number }[]
            ).map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`text-left rounded-2xl border p-4 transition-all cursor-pointer ${
                    active
                      ? 'border-zinc-900 dark:border-zinc-100 bg-zinc-900/5 dark:bg-white/10'
                      : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-400'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display font-semibold text-sm">{cat.title}</span>
                    <span className="font-mono-num text-sm font-bold">{cat.elo}</span>
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">{cat.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Two Modes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="se-card rounded-3xl p-6 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-display text-xl font-bold">
                  <Zap className="w-5 h-5 text-amber-500" />
                  <span>Блиц</span>
                </span>
                <span className="font-mono-num text-xs text-zinc-500">10 вопросов · с вариантами</span>
              </div>
              <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                Динамичная дуэль на 10 коротких вопросов. За каждый верный ответ начисляется +1 балл, а скорость и точность напрямую влияют на итоговую дельту ELO.
              </p>
              <div className="text-xs text-zinc-500 dark:text-zinc-400">
                Награда за победу: <span className="font-mono-num font-semibold text-amber-500">+25 ◈</span> (+ бонус за винстрик) · До ±50 ELO
              </div>
            </div>

            <button
              type="button"
              onClick={startBlitz}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl py-3.5 px-5 text-sm font-semibold se-accent-btn transition-all cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>Начать Блиц ({formatCategoryLabel(selectedCategory)})</span>
            </button>
          </div>

          <div className="se-card rounded-3xl p-6 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-display text-xl font-bold">
                  <Swords className="w-5 h-5 text-sky-500" />
                  <span>Полный матч</span>
                </span>
                <span className="font-mono-num text-xs text-zinc-500">3 задачи · 5–15 мин</span>
              </div>
              <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                Три полноценные задачи без вариантов ответа. Как только один из соперников решает задачу первым, таймер второго <strong>ускоряется в 2 раза</strong>.
              </p>
              <div className="text-xs text-zinc-500 dark:text-zinc-400">
                Награда за победу: <span className="font-mono-num font-semibold text-amber-500">+60 ◈</span> (+ бонус за винстрик) · До ±50 ELO
              </div>
            </div>

            <button
              type="button"
              onClick={startFullMatch}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl py-3.5 px-5 text-sm font-semibold se-accent-btn transition-all cursor-pointer"
            >
              <Timer className="w-4 h-4" />
              <span>Начать Полный матч ({formatCategoryLabel(selectedCategory)})</span>
            </button>
          </div>
        </div>

        {/* Real-Time Online Friend Duel by Invite Code */}
        <div className="se-card rounded-3xl p-6 space-y-5 border border-sky-500/25">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-lg font-bold flex items-center gap-2">
                <Users className="w-5 h-5 text-sky-500" />
                <span>Онлайн-дуэль с другом по коду комнаты</span>
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Одинаковые задачи и синхронизация счёта в реальном времени. Дружеские дуэли проходят без учёта ELO.
              </p>
            </div>
            <span className="rounded-xl bg-sky-500/10 border border-sky-500/25 px-3 py-1 text-xs font-semibold text-sky-600 dark:text-sky-300">
              Live PvP · Без ELO
            </span>
          </div>

          {pvpError && (
            <div className="flex items-center gap-2 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-600 dark:text-rose-300">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{pvpError}</span>
            </div>
          )}

          {duelRoom && duelRoom.status === 'waiting' ? (
            <div className="rounded-2xl border border-sky-500/30 bg-sky-500/5 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  Комната создана · {duelRoom.mode === 'blitz' ? 'Блиц (10)' : 'Полный матч (3)'} ·{' '}
                  {formatCategoryLabel(duelRoom.category)}
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono-num text-3xl font-extrabold tracking-widest text-sky-600 dark:text-sky-300">
                    {duelRoom.roomCode}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(duelRoom.roomCode);
                      setCopiedCode(true);
                      setTimeout(() => setCopiedCode(false), 1600);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 px-3 py-1.5 text-xs font-medium hover:bg-zinc-500/10 cursor-pointer"
                  >
                    {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedCode ? 'Скопировано' : 'Копировать код'}</span>
                  </button>
                </div>
                <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-sky-500" />
                  <span>Отправьте этот 6-значный код другу — дуэль начнётся автоматически, как только он подключится.</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCancelWaitingRoom}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 text-rose-600 dark:text-rose-400 px-4 py-2 text-xs font-semibold hover:bg-rose-500/10 cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
                <span>Отменить</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Create Room */}
              <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-4 space-y-3">
                <div className="text-xs font-semibold">Создать комнату</div>
                <div className="flex gap-2">
                  {(
                    [
                      { id: 'blitz', label: 'Блиц (10)' },
                      { id: 'full', label: 'Полный (3)' },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPvpMode(m.id)}
                      className={`flex-1 rounded-xl border py-2 text-xs font-medium cursor-pointer ${
                        pvpMode === m.id
                          ? 'se-accent-btn border-transparent'
                          : 'border-zinc-200 dark:border-zinc-800'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  disabled={pvpBusy}
                  onClick={handleCreatePvpRoom}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl py-2.5 px-4 text-xs font-semibold se-accent-btn disabled:opacity-50 cursor-pointer"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>{pvpBusy ? 'Создание...' : `Создать код (${formatCategoryLabel(selectedCategory)})`}</span>
                </button>
              </div>

              {/* Join Room */}
              <form
                onSubmit={handleJoinPvpRoom}
                className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-4 space-y-3"
              >
                <div className="text-xs font-semibold">Присоединиться по коду</div>
                <input
                  type="text"
                  maxLength={6}
                  value={joinCodeInput}
                  onChange={(e) =>
                    setJoinCodeInput(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))
                  }
                  placeholder="Например: X7K9P2"
                  className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-transparent px-4 py-2 text-sm font-mono-num tracking-widest uppercase focus:outline-none focus:ring-2 focus:ring-zinc-400/40"
                />
                <button
                  type="submit"
                  disabled={pvpBusy || joinCodeInput.trim().length !== 6}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl py-2.5 px-4 text-xs font-semibold border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-500/10 disabled:opacity-50 cursor-pointer"
                >
                  <Swords className="w-3.5 h-3.5" />
                  <span>Войти в дуэль</span>
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ================= RENDER ONLINE PVP DUEL =================
  if (stage === 'pvp' && duelRoom) {
    const isHost = duelRoom.hostUid === profile.uid;
    const oppName = isHost ? duelRoom.guestName : duelRoom.hostName;
    const oppElo = isHost ? duelRoom.guestElo : duelRoom.hostElo;
    const oppAvatarUrl = isHost ? duelRoom.guestAvatarUrl : duelRoom.hostAvatarUrl;
    const oppFrameId = isHost ? duelRoom.guestFrameId : duelRoom.hostFrameId;
    const oppScore = isHost ? duelRoom.guestScore : duelRoom.hostScore;
    const oppProgress = isHost ? duelRoom.guestProgress : duelRoom.hostProgress;
    const oppFinished = isHost ? duelRoom.guestFinished : duelRoom.hostFinished;
    const total = duelRoom.questions.length;
    const currentQ = duelRoom.questions[pvpIdx];

    return (
      <div className="max-w-3xl mx-auto space-y-5">
        {/* Live Opponent HUD */}
        <div className="se-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <AvatarView
              customAvatarUrl={profile.customAvatarUrl}
              frameId={profile.frameId}
              size="sm"
              displayName={profile.displayName}
            />
            <div>
              <div className="text-xs text-zinc-500">
                Вы · {getEloForCategory(duelRoom.category)} ELO
              </div>
              <div className="font-mono-num text-xl font-bold">
                {pvpMyScore} <span className="text-xs font-normal text-zinc-400">({pvpMyFinished ? total : pvpIdx}/{total})</span>
              </div>
            </div>
          </div>

          <div className="text-center">
            <div className="text-[11px] font-mono-num font-bold text-sky-500">
              PvP · КОД {duelRoom.roomCode}
            </div>
            <div className="text-xs text-zinc-500 mt-0.5">
              {duelRoom.mode === 'blitz' ? 'Блиц' : 'Полный'} · {formatCategoryLabel(duelRoom.category)}
            </div>
          </div>

          <div className="flex items-center gap-3 text-right">
            <div>
              <div className="text-xs text-zinc-500">
                {oppName || 'Соперник'} · {oppElo} ELO
              </div>
              <div className="font-mono-num text-xl font-bold">
                {oppScore}{' '}
                <span className="text-xs font-normal text-zinc-400">
                  ({oppProgress}/{total} {oppFinished ? '✓' : '...'})
                </span>
              </div>
            </div>
            <AvatarView
              customAvatarUrl={oppAvatarUrl}
              frameId={oppFrameId}
              size="sm"
              displayName={oppName || 'Соперник'}
            />
          </div>
        </div>

        {pvpMyFinished ? (
          <div className="se-card rounded-3xl p-8 text-center space-y-4">
            <Loader2 className="w-8 h-8 animate-spin mx-auto text-sky-500" />
            <h3 className="font-display text-xl font-bold">Вы завершили все задания!</h3>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Ваш счёт: <strong className="font-mono-num text-zinc-900 dark:text-zinc-100">{pvpMyScore} / {total}</strong>.
              Ожидаем завершения соперника ({oppName}: {oppProgress} / {total})...
            </p>
            <div className="max-w-xs mx-auto h-2 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
              <div
                className="h-full bg-sky-500 transition-all duration-300"
                style={{ width: `${Math.round((oppProgress / Math.max(1, total)) * 100)}%` }}
              />
            </div>
          </div>
        ) : currentQ ? (
          <div className="se-card rounded-3xl p-6 space-y-5">
            <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
              <div className="flex items-center gap-2">
                <span>{currentQ.subjectLabel}</span>
                {currentQ.isOlympiad && (
                  <span className="font-medium text-amber-600 dark:text-amber-400">
                    · Олимпиадная
                  </span>
                )}
              </div>
              <span className="font-mono-num">
                Задание {pvpIdx + 1} / {total}
              </span>
            </div>

            {currentQ.title && (
              <h3 className="font-display text-lg font-bold">{currentQ.title}</h3>
            )}

            <div className="text-lg font-medium leading-relaxed">
              <MathText text={currentQ.prompt} />
            </div>

            {currentQ.kind === 'blitz' && currentQ.options ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {currentQ.options.map((opt, idx) => {
                    const chosen = pvpChosenIdx === idx;
                    const isCorrect = idx === currentQ.correctIndex;
                    let btnStyle =
                      'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800/70';
                    if (pvpChosenIdx !== null) {
                      if (isCorrect) {
                        btnStyle = 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300';
                      } else if (chosen) {
                        btnStyle = 'border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300';
                      }
                    }
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={pvpChosenIdx !== null}
                        onClick={() => handlePvpBlitzAnswer(idx)}
                        className={`text-left rounded-2xl border px-4 py-3.5 text-sm font-medium transition-all cursor-pointer flex items-center justify-between gap-2 ${btnStyle}`}
                      >
                        <MathText text={opt} />
                      </button>
                    );
                  })}
                </div>

                {pvpChosenIdx !== null && (
                  <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-500/5 p-3.5 text-xs flex items-center justify-between gap-3">
                    <MathText text={currentQ.explanation} />
                    <button
                      type="button"
                      onClick={() => {
                        if (pvpAdvanceTimerRef.current) clearTimeout(pvpAdvanceTimerRef.current);
                        void submitPvpStep(pvpChosenIdx === currentQ.correctIndex);
                      }}
                      className="rounded-xl px-3.5 py-1.5 font-semibold se-accent-btn whitespace-nowrap cursor-pointer shrink-0"
                    >
                      Далее →
                    </button>
                  </div>
                )}
              </>
            ) : (
              <form onSubmit={handlePvpFullSubmit} className="space-y-3">
                {currentQ.formatHint && (
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">{currentQ.formatHint}</div>
                )}
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    value={pvpFullInput}
                    onChange={(e) => setPvpFullInput(e.target.value)}
                    placeholder="Введите точный ответ..."
                    className="flex-1 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-transparent px-4 py-3 text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-zinc-400/40"
                  />
                  <button
                    type="submit"
                    className="rounded-2xl px-5 py-3 text-sm font-semibold se-accent-btn cursor-pointer whitespace-nowrap"
                  >
                    Проверить
                  </button>
                  <button
                    type="button"
                    onClick={() => void submitPvpStep(false)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 px-4 py-3 text-xs font-medium hover:bg-zinc-500/10 cursor-pointer whitespace-nowrap"
                    title="Пропустить без балла"
                  >
                    <SkipForward className="w-3.5 h-3.5" />
                    <span>Пропустить</span>
                  </button>
                </div>
                {pvpFullFeedback && (
                  <div className="flex items-center gap-2 text-xs text-rose-600 dark:text-rose-400">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{pvpFullFeedback}</span>
                  </div>
                )}
              </form>
            )}
          </div>
        ) : null}
      </div>
    );
  }

  // ================= RENDER BLITZ =================
  if (stage === 'blitz' && bot) {
    const q = blitzQuestions[blitzIdx];
    return (
      <div className="max-w-3xl mx-auto space-y-5">
        {/* Match Header */}
        <div className="se-card rounded-2xl p-4 flex items-center justify-between gap-4">
          <div>
            <div className="text-xs text-zinc-500">Вы · {currentCategoryElo} ELO</div>
            <div className="font-mono-num text-2xl font-bold">{blitzPlayerScore}</div>
          </div>
          <div className="text-center">
            <div className="font-mono-num text-xs font-semibold text-zinc-500">
              Вопрос {blitzIdx + 1} / {blitzQuestions.length}
            </div>
            <div className="text-xs text-zinc-400 mt-0.5">{formatCategoryLabel(selectedCategory)}</div>
          </div>
          <div className="text-right">
            <div className="text-xs text-zinc-500 flex items-center justify-end gap-1">
              <Bot className="w-3.5 h-3.5" />
              <span>{bot.name} · {bot.elo} ELO ({bot.tierLabel})</span>
            </div>
            <div className="font-mono-num text-2xl font-bold">{blitzBotScore}</div>
          </div>
        </div>

        {/* Question Card */}
        <div className="se-card rounded-3xl p-6 space-y-5">
          <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <div className="flex items-center gap-2">
              <span>{q.subjectLabel}</span>
              {q.isOlympiad && (
                <span className="font-medium text-amber-600 dark:text-amber-400">
                  · Олимпиадная задача
                </span>
              )}
            </div>
            <span>
              {blitzBotAnswered === 'pending'
                ? 'Соперник думает...'
                : blitzBotAnswered === 'correct'
                  ? 'Соперник ответил верно'
                  : 'Соперник ошибся'}
            </span>
          </div>

          <div className="text-lg font-medium leading-relaxed">
            <MathText text={q.prompt} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {q.options.map((opt, idx) => {
              const chosen = blitzChosenIdx === idx;
              const isCorrect = idx === q.correctIndex;
              let btnStyle =
                'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800/70';
              if (blitzChosenIdx !== null) {
                if (isCorrect) {
                  btnStyle = 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300';
                } else if (chosen) {
                  btnStyle = 'border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={blitzChosenIdx !== null}
                  onClick={() => handleBlitzAnswer(idx)}
                  className={`text-left rounded-2xl border px-4 py-3.5 text-sm font-medium transition-all cursor-pointer flex items-center justify-between gap-2 ${btnStyle}`}
                >
                  <MathText text={opt} />
                  {blitzChosenIdx !== null && isCorrect && (
                    <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                      ✓ Верно
                    </span>
                  )}
                  {blitzChosenIdx !== null && chosen && !isCorrect && (
                    <span className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 whitespace-nowrap">
                      ✗ Ошибка
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {blitzChosenIdx !== null && (
            <div
              className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${
                blitzChosenIdx === q.correctIndex
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                  : 'border-rose-500/30 bg-rose-500/10 text-rose-800 dark:text-rose-200'
              }`}
            >
              <div className="space-y-1">
                <div className="font-semibold">
                  {blitzChosenIdx === q.correctIndex ? (
                    'Верно! +1 балл'
                  ) : (
                    <span>
                      Неверно. Правильный ответ:{' '}
                      <span className="underline decoration-emerald-500 font-bold">
                        <MathText text={q.options[q.correctIndex]} />
                      </span>
                    </span>
                  )}
                </div>
                <div className="opacity-90">
                  <MathText text={q.explanation} />
                </div>
              </div>

              <button
                type="button"
                onClick={() => blitzPendingAdvanceFnRef.current?.()}
                className="rounded-xl px-4 py-2 font-semibold se-accent-btn whitespace-nowrap cursor-pointer shrink-0"
              >
                {blitzIdx + 1 < blitzQuestions.length ? 'Следующий →' : 'Итоги →'}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ================= RENDER FULL MATCH =================
  if (stage === 'full' && bot) {
    const prob = fullProblems[fullIdx];
    return (
      <div className="max-w-4xl mx-auto space-y-5">
        {/* Top Score & Timer Bar */}
        <div className="se-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <div>
              <div className="text-xs text-zinc-500">Вы ({currentCategoryElo})</div>
              <div className="font-mono-num text-2xl font-bold">{fullPlayerScore}</div>
            </div>
            <div className="text-xs text-zinc-400 font-mono-num">
              Задача {fullIdx + 1} / {fullProblems.length}
            </div>
            <div>
              <div className="text-xs text-zinc-500">{bot.name} · {bot.elo} ELO ({bot.tierLabel})</div>
              <div className="font-mono-num text-2xl font-bold">{fullBotScore}</div>
            </div>
          </div>

          <div
            className={`flex items-center gap-2 rounded-2xl px-4 py-2 border font-mono-num text-lg font-bold ${
              fullSpeedMultiplier === 2
                ? 'border-amber-500 bg-amber-500/15 text-amber-600 dark:text-amber-300'
                : 'border-zinc-200 dark:border-zinc-800'
            }`}
          >
            {fullSpeedMultiplier === 2 ? (
              <FastForward className="w-5 h-5" />
            ) : (
              <Clock className="w-5 h-5 opacity-70" />
            )}
            <span>{formatClock(fullTimeRemaining)}</span>
            {fullSpeedMultiplier === 2 && (
              <span className="text-xs font-sans font-bold ml-1">2× ускорение</span>
            )}
          </div>
        </div>

        {/* Prominent 2x Acceleration Alert */}
        {fullAlertMsg && (
          <div className="rounded-2xl border border-amber-500/50 bg-amber-500/15 px-5 py-3.5 text-sm font-medium text-amber-800 dark:text-amber-200 flex items-center gap-3">
            <FastForward className="w-5 h-5 shrink-0" />
            <span>{fullAlertMsg}</span>
          </div>
        )}

        {/* Problem Card */}
        <div className="se-card rounded-3xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <div className="flex items-center gap-2">
              <span>{prob.subjectLabel}</span>
              {prob.isOlympiad && (
                <span className="font-medium text-amber-600 dark:text-amber-400">
                  · Олимпиадная задача
                </span>
              )}
            </div>
            <span>
              Статус соперника: {fullBotSolved ? 'Решил задачу ✓' : 'Решает задачу...'}
            </span>
          </div>

          <h3 className="font-display text-xl font-bold">{prob.title}</h3>

          <div className="text-[15px] leading-relaxed">
            <MathText text={prob.prompt} />
          </div>

          {prob.diagram && <DiagramView type={prob.diagram} params={prob.diagramParams} className="max-w-lg" />}

          {fullPlayerSolved ? (
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 flex items-center justify-between gap-3 text-sm text-emerald-700 dark:text-emerald-300">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>Ответ принят! Ожидаем завершения задачи соперником...</span>
              </div>
              <button
                type="button"
                onClick={() => advanceFullTask(fullPlayerScore, fullBotScore, fullSolveTimes)}
                className="rounded-xl px-4 py-1.5 text-xs font-semibold se-accent-btn cursor-pointer"
              >
                {fullIdx + 1 < fullProblems.length ? 'Следующая задача' : 'Завершить матч'}
              </button>
            </div>
          ) : (
            <form onSubmit={handleFullSubmit} className="space-y-3">
              <div className="text-xs text-zinc-500 dark:text-zinc-400">{prob.formatHint}</div>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={fullInput}
                  onChange={(e) => setFullInput(e.target.value)}
                  placeholder="Введите точный ответ..."
                  className="flex-1 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-transparent px-4 py-3 text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-zinc-400/40"
                />
                <button
                  type="submit"
                  className="rounded-2xl px-6 py-3 text-sm font-semibold se-accent-btn cursor-pointer whitespace-nowrap"
                >
                  Отправить ответ
                </button>
              </div>
              {fullWrongBanner && (
                <div className="flex items-center gap-2 text-xs text-rose-600 dark:text-rose-400">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{fullWrongBanner}</span>
                </div>
              )}
            </form>
          )}
        </div>
      </div>
    );
  }

  // ================= RENDER POST-MATCH SUMMARY =================
  if (stage === 'summary' && postMatch) {
    const { eloResult, won, coinsEarned, xpEarned, newStreak } = postMatch;
    return (
      <div className="max-w-2xl mx-auto">
        <div className="se-card rounded-3xl p-8 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400">
                {postMatch.mode === 'blitz' ? 'Блиц-матч' : 'Полный матч'} ·{' '}
                {formatCategoryLabel(postMatch.category)}
                {postMatch.isFriendly ? ' · Дружеская дуэль (без учёта ELO)' : ''}
              </div>
              <h2 className="font-display text-3xl font-bold mt-1">
                {won ? 'Победа!' : postMatch.playerScore === postMatch.botScore ? 'Ничья' : 'Поражение'}
              </h2>
            </div>
            <Trophy
              className={`w-10 h-10 ${won ? 'text-amber-500' : 'text-zinc-400 opacity-60'}`}
            />
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-4">
              <div className="text-xs text-zinc-500">Счёт</div>
              <div className="font-mono-num text-2xl font-bold mt-1">
                {postMatch.playerScore} : {postMatch.botScore}
              </div>
            </div>
            <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-4">
              <div className="text-xs text-zinc-500">
                {postMatch.isFriendly ? 'Статус рейтинга' : 'Изменение ELO'}
              </div>
              {postMatch.isFriendly ? (
                <div className="text-sm font-semibold text-zinc-600 dark:text-zinc-300 mt-2">
                  Без учёта ELO
                </div>
              ) : (
                <div
                  className={`font-mono-num text-2xl font-bold mt-1 ${
                    eloResult.delta >= 0
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {eloResult.delta >= 0 ? `+${eloResult.delta}` : eloResult.delta}
                </div>
              )}
            </div>
            <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 p-4">
              <div className="text-xs text-zinc-500">
                {postMatch.isFriendly ? 'Текущий рейтинг' : 'Новый рейтинг'}
              </div>
              <div className="font-mono-num text-2xl font-bold mt-1">{eloResult.eloAfter}</div>
            </div>
          </div>

          {/* Transparent Non-Tabular ELO Breakdown or Friendly Summary */}
          {postMatch.isFriendly ? (
            <div className="rounded-2xl bg-zinc-500/5 border border-zinc-200/70 dark:border-zinc-800 p-5 space-y-2.5 text-sm">
              <div className="font-display font-semibold text-xs text-zinc-500 dark:text-zinc-400">
                Сводка дружеской дуэли
              </div>
              <div className="flex justify-between">
                <span>Соперник: {postMatch.bot.name} ({postMatch.bot.elo} ELO)</span>
                <span className="font-mono-num text-zinc-500">Точность {postMatch.accuracy}%</span>
              </div>
              <div className="flex justify-between">
                <span>Средний темп ответа</span>
                <span className="font-mono-num">{postMatch.avgTimeSec} с</span>
              </div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400 pt-1">
                Дружеская дуэль с другом не изменяет рейтинг ELO и рейтинговую серию побед.
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-zinc-500/5 border border-zinc-200/70 dark:border-zinc-800 p-5 space-y-2.5 text-sm">
              <div className="font-display font-semibold text-xs text-zinc-500 dark:text-zinc-400">
                Разбор расчёта ELO (лимит ±50)
              </div>
              <div className="flex justify-between">
                <span>Соперник: {postMatch.bot.name} ({postMatch.bot.elo} ELO)</span>
                <span className="font-mono-num">
                  База: {eloResult.breakdown.baseDelta >= 0 ? `+${eloResult.breakdown.baseDelta}` : eloResult.breakdown.baseDelta}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Точность: {postMatch.accuracy}%</span>
                <span className="font-mono-num">
                  {eloResult.breakdown.accuracyBonus >= 0
                    ? `+${eloResult.breakdown.accuracyBonus}`
                    : eloResult.breakdown.accuracyBonus}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Средний темп: {postMatch.avgTimeSec} с</span>
                <span className="font-mono-num">
                  {eloResult.breakdown.speedBonus >= 0
                    ? `+${eloResult.breakdown.speedBonus}`
                    : eloResult.breakdown.speedBonus}
                </span>
              </div>
              {eloResult.breakdown.mercyApplied && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-medium">
                  <span>Смягчение штрафа за идеальную точность</span>
                  <span className="font-mono-num">+{eloResult.breakdown.mercyAdjustment}</span>
                </div>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div className="flex items-center gap-3">
              <WinStreakBadge streak={newStreak} />
              <div className="inline-flex items-center gap-1.5 text-sm font-mono-num font-bold text-amber-500">
                <Coins className="w-4 h-4" />
                <span>+{coinsEarned} монет</span>
              </div>
              <span className="text-xs font-mono-num text-zinc-500">+{xpEarned} XP</span>
            </div>

            <button
              type="button"
              onClick={() => setStage('lobby')}
              className="rounded-2xl px-6 py-3 text-sm font-semibold se-accent-btn cursor-pointer"
            >
              Вернуться к выбору матча
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};
