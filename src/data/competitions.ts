import { getPeakEloCategory } from '../lib/elo';
import { BlitzQuestion, FullProblem, PublicProfile } from '../types/smartEra';
import { SHOP_ITEMS } from './shopCatalog';

export const BLITZ_QUESTIONS: BlitzQuestion[] = [
  {
    id: 'bz_m1',
    category: 'math',
    subjectLabel: 'Алгебра · 8 кл.',
    grade: '8',
    difficulty: 1,
    prompt: 'Чему равна сумма корней уравнения $x^2 - 11x + 24 = 0$?',
    options: ['11', '-11', '24', '5'],
    correctIndex: 0,
    explanation: 'По теореме Виета $x_1 + x_2 = -(-11) = 11$ ($D = 121 - 96 = 25 > 0$).',
  },
  {
    id: 'bz_m2',
    category: 'math',
    subjectLabel: 'Геометрия · 8 кл.',
    grade: '8',
    difficulty: 1,
    prompt: 'Катеты прямоугольного треугольника равны $6$ и $8$. Найдите радиус описанной окружности.',
    options: ['5', '10', '4.8', '7'],
    correctIndex: 0,
    explanation: 'Гипотенуза равна $\\sqrt{6^2 + 8^2} = 10$, радиус описанной окружности равен её половине: $R = 5$.',
  },
  {
    id: 'bz_m3',
    category: 'math',
    subjectLabel: 'Алгебра · 10 кл.',
    grade: '10',
    difficulty: 2,
    prompt: 'Вычислите $\\log_3 54 - \\log_3 2$.',
    options: ['3', '27', '4', '9'],
    correctIndex: 0,
    explanation: '$\\log_3(54 / 2) = \\log_3 27 = 3$.',
  },
  {
    id: 'bz_m4',
    category: 'math',
    subjectLabel: 'Алгебра · 10 кл.',
    grade: '10',
    difficulty: 2,
    prompt: 'Чему равно значение $8\\sin 15^\\circ \\cos 15^\\circ$?',
    options: ['2', '4', '1', '$2\\sqrt{3}$'],
    correctIndex: 0,
    explanation: '$8\\sin 15^\\circ \\cos 15^\\circ = 4\\sin 30^\\circ = 4 \\cdot 0{,}5 = 2$.',
  },
  {
    id: 'bz_m5',
    category: 'math',
    subjectLabel: 'Геометрия · 9 кл.',
    grade: '9',
    difficulty: 2,
    prompt: 'Вписанный угол равен $38^\\circ$. Чему равен центральный угол, опирающийся на ту же дугу?',
    options: ['$76^\\circ$', '$19^\\circ$', '$38^\\circ$', '$142^\\circ$'],
    correctIndex: 0,
    explanation: 'Центральный угол вдвое больше вписанного, опирающегося на ту же дугу: $2 \\cdot 38^\\circ = 76^\\circ$.',
  },
  {
    id: 'bz_m6',
    category: 'math',
    subjectLabel: 'Алгебра · 11 кл.',
    grade: '11',
    difficulty: 2,
    prompt: 'Найдите значение производной $f(x) = x^3 - 4x$ при $x = 3$.',
    options: ['23', '27', '15', '19'],
    correctIndex: 0,
    explanation: '$f\'(x) = 3x^2 - 4$, поэтому $f\'(3) = 27 - 4 = 23$.',
  },
  {
    id: 'bz_m7',
    category: 'math',
    subjectLabel: 'Геометрия · 11 кл.',
    grade: '11',
    difficulty: 3,
    prompt: 'Все линейные размеры конуса увеличили в $2$ раза. Во сколько раз увеличился его объём?',
    options: ['в 8 раз', 'в 4 раза', 'в 2 раза', 'в 6 раз'],
    correctIndex: 0,
    explanation: 'Объём пропорционален кубу коэффициента подобия: $2^3 = 8$.',
  },
  {
    id: 'bz_m8',
    category: 'math',
    subjectLabel: 'Алгебра · 9 кл.',
    grade: '9',
    difficulty: 1,
    prompt: 'Первый член арифметической прогрессии $a_1 = 3$, разность $d = 4$. Найдите $a_6$.',
    options: ['23', '27', '19', '24'],
    correctIndex: 0,
    explanation: '$a_6 = a_1 + 5d = 3 + 20 = 23$.',
  },
  {
    id: 'bz_p1',
    category: 'physics',
    subjectLabel: 'Физика · 9 кл.',
    grade: '9',
    difficulty: 1,
    prompt: 'Тело падает с высоты $20\\text{ м}$ без начальной скорости ($g = 10\\text{ м/с}^2$). Сколько времени длится падение?',
    options: ['2 с', '4 с', '1 с', '2.5 с'],
    correctIndex: 0,
    explanation: '$h = \\frac{gt^2}{2} \\implies t = \\sqrt{\\frac{2h}{g}} = \\sqrt{\\frac{40}{10}} = 2\\text{ с}$.',
  },
  {
    id: 'bz_p2',
    category: 'physics',
    subjectLabel: 'Физика · 10 кл.',
    grade: '10',
    difficulty: 1,
    prompt: 'Импульс тела массой $3\\text{ кг}$ равен $12\\text{ кг}\\cdot\\text{м/с}$. Чему равна его скорость?',
    options: ['4 м/с', '36 м/с', '0.25 м/с', '9 м/с'],
    correctIndex: 0,
    explanation: '$p = mv \\implies v = p / m = 12 / 3 = 4\\text{ м/с}$.',
  },
  {
    id: 'bz_p3',
    category: 'physics',
    subjectLabel: 'Физика · 10 кл.',
    grade: '10',
    difficulty: 2,
    prompt: 'Два резистора по $10\\text{ Ом}$ соединены параллельно. Чему равно их общее сопротивление?',
    options: ['5 Ом', '20 Ом', '10 Ом', '2.5 Ом'],
    correctIndex: 0,
    explanation: 'Для двух одинаковых параллельных резисторов $R_{\\text{общ}} = R / 2 = 5\\text{ Ом}$.',
  },
  {
    id: 'bz_p4',
    category: 'physics',
    subjectLabel: 'Физика · 10 кл.',
    grade: '10',
    difficulty: 2,
    prompt: 'Как изменится давление идеального газа при увеличении абсолютной температуры в 2 раза и неизменном объёме?',
    options: ['Увеличится в 2 раза', 'Уменьшится в 2 раза', 'Не изменится', 'Увеличится в 4 раза'],
    correctIndex: 0,
    explanation: 'При изохорном процессе ($V = \\text{const}$) давление прямо пропорционально абсолютной температуре: $p / T = \\text{const}$.',
  },
  {
    id: 'bz_p5',
    category: 'physics',
    subjectLabel: 'Физика · 11 кл.',
    grade: '11',
    difficulty: 2,
    prompt: 'Какова частота колебаний в контуре, если период колебаний $T = 0{,}02\\text{ с}$?',
    options: ['50 Гц', '20 Гц', '100 Гц', '2 Гц'],
    correctIndex: 0,
    explanation: '$\\nu = \\frac{1}{T} = \\frac{1}{0{,}02} = 50\\text{ Гц}$.',
  },
  {
    id: 'bz_p6',
    category: 'physics',
    subjectLabel: 'Физика · 8 кл.',
    grade: '8',
    difficulty: 1,
    prompt: 'Оптическая сила линзы $D = 5\\text{ дптр}$. Найдите её фокусное расстояние.',
    options: ['0.2 м', '5 м', '0.5 м', '2 м'],
    correctIndex: 0,
    explanation: '$F = 1 / D = 1 / 5 = 0{,}2\\text{ м}$.',
  },
  {
    id: 'bz_p7',
    category: 'physics',
    subjectLabel: 'Физика · 11 кл.',
    grade: '11',
    difficulty: 3,
    prompt: 'Энергия фотона равна $4{,}5\\text{ эВ}$, а работа выхода электрона из металла $2{,}1\\text{ эВ}$. Найдите максимальную кинетическую энергию фотоэлектронов.',
    options: ['2.4 эВ', '6.6 эВ', '2.1 эВ', '1.2 эВ'],
    correctIndex: 0,
    explanation: 'По уравнению Эйнштейна $h\\nu = A_{\\text{вых}} + E_{k,\\max} \\implies E_{k,\\max} = 4{,}5 - 2{,}1 = 2{,}4\\text{ эВ}$.',
  },
  {
    id: 'bz_p8',
    category: 'physics',
    subjectLabel: 'Физика · 10 кл.',
    grade: '10',
    difficulty: 2,
    prompt: 'Сила $F = 20\\text{ Н}$ действует перпендикулярно перемещению тела длиной $5\\text{ м}$. Чему равна работа этой силы?',
    options: ['0 Дж', '100 Дж', '4 Дж', '25 Дж'],
    correctIndex: 0,
    explanation: '$A = F s \\cos 90^\\circ = 0\\text{ Дж}$.',
  },
  {
    id: 'bz_m9',
    category: 'math',
    subjectLabel: 'Алгебра · 9 кл.',
    grade: '9',
    difficulty: 2,
    prompt: 'Найдите дискриминант уравнения $3x^2 - 5x - 2 = 0$.',
    options: ['49', '1', '25', '37'],
    correctIndex: 0,
    explanation: '$D = (-5)^2 - 4 \\cdot 3 \\cdot (-2) = 25 + 24 = 49$.',
  },
  {
    id: 'bz_p9',
    category: 'physics',
    subjectLabel: 'Физика · 9 кл.',
    grade: '9',
    difficulty: 2,
    prompt: 'Тело движется по окружности радиусом $4\\text{ м}$ со скоростью $6\\text{ м/с}$. Найдите центростремительное ускорение.',
    options: ['9 м/с²', '1.5 м/с²', '24 м/с²', '12 м/с²'],
    correctIndex: 0,
    explanation: '$a_c = \\frac{v^2}{R} = \\frac{36}{4} = 9\\text{ м/с}^2$.',
  },
];

