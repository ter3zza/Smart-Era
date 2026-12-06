import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Bookmark,
  BookMarked,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  FlaskConical,
  HelpCircle,
  Lock,
  RefreshCw,
  Shuffle,
  Sliders,
  Star,
  Trash2,
  XCircle,
} from 'lucide-react';
import { LEARNING_TOPICS, TRACKS } from '../data/curriculum';
import { generateOlympiadPracticeSet, generatePracticeSetForTopic } from '../data/generators';
import { soundEngine } from '../lib/sound';
import {
  LearningTopic,
  PracticeQuestion,
  SavedPracticeItem,
  SubjectId,
  TrackId,
} from '../types/smartEra';
import { DiagramView } from './DiagramView';
import { InteractiveSimulations } from './InteractiveSimulations';
import { MathText } from './MathText';

interface LearningViewProps {
  activeTrackId: TrackId;
  solvedTopicIds: string[];
  solvedPracticeIds: string[];
  mistakeBank: SavedPracticeItem[];
  favoriteBank: SavedPracticeItem[];
  onSolvePractice: (
    topic: LearningTopic,
    question: PracticeQuestion,
    isFirstAttemptCorrect: boolean,
    fromMistakeId?: string
  ) => Promise<void>;
  onMarkTopicCompleted: (topic: LearningTopic) => Promise<void>;
  onRecordMistake: (topic: LearningTopic, question: PracticeQuestion) => Promise<void>;
  onRemoveMistake: (itemId: string) => Promise<void>;
  onToggleFavorite: (topic: LearningTopic, question: PracticeQuestion) => Promise<void>;
  onOpenFormulaSheet: () => void;
}

const SUBJECT_NAMES: Record<SubjectId, string> = {
  algebra: 'Алгебра',
  geometry: 'Геометрия',
  physics: 'Физика',
  chemistry: 'Химия',
  biology: 'Биология',
};

function normalizeAnswer(val: string): string {
  return val.trim().toLowerCase().replace(',', '.').replace(/\s+/g, '');
}

function savedItemToPair(item: SavedPracticeItem): {
  topic: LearningTopic;
  q: PracticeQuestion;
} {
  const matched = LEARNING_TOPICS.find((t) => t.id === item.topicId);
  const topic: LearningTopic = matched || {
    id: item.topicId,
    trackId: 'fizmat',
    subject: 'algebra',
    grade: item.grade,
    title: item.topicTitle,
    subtitle: '',
    isOlympiad: item.isOlympiad,
    theoryBlocks: [],
    examples: [],
    practice: [],
  };
  const q: PracticeQuestion = {
    id: item.id,
    prompt: item.prompt,
    acceptedAnswers: item.acceptedAnswers,
    formatHint: item.formatHint,
    solutionSteps: item.solutionSteps,
    xpReward: item.xpReward,
    isOlympiad: item.isOlympiad,
  };
  return { topic, q };
}

