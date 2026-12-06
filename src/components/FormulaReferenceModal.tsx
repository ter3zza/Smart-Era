import React, { useEffect, useMemo, useState } from 'react';
import { BookMarked, Check, Copy, Search, X } from 'lucide-react';
import { SubjectId } from '../types/smartEra';
import { MathText } from './MathText';

interface FormulaEntry {
  id: string;
  subject: SubjectId;
  title: string;
  latex: string;
  note: string;
}

const FORMULA_CATALOG: FormulaEntry[] = [
  // Алгебра
  {
    id: 'f_vieta',
    subject: 'algebra',
    title: 'Теорема Виета и дискриминант',
    latex: 'ax^2+bx+c=0,\\quad x_1+x_2=-\\frac{b}{a},\\quad x_1 x_2=\\frac{c}{a}',
    note: '$a, b, c$ — числа (коэффициенты), $x_1, x_2$ — корни. Работает в действительных числах только при $D = b^2 - 4ac \\ge 0$. Знак перед $b/a$ всегда минус!',
  },
  {
    id: 'f_am_gm',
    subject: 'algebra',
    title: 'Неравенство Коши (AM ≥ GM) и КБШ',
    latex: '\\frac{a+b}{2}\\ge\\sqrt{ab},\\quad (a_1^2+a_2^2)(b_1^2+b_2^2)\\ge(a_1b_1+a_2b_2)^2',
    note: 'AM ≥ GM верно только для $a, b \\ge 0$ (иначе корень не имеет смысла или знак ломается); равенство при $a = b$. КБШ работает для любых вещественных чисел.',
  },
  {
    id: 'f_prog',
    subject: 'algebra',
    title: 'Арифметическая и геометрическая прогрессии',
    latex: 'S_n^{\\text{ариф}}=\\frac{a_1+a_n}{2}n,\\quad S_n^{\\text{геом}}=b_1\\frac{q^n-1}{q-1}',
    note: '$a_1, b_1$ — первые члены, $d$ — разность, $q$ — знаменатель, $n$ — число слагаемых. При $q = 1$ сумма просто $n \\cdot b_1$; при $|q| < 1$ бесконечная сумма $S = \\frac{b_1}{1 - q}$.',
  },
  {
    id: 'f_trig',
    subject: 'algebra',
    title: 'Тригонометрия: двойной угол и тождество',
    latex: '\\sin^2\\alpha+\\cos^2\\alpha=1,\\quad \\sin 2\\alpha=2\\sin\\alpha\\cos\\alpha,\\quad \\cos 2\\alpha=1-2\\sin^2\\alpha',
    note: '$\\cos\\alpha$ — координата $x$ на окружности радиуса $1$, $\\sin\\alpha$ — координата $y$. Знак $\\cos\\alpha = \\pm\\sqrt{1-\\sin^2\\alpha}$ зависит от четверти, в которой лежит угол $\\alpha$.',
  },
  {
    id: 'f_logs',
    subject: 'algebra',
    title: 'Логарифмы и переход к основанию',
    latex: '\\log_a(bc)=\\log_a b+\\log_a c,\\quad \\log_a b=\\frac{\\ln b}{\\ln a},\\quad \\log_{a^k}b^m=\\frac{m}{k}\\log_a b',
    note: '$\\log_a b$ — это ответ на вопрос «в какую степень возвести $a$, чтобы получить $b$». Строгое ОДЗ: $a > 0, a \\ne 1$, аргумент $> 0$. Если $0 < a < 1$, в неравенствах знак меняется!',
  },
  {
    id: 'f_deriv',
    subject: 'algebra',
    title: 'Производные и уравнение касательной',
    latex: '(x^n)\'=nx^{n-1},\\quad (e^x)\'=e^x,\\quad (\\ln x)\'=\\frac{1}{x},\\quad y=f(x_0)+f\'(x_0)(x-x_0)',
    note: 'Производная $f\'(x_0)$ показывает мгновенную скорость роста функции и равна наклону касательной $\\operatorname{tg}\\alpha$. В точке минимума $f\'$ меняет знак с $-$ на $+$.',
  },

  // Геометрия
  {
    id: 'g_right_tri',
    subject: 'geometry',
    title: 'Высота к гипотенузе и описанная окружность',
    latex: 'h_c=\\frac{ab}{c}=\\sqrt{a_c b_c},\\quad R=\\frac{c}{2},\\quad r=\\frac{a+b-c}{2}',
    note: '$a, b$ — катеты, $c$ — гипотенуза, $a_c, b_c$ — отрезки, на которые высота $h_c$ делит гипотенузу. Медиана к гипотенузе тоже равна $c/2$.',
  },
  {
    id: 'g_cos_sin',
    subject: 'geometry',
    title: 'Теоремы синусов и косинусов',
    latex: 'c^2=a^2+b^2-2ab\\cos\\gamma,\\quad \\frac{a}{\\sin\\alpha}=\\frac{b}{\\sin\\beta}=\\frac{c}{\\sin\\gamma}=2R',
    note: 'Если угол $\\gamma > 90^\\circ$ (тупой), $\\cos\\gamma$ отрицательный, поэтому «$-2ab\\cos\\gamma$» на самом деле прибавляет число и сторона $c$ становится больше.',
  },
  {
    id: 'g_areas',
    subject: 'geometry',
    title: 'Площади и радиусы r, R',
    latex: 'S=\\sqrt{p(p-a)(p-b)(p-c)}=pr=\\frac{abc}{4R},\\quad S_{\\text{трап}}=\\frac{a+b}{2}h',
    note: 'Внимание: $p = \\frac{a+b+c}{2}$ — это ПОЛУпериметр, а не весь периметр! $r$ — радиус вписанной, $R$ — описанной окружности.',
  },
  {
    id: 'g_olymp',
    subject: 'geometry',
    title: 'Олимпиадная планиметрия: Птолемей и Эйлер',
    latex: 'AC\\cdot BD=AB\\cdot CD+BC\\cdot AD,\\quad OI^2=R^2-2Rr',
    note: 'Птолемей работает ТОЛЬКО если вокруг четырёхугольника можно описать окружность (суммы противоположных углов $180^\\circ$). $O$ и $I$ — центры описанной и вписанной окружностей.',
  },
  {
    id: 'g_stereo',
    subject: 'geometry',
    title: 'Объёмы пространственных тел',
    latex: 'V_{\\text{пир}}=\\frac{1}{3}S_{\\text{осн}}h,\\quad V_{\\text{кон}}=\\frac{1}{3}\\pi R^2 h,\\quad V_{\\text{шара}}=\\frac{4}{3}\\pi R^3',
    note: '$h$ — перпендикулярная высота (не боковое ребро и не образующая!). Если все размеры увеличить в $k$ раз, площадь вырастет в $k^2$, а объём — в $k^3$ раз.',
  },

  // Физика
  {
    id: 'p_kin',
    subject: 'physics',
    title: 'Кинематика и баллистика',
    latex: 'x=x_0+v_{0x}t+\\frac{a_xt^2}{2},\\quad H_{\\max}=\\frac{v_0^2\\sin^2\\alpha}{2g},\\quad L=\\frac{v_0^2\\sin 2\\alpha}{g}',
    note: 'Следите за знаками проекций $v_{0x}$ и $a_x$: при торможении ускорение направлено против скорости ($a_x < 0$). Дальность $L$ максимальна при угле броска $\\alpha = 45^\\circ$.',
  },
  {
    id: 'p_dyn',
    subject: 'physics',
    title: 'Динамика, импульс и энергия',
    latex: '\\vec{F}=m\\vec{a},\\quad F_{\\text{тр}}=\\mu N,\\quad E_k=\\frac{mv^2}{2},\\quad E_{\\text{упр}}=\\frac{kx^2}{2}',
    note: '$N$ — сила реакции опоры (на горизонтали $N=mg$, на наклонной плоскости $N=mg\\cos\\alpha$). При неупругом ударе импульс $m\\vec{v}$ сохраняется, а кинетическая энергия — нет!',
  },
  {
    id: 'p_mkt',
    subject: 'physics',
    title: 'МКТ, термодинамика и КПД',
    latex: 'pV=\\nu RT,\\quad Q=cm\\Delta T,\\quad Q=\\lambda m,\\quad \\eta_{\\text{Карно}}=1-\\frac{T_{\\text{х}}}{T_{\\text{н}}}',
    note: 'В газовых законах и КПД Карно $T$ ВСЕГДА в Кельвинах ($T = t^\\circ\\text{C} + 273$). При нагревании $\\Delta T$ в Цельсиях и Кельвинах совпадает. $R = 8{,}31\\text{ Дж/(моль}\\cdot\\text{К)}$.',
  },
  {
    id: 'p_elec',
    subject: 'physics',
    title: 'Постоянный ток и энергия конденсатора',
    latex: 'I=\\frac{\\mathcal{E}}{R+r},\\quad P=I^2R=\\frac{U^2}{R},\\quad W_C=\\frac{CU^2}{2}=\\frac{q^2}{2C}',
    note: '$\\mathcal{E}$ — ЭДС батарейки, $r$ — её внутреннее сопротивление. При соединении конденсаторов сохраняется суммарный заряд $q$, а часть энергии уходит в тепло.',
  },
  {
    id: 'p_optics',
    subject: 'physics',
    title: 'Оптика и квантовая физика',
    latex: '\\frac{1}{F}=\\frac{1}{d}+\\frac{1}{f},\\quad h\\nu=A_{\\text{вых}}+E_{k,\\max},\\quad \\lambda=\\frac{h}{p}',
    note: '$d$ — от предмета до линзы, $f$ — от линзы до изображения. Если изображение мнимое или линза рассеивающая — перед соответствующей дробью ставится знак «$-$».',
  },

  // Химия
  {
    id: 'c_mol',
    subject: 'chemistry',
    title: 'Количество вещества и растворы',
    latex: 'n=\\frac{m}{M}=\\frac{V}{V_m}=\\frac{N}{N_A},\\quad \\omega=\\frac{m_{\\text{в-ва}}}{m_{\\text{р-ра}}}\\cdot 100\\%',
    note: '$V_m = 22{,}4\\text{ л/моль}$ работает ТОЛЬКО для газов при нормальных условиях ($0^\\circ\\text{C}$, $1\\text{ атм}$), но не для жидкостей и растворов! Масса раствора = масса вещества + масса воды.',
  },
  {
    id: 'c_ph_kinetics',
    subject: 'chemistry',
    title: 'Водородный показатель и кинетика (Вант-Гофф)',
    latex: '\\text{pH}=-\\lg[H^+],\\quad \\text{pH}+\\text{pOH}=14,\\quad \\frac{v_2}{v_1}=\\gamma^{\\frac{T_2-T_1}{10}}',
    note: 'Если концентрация $\\text{H}^+$ упала в $10$ раз, $\\text{pH}$ вырос на $+1$. Для щелочей сначала находят $\\text{pOH}$ по $[\\text{OH}^-]$, а потом $\\text{pH} = 14 - \\text{pOH}$.',
  },
  {
    id: 'c_yield',
    subject: 'chemistry',
    title: 'Выход реакции и олеум / кристаллогидраты',
    latex: '\\eta=\\frac{m_{\\text{практ}}}{m_{\\text{теор}}}=\\frac{n_{\\text{практ}}}{n_{\\text{теор}}},\\quad M_{\\text{ср}}=\\sum \\varphi_i M_i',
    note: 'Выход $\\eta$ всегда $\\le 100\\%$. При растворении кристаллогидрата в массу растворённого вещества входит только безводная соль, а вода уходит в растворитель.',
  },

  // Биология
  {
    id: 'b_hardy',
    subject: 'biology',
    title: 'Закон Харди — Вайнберга',
    latex: 'p+q=1,\\quad p^2+2pq+q^2=1',
    note: '$p$ — частота аллеля $A$, $q$ — частота аллеля $a$. Решать почти всегда нужно с рецессивов $aa$: их доля равна $q^2$, откуда сразу находят $q = \\sqrt{q^2}$.',
  },
  {
    id: 'b_genetic',
    subject: 'biology',
    title: 'Биосинтез белка и правило Чаргаффа',
    latex: 'A=T,\\quad G=C,\\quad A+G=T+C,\\quad N_{\\text{нукл}}=3N_{\\text{аминокислот}}',
    note: 'В двуцепочечной ДНК $A+G = 50\\%$ (и $T+C = 50\\%$). Внимание: в иРНК ровно в $2$ раза меньше нуклеотидов, чем в обеих цепях участка ДНК!',
  },
  {
    id: 'b_atp',
    subject: 'biology',
    title: 'Энергетический обмен и правило Линдемана',
    latex: '\\text{C}_6\\text{H}_{12}\\text{O}_6 + 6\\text{O}_2 \\to 6\\text{CO}_2 + 6\\text{H}_2\\text{O} + 38\\text{ АТФ},\\quad k_{\\text{троф}}\\approx 10\\%',
    note: 'Гликолиз (бескислородный) даёт $2$ АТФ, кислородный этап — $36$ АТФ, всего $38$ АТФ. Переход на каждый следующий уровень питания уменьшает энергию в $10$ раз.',
  },
];