export const FULL_PROBLEMS: FullProblem[] = [
  {
    id: 'fm_m1',
    category: 'math',
    subjectLabel: 'Алгебра · 10 кл.',
    grade: '10',
    difficulty: 2,
    timeLimitSec: 480, // 8 min
    title: 'Симметрическая система с корнями квадратного трёхчлена',
    prompt:
      'Числа $x_1$ и $x_2$ являются корнями уравнения $x^2 - 8x + 9 = 0$. Найдите точное значение выражения $\\frac{x_1}{x_2} + \\frac{x_2}{x_1}$ в виде несократимой обыкновенной дроби.',
    diagram: 'parabola_roots',
    diagramParams: { eq: 'x² - 8x + 9 = 0' },
    acceptedAnswers: ['46/9'],
    formatHint: 'Формат: несократимая дробь a/b (например, 46/9)',
    solutionSummary:
      'Приведём к общему знаменателю: $\\frac{x_1^2 + x_2^2}{x_1 x_2} = \\frac{(x_1+x_2)^2 - 2x_1 x_2}{x_1 x_2} = \\frac{64 - 18}{9} = \\frac{46}{9}$.',
  },
  {
    id: 'fm_m2',
    category: 'math',
    subjectLabel: 'Геометрия · 9 кл.',
    grade: '9',
    difficulty: 2,
    timeLimitSec: 600, // 10 min
    title: 'Площадь прямоугольного треугольника через высоту и проекции',
    prompt:
      'В прямоугольном треугольнике высота, опущенная на гипотенузу, делит её на отрезки длиной $9$ и $16$. Найдите площадь этого треугольника.',
    diagram: 'right_triangle_altitude',
    diagramParams: { ac: 9, bc: 16, h: 'h' },
    acceptedAnswers: ['150'],
    formatHint: 'Формат: целое число без единиц измерения',
    solutionSummary:
      'Гипотенуза $c = 9 + 16 = 25$. Высота $h = \\sqrt{9 \\cdot 16} = 12$. Площадь $S = \\frac{1}{2} \\cdot 25 \\cdot 12 = 150$.',
  },
  {
    id: 'fm_m3',
    category: 'math',
    subjectLabel: 'Алгебра · 11 кл.',
    grade: '11',
    difficulty: 3,
    timeLimitSec: 720, // 12 min
    title: 'Наибольшее значение функции на отрезке',
    prompt:
      'Найдите наибольшее значение функции $f(x) = x^3 - 3x^2 - 9x + 12$ на отрезке $[-2; 4]$.',
    acceptedAnswers: ['17'],
    formatHint: 'Формат: целое число',
    solutionSummary:
      '$f\'(x) = 3x^2 - 6x - 9 = 0 \\implies x = -1, x = 3$. Вычислим значения на концах и в критических точках: $f(-2)=10$, $f(-1)=17$, $f(3)=-15$, $f(4)=-8$. Максимум равен $17$.',
  },
  {
    id: 'fm_m4',
    category: 'math',
    subjectLabel: 'Геометрия · 11 кл.',
    grade: '11',
    difficulty: 3,
    timeLimitSec: 600,
    title: 'Правильная четырёхугольная пирамида',
    prompt:
      'В правильной четырёхугольной пирамиде $SABCD$ сторона основания равна $6$, а боковое ребро равно $5$. Найдите площадь боковой поверхности пирамиды.',
    diagram: 'pyramid_section',
    diagramParams: { side: 6, edge: 5, h: 'h' },
    acceptedAnswers: ['48'],
    formatHint: 'Формат: целое число',
    solutionSummary:
      'Апофема грани $h_{\\text{апоф}} = \\sqrt{5^2 - (6/2)^2} = \\sqrt{25 - 9} = 4$. Площадь одной грани $0{,}5 \\cdot 6 \\cdot 4 = 12$. Четыре грани дают $48$.',
  },
  {
    id: 'fm_p1',
    category: 'physics',
    subjectLabel: 'Физика · 10 кл.',
    grade: '10',
    difficulty: 2,
    timeLimitSec: 540, // 9 min
    title: 'Бросок тела под углом к горизонту',
    prompt:
      'Мяч брошен с поверхности земли со скоростью $20\\text{ м/с}$ под углом $30^\\circ$ к горизонту. Сопротивлением воздуха пренебречь, $g = 10\\text{ м/с}^2$. Найдите максимальную высоту подъёма мяча (в метрах).',
    diagram: 'projectile_motion',
    diagramParams: { v0: '20 м/с', angle: '30°' },
    acceptedAnswers: ['5'],
    formatHint: 'Формат: число (в метрах, единицы не писать)',
    solutionSummary:
      'Вертикальная составляющая скорости $v_{0y} = 20 \\cdot \\sin 30^\\circ = 10\\text{ м/с}$. Высота $H = \\frac{v_{0y}^2}{2g} = \\frac{100}{20} = 5\\text{ м}$.',
  },
  {
    id: 'fm_p2',
    category: 'physics',
    subjectLabel: 'Физика · 10 кл.',
    grade: '10',
    difficulty: 2,
    timeLimitSec: 600,
    title: 'Смешанное соединение резисторов и полная цепь',
    prompt:
      'Батарейка с ЭДС $15\\text{ В}$ и внутренним сопротивлением $1\\text{ Ом}$ подключена к цепи из последовательно соединённого резистора $2\\text{ Ом}$ и участка из двух параллельных резисторов по $4\\text{ Ом}$. Найдите мощность (в Ваттах), выделяемую на резисторе $2\\text{ Ом}$.',
    diagram: 'dc_circuit_mixed',
    diagramParams: { emf: '15 В', rInt: '1 Ом', r1: '2 Ом', r2: '4 Ом', r3: '4 Ом' },
    acceptedAnswers: ['18'],
    formatHint: 'Формат: число (в Ваттах, без единиц измерения)',
    solutionSummary:
      'Параллельный участок даёт $R_{\\parallel} = 4 / 2 = 2\\text{ Ом}$. Общее внешнее сопротивление $R = 2 + 2 = 4\\text{ Ом}$. Сила тока $I = 15 / (4 + 1) = 3\\text{ А}$. Мощность на резисторе $2\\text{ Ом}$: $P = I^2 R_1 = 9 \\cdot 2 = 18\\text{ Вт}$.',
  },
  {
    id: 'fm_p3',
    category: 'physics',
    subjectLabel: 'Физика · 10 кл.',
    grade: '10',
    difficulty: 3,
    timeLimitSec: 720,
    title: 'Тепловой баланс при плавлении льда',
    prompt:
      'В калориметр налили $2\\text{ кг}$ воды при температуре $30^\\circ\\text{C}$ и опустили кусок льда при $0^\\circ\\text{C}$. После установления равновесия весь лёд растаял, а температура воды стала $10^\\circ\\text{C}$. Удельная теплоёмкость воды $c = 4200\\text{ Дж/(кг}\\cdot\\text{К)}$, удельная теплота плавления льда $\\lambda = 336\\,000\\text{ Дж/кг}$. Найдите массу льда (в кг, округлить до десятых).',
    acceptedAnswers: ['0.4', '0,4', '0.44', '0,44'],
    formatHint: 'Формат: десятичная дробь в кг (например, 0.4)',
    solutionSummary:
      'Вода отдаёт $Q = 4200 \\cdot 2 \\cdot (30 - 10) = 168\\,000\\text{ Дж}$. Лёд получает $\\lambda m + c m (10 - 0) = m(336\\,000 + 42\\,000) = 378\\,000 m$. Отсюда $m = 168 / 378 \\approx 0{,}44\\text{ кг}$ (принимается $0{,}4$ или $0{,}44$).',
  },
  {
    id: 'fm_p4',
    category: 'physics',
    subjectLabel: 'Физика · 11 кл.',
    grade: '11',
    difficulty: 3,
    timeLimitSec: 540,
    title: 'Собирающая линза и увеличение изображения',
    prompt:
      'Предмет высотой $4\\text{ см}$ расположен перед собирающей линзой на расстоянии $15\\text{ см}$. Фокусное расстояние линзы равно $10\\text{ см}$. Найдите высоту действительного изображения (в см).',
    diagram: 'convex_lens',
    diagramParams: { F: '10 см', d: '15 см', f: 'f' },
    acceptedAnswers: ['8'],
    formatHint: 'Формат: целое число (в см)',
    solutionSummary:
      '$\\frac{1}{f} = \\frac{1}{10} - \\frac{1}{15} = \\frac{1}{30} \\implies f = 30\\text{ см}$. Увеличение $\\Gamma = f / d = 30 / 15 = 2$. Высота изображения $H = 4 \\cdot 2 = 8\\text{ см}$.',
  },
  {
    id: 'fm_m5',
    category: 'math',
    subjectLabel: 'Алгебра · 9 кл.',
    grade: '9',
    difficulty: 1,
    timeLimitSec: 360, // 6 min
    title: 'Сумма членов геометрической прогрессии',
    prompt:
      'Первый член геометрической прогрессии равен $3$, а знаменатель равен $2$. Найдите сумму первых пяти членов этой прогрессии.',
    acceptedAnswers: ['93'],
    formatHint: 'Формат: целое число',
    solutionSummary:
      '$S_5 = 3 \\cdot \\frac{2^5 - 1}{2 - 1} = 3 \\cdot 31 = 93$.',
  },
];