export const LearningView: React.FC<LearningViewProps> = ({
  activeTrackId,
  solvedTopicIds,
  solvedPracticeIds,
  mistakeBank,
  favoriteBank,
  onSolvePractice,
  onMarkTopicCompleted,
  onRecordMistake,
  onRemoveMistake,
  onToggleFavorite,
  onOpenFormulaSheet,
}) => {
  const [sectionTab, setSectionTab] = useState<'topics' | 'mistakes' | 'favorites' | 'simulations'>('topics');
  const [trackFilter, setTrackFilter] = useState<'all' | TrackId>('all');
  const [subjectFilter, setSubjectFilter] = useState<'all' | SubjectId>('all');
  const [gradeFilter, setGradeFilter] = useState<'all' | '8' | '9' | '10' | '11'>('all');
  const [olympiadOnly, setOlympiadOnly] = useState(false);

  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'theory' | 'examples' | 'practice'>('theory');
  const [practiceSlice, setPracticeSlice] = useState<'all' | '1-10' | '11-20'>('all');
  const [liveBatches, setLiveBatches] = useState<Record<string, PracticeQuestion[]>>({});
  const [mixedQuestions, setMixedQuestions] = useState<{ topic: LearningTopic; q: PracticeQuestion }[] | null>(null);
  const [mixedKind, setMixedKind] = useState<'standard' | 'olympiad'>('standard');

  // Practice input states keyed by question id
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<Record<string, { ok: boolean; msg: string }>>({});
  const [showSolution, setShowSolution] = useState<Record<string, boolean>>({});
  const [failedOnce, setFailedOnce] = useState<Record<string, boolean>>({});

  const availableSubjects = useMemo<SubjectId[]>(() => {
    if (trackFilter === 'fizmat') return ['algebra', 'geometry', 'physics'];
    if (trackFilter === 'himbio') return ['chemistry', 'biology'];
    return ['algebra', 'geometry', 'physics', 'chemistry', 'biology'];
  }, [trackFilter]);

  const filteredTopics = useMemo(() => {
    return LEARNING_TOPICS.filter((t) => {
      if (trackFilter !== 'all' && t.trackId !== trackFilter) return false;
      if (subjectFilter !== 'all' && t.subject !== subjectFilter) return false;
      if (gradeFilter !== 'all' && t.grade !== gradeFilter) return false;
      if (olympiadOnly && !t.isOlympiad) return false;
      return true;
    });
  }, [trackFilter, subjectFilter, gradeFilter, olympiadOnly]);

  const activeTopic = useMemo(
    () => LEARNING_TOPICS.find((t) => t.id === selectedTopicId) || null,
    [selectedTopicId]
  );

  const activePracticeList = useMemo(() => {
    if (!activeTopic) return [];
    return liveBatches[activeTopic.id] || activeTopic.practice;
  }, [activeTopic, liveBatches]);

  const visiblePracticeItems = useMemo(() => {
    if (practiceSlice === '1-10') return activePracticeList.slice(0, 10).map((q, idx) => ({ q, idx }));
    if (practiceSlice === '11-20') return activePracticeList.slice(10, 20).map((q, idx) => ({ q, idx: idx + 10 }));
    return activePracticeList.map((q, idx) => ({ q, idx }));
  }, [activePracticeList, practiceSlice]);

  const favoriteIdSet = useMemo(
    () => new Set(favoriteBank.map((f) => f.id)),
    [favoriteBank]
  );

  const handleTrackFilterChange = (nextTrack: 'all' | TrackId) => {
    setTrackFilter(nextTrack);
    if (nextTrack === 'fizmat' && (subjectFilter === 'chemistry' || subjectFilter === 'biology')) {
      setSubjectFilter('all');
    } else if (
      nextTrack === 'himbio' &&
      (subjectFilter === 'algebra' || subjectFilter === 'geometry' || subjectFilter === 'physics')
    ) {
      setSubjectFilter('all');
    }
  };

  const regenerateTopicPractice = (topic: LearningTopic) => {
    const fresh = generatePracticeSetForTopic(topic.id, 20);
    setLiveBatches((prev) => ({ ...prev, [topic.id]: fresh }));
    setPracticeSlice('all');
  };

  const startRandomTopic = () => {
    const pool = filteredTopics.length > 0 ? filteredTopics : LEARNING_TOPICS;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    setMixedQuestions(null);
    setSectionTab('topics');
    setSelectedTopicId(pick.id);
    setActiveTab('theory');
  };

  const startMixedTraining = () => {
    const pool = filteredTopics.length > 0 ? filteredTopics : LEARNING_TOPICS;
    const picked: { topic: LearningTopic; q: PracticeQuestion }[] = [];
    for (let i = 0; i < 10; i++) {
      const topic = pool[Math.floor(Math.random() * pool.length)];
      const generated = generatePracticeSetForTopic(topic.id, 1)[0];
      picked.push({ topic, q: generated });
    }
    setSelectedTopicId(null);
    setMixedKind('standard');
    setMixedQuestions(picked);
  };

  const startOlympiadMarathon = () => {
    const olympiadPool = filteredTopics.filter((t) => t.isOlympiad).map((t) => t.id);
    const items = generateOlympiadPracticeSet(
      10,
      olympiadPool.length > 0 ? olympiadPool : undefined
    ).map(({ topicId, question }) => {
      const topic = LEARNING_TOPICS.find((t) => t.id === topicId) || LEARNING_TOPICS[0];
      return { topic, q: question };
    });
    setSelectedTopicId(null);
    setMixedKind('olympiad');
    setMixedQuestions(items);
  };

  const handleCheckPractice = async (
    topic: LearningTopic,
    q: PracticeQuestion,
    isFromMistakes = false
  ) => {
    const raw = inputs[q.id] || '';
    if (!raw.trim()) return;
    const norm = normalizeAnswer(raw);
    const isCorrect = q.acceptedAnswers.some((ans) => normalizeAnswer(ans) === norm);

    if (isCorrect) {
      soundEngine.playCorrect();
      setFeedback((prev) => ({
        ...prev,
        [q.id]: {
          ok: true,
          msg: isFromMistakes
            ? 'Верно! Задача отработана и удалена из «Тетради ошибок».'
            : 'Верно! Прогресс, XP и монеты зачислены.',
        },
      }));
      setShowSolution((prev) => ({ ...prev, [q.id]: true }));
      await onSolvePractice(
        topic,
        q,
        !failedOnce[q.id],
        isFromMistakes ? q.id : undefined
      );
    } else {
      soundEngine.playWrong();
      setFailedOnce((prev) => ({ ...prev, [q.id]: true }));
      setFeedback((prev) => ({
        ...prev,
        [q.id]: {
          ok: false,
          msg: 'Не совсем так. Задача сохранена в «Тетрадь ошибок», а разбор открыт ниже.',
        },
      }));
      setShowSolution((prev) => ({ ...prev, [q.id]: true }));
      await onRecordMistake(topic, q);
    }
  };

  const renderPracticeCard = (
    topic: LearningTopic,
    q: PracticeQuestion,
    idx: number,
    options?: { isMistakeView?: boolean; wrongCount?: number }
  ) => {
    const alreadySolved = solvedPracticeIds.includes(q.id);
    const isFav = favoriteIdSet.has(q.id);
    const fb = feedback[q.id];
    const solOpen = showSolution[q.id];

    return (
      <div key={`${q.id}_${idx}`} className="se-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              Задача {idx + 1} · <MathText text={topic.title} /> ({topic.grade} кл.)
            </span>
            {q.isOlympiad && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                <Award className="w-3 h-3" />
                Олимпиадная
              </span>
            )}
            {options?.isMistakeView && typeof options.wrongCount === 'number' && options.wrongCount > 1 && (
              <span className="rounded-lg bg-rose-500/15 border border-rose-500/25 px-2 py-0.5 text-[11px] font-mono-num text-rose-600 dark:text-rose-300">
                Ошибок: {options.wrongCount}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono-num text-xs font-medium text-emerald-600 dark:text-emerald-400">
              {alreadySolved && !options?.isMistakeView ? 'Решено ✓' : `+${q.xpReward} XP · +10 монет`}
            </span>
            <button
              type="button"
              onClick={() => onToggleFavorite(topic, q)}
              className={`p-1.5 rounded-xl border transition-colors cursor-pointer ${
                isFav
                  ? 'border-amber-500/40 bg-amber-500/15 text-amber-500'
                  : 'border-zinc-200 dark:border-zinc-800 text-zinc-400 hover:text-amber-500'
              }`}
              title={isFav ? 'Убрать из избранного' : 'Сохранить в избранное'}
            >
              <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
            </button>
            {options?.isMistakeView && (
              <button
                type="button"
                onClick={() => onRemoveMistake(q.id)}
                className="p-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-400 hover:text-rose-500 transition-colors cursor-pointer"
                title="Удалить из тетради ошибок"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="text-[15px] leading-relaxed">
          <MathText text={q.prompt} />
        </div>

        {q.diagram && <DiagramView type={q.diagram} params={q.diagramParams} className="max-w-lg" />}

        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={inputs[q.id] || ''}
            onChange={(e) => setInputs((p) => ({ ...p, [q.id]: e.target.value }))}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleCheckPractice(topic, q, Boolean(options?.isMistakeView));
              }
            }}
            placeholder={q.formatHint}
            className="flex-1 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-transparent px-4 py-2.5 text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-zinc-400/40"
          />
          <button
            type="button"
            onClick={() => handleCheckPractice(topic, q, Boolean(options?.isMistakeView))}
            className="rounded-xl px-5 py-2.5 text-sm font-semibold se-accent-btn transition-all whitespace-nowrap cursor-pointer"
          >
            Проверить
          </button>
          <button
            type="button"
            onClick={() => setShowSolution((p) => ({ ...p, [q.id]: !p[q.id] }))}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 px-4 py-2.5 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800/70 transition-colors whitespace-nowrap cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>{solOpen ? 'Скрыть разбор' : 'Разбор'}</span>
          </button>
        </div>

        {fb && (
          <div
            className={`flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-xs ${
              fb.ok
                ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25'
                : 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/25'
            }`}
          >
            {fb.ok ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span>{fb.msg}</span>
          </div>
        )}

        {solOpen && (
          <div className="rounded-2xl bg-zinc-500/5 border border-zinc-200/70 dark:border-zinc-800 p-4 space-y-2 text-sm">
            <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
              Пошаговый разбор
            </div>
            {q.solutionSteps.map((st, i) => (
              <div key={i} className="leading-relaxed">
                <span className="font-mono-num text-xs text-zinc-400 mr-2">{i + 1}.</span>
                <MathText text={st} />
              </div>
            ))}
            <div className="pt-1 text-xs font-mono-num font-semibold">
              Ответ: {q.acceptedAnswers[0]}
            </div>
          </div>
        )}
      </div>
    );
  };

  // Mixed / Olympiad Training View
  if (mixedQuestions) {
    const isOlympiadMode = mixedKind === 'olympiad';
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <button
              type="button"
              onClick={() => setMixedQuestions(null)}
              className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 mb-1 cursor-pointer"
            >
              ← Вернуться к списку тем
            </button>
            <div className="flex items-center gap-2.5">
              <h2 className="font-display text-2xl font-bold">
                {isOlympiadMode ? 'Олимпиадный марафон' : 'Смешанная тренировка'}
              </h2>
              {isOlympiadMode && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
                  <Award className="w-3.5 h-3.5" />
                  Повышенная сложность
                </span>
              )}
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {isOlympiadMode
                ? '10 олимпиадных задач по выбранным предметам и классам с повышенным XP'
                : '10 сгенерированных задач со случайными числами по выбранным фильтрам'}
            </p>
          </div>
          <button
            type="button"
            onClick={isOlympiadMode ? startOlympiadMarathon : startMixedTraining}
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold se-accent-btn cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{isOlympiadMode ? 'Новые олимпиадные задачи (10)' : 'Новые значения (10 задач)'}</span>
          </button>
        </div>

        <div className="space-y-4">
          {mixedQuestions.map((item, idx) => renderPracticeCard(item.topic, item.q, idx))}
        </div>
      </div>
    );
  }

  // Active Topic Workspace
  if (activeTopic) {
    const isCompleted = solvedTopicIds.includes(activeTopic.id);
    const solvedInTopic = solvedPracticeIds.filter((id) =>
      id.startsWith(`${activeTopic.id}_`)
    ).length;
    const canCompleteTopic = !isCompleted && solvedInTopic >= 20;

    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <button
              type="button"
              onClick={() => setSelectedTopicId(null)}
              className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 mb-1.5 cursor-pointer"
            >
              ← Все темы обучения
            </button>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-display text-2xl font-bold tracking-tight">
                <MathText text={activeTopic.title} />
              </h2>
              {activeTopic.isOlympiad && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
                  <Award className="w-3.5 h-3.5" />
                  Олимпиадная тема
                </span>
              )}
            </div>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              {SUBJECT_NAMES[activeTopic.subject]} · {activeTopic.grade} класс · <MathText text={activeTopic.subtitle} />
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenFormulaSheet}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 px-3.5 py-2.5 text-xs font-medium hover:bg-zinc-500/10 cursor-pointer"
            >
              <BookMarked className="w-3.5 h-3.5" />
              <span>Формулы</span>
            </button>

            <button
              type="button"
              onClick={() => canCompleteTopic && onMarkTopicCompleted(activeTopic)}
              disabled={!canCompleteTopic}
              title={
                isCompleted
                  ? 'Тема уже пройдена'
                  : solvedInTopic < 20
                    ? 'Чтобы завершить тему, нужно решить минимум 20 задач по списку'
                    : 'Отметить тему пройденной'
              }
              className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold transition-all ${
                isCompleted
                  ? 'border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 cursor-default'
                  : canCompleteTopic
                    ? 'se-accent-btn cursor-pointer'
                    : 'border border-zinc-200 dark:border-zinc-800 bg-zinc-200/70 dark:bg-zinc-800/80 text-zinc-500 dark:text-zinc-400 cursor-not-allowed'
              }`}
            >
              {isCompleted ? (
                <span>Тема пройдена ✓</span>
              ) : solvedInTopic < 20 ? (
                <>
                  <Lock className="w-3.5 h-3.5" />
                  <span>Решите 20 задач ({solvedInTopic}/20)</span>
                </>
              ) : (
                <span>Завершить тему (+50 XP)</span>
              )}
            </button>
          </div>
        </div>

        {/* Lesson Tabs */}
        <div className="inline-flex items-center gap-1 p-1 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-500/5">
          {[
            { id: 'theory', label: '1. Теория' },
            { id: 'examples', label: '2. Примеры с разбором' },
            { id: 'practice', label: `3. Практика (${activePracticeList.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`px-4 py-2 rounded-xl text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                activeTab === tab.id
                  ? 'se-accent-btn shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === 'theory' && (() => {
          const totalChars = activeTopic.theoryBlocks.reduce(
            (acc, b) =>
              acc +
              b.text.length +
              (b.miniExample?.length || 0) +
              (b.nuances?.join(' ').length || 0),
            0
          );
          const readingMinutes = Math.max(2, Math.round(totalChars / 950));
          return (
            <div className="space-y-5">
              {activeTopic.diagram && <DiagramView type={activeTopic.diagram} params={activeTopic.diagramParams} />}

              {activeTopic.theoryBlocks.length > 1 && (
                <div className="se-card rounded-2xl p-4 sm:p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                      <BookOpen className="w-4 h-4 se-accent-text" />
                      <span>Содержание разбора</span>
                    </div>
                    <span className="text-[11px] font-mono-num text-zinc-500 dark:text-zinc-400">
                      {activeTopic.theoryBlocks.length} разделов · ~{readingMinutes} мин чтения
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {activeTopic.theoryBlocks.map((b, idx) => (
                      <a
                        key={idx}
                        href={`#theory-sec-${activeTopic.id}-${idx}`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-500/5 hover:bg-zinc-500/15 px-3 py-1.5 text-xs text-zinc-700 dark:text-zinc-300 transition-colors"
                      >
                        <span className="font-mono-num text-[11px] text-zinc-400">
                          {idx + 1}.
                        </span>
                        <MathText text={b.heading} />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {activeTopic.theoryBlocks.map((block, i) => {
                const paragraphs = block.text
                  .split(/\n{2,}/)
                  .map((p) => p.trim())
                  .filter(Boolean);

                return (
                  <section
                    key={i}
                    id={`theory-sec-${activeTopic.id}-${i}`}
                    className="se-card rounded-2xl p-5 sm:p-7 space-y-4 scroll-mt-6"
                  >
                    <div className="flex items-start gap-3">
                      <span className="inline-flex items-center justify-center w-7 h-7 rounded-xl bg-zinc-500/10 border border-zinc-200/80 dark:border-zinc-700 font-mono-num text-xs font-bold text-zinc-700 dark:text-zinc-200 shrink-0 mt-0.5">
                        0{i + 1}
                      </span>
                      <h3 className="font-display text-lg sm:text-xl font-bold leading-snug">
                        <MathText text={block.heading} />
                      </h3>
                    </div>

                    <div className="space-y-3 text-[15px] text-zinc-700 dark:text-zinc-300 leading-7">
                      {paragraphs.map((para, pIdx) => {
                        const lines = para
                          .split('\n')
                          .map((l) => l.trim())
                          .filter(Boolean);
                        const isBulletList =
                          lines.length > 1 && lines.every((l) => /^[•\-*]\s+/.test(l));
                        const isNumberedList =
                          lines.length > 1 && lines.every((l) => /^\d+[.)]\s+/.test(l));

                        if (isBulletList) {
                          return (
                            <ul key={pIdx} className="space-y-2 pl-1">
                              {lines.map((line, lIdx) => {
                                const cleaned = line.replace(/^[•\-*]\s+/, '');
                                return (
                                  <li key={lIdx} className="flex items-start gap-2.5">
                                    <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 dark:bg-zinc-500 mt-2.5 shrink-0" />
                                    <span>
                                      <MathText text={cleaned} />
                                    </span>
                                  </li>
                                );
                              })}
                            </ul>
                          );
                        }

                        if (isNumberedList) {
                          return (
                            <ol key={pIdx} className="space-y-2 pl-1">
                              {lines.map((line, lIdx) => (
                                <li key={lIdx}>
                                  <MathText text={line} />
                                </li>
                              ))}
                            </ol>
                          );
                        }

                        return (
                          <p key={pIdx} className="whitespace-pre-line">
                            <MathText text={para} />
                          </p>
                        );
                      })}
                    </div>

                    {block.formulasLatex.length > 0 && (
                      <div className="space-y-2 pt-1">
                        {block.formulasLatex.map((f, j) => (
                          <div
                            key={j}
                            className="rounded-xl bg-zinc-500/5 border border-zinc-200/70 dark:border-zinc-800 px-4 py-3 overflow-x-auto"
                          >
                            <MathText text={f} block />
                          </div>
                        ))}
                      </div>
                    )}

                    {block.miniExample && (
                      <div className="rounded-xl border border-sky-500/25 bg-sky-500/5 px-4 py-3.5 text-sm text-zinc-700 dark:text-zinc-200 space-y-1">
                        <div className="text-[11px] font-semibold uppercase tracking-wide text-sky-600 dark:text-sky-400">
                          Разбор на пальцах
                        </div>
                        <div className="leading-relaxed whitespace-pre-line">
                          <MathText text={block.miniExample} />
                        </div>
                      </div>
                    )}

                    {block.nuances && block.nuances.length > 0 && (
                      <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3.5 space-y-2 text-xs sm:text-[13px] text-amber-900 dark:text-amber-100">
                        <div className="flex items-center gap-2 font-semibold text-amber-800 dark:text-amber-300">
                          <AlertTriangle className="w-4 h-4 shrink-0" />
                          <span>Важные нюансы и подводные камни</span>
                        </div>
                        <ul className="space-y-1.5 leading-relaxed">
                          {block.nuances.map((nuance, nIdx) => (
                            <li key={nIdx} className="flex items-start gap-2">
                              <span className="font-mono-num text-amber-600 dark:text-amber-400 font-bold mt-0.5">
                                •
                              </span>
                              <span>
                                <MathText text={nuance} />
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </section>
                );
              })}
            </div>
          );
        })()}

        {activeTab === 'examples' && (
          <div className="space-y-4">
            {activeTopic.examples.map((ex, i) => (
              <div key={i} className="se-card rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-semibold">
                    <MathText text={ex.title} />
                  </h3>
                  {ex.isOlympiad && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
                      <Award className="w-3.5 h-3.5" />
                      Олимпиадный уровень
                    </span>
                  )}
                </div>
                <div className="rounded-xl bg-zinc-500/5 border border-zinc-200/70 dark:border-zinc-800 px-4 py-3">
                  <MathText text={ex.problemLatex} block />
                </div>
                <div className="space-y-3">
                  {ex.steps.map((s, k) => (
                    <div key={k} className="space-y-1.5">
                      <div className="text-sm leading-relaxed">
                        <span className="font-mono-num text-xs font-semibold text-zinc-400 mr-2">
                          Шаг {k + 1}.
                        </span>
                        <MathText text={s.explanation} />
                      </div>
                      {s.formulaLatex && (
                        <div className="pl-6">
                          <MathText text={s.formulaLatex} block />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-200 flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold">Частая ошибка: </span>
                    <MathText text={ex.commonMistake} />
                  </div>
                </div>
                <div className="text-sm font-semibold flex items-center gap-2">
                  <span>Итоговый ответ:</span>
                  <MathText text={`$${ex.answerLatex}$`} />
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'practice' && (
          <div className="space-y-4">
            <div className="se-card rounded-2xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-zinc-500 dark:text-zinc-400 mr-1">
                    Диапазон:
                  </span>
                  {(
                    [
                      { id: 'all', label: 'Все 20' },
                      { id: '1-10', label: '1–10' },
                      { id: '11-20', label: '11–20' },
                    ] as const
                  ).map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setPracticeSlice(s.id)}
                      className={`px-3 py-1 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                        practiceSlice === s.id
                          ? 'se-accent-btn'
                          : 'border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => regenerateTopicPractice(activeTopic)}
                  className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold se-accent-btn cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Обновить значения (новые 20 задач)</span>
                </button>
              </div>

              <div className="flex items-center gap-3 pt-1">
                <div className="flex-1 h-2 rounded-full bg-zinc-200/70 dark:bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.min(100, Math.round((solvedInTopic / 20) * 100))}%`,
                      backgroundColor: solvedInTopic >= 20 ? '#10b981' : 'var(--accent-color)',
                    }}
                  />
                </div>
                <span className="font-mono-num text-xs text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
                  Для завершения темы: {Math.min(solvedInTopic, 20)} / 20
                </span>
              </div>
            </div>

            {visiblePracticeItems.map(({ q, idx }) => renderPracticeCard(activeTopic, q, idx))}
          </div>
        )}
      </div>
    );
  }

  // Curriculum Directory & Sub-modes
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight">Обучение и практика</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            {LEARNING_TOPICS.length} тем профилей «Физмат» и «Химбио» (8–11 кл.) · минимум 3 олимпиадные темы на каждый предмет и класс.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenFormulaSheet}
            className="inline-flex items-center gap-2 rounded-2xl border border-zinc-200 dark:border-zinc-800 px-3.5 py-2.5 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800/70 transition-colors cursor-pointer whitespace-nowrap"
          >
            <BookMarked className="w-3.5 h-3.5" />
            <span>Формулы</span>
          </button>
          <button
            type="button"
            onClick={startRandomTopic}
            className="inline-flex items-center gap-2 rounded-2xl border border-zinc-200 dark:border-zinc-800 px-3.5 py-2.5 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800/70 transition-colors cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Случайная тема</span>
          </button>
          <button
            type="button"
            onClick={startOlympiadMarathon}
            className="inline-flex items-center gap-2 rounded-2xl border border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300 px-3.5 py-2.5 text-xs font-semibold hover:bg-amber-500/20 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Award className="w-3.5 h-3.5" />
            <span>Олимпиадный марафон</span>
          </button>
          <button
            type="button"
            onClick={startMixedTraining}
            className="inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold se-accent-btn transition-all cursor-pointer whitespace-nowrap"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Смешанная тренировка</span>
          </button>
        </div>
      </div>

      {/* Primary Section Tabs */}
      <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-500/5">
        <button
          type="button"
          onClick={() => setSectionTab('topics')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            sectionTab === 'topics'
              ? 'se-accent-btn shadow-sm'
              : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Темы курса ({LEARNING_TOPICS.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setSectionTab('mistakes')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            sectionTab === 'mistakes'
              ? 'se-accent-btn shadow-sm'
              : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>Тетрадь ошибок ({mistakeBank.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setSectionTab('favorites')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            sectionTab === 'favorites'
              ? 'se-accent-btn shadow-sm'
              : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
          }`}
        >
          <Bookmark className="w-3.5 h-3.5" />
          <span>Избранное ({favoriteBank.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setSectionTab('simulations')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            sectionTab === 'simulations'
              ? 'se-accent-btn shadow-sm'
              : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>Симуляции</span>
        </button>
      </div>

      {/* SECTION: SIMULATIONS */}
      {sectionTab === 'simulations' && <InteractiveSimulations />}

      {/* SECTION: MISTAKE NOTEBOOK */}
      {sectionTab === 'mistakes' && (
        <div className="space-y-4">
          <div className="se-card rounded-2xl p-5">
            <h3 className="font-display text-lg font-bold">Тетрадь ошибок</h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Сюда автоматически попадают задачи с неверным ответом. Решите задачу правильно, чтобы закрыть пробел и убрать её из списка.
            </p>
          </div>
          {mistakeBank.length === 0 ? (
            <div className="se-card rounded-2xl p-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
              <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-emerald-500 opacity-70" />
              Ошибок пока нет — продолжайте решать задачи!
            </div>
          ) : (
            <div className="space-y-4">
              {mistakeBank.map((item, idx) => {
                const { topic, q } = savedItemToPair(item);
                return renderPracticeCard(topic, q, idx, {
                  isMistakeView: true,
                  wrongCount: item.wrongCount,
                });
              })}
            </div>
          )}
        </div>
      )}

      {/* SECTION: FAVORITES */}
      {sectionTab === 'favorites' && (
        <div className="space-y-4">
          <div className="se-card rounded-2xl p-5">
            <h3 className="font-display text-lg font-bold">Избранные задачи</h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Нажмите на звёздочку рядом с любой задачей, чтобы сохранить её для повторения перед олимпиадой или экзаменом.
            </p>
          </div>
          {favoriteBank.length === 0 ? (
            <div className="se-card rounded-2xl p-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
              <Star className="w-8 h-8 mx-auto mb-2 opacity-40" />
              Список избранного пуст.
            </div>
          ) : (
            <div className="space-y-4">
              {favoriteBank.map((item, idx) => {
                const { topic, q } = savedItemToPair(item);
                return renderPracticeCard(topic, q, idx);
              })}
            </div>
          )}
        </div>
      )}

      {/* SECTION: TOPICS DIRECTORY */}
      {sectionTab === 'topics' && (
        <>
          <div className="se-card rounded-2xl p-4 space-y-3">
            {/* Track + Olympiad Row */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs text-zinc-500 dark:text-zinc-400 mr-1">Профиль:</span>
                {(
                  [
                    { id: 'all', label: 'Все профили' },
                    { id: 'fizmat', label: `Физмат${activeTrackId === 'fizmat' ? ' · Ваш' : ''}` },
                    { id: 'himbio', label: `Химбио${activeTrackId === 'himbio' ? ' · Ваш' : ''}` },
                  ] as const
                ).map((tr) => (
                  <button
                    key={tr.id}
                    type="button"
                    onClick={() => handleTrackFilterChange(tr.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                      trackFilter === tr.id
                        ? 'se-accent-btn'
                        : 'border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-500/10'
                    }`}
                  >
                    {tr.id === 'himbio' && <FlaskConical className="w-3 h-3" />}
                    <span>{tr.label}</span>
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setOlympiadOnly((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                  olympiadOnly
                    ? 'border-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-300'
                    : 'border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-500/10'
                }`}
              >
                <Award className="w-3.5 h-3.5" />
                <span>Только олимпиадные</span>
              </button>
            </div>

            {/* Subject & Grade Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-zinc-200/60 dark:border-zinc-800/80">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSubjectFilter('all')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer ${
                    subjectFilter === 'all'
                      ? 'se-accent-btn'
                      : 'border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100'
                  }`}
                >
                  Все предметы
                </button>
                {availableSubjects.map((subId) => (
                  <button
                    key={subId}
                    type="button"
                    onClick={() => setSubjectFilter(subId)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer ${
                      subjectFilter === subId
                        ? 'se-accent-btn'
                        : 'border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100'
                    }`}
                  >
                    {SUBJECT_NAMES[subId]}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(['all', '8', '9', '10', '11'] as const).map((gr) => (
                  <button
                    key={gr}
                    type="button"
                    onClick={() => setGradeFilter(gr)}
                    className={`px-2.5 py-1 rounded-xl text-xs font-mono-num font-medium cursor-pointer ${
                      gradeFilter === gr
                        ? 'se-accent-btn'
                        : 'border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100'
                    }`}
                  >
                    {gr === 'all' ? 'Все классы' : `${gr} кл.`}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center justify-between">
            <span>
              Найдено тем: <strong className="font-mono-num text-zinc-800 dark:text-zinc-200">{filteredTopics.length}</strong> (олимпиадных в выборке:{' '}
              <strong className="font-mono-num text-amber-600 dark:text-amber-400">
                {filteredTopics.filter((t) => t.isOlympiad).length}
              </strong>)
            </span>
            <span>
              Профили: {TRACKS.filter((t) => t.available).map((t) => t.name).join(' и ')}
            </span>
          </div>

          {filteredTopics.length === 0 ? (
            <div className="se-card rounded-2xl p-10 text-center text-sm text-zinc-500">
              По выбранным фильтрам тем не найдено. Попробуйте сбросить класс или фильтр олимпиадных.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredTopics.map((topic) => {
                const completed = solvedTopicIds.includes(topic.id);
                const solvedCount = solvedPracticeIds.filter((id) =>
                  id.startsWith(`${topic.id}_`)
                ).length;
                const subjectName = SUBJECT_NAMES[topic.subject];

                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => {
                      setSelectedTopicId(topic.id);
                      setActiveTab('theory');
                      setPracticeSlice('all');
                    }}
                    className="text-left se-card rounded-2xl p-5 flex flex-col justify-between gap-4 hover:-translate-y-0.5 transition-all cursor-pointer group"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400 mb-2">
                        <span>
                          {subjectName} · {topic.grade} кл.
                        </span>
                        <div className="flex items-center gap-1.5">
                          {topic.isOlympiad && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/15 border border-amber-500/30 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                              <Award className="w-2.5 h-2.5" />
                              Олимп
                            </span>
                          )}
                          {completed && (
                            <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                              Пройдена ✓
                            </span>
                          )}
                        </div>
                      </div>
                      <h3 className="font-display text-base font-semibold leading-snug group-hover:se-accent-text">
                        <MathText text={topic.title} />
                      </h3>
                      <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2">
                        <MathText text={topic.subtitle} />
                      </p>
                    </div>

                    <div className="pt-3 border-t border-zinc-200/60 dark:border-zinc-800/70 flex items-center justify-between text-xs">
                      <span className="font-mono-num text-zinc-500 dark:text-zinc-400">
                        Задач: {solvedCount}/{topic.practice.length}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium">
                        Открыть <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
};
