import { LearningTopic, SubjectId, TrackId } from '../types/smartEra';
import { generatePracticeSetForTopic } from './generators';
import { FIZMAT_OLYMPIAD_TOPICS } from './curriculumFizmatOlympiad';
import { HIMBIO_TOPICS } from './curriculumHimbio';
import { THEORY_CURRICULUM_ALG_GEO } from './theoryCurriculumAlgGeo';
import { THEORY_CURRICULUM_PHYSICS } from './theoryCurriculumPhysics';

export interface TrackConfig {
  id: TrackId;
  name: string;
  subtitle: string;
  available: boolean;
  subjects: { id: SubjectId; name: string; description: string }[];
}

export const TRACKS: TrackConfig[] = [
  {
    id: 'fizmat',
    name: 'Физмат',
    subtitle: '8–11 классы · Алгебра, Геометрия, Физика',
    available: true,
    subjects: [
      {
        id: 'algebra',
        name: 'Алгебра',
        description: 'Квадратные уравнения, неравенства, прогрессии, тригонометрия, логарифмы и анализ',
      },
      {
        id: 'geometry',
        name: 'Геометрия',
        description: 'Планиметрия, теорема косинусов, окружности, векторы и стереометрия',
      },
      {
        id: 'physics',
        name: 'Физика',
        description: 'Кинематика, баллистика, динамика, законы сохранения, теплота, постоянный ток и оптика',
      },
    ],
  },
  {
    id: 'himbio',
    name: 'Химбио',
    subtitle: '8–11 классы · Химия и Биология',
    available: true,
    subjects: [
      {
        id: 'chemistry',
        name: 'Химия',
        description: 'Неорганическая, органическая и физическая химия',
      },
      {
        id: 'biology',
        name: 'Биология',
        description: 'Цитология, генетика, физиология и эволюция',
      },
    ],
  },
];