const FIRST_NAMES = [
  'Алексей', 'Дмитрий', 'Мария', 'Артём', 'София', 'Иван', 'Екатерина', 'Никита', 'Анна', 'Максим',
  'Егор', 'Полина', 'Кирилл', 'Алиса', 'Роман', 'Виктория', 'Тимур', 'Дарья', 'Андрей', 'Ксения',
  'Илья', 'Валерия', 'Сергей', 'Михаил', 'Елизавета', 'Павел', 'Олег', 'Вероника', 'Даниил', 'Ульяна',
];
const LAST_NAMES = [
  'Соколов', 'Волков', 'Морозова', 'Петров', 'Новикова', 'Лебедев', 'Козлова', 'Фёдоров', 'Орлова', 'Кузнецов',
  'Белов', 'Громова', 'Тихонов', 'Медведева', 'Зайцев', 'Крылова', 'Павлов', 'Смирнова', 'Егоров', 'Власова',
];
const HANDLE_PREFIXES = [
  'quantum', 'euler', 'gauss', 'newton', 'tensor', 'vector', 'photon', 'feynman', 'sigma', 'matrix',
  'kepler', 'bohr', 'maxwell', 'laplace', 'archimed', 'lagrange', 'noether', 'dirac', 'fourier', 'pascal',
];

