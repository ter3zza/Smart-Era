import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  HelpCircle,
  Layers,
  Lock,
  RefreshCw,
  Shuffle,
  XCircle,
} from 'lucide-react';
import { LEARNING_TOPICS, TRACKS } from '../data/curriculum';
import { generatePracticeSetForTopic } from '../data/generators';
import { soundEngine } from '../lib/sound';
import { LearningTopic, PracticeQuestion, SubjectId } from '../types/smartEra';
import { DiagramView } from './DiagramView';
import { MathText } from './MathText';

interface LearningViewProps {
  solvedTopicIds: string[];
  solvedPracticeIds: string[];
  onSolvePractice: (topic: LearningTopic, question: PracticeQuestion, isFirstAttemptCorrect: boolean) => Promise<void>;
  onMarkTopicCompleted: (topic: LearningTopic) => Promise<void>;
}

function normalizeAnswer(val: string): string {
  return val.trim().toLowerCase().replace(',', '.').replace(/\s+/g, '');
}

export const LearningView: React.FC<LearningViewProps> = ({
  solvedTopicIds,
  solvedPracticeIds,
  onSolvePractice,
  onMarkTopicCompleted,
}) => {
  const [subjectFilter, setSubjectFilter] = useState<'all' | SubjectId>('all');
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'theory' | 'examples' | 'practice'>('theory');
  const [practiceSlice, setPracticeSlice] = useState<'all' | '1-10' | '11-20'>('all');
  const [liveBatches, setLiveBatches] = useState<Record<string, PracticeQuestion[]>>({});
  const [mixedQuestions, setMixedQuestions] = useState<{ topic: LearningTopic; q: PracticeQuestion }[] | null>(null);

  // Practice input states keyed by question id
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<Record<string, { ok: boolean; msg: string }>>({});
  const [showSolution, setShowSolution] = useState<Record<string, boolean>>({});
  const [failedOnce, setFailedOnce] = useState<Record<string, boolean>>({});

  const filteredTopics = useMemo(() => {
    return LEARNING_TOPICS.filter(
      (t) => subjectFilter === 'all' || t.subject === subjectFilter
    );
  }, [subjectFilter]);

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

  const regenerateTopicPractice = (topic: LearningTopic) => {
    const fresh = generatePracticeSetForTopic(topic.id, 20);
    setLiveBatches((prev) => ({ ...prev, [topic.id]: fresh }));
    setPracticeSlice('all');
  };

  const startRandomTopic = () => {
    const pool = filteredTopics.length > 0 ? filteredTopics : LEARNING_TOPICS;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    setMixedQuestions(null);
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
    setMixedQuestions(picked);
  };

  const handleCheckPractice = async (topic: LearningTopic, q: PracticeQuestion) => {
    const raw = inputs[q.id] || '';
    if (!raw.trim()) return;
    const norm = normalizeAnswer(raw);
    const isCorrect = q.acceptedAnswers.some((ans) => normalizeAnswer(ans) === norm);

    if (isCorrect) {
      soundEngine.playCorrect();
      setFeedback((prev) => ({
        ...prev,
        [q.id]: { ok: true, msg: 'Верно! Прогресс, XP и монеты зачислены.' },
      }));
      setShowSolution((prev) => ({ ...prev, [q.id]: true }));
      await onSolvePractice(topic, q, !failedOnce[q.id]);
    } else {
      soundEngine.playWrong();
      setFailedOnce((prev) => ({ ...prev, [q.id]: true }));
      setFeedback((prev) => ({
        ...prev,
        [q.id]: {
          ok: false,
          msg: 'Не совсем так. Посмотрите подсказку по формату или откройте разбор ниже.',
        },
      }));
      setShowSolution((prev) => ({ ...prev, [q.id]: true }));
    }
  };

  const renderPracticeCard = (topic: LearningTopic, q: PracticeQuestion, idx: number) => {
    const alreadySolved = solvedPracticeIds.includes(q.id);
    const fb = feedback[q.id];
    const solOpen = showSolution[q.id];

    return (
      <div key={q.id} className="se-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            Задача {idx + 1} · {topic.title} ({topic.grade} кл.)
          </span>
          <span className="font-mono-num text-xs font-medium text-emerald-600 dark:text-emerald-400">
            {alreadySolved ? 'Решено ✓' : `+${q.xpReward} XP · +10 монет`}
          </span>
        </div>

        <div className="text-[15px] leading-relaxed">
          <MathText text={q.prompt} />
        </div>

        {q.diagram && <DiagramView type={q.diagram} className="max-w-md" />}

        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={inputs[q.id] || ''}
            onChange={(e) => setInputs((p) => ({ ...p, [q.id]: e.target.value }))}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleCheckPractice(topic, q);
              }
            }}
            placeholder={q.formatHint}
            className="flex-1 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-transparent px-4 py-2.5 text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-zinc-400/40"
          />
          <button
            type="button"
            onClick={() => handleCheckPractice(topic, q)}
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

  // Mixed Training View
  if (mixedQuestions) {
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
            <h2 className="font-display text-2xl font-bold">Смешанная тренировка</h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              10 сгенерированных задач со случайными числами по выбранным предметам
            </p>
          </div>
          <button
            type="button"
            onClick={startMixedTraining}
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold se-accent-btn cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Новые значения (10 задач)</span>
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
            <h2 className="font-display text-2xl font-bold tracking-tight">
              {activeTopic.title}
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              {activeTopic.grade} класс · {activeTopic.subtitle}
            </p>
          </div>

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
        {activeTab === 'theory' && (
          <div className="space-y-4">
            {activeTopic.diagram && <DiagramView type={activeTopic.diagram} />}
            {activeTopic.theoryBlocks.map((block, i) => (
              <div key={i} className="se-card rounded-2xl p-6 space-y-3">
                <h3 className="font-display text-lg font-semibold">{block.heading}</h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  <MathText text={block.text} />
                </p>
                <div className="space-y-2 pt-1">
                  {block.formulasLatex.map((f, j) => (
                    <div
                      key={j}
                      className="rounded-xl bg-zinc-500/5 border border-zinc-200/70 dark:border-zinc-800 px-4 py-3"
                    >
                      <MathText text={f} block />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'examples' && (
          <div className="space-y-4">
            {activeTopic.examples.map((ex, i) => (
              <div key={i} className="se-card rounded-2xl p-6 space-y-4">
                <h3 className="font-display text-lg font-semibold">{ex.title}</h3>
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

  // Curriculum Directory
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight">Обучение и практика</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            {LEARNING_TOPICS.length} тем профиля «Физмат» (8–11 кл.): теория, разбор примеров и по 20 задач с бесконечной генерацией.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={startRandomTopic}
            className="inline-flex items-center gap-2 rounded-2xl border border-zinc-200 dark:border-zinc-800 px-4 py-2.5 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800/70 transition-colors cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Случайная тема</span>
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

      {/* Subject Filter + Track Extensibility Note */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-500/5">
          {[
            { id: 'all', label: `Все (${LEARNING_TOPICS.length})` },
            { id: 'algebra', label: 'Алгебра' },
            { id: 'geometry', label: 'Геометрия' },
            { id: 'physics', label: 'Физика' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubjectFilter(tab.id as typeof subjectFilter)}
              className={`px-4 py-1.5 rounded-xl text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                subjectFilter === tab.id
                  ? 'se-accent-btn shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
          <Layers className="w-3.5 h-3.5" />
          <span>
            Активен: <strong className="text-zinc-800 dark:text-zinc-200">{TRACKS[0].name}</strong> · В архитектуре заложен профиль{' '}
            <span>{TRACKS[1].name}</span>
          </span>
        </div>
      </div>

      {/* Topic Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredTopics.map((topic) => {
          const completed = solvedTopicIds.includes(topic.id);
          const solvedCount = solvedPracticeIds.filter((id) =>
            id.startsWith(`${topic.id}_`)
          ).length;
          const subjectName =
            topic.subject === 'algebra'
              ? 'Алгебра'
              : topic.subject === 'geometry'
                ? 'Геометрия'
                : 'Физика';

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
                <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 mb-2">
                  <span>
                    {subjectName} · {topic.grade} кл.
                  </span>
                  {completed && (
                    <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                      Пройдена ✓
                    </span>
                  )}
                </div>
                <h3 className="font-display text-base font-semibold leading-snug group-hover:se-accent-text">
                  {topic.title}
                </h3>
                <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2">
                  {topic.subtitle}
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
    </div>
  );
};