const BASE_LEARNING_TOPICS: LearningTopic[] = [
  // ================= ALGEBRA (6 тем) =================
  {
    id: 'alg_8_vieta',
    trackId: 'fizmat',
    subject: 'algebra',
    grade: '8',
    title: 'Квадратные уравнения и теорема Виета',
    subtitle: 'Дискриминант, симметрические выражения и быстрый подбор корней',
    diagram: 'parabola_roots',
    theoryBlocks: [
      {
        heading: 'Приведённое квадратное уравнение и формулы Виета',
        text: 'Для квадратного уравнения общего вида корни находятся через дискриминант. Если уравнение приведённое (a = 1) и дискриминант неотрицателен, сумма и произведение корней выражаются напрямую через коэффициенты.',
        formulasLatex: [
          'ax^2 + bx + c = 0, \\quad D = b^2 - 4ac, \\quad x_{1,2} = \\frac{-b \\pm \\sqrt{D}}{2a}',
          'x^2 + px + q = 0 \\implies \\begin{cases} x_1 + x_2 = -p \\\\ x_1 \\cdot x_2 = q \\end{cases}',
        ],
      },
      {
        heading: 'Полезные тождества для выражений от корней',
        text: 'Многие олимпиадные и экзаменационные задачи требуют найти сумму квадратов, разность или сумму обратных величин корней, не вычисляя сами корни.',
        formulasLatex: [
          'x_1^2 + x_2^2 = (x_1 + x_2)^2 - 2x_1 x_2 = p^2 - 2q',
          '\\frac{1}{x_1} + \\frac{1}{x_2} = \\frac{x_1 + x_2}{x_1 x_2} = -\\frac{p}{q}, \\quad |x_1 - x_2| = \\sqrt{p^2 - 4q}',
        ],
      },
    ],
    examples: [
      {
        title: 'Сумма квадратов корней без их нахождения',
        problemLatex: '\\text{Пусть } x_1, x_2 \\text{ — корни } x^2 - 7x + 5 = 0. \\text{ Найдите } x_1^2 + x_2^2.',
        steps: [
          {
            explanation: 'Проверим существование действительных корней через дискриминант.',
            formulaLatex: 'D = (-7)^2 - 4 \\cdot 1 \\cdot 5 = 49 - 20 = 29 > 0',
          },
          {
            explanation: 'Запишем сумму и произведение корней по теореме Виета.',
            formulaLatex: 'x_1 + x_2 = 7, \\quad x_1 x_2 = 5',
          },
          {
            explanation: 'Выделим полный квадрат суммы для нахождения суммы квадратов.',
            formulaLatex: 'x_1^2 + x_2^2 = (x_1 + x_2)^2 - 2x_1 x_2 = 7^2 - 2 \\cdot 5 = 39',
          },
        ],
        commonMistake: 'Забывать проверять знак дискриминанта $D \\ge 0$ перед применением формул Виета в области действительных чисел.',
        answerLatex: '39',
      },
      {
        title: 'Олимпиадный приём: понижение степени и сумма кубов корней',
        isOlympiad: true,
        problemLatex: '\\text{Числа } \\alpha \\text{ и } \\beta \\text{ — корни } x^2 - 5x + 2 = 0. \\text{ Найдите } \\alpha^3 + \\beta^3.',
        steps: [
          {
            explanation: 'По теореме Виета $\\alpha + \\beta = 5$ и $\\alpha\\beta = 2$ ($D = 17 > 0$).',
            formulaLatex: '\\alpha^3 + \\beta^3 = (\\alpha + \\beta)^3 - 3\\alpha\\beta(\\alpha + \\beta)',
          },
          {
            explanation: 'Подставим значения и получим ответ без вычисления корней с радикалами.',
            formulaLatex: '\\alpha^3 + \\beta^3 = 5^3 - 3\\cdot 2\\cdot 5 = 125 - 30 = 95',
          },
        ],
        commonMistake: 'Пытаться подставлять иррациональные корни $\\frac{5 \\pm \\sqrt{17}}{2}$ в куб вместо симметрических многочленов.',
        answerLatex: '95',
      },
    ],
    practice: generatePracticeSetForTopic('alg_8_vieta', 20, 'slot'),
  },
  {
    id: 'alg_9_inequalities',
    trackId: 'fizmat',
    subject: 'algebra',
    grade: '9',
    title: 'Неравенства и метод интервалов',
    subtitle: 'Квадратные и дробно-рациональные неравенства, поиск целых решений',
    theoryBlocks: [
      {
        heading: 'Алгоритм метода интервалов',
        text: 'Переносим все слагаемые в одну сторону, приводим к общему знаменателю и раскладываем числитель и знаменатель на линейные множители. Отмечаем нули числителя и знаменателя (точки разрыва всегда выколоты) на числовой прямой и определяем знаки на каждом промежутке.',
        formulasLatex: [
          '\\frac{P(x)}{Q(x)} \\ge 0 \\iff \\begin{cases} P(x)\\cdot Q(x) \\ge 0 \\\\ Q(x) \\ne 0 \\end{cases}',
          '(x - x_0)^{2k} \\text{ не меняет знак при переходе через } x_0',
        ],
      },
    ],
    examples: [
      {
        title: 'Целые решения дробно-рационального неравенства',
        problemLatex: '\\text{Найдите сумму всех целых решений неравенства } \\frac{x - 1}{x - 5} < 0.',
        steps: [
          {
            explanation: 'Найдём нули числителя и знаменателя: $x = 1$ и $x = 5$ (обе точки выколоты, знак строгий).',
            formulaLatex: 'x \\in (1; 5)',
          },
          {
            explanation: 'Выпишем все целые числа из интервала $(1; 5)$ и сложим их.',
            formulaLatex: '2 + 3 + 4 = 9',
          },
        ],
        commonMistake: 'Включать граничную точку знаменателя $Q(x) = 0$ при нестрогом неравенстве $\\le$ или $\\ge$.',
        answerLatex: '9',
      },
    ],
    practice: generatePracticeSetForTopic('alg_9_inequalities', 20, 'slot'),
  },
  {
    id: 'alg_9_progressions',
    trackId: 'fizmat',
    subject: 'algebra',
    grade: '9',
    title: 'Арифметическая и геометрическая прогрессии',
    subtitle: 'Формулы n-го члена, суммы первых n членов и характеристические свойства',
    theoryBlocks: [
      {
        heading: 'Основные формулы прогрессий',
        text: 'В арифметической прогрессии каждый следующий член отличается на постоянную разность $d$, а в геометрической — умножается на постоянный знаменатель $q$.',
        formulasLatex: [
          'a_n = a_1 + (n - 1)d, \\quad S_n = \\frac{a_1 + a_n}{2}\\cdot n = \\frac{2a_1 + (n - 1)d}{2}\\cdot n',
          'b_n = b_1 \\cdot q^{n - 1}, \\quad S_n = b_1 \\cdot \\frac{q^n - 1}{q - 1} \\; (q \\ne 1)',
        ],
      },
    ],
    examples: [
      {
        title: 'Сумма первых членов арифметической прогрессии',
        problemLatex: '\\text{Дано } a_1 = 3, \\; d = 4. \\text{ Найдите } S_8.',
        steps: [
          {
            explanation: 'Подставим значения $a_1, d, n$ в формулу суммы арифметической прогрессии.',
            formulaLatex: 'S_8 = \\frac{2\\cdot 3 + 7\\cdot 4}{2}\\cdot 8 = \\frac{34}{2}\\cdot 8 = 136',
          },
        ],
        commonMistake: 'Умножать разность $d$ на $n$ вместо $(n - 1)$ в формуле $a_n$ и $S_n$.',
        answerLatex: '136',
      },
    ],
    practice: generatePracticeSetForTopic('alg_9_progressions', 20, 'slot'),
  },
  {
    id: 'alg_10_trig',
    trackId: 'fizmat',
    subject: 'algebra',
    grade: '10',
    title: 'Тригонометрия и единичная окружность',
    subtitle: 'Основное тождество, формулы двойного угла и знаки по четвертям',
    diagram: 'trig_circle',
    theoryBlocks: [
      {
        heading: 'Базовые тождества на единичной окружности',
        text: 'Синус соответствует ординате точки на единичной окружности, а косинус — абсциссе. Отсюда напрямую следует теорема Пифагора в тригонометрической форме.',
        formulasLatex: [
          '\\sin^2 \\alpha + \\cos^2 \\alpha = 1, \\quad \\operatorname{tg} \\alpha = \\frac{\\sin \\alpha}{\\cos \\alpha}',
          '\\sin(2\\alpha) = 2\\sin\\alpha\\cos\\alpha, \\quad \\cos(2\\alpha) = \\cos^2\\alpha - \\sin^2\\alpha = 1 - 2\\sin^2\\alpha',
        ],
      },
    ],
    examples: [
      {
        title: 'Вычисление cos(2α) по известному sin(α)',
        problemLatex: '\\text{Дано } \\sin\\alpha = 0{,}6. \\text{ Найдите } \\cos(2\\alpha).',
        steps: [
          {
            explanation: 'Используем формулу косинуса двойного угла только через синус.',
            formulaLatex: '\\cos(2\\alpha) = 1 - 2\\sin^2\\alpha',
          },
          {
            explanation: 'Подставим значение синуса (знание четверти здесь не нужно).',
            formulaLatex: '\\cos(2\\alpha) = 1 - 2 \\cdot (0{,}6)^2 = 1 - 0{,}72 = 0{,}28',
          },
        ],
        commonMistake: 'Путать знак перед $2\\sin^2\\alpha$ или забывать возводить $0{,}6$ в квадрат.',
        answerLatex: '0{,}28',
      },
    ],
    practice: generatePracticeSetForTopic('alg_10_trig', 20, 'slot'),
  },
  {
    id: 'alg_10_logs',
    trackId: 'fizmat',
    subject: 'algebra',
    grade: '10',
    title: 'Логарифмы и свойства степеней',
    subtitle: 'Преобразование логарифмических и показательных выражений, уравнения и ОДЗ',
    theoryBlocks: [
      {
        heading: 'Свойства логарифмов и степеней',
        text: 'Логарифмом числа $b$ по основанию $a$ ($a > 0, a \\ne 1, b > 0$) называется показатель степени, в которую нужно возвести $a$, чтобы получить $b$.',
        formulasLatex: [
          'a^{\\log_a b} = b, \\quad \\log_a(xy) = \\log_a x + \\log_a y, \\quad \\log_a\\frac{x}{y} = \\log_a x - \\log_a y',
          '\\log_{a^k}(b^m) = \\frac{m}{k}\\log_a b, \\quad \\frac{a^m \\cdot a^n}{a^p} = a^{m + n - p}',
        ],
      },
    ],
    examples: [
      {
        title: 'Разность логарифмов с одинаковым основанием',
        problemLatex: '\\text{Вычислите } \\log_2 48 - \\log_2 3.',
        steps: [
          {
            explanation: 'Заменим разность логарифмов логарифмом частного.',
            formulaLatex: '\\log_2 48 - \\log_2 3 = \\log_2\\frac{48}{3} = \\log_2 16 = 4',
          },
        ],
        commonMistake: 'Делить значения самих логарифмов вместо аргументов ($48$ и $3$).',
        answerLatex: '4',
      },
    ],
    practice: generatePracticeSetForTopic('alg_10_logs', 20, 'slot'),
  },
  {
    id: 'alg_11_log_deriv',
    trackId: 'fizmat',
    subject: 'algebra',
    grade: '11',
    title: 'Производная и исследование функций',
    subtitle: 'Правила дифференцирования, касательная, точки минимума и максимума',
    theoryBlocks: [
      {
        heading: 'Физический и геометрический смысл производной',
        text: 'Значение производной $f\'(x_0)$ равно угловому коэффициенту касательной к графику функции в точке $x_0$. Экстремумы дифференцируемой функции достигаются в точках, где производная равна нулю и меняет знак.',
        formulasLatex: [
          '(x^n)\' = n x^{n-1}, \\quad (e^x)\' = e^x, \\quad (\\ln x)\' = \\frac{1}{x}',
          'k_{\\text{кас}} = \\operatorname{tg}\\alpha = f\'(x_0)',
        ],
      },
    ],
    examples: [
      {
        title: 'Точка минимума кубической функции',
        problemLatex: '\\text{Найдите точку минимума функции } f(x) = x^3 - 12x + 7.',
        steps: [
          {
            explanation: 'Найдём производную и приравняем её к нулю.',
            formulaLatex: 'f\'(x) = 3x^2 - 12 = 0 \\implies x = \\pm 2',
          },
          {
            explanation: 'При переходе через $x = 2$ производная меняет знак с «$-$» на «$+$», значит это точка минимума.',
            formulaLatex: 'x_{\\min} = 2',
          },
        ],
        commonMistake: 'Путать точку минимума ($x$) и минимальное значение функции ($f(x)$).',
        answerLatex: '2',
      },
    ],
    practice: generatePracticeSetForTopic('alg_11_log_deriv', 20, 'slot'),
  },

  // ================= GEOMETRY (5 тем) =================
  {
    id: 'geo_8_right_triangle',
    trackId: 'fizmat',
    subject: 'geometry',
    grade: '8',
    title: 'Прямоугольный треугольник и метрические соотношения',
    subtitle: 'Высота к гипотенузе, проекции катетов и радиус описанной окружности',
    diagram: 'right_triangle_altitude',
    theoryBlocks: [
      {
        heading: 'Высота, проведённая к гипотенузе',
        text: 'Высота из прямого угла делит прямоугольный треугольник на два треугольника, подобных исходному и друг другу. Из этого следуют классические формулы среднего геометрического.',
        formulasLatex: [
          'h_c^2 = a_c \\cdot b_c, \\quad a^2 = c \\cdot a_c, \\quad b^2 = c \\cdot b_c',
          'h_c = \\frac{a \\cdot b}{c}, \\quad R = \\frac{c}{2}',
        ],
      },
    ],
    examples: [
      {
        title: 'Высота к гипотенузе через катеты',
        problemLatex: '\\text{Катеты равны } 6 \\text{ и } 8. \\text{ Найдите высоту к гипотенузе.}',
        steps: [
          {
            explanation: 'Найдём гипотенузу по теореме Пифагора.',
            formulaLatex: 'c = \\sqrt{6^2 + 8^2} = 10',
          },
          {
            explanation: 'Применим формулу площади через катеты и через высоту к гипотенузе.',
            formulaLatex: 'h_c = \\frac{6 \\cdot 8}{10} = 4{,}8',
          },
        ],
        commonMistake: 'Считать высоту к гипотенузе равной медиане ($c/2 = 5$): это верно только для равнобедренного прямоугольного треугольника.',
        answerLatex: '4{,}8',
      },
    ],
    practice: generatePracticeSetForTopic('geo_8_right_triangle', 20, 'slot'),
  },
  {
    id: 'geo_8_quads_cos',
    trackId: 'fizmat',
    subject: 'geometry',
    grade: '9',
    title: 'Четырёхугольники, площади и теорема косинусов',
    subtitle: 'Трапеция, ромб, параллелограмм и вычисление сторон треугольника',
    theoryBlocks: [
      {
        heading: 'Площади фигур и теорема косинусов',
        text: 'Теорема косинусов обобщает теорему Пифагора на произвольный треугольник и позволяет находить третью сторону по двум сторонам и углу между ними.',
        formulasLatex: [
          'S_{\\text{трап}} = \\frac{a + b}{2}\\cdot h, \\quad S_{\\text{ромба}} = \\frac{d_1 d_2}{2}',
          'c^2 = a^2 + b^2 - 2ab\\cos\\gamma',
        ],
      },
    ],
    examples: [
      {
        title: 'Нахождение стороны по теореме косинусов',
        problemLatex: '\\text{В треугольнике } a = 5, \\; b = 8, \\; \\gamma = 60^\\circ. \\text{ Найдите сторону } c.',
        steps: [
          {
            explanation: 'Применим теорему косинусов, учитывая $\\cos 60^\\circ = 0{,}5$.',
            formulaLatex: 'c^2 = 5^2 + 8^2 - 2\\cdot 5\\cdot 8\\cdot 0{,}5 = 25 + 64 - 40 = 49 \\implies c = 7',
          },
        ],
        commonMistake: 'Забывать множитель $2$ или ставить «$+$» вместо «$-$» перед удвоенным произведением.',
        answerLatex: '7',
      },
    ],
    practice: generatePracticeSetForTopic('geo_8_quads_cos', 20, 'slot'),
  },
  {
    id: 'geo_9_circles',
    trackId: 'fizmat',
    subject: 'geometry',
    grade: '9',
    title: 'Окружности, вписанные углы и хорды',
    subtitle: 'Теорема о вписанном угле, касательные, секущие и пересекающиеся хорды',
    diagram: 'circle_inscribed_angle',
    theoryBlocks: [
      {
        heading: 'Углы и отрезки в окружности',
        text: 'Вписанный угол равен половине центрального угла, опирающегося на ту же дугу. При пересечении двух хорд произведения их отрезков равны.',
        formulasLatex: [
          '\\angle_{\\text{впис}} = \\frac{1}{2}\\angle_{\\text{центр}} = \\frac{1}{2}\\smile AB',
          'AM \\cdot MB = CM \\cdot MD, \\quad AK^2 = AB \\cdot AC',
        ],
      },
    ],
    examples: [
      {
        title: 'Произведение отрезков пересекающихся хорд',
        problemLatex: '\\text{Хорды } AB \\text{ и } CD \\text{ пересекаются в } M. \\; AM = 4, \\; MB = 9, \\; CM = 6. \\text{ Найдите } MD.',
        steps: [
          {
            explanation: 'По свойству пересекающихся хорд $AM \\cdot MB = CM \\cdot MD$.',
            formulaLatex: '4 \\cdot 9 = 6 \\cdot MD \\implies MD = \\frac{36}{6} = 6',
          },
        ],
        commonMistake: 'Складывать длины отрезков вместо перемножения.',
        answerLatex: '6',
      },
      {
        title: 'Олимпиадная задача: радикальная ось и касательная к общей хорде',
        isOlympiad: true,
        problemLatex: '\\text{Из точки } A \\text{ проведены касательная } AK \\text{ и секущая } ABC \\text{ к окружности, причём } AB = 4, \\; BC = 5. \\text{ Найдите } AK.',
        steps: [
          {
            explanation: 'Полный отрезок секущей равен $AC = AB + BC = 4 + 5 = 9$.',
            formulaLatex: 'AK^2 = AB \\cdot AC = 4 \\cdot 9 = 36',
          },
          {
            explanation: 'Извлекаем квадратный корень и получаем длину касательной.',
            formulaLatex: 'AK = 6',
          },
        ],
        commonMistake: 'Подставлять в формулу $AB \\cdot BC$ вместо $AB \\cdot AC$.',
        answerLatex: '6',
      },
    ],
    practice: generatePracticeSetForTopic('geo_9_circles', 20, 'slot'),
  },
  {
    id: 'geo_10_vectors',
    trackId: 'fizmat',
    subject: 'geometry',
    grade: '10',
    title: 'Векторы и скалярное произведение',
    subtitle: 'Координаты вектора, длина, линейные комбинации и условие перпендикулярности',
    theoryBlocks: [
      {
        heading: 'Операции над векторами в координатах',
        text: 'Скалярное произведение двух векторов равно сумме произведений их соответствующих координат. Если скалярное произведение равно нулю, ненулевые векторы перпендикулярны.',
        formulasLatex: [
          '|\\vec{a}| = \\sqrt{x^2 + y^2 + z^2}, \\quad k\\vec{a} + \\vec{b} = (kx_1 + x_2;\\; ky_1 + y_2;\\; kz_1 + z_2)',
          '\\vec{a}\\cdot\\vec{b} = x_1 x_2 + y_1 y_2 + z_1 z_2 = |\\vec{a}||\\vec{b}|\\cos\\varphi',
        ],
      },
    ],
    examples: [
      {
        title: 'Скалярное произведение в пространстве',
        problemLatex: '\\text{Найдите } \\vec{a}\\cdot\\vec{b}, \\text{ если } \\vec{a}(2; -3; 4), \\; \\vec{b}(5; 2; -1).',
        steps: [
          {
            explanation: 'Перемножим соответствующие координаты и сложим результаты.',
            formulaLatex: '\\vec{a}\\cdot\\vec{b} = 2\\cdot 5 + (-3)\\cdot 2 + 4\\cdot(-1) = 10 - 6 - 4 = 0',
          },
        ],
        commonMistake: 'Терять знак при перемножении отрицательных координат.',
        answerLatex: '0',
      },
    ],
    practice: generatePracticeSetForTopic('geo_10_vectors', 20, 'slot'),
  },
  {
    id: 'geo_11_stereo',
    trackId: 'fizmat',
    subject: 'geometry',
    grade: '11',
    title: 'Стереометрия: объёмы пирамид и площади поверхности',
    subtitle: 'Подобие пространственных тел, параллелепипед, шар и сечения многогранников',
    diagram: 'pyramid_section',
    theoryBlocks: [
      {
        heading: 'Объёмы и площади поверхности пространственных тел',
        text: 'При увеличении всех линейных размеров тела в $k$ раз площадь его поверхности увеличивается в $k^2$ раз, а объём — в $k^3$ раз.',
        formulasLatex: [
          'V_{\\text{пир}} = \\frac{1}{3} S_{\\text{осн}} \\cdot h, \\quad V_{\\text{кон}} = \\frac{1}{3}\\pi R^2 h, \\quad V_{\\text{шара}} = \\frac{4}{3}\\pi R^3',
          'S_{\\text{пар}} = 2(ab + bc + ac), \\quad \\frac{V_1}{V_2} = k^3',
        ],
      },
    ],
    examples: [
      {
        title: 'Объём отсечённой пирамиды',
        problemLatex: '\\text{Через середину высоты пирамиды проведено сечение, параллельное основанию. Во сколько раз объём всей пирамиды больше объёма верхней части?}',
        steps: [
          {
            explanation: 'Верхняя пирамида подобна исходной с коэффициентом $k = 1/2$.',
            formulaLatex: '\\frac{V_{\\text{всей}}}{V_{\\text{верх}}} = \\frac{1}{k^3} = 2^3 = 8',
          },
        ],
        commonMistake: 'Умножать на $k^2 = 4$ (отношение площадей) вместо $k^3 = 8$ (отношение объёмов).',
        answerLatex: '8',
      },
    ],
    practice: generatePracticeSetForTopic('geo_11_stereo', 20, 'slot'),
  },

  // ================= PHYSICS (7 тем) =================
  {
    id: 'phys_9_kinematics',
    trackId: 'fizmat',
    subject: 'physics',
    grade: '9',
    title: 'Кинематика равноускоренного движения',
    subtitle: 'Уравнения координаты, графики v(t), тормозной путь и свободное падение',
    diagram: 'kinematics_graph',
    theoryBlocks: [
      {
        heading: 'Основные кинематические уравнения',
        text: 'При постоянном ускорении скорость меняется линейно со временем, а перемещение равно площади фигуры под графиком проекции скорости от времени.',
        formulasLatex: [
          'v_x(t) = v_{0x} + a_x t, \\quad x(t) = x_0 + v_{0x} t + \\frac{a_x t^2}{2}',
          's_x = \\frac{v_x^2 - v_{0x}^2}{2a_x}, \\quad H_{\\max} = \\frac{v_0^2}{2g}',
        ],
      },
    ],
    examples: [
      {
        title: 'Тормозной путь автомобиля',
        problemLatex: '\\text{Автомобиль движется со скоростью } 20\\text{ м/с} \\text{ и тормозит с } a = 4\\text{ м/с}^2. \\text{ Найдите тормозной путь.}',
        steps: [
          {
            explanation: 'При полной остановке конечная скорость $v = 0$, проекция ускорения отрицательна.',
            formulaLatex: 's = \\frac{0^2 - 20^2}{2 \\cdot (-4)} = \\frac{-400}{-8} = 50\\text{ м}',
          },
        ],
        commonMistake: 'Терять знак «минус» у ускорения при торможении.',
        answerLatex: '50\\text{ м}',
      },
    ],
    practice: generatePracticeSetForTopic('phys_9_kinematics', 20, 'slot'),
  },
  {
    id: 'phys_9_circular_proj',
    trackId: 'fizmat',
    subject: 'physics',
    grade: '9',
    title: 'Движение по окружности и баллистика',
    subtitle: 'Центростремительное ускорение, угловая скорость и бросок под углом к горизонту',
    diagram: 'circular_motion',
    theoryBlocks: [
      {
        heading: 'Равномерное движение по окружности и полёт тела в поле тяжести',
        text: 'При движении по окружности вектор скорости направлен по касательной, а ускорение всегда перпендикулярно скорости и направлено к центру окружности. В баллистике горизонтальное движение равномерное, а вертикальное — с ускорением $g$.',
        formulasLatex: [
          'a_c = \\frac{v^2}{R} = \\omega^2 R, \\quad v = \\omega R = \\frac{2\\pi R}{T}',
          'v_{0x} = v_0\\cos\\alpha, \\quad v_{0y} = v_0\\sin\\alpha, \\quad H_{\\max} = \\frac{v_{0y}^2}{2g}, \\quad L = v_{0x}\\cdot t_{\\text{пол}}',
        ],
      },
    ],
    examples: [
      {
        title: 'Высота подъёма при броске под углом 30°',
        problemLatex: '\\text{Снаряд выпущен со скоростью } 40\\text{ м/с под углом } 30^\\circ \\text{ к горизонту.} \\text{ Найдите } H_{\\max}.',
        steps: [
          {
            explanation: 'Выделим вертикальную составляющую начальной скорости.',
            formulaLatex: 'v_{0y} = 40 \\cdot \\sin 30^\\circ = 20\\text{ м/с}',
          },
          {
            explanation: 'Вычислим максимальную высоту подъёма ($g = 10\\text{ м/с}^2$).',
            formulaLatex: 'H_{\\max} = \\frac{20^2}{2\\cdot 10} = 20\\text{ м}',
          },
        ],
        commonMistake: 'Подставлять в формулу высоты полную скорость $v_0$ вместо её вертикальной проекции $v_{0y}$.',
        answerLatex: '20\\text{ м}',
      },
    ],
    practice: generatePracticeSetForTopic('phys_9_circular_proj', 20, 'slot'),
  },
  {
    id: 'phys_10_dynamics',
    trackId: 'fizmat',
    subject: 'physics',
    grade: '10',
    title: 'Динамика, силы трения и наклонная плоскость',
    subtitle: 'Второй закон Ньютона, реакция опоры, сила трения и удержание тела нитью',
    diagram: 'inclined_plane',
    theoryBlocks: [
      {
        heading: 'Силы на горизонтальной и наклонной плоскости',
        text: 'Чтобы найти ускорение тела, расписываем проекции всех сил на ось вдоль движения и перпендикулярную ось. На наклонной плоскости сила реакции опоры меньше $mg$.',
        formulasLatex: [
          '\\vec{F}_{\\text{рез}} = m\\vec{a}, \\quad F_{\\text{тр}} = \\mu N',
          'N = mg\\cos\\alpha, \\quad F_{\\text{скат}} = mg\\sin\\alpha',
        ],
      },
    ],
    examples: [
      {
        title: 'Сила трения скольжения на горизонтали',
        problemLatex: '\\text{Брусок массой } 4\\text{ кг скользит по столу с } \\mu = 0{,}25 \\; (g = 10\\text{ м/с}^2). \\text{ Найдите } F_{\\text{тр}}.',
        steps: [
          {
            explanation: 'На горизонтальной поверхности $N = mg = 40\\text{ Н}$.',
            formulaLatex: 'F_{\\text{тр}} = \\mu mg = 0{,}25 \\cdot 40 = 10\\text{ Н}',
          },
        ],
        commonMistake: 'Использовать $\\sin\\alpha$ вместо $\\cos\\alpha$ при расчёте силы реакции опоры на наклонной плоскости.',
        answerLatex: '10\\text{ Н}',
      },
      {
        title: 'Олимпиадная задача: система с подвижным грузом и пределом трения',
        isOlympiad: true,
        problemLatex: '\\text{На столе } (\\mu = 0{,}2) \\text{ лежит брусок } m_1 = 3\\text{ кг}, \\text{ связанный нитью через блок с грузом } m_2 = 1\\text{ кг}. \\text{ Найдите ускорение } a \\; (g = 10\\text{ м/с}^2).',
        steps: [
          {
            explanation: 'Сравним вес свисающего груза с максимальной силой трения покоя верхнего бруска.',
            formulaLatex: 'F_{\\text{тр,max}} = \\mu m_1 g = 0{,}2 \\cdot 3 \\cdot 10 = 6\\text{ Н} < m_2 g = 10\\text{ Н}',
          },
          {
            explanation: 'Система приходит в движение; запишем второй закон Ньютона для всей связки.',
            formulaLatex: 'a = \\frac{m_2 g - \\mu m_1 g}{m_1 + m_2} = \\frac{10 - 6}{3 + 1} = 1\\text{ м/с}^2',
          },
        ],
        commonMistake: 'Делить результирующую силу только на массу одного тела вместо суммы масс $m_1 + m_2$.',
        answerLatex: '1\\text{ м/с}^2',
      },
    ],
    practice: generatePracticeSetForTopic('phys_10_dynamics', 20, 'slot'),
  },
  {
    id: 'phys_10_conservation',
    trackId: 'fizmat',
    subject: 'physics',
    grade: '10',
    title: 'Импульс, работа и законы сохранения',
    subtitle: 'Кинетическая и потенциальная энергия пружины, абсолютно неупругие столкновения',
    theoryBlocks: [
      {
        heading: 'Законы сохранения импульса и энергии',
        text: 'В замкнутой системе суммарный импульс тел сохраняется при любых взаимодействиях (даже при неупругом ударе, когда часть механической энергии переходит в теплоту).',
        formulasLatex: [
          '\\vec{p} = m\\vec{v}, \\quad m_1\\vec{v}_1 + m_2\\vec{v}_2 = (m_1 + m_2)\\vec{u}',
          'E_k = \\frac{mv^2}{2}, \\quad E_p = mgh, \\quad E_{\\text{упр}} = \\frac{kx^2}{2}',
        ],
      },
    ],
    examples: [
      {
        title: 'Встречный неупругий удар двух шаров',
        problemLatex: '\\text{Шары массами } 2\\text{ кг и } 3\\text{ кг движутся навстречу со скоростями } 4\\text{ м/с и } 1\\text{ м/с}. \\text{ Найдите скорость после слипания.}',
        steps: [
          {
            explanation: 'Проекции импульсов имеют противоположные знаки.',
            formulaLatex: '2\\cdot 4 - 3\\cdot 1 = (2 + 3)u \\implies 5 = 5u \\implies u = 1\\text{ м/с}',
          },
        ],
        commonMistake: 'Складывать импульсы при встречном движении вместо вычитания.',
        answerLatex: '1\\text{ м/с}',
      },
    ],
    practice: generatePracticeSetForTopic('phys_10_conservation', 20, 'slot'),
  },
  {
    id: 'phys_10_heat',
    trackId: 'fizmat',
    subject: 'physics',
    grade: '10',
    title: 'МКТ и теплота: нагревание, плавление и КПД',
    subtitle: 'Уравнение теплового баланса, изопроцессы идеального газа и тепловые двигатели',
    diagram: 'heat_calorimetry',
    theoryBlocks: [
      {
        heading: 'Количество теплоты и фазовые переходы',
        text: 'При нагревании температура растёт пропорционально подведённой теплоте, а во время плавления или кипения температура остаётся постоянной, пока всё вещество не сменит агрегатное состояние.',
        formulasLatex: [
          'Q = c m \\Delta t, \\quad Q_{\\text{пл}} = \\lambda m, \\quad Q_{\\text{пар}} = L m',
          '\\frac{pV}{T} = \\text{const}, \\quad \\eta = \\frac{A_{\\text{пол}}}{Q_{\\text{н}}} = \\frac{Q_{\\text{н}} - |Q_{\\text{х}}|}{Q_{\\text{н}}}',
        ],
      },
    ],
    examples: [
      {
        title: 'Нагревание воды в калориметре',
        problemLatex: '\\text{Какое количество теплоты нужно для нагрева } 2\\text{ кг воды на } 25^\\circ\\text{C} \\; (c = 4200\\text{ Дж/(кг}\\cdot\\text{К)})?',
        steps: [
          {
            explanation: 'Подставим массу, удельную теплоёмкость и изменение температуры в формулу.',
            formulaLatex: 'Q = 4200 \\cdot 2 \\cdot 25 = 210\\,000\\text{ Дж} = 210\\text{ кДж}',
          },
        ],
        commonMistake: 'Забывать переводить ответ из Джоулей в килоджоули или наоборот, и подставлять градусы Цельсия вместо Кельвинов в газовые законы.',
        answerLatex: '210\\text{ кДж}',
      },
    ],
    practice: generatePracticeSetForTopic('phys_10_heat', 20, 'slot'),
  },
  {
    id: 'phys_10_electricity',
    trackId: 'fizmat',
    subject: 'physics',
    grade: '10',
    title: 'Постоянный ток, закон Ома и мощность',
    subtitle: 'Полная цепь с ЭДС, последовательное и параллельное соединение, тепловая мощность',
    diagram: 'dc_circuit',
    theoryBlocks: [
      {
        heading: 'Законы постоянного тока',
        text: 'Сила тока в замкнутой цепи зависит от суммы внешнего сопротивления $R$ и внутреннего сопротивления источника $r$. При параллельном соединении складываются проводимости ($1/R$).',
        formulasLatex: [
          'I = \\frac{\\mathcal{E}}{R + r}, \\quad U = I R = \\mathcal{E} - I r',
          'R_{\\text{посл}} = R_1 + R_2, \\quad \\frac{1}{R_{\\text{пар}}} = \\frac{1}{R_1} + \\frac{1}{R_2}, \\quad P = I^2 R',
        ],
      },
    ],
    examples: [
      {
        title: 'Ток в цепи с внутренним сопротивлением',
        problemLatex: '\\text{ЭДС источника } 18\\text{ В}, \\; r = 1{,}5\\text{ Ом}, \\; R = 7{,}5\\text{ Ом}. \\text{ Найдите силу тока.}',
        steps: [
          {
            explanation: 'Сложим внешнее и внутреннее сопротивления в законе Ома для полной цепи.',
            formulaLatex: 'I = \\frac{18}{7{,}5 + 1{,}5} = \\frac{18}{9} = 2\\text{ А}',
          },
        ],
        commonMistake: 'Делить ЭДС только на внешнее сопротивление $R$, забывая про внутреннее сопротивление $r$.',
        answerLatex: '2\\text{ А}',
      },
      {
        title: 'Олимпиадный метод: эквипотенциальная симметрия проволочного куба',
        isOlympiad: true,
        problemLatex: '\\text{Резисторы по } 12\\text{ Ом образуют 12 рёбер куба. Найдите сопротивление между противоположными вершинами.}',
        steps: [
          {
            explanation: 'По симметрии три ближайшие к входу вершины имеют одинаковый потенциал, и три предвыходные — тоже.',
            formulaLatex: 'R_{\\text{куба}} = \\frac{R}{3} + \\frac{R}{6} + \\frac{R}{3} = \\frac{5}{6}R',
          },
          {
            explanation: 'Подставим $R = 12\\text{ Ом}$ и получим итоговое сопротивление.',
            formulaLatex: 'R_{\\text{куба}} = \\frac{5}{6}\\cdot 12 = 10\\text{ Ом}',
          },
        ],
        commonMistake: 'Пытаться сводить 3D-схему куба к простым последовательно-параллельным соединениям без учёта симметрии потенциалов.',
        answerLatex: '10\\text{ Ом}',
      },
    ],
    practice: generatePracticeSetForTopic('phys_10_electricity', 20, 'slot'),
  },
  {
    id: 'phys_11_optics_quantum',
    trackId: 'fizmat',
    subject: 'physics',
    grade: '11',
    title: 'Оптика, колебания и квантовая физика',
    subtitle: 'Формула тонкой линзы, частота и период колебаний, уравнение Эйнштейна для фотоэффекта',
    diagram: 'convex_lens',
    theoryBlocks: [
      {
        heading: 'Геометрическая оптика и фотоэффект',
        text: 'Тонкая собирающая линза с фокусным расстоянием $F$ строит действительное изображение предмета на расстоянии $f$, если $d > F$. В квантовой физике энергия фотона тратится на работу выхода и кинетическую энергию электрона.',
        formulasLatex: [
          'D = \\frac{1}{F} = \\frac{1}{d} + \\frac{1}{f}, \\quad \\Gamma = \\frac{f}{d}',
          '\\nu = \\frac{1}{T}, \\quad h\\nu = A_{\\text{вых}} + E_{k,\\max}',
        ],
      },
    ],
    examples: [
      {
        title: 'Расстояние до изображения в собирающей линзе',
        problemLatex: '\\text{Предмет на } d = 30\\text{ см}, \\text{ фокус } F = 20\\text{ см}. \\text{ Найдите } f.',
        steps: [
          {
            explanation: 'Выразим $1/f$ из формулы тонкой линзы.',
            formulaLatex: '\\frac{1}{f} = \\frac{1}{20} - \\frac{1}{30} = \\frac{1}{60} \\implies f = 60\\text{ см}',
          },
        ],
        commonMistake: 'Забывать перевернуть дробь в конце вычислений и записывать $1/f$ вместо $f$.',
        answerLatex: '60\\text{ см}',
      },
    ],
    practice: generatePracticeSetForTopic('phys_11_optics_quantum', 20, 'slot'),
  },

  // ================= NEW & OLYMPIAD TOPICS (6 тем) =================
  {
    id: 'alg_10_comb_prob',
    trackId: 'fizmat',
    subject: 'algebra',
    grade: '10',
    title: 'Комбинаторика, бином Ньютона и вероятность',
    subtitle: 'Сочетания, биномиальные коэффициенты, классическая вероятность и метод шаров и перегородок',
    theoryBlocks: [
      {
        heading: 'Перестановки, сочетания и бином Ньютона',
        text: 'Число сочетаний $C_n^k$ определяет количество неупорядоченных выборок из $n$ элементов по $k$. Эти же числа служат коэффициентами при раскрытии степени суммы $(x + a)^n$.',
        formulasLatex: [
          'C_n^k = \\frac{n!}{k!(n-k)!}, \\quad (x + a)^n = \\sum_{k=0}^{n} C_n^k x^{n-k} a^k',
          'P(A) = \\frac{m}{N}, \\quad N_{\\text{нат. решений}}(x_1+\\dots+x_m=S) = C_{S-1}^{m-1}',
        ],
      },
    ],
    examples: [
      {
        title: 'Метод шаров и перегородок для целых решений',
        isOlympiad: true,
        problemLatex: '\\text{Сколько троек натуральных чисел } (x, y, z) \\text{ удовлетворяют уравнению } x + y + z = 10?',
        steps: [
          {
            explanation: 'Представим $10$ в виде десяти единиц в ряд: между ними ровно $9$ промежутков.',
            formulaLatex: '\\text{Выбор } 2 \\text{ перегородок делит } 10 \\text{ единиц на } 3 \\text{ положительных слагаемых.}',
          },
          {
            explanation: 'Число способов выбрать $2$ перегородки из $9$ промежутков равно $C_9^2$.',
            formulaLatex: 'C_9^2 = \\frac{9 \\cdot 8}{2} = 36',
          },
        ],
        commonMistake: 'Путать натуральные решения ($x_i \\ge 1$, формула $C_{S-1}^{m-1}$) с целыми неотрицательными ($x_i \\ge 0$, формула $C_{S+m-1}^{m-1}$).',
        answerLatex: '36',
      },
    ],
    practice: generatePracticeSetForTopic('alg_10_comb_prob', 20, 'slot'),
  },
  {
    id: 'alg_olymp_ineq_nt',
    trackId: 'fizmat',
    subject: 'algebra',
    grade: '10',
    isOlympiad: true,
    title: 'Олимпиадная алгебра и теория чисел',
    subtitle: 'Неравенство Коши (AM ≥ GM), малая теорема Ферма, диофантовы уравнения и симметрия с параметром',
    theoryBlocks: [
      {
        heading: 'Классические неравенства и сравнения по модулю',
        text: 'Олимпиадная алгебра опирается на оценку выражений через среднее геометрическое ($AM \\ge GM$), выделение множителей в целых числах и анализ чётности функции для поиска единственных корней.',
        formulasLatex: [
          '\\frac{u + v}{2} \\ge \\sqrt{uv} \\; (u, v > 0), \\quad a^{p-1} \\equiv 1 \\pmod{p} \\; (p \\text{ простое}, \\gcd(a,p)=1)',
          'xy + ax + by = c \\iff (x + b)(y + a) = c + ab',
        ],
      },
    ],
    examples: [
      {
        title: 'Олимпиадное разложение диофантова уравнения',
        isOlympiad: true,
        problemLatex: '\\text{Найдите наибольшее значение } x + y \\text{ для натуральных } x, y \\text{ при } xy + 2x + 3y = 18.',
        steps: [
          {
            explanation: 'Добавим к обеим частям $2\\cdot 3 = 6$ и разложим левую часть на множители.',
            formulaLatex: '(x + 3)(y + 2) = 18 + 6 = 24',
          },
          {
            explanation: 'Поскольку $x \\ge 1$ и $y \\ge 1$, то $x + 3 \\ge 4$ и $y + 2 \\ge 3$. Наибольшая сумма множителей достигается при максимально далёких делителях $(8; 3)$ или $(4; 6)$: $x+3=8, y+2=3 \\implies x=5, y=1$.',
            formulaLatex: '\\max(x + y) = 5 + 1 = 6',
          },
        ],
        commonMistake: 'Учитывать пару делителей $(24; 1)$ или $(12; 2)$, дающую $y \\le 0$ — вне множества натуральных чисел.',
        answerLatex: '6',
      },
    ],
    practice: generatePracticeSetForTopic('alg_olymp_ineq_nt', 20, 'slot'),
  },
  {
    id: 'geo_11_circles_poly',
    trackId: 'fizmat',
    subject: 'geometry',
    grade: '10',
    title: 'Вписанные и описанные окружности, многоугольники',
    subtitle: 'Формулы радиусов r = S/p и R = abc/(4S), описанные четырёхугольники и правильные n-угольники',
    theoryBlocks: [
      {
        heading: 'Связь площади треугольника и радиусов окружностей',
        text: 'Радиус вписанной окружности связывает площадь с полупериметром, а радиус описанной окружности выражается через стороны или теорему синусов. В любой описанный четырёхугольник суммы противоположных сторон равны.',
        formulasLatex: [
          'r = \\frac{S}{p}, \\quad R = \\frac{abc}{4S} = \\frac{a}{2\\sin\\alpha}',
          'a + c = b + d, \\quad \\alpha_n = 180^\\circ - \\frac{360^\\circ}{n}',
        ],
      },
    ],
    examples: [
      {
        title: 'Вписанная и описанная окружности треугольника 13–14–15',
        problemLatex: '\\text{Стороны треугольника равны } 13, 14, 15. \\text{ Найдите радиус вписанной окружности } r.',
        steps: [
          {
            explanation: 'Вычислим полупериметр $p = \\frac{13 + 14 + 15}{2} = 21$ и площадь по формуле Герона.',
            formulaLatex: 'S = \\sqrt{21\\cdot 8\\cdot 7\\cdot 6} = \\sqrt{7056} = 84',
          },
          {
            explanation: 'Разделим площадь на полупериметр.',
            formulaLatex: 'r = \\frac{84}{21} = 4',
          },
        ],
        commonMistake: 'Делить площадь на полный периметр $2p$ вместо полупериметра $p$.',
        answerLatex: '4',
      },
    ],
    practice: generatePracticeSetForTopic('geo_11_circles_poly', 20, 'slot'),
  },
  {
    id: 'geo_olymp_invariants',
    trackId: 'fizmat',
    subject: 'geometry',
    grade: '10',
    isOlympiad: true,
    title: 'Олимпиадная планиметрия: Птолемей, Менелай, Эйлер',
    subtitle: 'Теорема Птолемея для вписанного четырёхугольника, теорема Менелая, степень точки и формула Эйлера',
    diagram: 'trapezoid_circle',
    theoryBlocks: [
      {
        heading: 'Олимпиадные инварианты на плоскости',
        text: 'Теорема Птолемея связывает стороны и диагонали любого вписанного четырёхугольника, теорема Менелая находит отношения отрезков на секущей к треугольнику, а формула Эйлера даёт точное расстояние между центрами $O$ и $I$.',
        formulasLatex: [
          'AC \\cdot BD = AB \\cdot CD + BC \\cdot AD, \\quad OI^2 = R^2 - 2Rr',
          '\\frac{AM}{MB}\\cdot\\frac{BK}{KC}\\cdot\\frac{CP}{PA} = 1 \\quad (\\text{теорема Менелая})',
        ],
      },
    ],
    examples: [
      {
        title: 'Диагональ равнобедренной трапеции по теореме Птолемея',
        isOlympiad: true,
        problemLatex: '\\text{Равнобедренная трапеция с основаниями } 3 \\text{ и } 12 \\text{ и боковой стороной } 8 \\text{ вписана в окружность. Найдите диагональ.}',
        steps: [
          {
            explanation: 'Диагонали равнобедренной трапеции равны ($d_1 = d_2 = d$). Применим теорему Птолемея.',
            formulaLatex: 'd \\cdot d = 3 \\cdot 12 + 8 \\cdot 8',
          },
          {
            explanation: 'Вычислим квадрат диагонали и извлечём корень.',
            formulaLatex: 'd^2 = 36 + 64 = 100 \\implies d = 10',
          },
        ],
        commonMistake: 'Путать стороны и диагонали в равенстве Птолемея или опускать высоты там, где Птолемей даёт ответ в одну строку.',
        answerLatex: '10',
      },
    ],
    practice: generatePracticeSetForTopic('geo_olymp_invariants', 20, 'slot'),
  },
  {
    id: 'phys_10_statics_hydro',
    trackId: 'fizmat',
    subject: 'physics',
    grade: '10',
    title: 'Статика, моменты сил и гидростатика',
    subtitle: 'Уравнение моментов для рычага, давление столба несмешивающихся жидкостей, закон Архимеда и Паскаля',
    theoryBlocks: [
      {
        heading: 'Равновесие твёрдого тела и жидкости',
        text: 'Твёрдое тело с осью вращения находится в равновесии, когда сумма моментов сил по часовой стрелке равна сумме моментов против часовой стрелки. Для плавающего тела сила тяжести полностью компенсируется силой Архимеда.',
        formulasLatex: [
          '\\sum M_{\\text{по}} = \\sum M_{\\text{против}}, \\quad M = F \\cdot l',
          'p = \\rho g h, \\quad F_A = \\rho_{\\text{ж}} g V_{\\text{погр}}, \\quad \\frac{F_2}{F_1} = \\frac{S_2}{S_1}',
        ],
      },
    ],
    examples: [
      {
        title: 'Доля погружённого объёма при плавании',
        problemLatex: '\\text{Брусок плотностью } 750\\text{ кг/м}^3 \\text{ плавает в воде } (1000\\text{ кг/м}^3). \\text{ Какая часть объёма под водой?}',
        steps: [
          {
            explanation: 'Приравняем силу тяжести к выталкивающей силе Архимеда.',
            formulaLatex: '\\rho_{\\text{т}} V g = \\rho_{\\text{в}} V_{\\text{погр}} g',
          },
          {
            explanation: 'Найдём отношение погружённого объёма ко всему объёму тела.',
            formulaLatex: '\\frac{V_{\\text{погр}}}{V} = \\frac{750}{1000} = 0{,}75 = 75\\%',
          },
        ],
        commonMistake: 'Подставлять в формулу силы Архимеда весь объём тела $V$, хотя тело погружено лишь частично.',
        answerLatex: '75\\%',
      },
    ],
    practice: generatePracticeSetForTopic('phys_10_statics_hydro', 20, 'slot'),
  },
  {
    id: 'phys_olymp_mechanics_em',
    trackId: 'fizmat',
    subject: 'physics',
    grade: '11',
    isOlympiad: true,
    title: 'Олимпиадная физика: связи, конденсаторы и мосты',
    subtitle: 'Кинематические связи в блоках, потеря энергии при соединении конденсаторов, баланс моста Уитстона и приведённая масса',
    diagram: 'wheatstone_bridge',
    theoryBlocks: [
      {
        heading: 'Продвинутые методы олимпиадной физики',
        text: 'В задачах со связанными блоками ускорения находятся дифференцированием длины нерастяжимой нити. При перераспределении зарядов в конденсаторах без потерь на излучение разница начальной и конечной электростатической энергии переходит в джоулево тепло.',
        formulasLatex: [
          'L_{\\text{нити}} = \\text{const} \\implies a_{\\text{конца}} = 2 a_{\\text{оси блока}}, \\quad \\mu = \\frac{m_1 m_2}{m_1 + m_2}',
          'Q_{\\text{потерь}} = W_1 - W_2 = \\frac{C_1 C_2 (U_1 - U_2)^2}{2(C_1 + C_2)}, \\quad \\frac{R_1}{R_2} = \\frac{R_3}{R_4} \\implies I_{\\text{моста}} = 0',
        ],
      },
    ],
    examples: [
      {
        title: 'Выделение теплоты при соединении конденсаторов',
        isOlympiad: true,
        problemLatex: '\\text{Конденсатор } C_1 = 3\\text{ мкФ}, \\text{ заряженный до } 20\\text{ В}, \\text{ подключили к незаряженному } C_2 = 6\\text{ мкФ}. \\text{ Найдите } Q.',
        steps: [
          {
            explanation: 'По закону сохранения заряда установится общее напряжение $U_{\\text{общ}} = \\frac{C_1 U}{C_1 + C_2} = \\frac{3\\cdot 20}{9} = \\frac{20}{3}\\text{ В}$.',
            formulaLatex: 'Q = W_{\\text{нач}} - W_{\\text{кон}} = \\frac{C_1 C_2 U^2}{2(C_1 + C_2)}',
          },
          {
            explanation: 'Подставим значения и найдём выделившуюся теплоту в микроджоулях.',
            formulaLatex: 'Q = \\frac{3\\cdot 6\\cdot 20^2}{2\\cdot (3 + 6)} = 1\\cdot 400 = 400\\text{ мкДж}',
          },
        ],
        commonMistake: 'Считать, что при соединении заряженного и незаряженного конденсаторов сохраняется энергия электрического поля, а не заряд.',
        answerLatex: '400\\text{ мкДж}',
      },
    ],
    practice: generatePracticeSetForTopic('phys_olymp_mechanics_em', 20, 'slot'),
  },
  ...FIZMAT_OLYMPIAD_TOPICS,
  ...HIMBIO_TOPICS,
];

export const LEARNING_TOPICS: LearningTopic[] = BASE_LEARNING_TOPICS.map((topic) => ({
  ...topic,
  theoryBlocks:
    THEORY_CURRICULUM_ALG_GEO[topic.id] ||
    THEORY_CURRICULUM_PHYSICS[topic.id] ||
    topic.theoryBlocks,
}));