interface FormulaReferenceModalProps {
  open: boolean;
  onClose: () => void;
}

export const FormulaReferenceModal: React.FC<FormulaReferenceModalProps> = ({ open, onClose }) => {
  const [query, setQuery] = useState('');
  const [subject, setSubject] = useState<'all' | SubjectId>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FORMULA_CATALOG.filter((f) => {
      if (subject !== 'all' && f.subject !== subject) return false;
      if (!q) return true;
      return (
        f.title.toLowerCase().includes(q) ||
        f.note.toLowerCase().includes(q) ||
        f.latex.toLowerCase().includes(q)
      );
    });
  }, [query, subject]);

  if (!open) return null;

  const subjectLabels: { id: 'all' | SubjectId; label: string }[] = [
    { id: 'all', label: 'Все' },
    { id: 'algebra', label: 'Алгебра' },
    { id: 'geometry', label: 'Геометрия' },
    { id: 'physics', label: 'Физика' },
    { id: 'chemistry', label: 'Химия' },
    { id: 'biology', label: 'Биология' },
  ];

  const handleCopy = (entry: FormulaEntry) => {
    navigator.clipboard?.writeText(entry.latex);
    setCopiedId(entry.id);
    setTimeout(() => setCopiedId((prev) => (prev === entry.id ? null : prev)), 1500);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[88vh] flex flex-col se-card rounded-3xl overflow-hidden shadow-2xl border border-zinc-200 dark:border-zinc-800"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-zinc-200/70 dark:border-zinc-800 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <BookMarked className="w-5 h-5 se-accent-text" />
            <div>
              <h2 className="font-display text-lg font-bold leading-tight">Справочник формул</h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Быстрая шпаргалка по профилям Физмат и Химбио (8–11 классы)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-zinc-500/10 text-zinc-500 cursor-pointer"
            aria-label="Закрыть справочник"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-3.5 border-b border-zinc-200/60 dark:border-zinc-800/80 space-y-3 shrink-0">
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск формулы, закона или термина (например: Виета, pH, линза, Харди)..."
              className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-transparent pl-10 pr-4 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-zinc-400/40"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {subjectLabels.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSubject(s.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                  subject === s.id
                    ? 'se-accent-btn'
                    : 'border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-3">
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-sm text-zinc-500">
              Формулы по запросу «{query}» не найдены.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filtered.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-500/5 p-4 flex flex-col justify-between gap-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                        {subjectLabels.find((x) => x.id === entry.subject)?.label}
                      </div>
                      <h3 className="font-display text-sm font-semibold">{entry.title}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(entry)}
                      className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer shrink-0"
                      title="Скопировать LaTeX"
                    >
                      {copiedId === entry.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  <div className="rounded-xl bg-[var(--surface-card)] border border-zinc-200/60 dark:border-zinc-800 px-3 py-2 overflow-x-auto text-xs">
                    <MathText text={entry.latex} block />
                  </div>

                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                    <MathText text={entry.note} />
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