function seededRand(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

export function generateDemoProfiles(): PublicProfile[] {
  const nameStylePool = SHOP_ITEMS.filter((i) => i.category === 'nameStyle').map((i) => i.id);
  const framePool = SHOP_ITEMS.filter((i) => i.category === 'frame').map((i) => i.id);
  const bannerPool = SHOP_ITEMS.filter((i) => i.category === 'banner').map((i) => i.id);
  const titlePool = SHOP_ITEMS.filter((i) => i.category === 'title').map((i) => i.id);
  const badgePool = SHOP_ITEMS.filter((i) => i.category === 'badge').map((i) => i.id);

  const list: PublicProfile[] = [];
  for (let i = 0; i < 105; i++) {
    const r1 = seededRand(i + 1);
    const r2 = seededRand(i + 101);
    const r3 = seededRand(i + 201);
    const r4 = seededRand(i + 301);

    const first = FIRST_NAMES[i % FIRST_NAMES.length];
    const last = LAST_NAMES[(i * 3) % LAST_NAMES.length];
    const handle = `${HANDLE_PREFIXES[i % HANDLE_PREFIXES.length]}_${10 + i}`;

    // Distribute peak ELO cleanly from ~1660 down to ~890 so Top 100 boundary sits around ~1015 ELO!
    const baseCurve = Math.round(1660 - i * 7.2 + (r1 - 0.5) * 24);
    const modePick = i % 3;
    const eloGeneral = modePick === 0 ? baseCurve : Math.max(850, baseCurve - Math.round(r2 * 140));
    const eloMath = modePick === 1 ? baseCurve : Math.max(850, baseCurve - Math.round(r3 * 140));
    const eloPhysics = modePick === 2 ? baseCurve : Math.max(850, baseCurve - Math.round(r4 * 140));

    const { peakElo, peakCategory } = getPeakEloCategory(eloGeneral, eloMath, eloPhysics);
    const wins = Math.max(3, Math.round((108 - i) * 0.65 + r1 * 12));
    const losses = Math.max(1, Math.round(wins * (0.35 + r2 * 0.5)));
    const winStreak = i < 12 ? Math.round(3 + r3 * 7) : r4 > 0.65 ? Math.round(1 + r1 * 4) : 0;
    const xp = wins * 95 + losses * 30;
    const level = Math.max(1, Math.floor(Math.sqrt(xp / 60)) + 1);

    const tierIdx = peakElo >= 1450 ? 6 : peakElo >= 1300 ? 5 : peakElo >= 1180 ? 4 : peakElo >= 1060 ? 2 : 1;

    list.push({
      uid: `demo_player_${i + 1}`,
      isPublic: true,
      activeUsername: handle,
      ownedUsernames: [handle],
      displayName: `${first} ${last}`,
      trackId: 'fizmat',
      eloGeneral,
      eloMath,
      eloPhysics,
      peakElo,
      peakCategory,
      winStreak,
      maxWinStreak: Math.max(winStreak, Math.round(2 + r2 * 9)),
      wins,
      losses,
      topicsCompleted: Math.min(18, Math.max(1, Math.round(r1 * 18))),
      xp,
      level,
      avatarId: 'default',
      customAvatarUrl: '',
      nameStyleId: nameStylePool[Math.min(nameStylePool.length - 1, Math.floor(r1 * (tierIdx + 2)))],
      frameId: framePool[Math.min(framePool.length - 1, Math.floor(r2 * (tierIdx + 2)))],
      bannerId: bannerPool[Math.min(bannerPool.length - 1, Math.floor(r3 * (tierIdx + 3)))],
      titleId: titlePool[Math.min(titlePool.length - 1, Math.floor(r4 * (tierIdx + 2)))],
      badgeId: badgePool[Math.min(badgePool.length - 1, Math.floor(r1 * (tierIdx + 2)))],
      isDemoBot: true,
    });
  }
  return list;
}

export const DEMO_PROFILES: PublicProfile[] = generateDemoProfiles();
