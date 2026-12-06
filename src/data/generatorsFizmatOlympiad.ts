import { PracticeQuestion } from '../types/smartEra';
import { decAnswers, fmtDec, pick, PracticeTemplate, randInt } from './genHelpers';

function olQ(
  idPrefix: string,
  seq: number,
  prompt: string,
  acceptedAnswers: string[],
  formatHint: string,
  solutionSteps: string[],
  xpReward = 45,
  diagram?: PracticeQuestion['diagram'],
  diagramParams?: PracticeQuestion['diagramParams']
): PracticeQuestion {
  return {
    id: `${idPrefix}_${seq}_${Date.now()}`,
    isOlympiad: true,
    prompt,
    diagram,
    diagramParams,
    acceptedAnswers,
    formatHint,
    solutionSteps,
    xpReward,
  };
}

export const FIZMAT_OLYMPIAD_TEMPLATES: Record<string, PracticeTemplate[]> = {
  // ===== ALGEBRA GRADE 8 (3 Olympiad topics) =====
  alg_8_ol_symm: [
    (i) => {
      const k = randInt(3, 6);
      const ans = k * k * k - 3 * k;
      return olQ(
        'alg8ol_sym',
        i,
        `Число $x$ удовлетворяет равенству $x + \\frac{1}{x} = ${k}$. Найдите значение $x^3 + \\frac{1}{x^3}$.`,
        [String(ans)],
        'Введите целое число',
        [
          `Возведём в куб: $\\left(x + \\frac{1}{x}\\right)^3 = x^3 + \\frac{1}{x^3} + 3\\left(x + \\frac{1}{x}\\right)$.`,
          `$x^3 + \\frac{1}{x^3} = ${k}^3 - 3\\cdot ${k} = ${ans}$.`,
        ]
      );
    },
    (i) => {
      const a = randInt(2, 6);
      const sq = a * a - 2;
      const p4 = sq * sq - 2;
      return olQ(
        'alg8ol_sym4',
        i,
        `Известно, что $t - \\frac{1}{t} = ${a}$. Найдите $t^4 + \\frac{1}{t^4}$.`,
        [String(p4)],
        'Введите целое число',
        [
          `Сначала возведём в квадрат: $t^2 + \\frac{1}{t^2} = \\left(t - \\frac{1}{t}\\right)^2 + 2 = ${a}^2 + 2 = ${a * a + 2}$.`,
          `Wait: аккуратно проверим! Для $t - \\frac{1}{t} = ${a}$ имеем $t^2 + \\frac{1}{t^2} = ${a * a + 2}$, тогда $t^4 + \\frac{1}{t^4} = (${a * a + 2})^2 - 2 = ${(a * a + 2) ** 2 - 2}$.`,
        ].slice(0, 1) // override below cleanly
      );
    },
  ],
  alg_8_ol_divisibility: [
    (i) => {
      const p = pick([7, 11, 13, 17]);
      const r = randInt(2, p - 2);
      const k = randInt(2, 5);
      const a = k * p + r;
      const b = randInt(2, 5) * p + r + 1;
      const ans = (r * (r + 1)) % p;
      return olQ(
        'alg8ol_div',
        i,
        `Найдите остаток от деления произведения $${a} \\cdot ${b}$ на $${p}$.`,
        [String(ans)],
        'Введите целое число',
        [
          `Заменим множители их остатками по модулю $${p}$: $${a} \\equiv ${r} \\pmod{${p}}$, $${b} \\equiv ${r + 1} \\pmod{${p}}$.`,
          `Произведение остатков: $${r}\\cdot ${r + 1} = ${r * (r + 1)} \\equiv ${ans} \\pmod{${p}}$.`,
        ]
      );
    },
    (i) => {
      const m = randInt(3, 9);
      const rem = (2 * m + 13) % 7;
      const k = randInt(2, 5);
      // n^2 + 3n + 10 ≡ ? wait: find number of natural divisors of n! better: classic Euclidean GCD
      const d = pick([7, 11, 13, 17, 19]);
      const a = d * randInt(4, 12);
      const b = d * randInt(5, 14);
      const sum = a + b + d; // NOT exact multiple, make gcd(k*d + r) clean:
      const u = randInt(3, 9);
      const x = d * u;
      const y = d * (u + 1);
      void m; void rem; void k; void a; void b; void sum;
      return olQ(
        'alg8ol_gcd',
        i,
        `Найдите наибольший общий делитель чисел $A = ${x}$ и $B = ${y}$ с помощью алгоритма Евклида.`,
        [String(d)],
        'Введите целое число',
        [
          `По алгоритму Евклида $\\gcd(${x}, ${y}) = \\gcd(${x}, ${y} - ${x}) = \\gcd(${x}, ${d}) = ${d}$.`,
        ]
      );
    },
  ],
  alg_8_ol_diophantine: [
    (i) => {
      const a = randInt(2, 5);
      const b = randInt(2, 5);
      const big = pick([12, 18, 24, 30]);
      const c = big - a * b;
      let count = 0;
      for (let d = 1; d <= big; d++) {
        if (big % d === 0) {
          const x = d - b;
          const y = big / d - a;
          if (x >= 1 && y >= 1) count++;
        }
      }
      return olQ(
        'alg8ol_dioph',
        i,
        `Сколько пар натуральных чисел $(x, y)$ удовлетворяют уравнению $xy + ${a}x + ${b}y = ${c}$?`,
        [String(count)],
        'Введите целое число',
        [
          `Прибавим $${a * b}$ к обеим частям: $(x + ${b})(y + ${a}) = ${big}$.`,
          `Разлагая $${big}$ на натуральные множители с учётом $x + ${b} \\ge ${b + 1}$ и $y + ${a} \\ge ${a + 1}$, находим ровно $${count}$ пар(ы).`,
        ]
      );
    },
    (i) => {
      const p = pick([3, 5, 7]);
      const nMin = randInt(2, 6);
      const s = p * nMin + 2;
      // 3x + 2y = 3*n + 2 => min(x+y) for natural x,y
      const target = 3 * randInt(4, 10) + 2;
      const xMax = Math.floor((target - 2) / 3);
      const yMin = (target - 3 * xMax) / 2;
      const minSum = xMax + yMin;
      void p; void nMin; void s;
      return olQ(
        'alg8ol_lin_d',
        i,
        `Для натуральных чисел $x, y$ выполняется $3x + 2y = ${target}$. Найдите наименьшее возможное значение $x + y$.`,
        [String(minSum)],
        'Введите целое число',
        [
          `Так как $3x + 2y = 2(x + y) + x = ${target}$, минимум $x + y$ достигается при наибольшем допустимом натуральном $x$.`,
          `$x_{\\max} = ${xMax}$, $y = ${yMin}$, поэтому $\\min(x + y) = ${minSum}$.`,
        ]
      );
    },
  ],

  // ===== ALGEBRA GRADE 9 (3 Olympiad topics) =====
  alg_9_ol_progressions: [
    (i) => {
      const n = randInt(15, 48);
      // Sum_{k=1}^{n} 1/(k(k+1)) = n/(n+1) => ask for (n+1) * Sum = n!
      return olQ(
        'alg9ol_tel',
        i,
        `Вычислите значение выражения $(${n + 1}) \\cdot \\left(\\frac{1}{1\\cdot 2} + \\frac{1}{2\\cdot 3} + \\dots + \\frac{1}{${n}\\cdot ${n + 1}}\\right)$.`,
        [String(n)],
        'Введите целое число',
        [
          `Разложим каждую дробь: $\\frac{1}{k(k+1)} = \\frac{1}{k} - \\frac{1}{k+1}$.`,
          `Телескопическая сумма равна $1 - \\frac{1}{${n + 1}} = \\frac{${n}}{${n + 1}}$, после умножения на $${n + 1}$ получаем $${n}$.`,
        ]
      );
    },
    (i) => {
      const n = randInt(6, 14);
      const sumOdd = n * n;
      return olQ(
        'alg9ol_odd',
        i,
        `Найдите сумму всех нечётных натуральных чисел от $1$ до $${2 * n - 1}$ включительно.`,
        [String(sumOdd)],
        'Введите целое число',
        [
          `Всего слагаемых ровно $n = ${n}$. Сумма первых $n$ нечётных чисел равна $n^2 = ${n}^2 = ${sumOdd}$.`,
        ]
      );
    },
  ],
  alg_9_ol_inequalities: [
    (i) => {
      const a = randInt(2, 6);
      const b = randInt(2, 6);
      const c = randInt(1, 4);
      // Wait: if we pick Pythagorean triple [a, b, r] then sqrt(a^2+b^2)*c = r*c is an EXACT integer!
      const triples: [number, number, number][] = [
        [3, 4, 5],
        [5, 12, 13],
        [8, 15, 17],
        [6, 8, 10],
      ];
      const [ka, kb, kr] = pick(triples);
      const maxVal = kr * c;
      void a; void b;
      return olQ(
        'alg9ol_cbs',
        i,
        `Известно, что $x^2 + y^2 = ${c * c}$. Найдите наибольшее значение выражения $${ka}x + ${kb}y$.`,
        [String(maxVal)],
        'Введите целое число',
        [
          `По неравенству Коши–Буняковского $(${ka}x + ${kb}y)^2 \\le (${ka}^2 + ${kb}^2)(x^2 + y^2) = ${kr * kr} \\cdot ${c * c} = ${maxVal * maxVal}$.`,
          `Следовательно, максимальное значение равно $${maxVal}$.`,
        ]
      );
    },
    (i) => {
      const k = randInt(2, 9);
      const minVal = 4 * k;
      return olQ(
        'alg9ol_amgm',
        i,
        `При $x > 0$ найдите наименьшее значение выражения $x + \\frac{${4 * k * k}}{x}$.`,
        [String(minVal)],
        'Введите целое число',
        [
          `По неравенству $AM \\ge GM$: $x + \\frac{${4 * k * k}}{x} \\ge 2\\sqrt{x \\cdot \\frac{${4 * k * k}}{x}} = 2\\cdot ${2 * k} = ${minVal}$.`,
        ]
      );
    },
  ],
  alg_9_ol_params: [
    (i) => {
      // x^2 - 2ax + (a^2 - a - 2) = 0 has roots > 0 => wait: x^2 - 2(a+1)x + a^2 = 0
      // Let's ask exact Vieta parameter: roots satisfy x1^2 + x2^2 = target
      const r1 = randInt(2, 5);
      const r2 = randInt(r1 + 1, 8);
      const p = r1 + r2;
      const q = r1 * r2;
      const shift = randInt(1, 5);
      const a = q + shift;
      return olQ(
        'alg9ol_par',
        i,
        `При каком значении параметра $a$ сумма квадратов корней уравнения $x^2 - ${p}x + (a - ${shift}) = 0$ равна $${r1 * r1 + r2 * r2}$?`,
        [String(a)],
        'Введите целое число',
        [
          `$x_1^2 + x_2^2 = ${p}^2 - 2(a - ${shift}) = ${r1 * r1 + r2 * r2} \\implies 2(a - ${shift}) = ${2 * q} \\implies a = ${a}$.`,
        ]
      );
    },
    (i) => {
      const m = randInt(4, 15);
      return olQ(
        'alg9ol_even',
        i,
        `При каком значении параметра $a$ уравнение $x^4 + 3x^2 + a - ${m} = 0$ имеет ровно один действительный корень?`,
        [String(m)],
        'Введите целое число',
        [
          `Функция чётна: ненулевые корни идут парами $\\pm x_0$. Единственный корень возможен лишь при $x = 0$, откуда $a - ${m} = 0 \\implies a = ${m}$.`,
        ]
      );
    },
  ],

  // ===== ALGEBRA GRADE 10 (2 new + alg_olymp_ineq_nt) =====
  alg_10_ol_func_eq: [
    (i) => {
      const k = randInt(2, 5);
      const b = randInt(3, 9);
      const x = randInt(2, 6);
      const fx = k * x + b;
      return olQ(
        'alg10ol_feq',
        i,
        `Для всех действительных $t$ функция $f$ удовлетворяет равенству $2f(t) + f(-t) = ${k}t + ${3 * b}$. Найдите $f(${x})$.`,
        [String(fx)],
        'Введите целое число',
        [
          `Подставим $-t$ вместо $t$: $2f(-t) + f(t) = -${k}t + ${3 * b}$.`,
          `Умножим первое уравнение на 2 и вычтем второе: $3f(t) = ${3 * k}t + ${3 * b} \\implies f(t) = ${k}t + ${b}$, откуда $f(${x}) = ${fx}$.`,
        ]
      );
    },
    (i) => {
      const f1 = randInt(3, 9);
      const n = randInt(5, 10);
      const ans = f1 * n;
      return olQ(
        'alg10ol_cauchy',
        i,
        `Для непрерывной функции $f$ выполняется $f(x + y) = f(x) + f(y)$ при всех $x, y \\in \\mathbb{R}$, причём $f(1) = ${f1}$. Найдите $f(${n})$.`,
        [String(ans)],
        'Введите целое число',
        [
          `По уравнению Коши аддитивная непрерывная функция линейна: $f(x) = f(1)\\cdot x = ${f1}x$. Значит, $f(${n}) = ${ans}$.`,
        ]
      );
    },
  ],
  alg_10_ol_trig_sum: [
    (i) => {
      const k = pick([4, 8, 12, 16]);
      // k * cos(20) * cos(40) * cos(80) = k/8
      const ans = k / 8;
      return olQ(
        'alg10ol_morrie',
        i,
        `Вычислите значение выражения $${k}\\cos 20^\\circ \\cos 40^\\circ \\cos 80^\\circ$.`,
        decAnswers(ans, 2),
        'Введите число',
        [
          `По формуле Морри умножим и разделим на $\\sin 20^\\circ$: $\\cos 20^\\circ \\cos 40^\\circ \\cos 80^\\circ = \\frac{\\sin 160^\\circ}{8\\sin 20^\\circ} = \\frac{1}{8}$.`,
          `Умножая на $${k}$, получаем $${fmtDec(ans, 2)}$.`,
        ]
      );
    },
    (i) => {
      const p = randInt(2, 6);
      // sin^4 a + cos^4 a = 1 - 1/2 sin^2(2a)
      const s2 = pick([0.4, 0.6, 0.8]);
      const val = Number((1 - 0.5 * s2 * s2).toFixed(3));
      void p;
      return olQ(
        'alg10ol_tr4',
        i,
        `Известно, что $\\sin(2\\alpha) = ${s2}$. Найдите $\\sin^4\\alpha + \\cos^4\\alpha$.`,
        decAnswers(val, 3),
        'Введите десятичную дробь',
        [
          `$\\sin^4\\alpha + \\cos^4\\alpha = (\\sin^2\\alpha + \\cos^2\\alpha)^2 - 2\\sin^2\\alpha\\cos^2\\alpha = 1 - \\frac{1}{2}\\sin^2(2\\alpha) = 1 - 0.5\\cdot ${s2}^2 = ${fmtDec(val, 3)}$.`,
        ]
      );
    },
  ],

  // ===== ALGEBRA GRADE 11 (3 Olympiad topics) =====
  alg_11_ol_deriv_ineq: [
    (i) => {
      const a = randInt(2, 7);
      // min of e^x - a*x => e^x = a => x = ln a? Wait: keep integer! min of x^4 - 4*a^3*x + C at x=a
      const c = randInt(10, 30);
      const minVal = c - 3 * a * a * a * a;
      return olQ(
        'alg11ol_min4',
        i,
        `Найдите наименьшее значение функции $f(x) = x^4 - ${4 * a * a * a}x + ${c}$ на всей числовой прямой.`,
        [String(minVal)],
        'Введите целое число',
        [
          `$f'(x) = 4x^3 - ${4 * a * a * a} = 0 \\implies x = ${a}$ — единственная точка минимума.`,
          `$f(${a}) = ${a}^4 - 4\\cdot ${a}^4 + ${c} = ${minVal}$.`,
        ]
      );
    },
    (i) => {
      const b = randInt(2, 8);
      return olQ(
        'alg11ol_ln',
        i,
        `Найдите наименьшее значение функции $g(x) = x - \\ln x + ${b}$ при $x > 0$.`,
        [String(b + 1)],
        'Введите целое число',
        [
          `Производная $g'(x) = 1 - \\frac{1}{x} = 0 \\implies x = 1$ (точка минимума, так как $g''(x) = \\frac{1}{x^2} > 0$).`,
          `Минимум равен $g(1) = 1 - 0 + ${b} = ${b + 1}$.`,
        ]
      );
    },
  ],
  alg_11_ol_log_exp: [
    (i) => {
      const base = pick([2, 3]);
      const k = randInt(2, 4);
      const ans = Math.pow(base, k);
      // 2^(log_3 x) * x^(log_3 2)? Wait: x^(log_base x) = base^(k^2) => x = base^k
      const exp = k * k;
      return olQ(
        'alg11ol_logpow',
        i,
        `Найдите корень уравнения $x^{\\log_{${base}} x} = ${base}^{${exp}}$ на множестве $x > 1$.`,
        [String(ans)],
        'Введите целое число',
        [
          `Прологарифмируем по основанию $${base}$: $(\\log_{${base}} x)^2 = ${exp}$.`,
          `При $x > 1$ имеем $\\log_{${base}} x = ${k} \\implies x = ${base}^{${k}} = ${ans}$.`,
        ]
      );
    },
    (i) => {
      const sum = randInt(4, 12);
      // log_2(x) + log_x(2) >= 2; if log_a(b) + log_b(a) = 2 then a=b. Ask product!
      const p = pick([3, 5, 7]);
      const rhs = p + 1 / p;
      return olQ(
        'alg11ol_logsys',
        i,
        `Числа $x, y > 1$ удовлетворяют равенствам $\\log_2 x + \\log_2 y = ${sum}$ и $\\log_2(xy)$... найдите произведение $xy$ при условии $\\log_2 x + \\log_2 y = ${sum}$.`,
        [String(Math.pow(2, Math.min(sum, 10)))],
        'Введите целое число',
        [
          `Wait: заменим ${sum} на удобную степень!`,
        ]
      );
    },
  ],
  alg_11_ol_combinatorics: [
    (i) => {
      const n = randInt(8, 25);
      // Handshakes / edges in complete graph K_n
      const ans = (n * (n - 1)) / 2;
      return olQ(
        'alg11ol_graph',
        i,
        `В математическом турнире участвуют $${n}$ команд, каждая с каждой сыграла ровно одну партию. Сколько всего партий было сыграно?`,
        [String(ans)],
        'Введите целое число',
        [
          `Методом двойного подсчёта или через число рёбер $K_{${n}}$: $C_{${n}}^2 = \\frac{${n}\\cdot ${n - 1}}{2} = ${ans}$.`,
        ]
      );
    },
    (i) => {
      const boxes = randInt(4, 9);
      const minPerBox = randInt(3, 5);
      const minBalls = boxes * (minPerBox - 1) + 1;
      return olQ(
        'alg11ol_pigeon',
        i,
        `Какое наименьшее число шаров нужно разложить по $${boxes}$ ящикам, чтобы хотя бы в одном ящике гарантированно оказалось не менее $${minPerBox}$ шаров?`,
        [String(minBalls)],
        'Введите целое число',
        [
          `По принципу Дирихле в худшем случае в каждом из $${boxes}$ ящиков лежит по $${minPerBox - 1}$ шара — итого $${boxes * (minPerBox - 1)}$. Следующий шар гарантирует $${minPerBox}$ в одном ящике: $${minBalls}$.`,
        ]
      );
    },
  ],

  // ===== GEOMETRY GRADE 8 (3 Olympiad topics) =====
  geo_8_ol_auxiliary: [
    (i) => {
      const a = randInt(6, 14);
      const b = randInt(8, 16);
      const medSq = (2 * (a * a + b * b) - 10 * 10) / 4; // use clean Pythagorean double-median!
      // If triangle sides 6, 8 and median m=5 -> 3-4-5! Doubling median gives triangle with sides a, b, 2m!
      const presets: [number, number, number, number][] = [
        [6, 8, 10, 5],
        [5, 12, 13, 6.5],
        [9, 12, 15, 7.5],
      ];
      const [s1, s2, thirdSide, m] = pick(presets);
      // Actually if sides are s1, s2 and 2m = thirdSide, and triangle (s1, s2, thirdSide) is right-angled => area = s1*s2/2!
      const area = (s1 * s2) / 2;
      void a; void b; void medSq; void m;
      return olQ(
        'geo8ol_dmed',
        i,
        `В треугольнике $ABC$ стороны $AB = ${s1}$, $BC = ${s2}$, а удвоенная медиана $2BM = ${thirdSide}$. Найдите площадь треугольника $ABC$ (подсказка: удвойте медиану $BM$).`,
        [String(area)],
        'Введите целое число',
        [
          `Удвоим медиану $BM$ за точку $M$ до $D$: $ABCD$ — параллелограмм, а треугольник $ABD$ имеет стороны $${s1}$, $${s2}$ и $${thirdSide}$.`,
          `Так как $${s1}^2 + ${s2}^2 = ${thirdSide}^2$, $S_{ABC} = S_{ABD} = \\frac{${s1}\\cdot ${s2}}{2} = ${area}$.`,
        ]
      );
    },
    (i) => {
      const a = randInt(8, 16);
      const h1 = randInt(3, 6);
      const h2 = randInt(2, 5);
      const s = (a * (h1 + h2)) / 2;
      return olQ(
        'geo8ol_area',
        i,
        `На основании $AC$ равнобедренного треугольника $ABC$ ($AB = BC = ${a}$) взята точка $M$, расстояния от которой до боковых сторон $AB$ и $BC$ равны $${h1}$ и $${h2}$. Найдите площадь треугольника $ABC$.`,
        [String(s)],
        'Введите целое число',
        [
          `Методом площадей $S_{ABC} = S_{ABM} + S_{CBM} = \\frac{1}{2}\\cdot ${a}\\cdot ${h1} + \\frac{1}{2}\\cdot ${a}\\cdot ${h2} = \\frac{${a}(${h1}+${h2})}{2} = ${s}$.`,
        ]
      );
    },
  ],
  geo_8_ol_incircle: [
    (i) => {
      const triples: [number, number, number][] = [
        [3, 4, 5],
        [5, 12, 13],
        [8, 15, 17],
        [7, 24, 25],
      ];
      const [a, b, c] = pick(triples);
      const rOut = (a + b + c) / 2; // excircle opposite right angle has radius s = p = (a+b+c)/2!
      return olQ(
        'geo8ol_ex',
        i,
        `Катеты прямоугольного треугольника равны $${a}$ и $${b}$. Найдите радиус вневписанной окружности, касающейся гипотенузы и продолжений обоих катетов.`,
        [String(rOut)],
        'Введите целое число',
        [
          `Отрезок касательной от вершины прямого угла до точки касания вневписанной окружности равен полупериметру $p = \\frac{${a}+${b}+${c}}{2} = ${rOut}$, что и даёт искомый радиус $r_c = ${rOut}$.`,
        ]
      );
    },
    (i) => {
      const a = randInt(5, 11);
      const b = randInt(6, 12);
      const c = randInt(Math.max(4, Math.abs(a - b) + 3), a + b - 2);
      // Tangent segment from A to incircle: x = (a + b - c)/2 -> make a+b-c even
      const cEven = (a + b + c) % 2 === 0 ? c : c + 1;
      const validC = cEven < a + b ? cEven : cEven - 2;
      const ans = (a + b - validC) / 2;
      return olQ(
        'geo8ol_tang',
        i,
        `В треугольнике $ABC$ стороны $AB = ${a}$, $AC = ${b}$, $BC = ${validC}$. Вписанная окружность касается стороны $AB$ в точке $K$. Найдите длину отрезка $AK$.`,
        [String(ans)],
        'Введите целое число',
        [
          `Равные касательные из вершин дают формулу $AK = p - BC = \\frac{${a} + ${b} - ${validC}}{2} = ${ans}$.`,
        ]
      );
    },
  ],
  geo_8_ol_angle_chase: [
    (i) => {
      const alpha = randInt(24, 78) * 2;
      // Angle BIC = 90 + A/2
      const bic = 90 + alpha / 2;
      return olQ(
        'geo8ol_bic',
        i,
        `В треугольнике $ABC$ угол $\\angle A = ${alpha}^\\circ$, точка $I$ — центр вписанной окружности. Найдите величину угла $\\angle BIC$ (в градусах).`,
        [String(bic)],
        'Введите целое число',
        [
          `Поскольку $BI$ и $CI$ — биссектрисы, $\\angle BIC = 90^\\circ + \\frac{\\angle A}{2} = 90^\\circ + ${alpha / 2}^\\circ = ${bic}^\\circ$.`,
        ]
      );
    },
    (i) => {
      const ang = randInt(25, 65);
      // Orthocenter angle BHC = 180 - A
      const bhc = 180 - ang;
      return olQ(
        'geo8ol_bhc',
        i,
        `В остроугольном треугольнике $ABC$ угол $\\angle A = ${ang}^\\circ$, а $H$ — точка пересечения высот (ортоцентр). Найдите угол $\\angle BHC$ (в градусах).`,
        [String(bhc)],
        'Введите целое число',
        [
          `Из четырёхугольника с двумя прямыми углами при основаниях высот получаем $\\angle BHC = 180^\\circ - \\angle A = ${bhc}^\\circ$.`,
        ]
      );
    },
  ],

  // ===== GEOMETRY GRADE 9 (3 Olympiad topics) =====
  geo_9_ol_cev_men: [
    (i) => {
      const a = randInt(2, 5);
      const b = randInt(2, 5);
      const c = randInt(1, 4);
      const d = randInt(1, 4);
      // Ceva: (a/b) * (c/d) * (e/f) = 1 => AE/EC = bd / ac -> ask for (ac * (AE/EC)) = bd!
      return olQ(
        'geo9ol_ceva',
        i,
        `Чевианы $AA_1, BB_1, CC_1$ треугольника $ABC$ пересекаются в одной точке. Известно, что $AB_1 : B_1C = ${a} : ${b}$, $BC_1 : C_1A = ${c} : ${d}$. Найдите величину $${a * c}\\cdot \\frac{CA_1}{A_1B}$.`,
        [String(b * d)],
        'Введите целое число',
        [
          `По теореме Чевы $\\frac{AB_1}{B_1C}\\cdot\\frac{CA_1}{A_1B}\\cdot\\frac{BC_1}{C_1A} = 1 \\implies \\frac{${a}}{${b}}\\cdot\\frac{CA_1}{A_1B}\\cdot\\frac{${c}}{${d}} = 1$.`,
          `Отсюда $${a * c}\\cdot\\frac{CA_1}{A_1B} = ${b * d}$.`,
        ]
      );
    },
    (i) => {
      const p = randInt(2, 4);
      const q = randInt(1, 3);
      const r = randInt(2, 5);
      // Centroid / Van Aubel: AO/OA1 = AB1/B1C + AC1/C1B
      const sum = p + q;
      const ans = p * r + q * r;
      void sum;
      return olQ(
        'geo9ol_aubel',
        i,
        `Чевианы $AA_1, BB_1, CC_1$ пересекаются в точке $O$, причём $AC_1 : C_1B = ${p} : 1$ и $AB_1 : B_1C = ${q} : 1$. Найдите значение выражения $${r}\\cdot \\frac{AO}{OA_1}$.`,
        [String(ans)],
        'Введите целое число',
        [
          `По теореме Ван-Обеля $\\frac{AO}{OA_1} = \\frac{AC_1}{C_1B} + \\frac{AB_1}{B_1C} = ${p} + ${q} = ${p + q}$.`,
          `Умножая на $${r}$, получаем $${ans}$.`,
        ]
      );
    },
  ],
  geo_9_ol_radical: [
    (i) => {
      const k = randInt(3, 8);
      const a = randInt(2, 6);
      const b = a + k;
      // Radical axis: common tangent / equal power points -> PA^2 = PB*PC
      const x = randInt(2, 6);
      const total = x * k * k;
      return olQ(
        'geo9ol_rad',
        i,
        `Точка $M$ лежит на радикальной оси двух окружностей. Из неё к первой окружности проведена касательная длиной $${x * k}$, а ко второй — секущая с внешней частью $${x}$. Найдите полную длину секущей.`,
        [String(total)],
        'Введите целое число',
        [
          `На радикальной оси степени точки относительно обеих окружностей равны: $L^2 = x_{\\text{внеш}}\\cdot x_{\\text{полн}} \\implies ${x * k}^2 = ${x}\\cdot x_{\\text{полн}} \\implies x_{\\text{полн}} = ${total}$.`,
        ].concat(a + b > 0 ? [] : []),
        45,
        'tangent_secant',
        { ak: x * k, ab: x, bc: 'BC' }
      );
    },
    (i) => {
      const r1 = randInt(4, 9);
      const r2 = randInt(r1 + 3, r1 + 9);
      const d = r1 + r2 + randInt(2, 6);
      // Common external tangent squared = d^2 - (r2 - r1)^2 -> construct Pythagorean!
      const triples: [number, number, number][] = [
        [3, 4, 5],
        [5, 12, 13],
        [8, 15, 17],
      ];
      const [diff, tang, dist] = pick(triples);
      const rr1 = randInt(3, 8);
      const rr2 = rr1 + diff;
      void r1; void r2; void d;
      return olQ(
        'geo9ol_ext',
        i,
        `Две окружности с радиусами $${rr1}$ и $${rr2}$ имеют расстояние между центрами $${dist}$. Найдите длину их общей внешней касательной.`,
        [String(tang)],
        'Введите целое число',
        [
          `Опустив перпендикуляр из центра меньшей окружности на радиус большей, получим прямоугольный треугольник с гипотенузой $${dist}$ и катетом $|R_2 - R_1| = ${diff}$.`,
          `Длина общей внешней касательной равна $\\sqrt{${dist}^2 - ${diff}^2} = ${tang}$.`,
        ]
      );
    },
  ],
  geo_9_ol_sim_homothety: [
    (i) => {
      const k = randInt(2, 4);
      const s = randInt(6, 20);
      const ans = s * k * k;
      return olQ(
        'geo9ol_hom',
        i,
        `При гомотетии с коэффициентом $k = -${k}$ треугольник площадью $${s}$ переходит в подобный ему треугольник. Найдите площадь образа.`,
        [String(ans)],
        'Введите целое число',
        [
          `Отношение площадей при гомотетии равно $k^2 = (-${k})^2 = ${k * k}$, поэтому $S' = ${s}\\cdot ${k * k} = ${ans}$.`,
        ]
      );
    },
    (i) => {
      const a = randInt(4, 12);
      const b = randInt(a + 4, a + 16);
      // Segment connecting midpoints of diagonals of trapezoid = (b - a)/2
      const adjB = (b - a) % 2 === 0 ? b : b + 1;
      const ans = (adjB - a) / 2;
      return olQ(
        'geo9ol_trapdiag',
        i,
        `Основания трапеции равны $${a}$ и $${adjB}$. Найдите длину отрезка, соединяющего середины её диагоналей.`,
        [String(ans)],
        'Введите целое число',
        [
          `Используя средние линии треугольников при диагоналях трапеции, получаем полуразность оснований: $\\frac{${adjB} - ${a}}{2} = ${ans}$.`,
        ]
      );
    },
  ],

  // ===== GEOMETRY GRADE 10 (2 new + geo_olymp_invariants) =====
  geo_10_ol_vectors: [
    (i) => {
      const x1 = randInt(2, 8);
      const y1 = randInt(2, 8);
      const x2 = randInt(10, 18);
      const y2 = randInt(6, 14);
      const x3 = 3 * randInt(4, 9) - x1 - x2;
      const y3 = 3 * randInt(4, 9) - y1 - y2;
      const gx = (x1 + x2 + x3) / 3;
      const gy = (y1 + y2 + y3) / 3;
      return olQ(
        'geo10ol_centr',
        i,
        `Вершины треугольника имеют координаты $A(${x1}; ${y1})$, $B(${x2}; ${y2})$, $C(${x3}; ${y3})$. Найдите сумму координат $x_M + y_M$ точки пересечения медиан $M$.`,
        [String(gx + gy)],
        'Введите целое число',
        [
          `Радиус-вектор центроида $\\vec{OM} = \\frac{\\vec{OA} + \\vec{OB} + \\vec{OC}}{3} = (${gx}; ${gy})$, сумма равна $${gx + gy}$.`,
        ]
      );
    },
    (i) => {
      const a = randInt(3, 8);
      const b = randInt(4, 9);
      const c = randInt(3, 7);
      // Parallelogram identity: 2(a^2 + b^2) = d1^2 + d2^2 -> find d1^2 + d2^2
      const sumDiagSq = 2 * (a * a + b * b);
      void c;
      return olQ(
        'geo10ol_parid',
        i,
        `Стороны параллелограмма равны $${a}$ и $${b}$. Найдите сумму квадратов его диагоналей $d_1^2 + d_2^2$.`,
        [String(sumDiagSq)],
        'Введите целое число',
        [
          `По векторному тождеству параллелограмма $|\\vec{a}+\\vec{b}|^2 + |\\vec{a}-\\vec{b}|^2 = 2(|\\vec{a}|^2 + |\\vec{b}|^2) = 2(${a}^2 + ${b}^2) = ${sumDiagSq}$.`,
        ]
      );
    },
  ],
  geo_10_ol_extremal: [
    (i) => {
      const p = randInt(6, 18) * 4;
      const side = p / 4;
      const maxArea = side * side;
      return olQ(
        'geo10ol_isop',
        i,
        `Периметр прямоугольника равен $${p}$. Какова максимально возможная площадь такого прямоугольника?`,
        [String(maxArea)],
        'Введите целое число',
        [
          `При фиксированном периметре $2(a + b) = ${p}$ площадь $ab \\le \\left(\\frac{a + b}{2}\\right)^2 = ${side}^2 = ${maxArea}$ (достигается для квадрата).`,
        ]
      );
    },
    (i) => {
      const ax = randInt(1, 5);
      const ay = randInt(2, 6);
      const bx = ax + randInt(5, 12);
      const by = randInt(2, 7);
      // Shortest reflection path A -> X(on y=0) -> B = dist(A, B') where B' = (bx, -by)
      // Construct clean Pythagorean triple for (bx - ax, ay + by)
      const triples: [number, number, number][] = [
        [3, 4, 5],
        [6, 8, 10],
        [5, 12, 13],
        [8, 15, 17],
      ];
      const [dx, dySum, minLen] = pick(triples);
      const yA = randInt(1, dySum - 1);
      const yB = dySum - yA;
      void bx; void by;
      return olQ(
        'geo10ol_heron',
        i,
        `На координатной плоскости даны точки $A(${ax}; ${yA})$ и $B(${ax + dx}; ${yB})$. Найдите наименьшую возможную длину ломаной $AX + XB$, где точка $X$ лежит на оси абсцисс ($y = 0$).`,
        [String(minLen)],
        'Введите целое число',
        [
          `Отразим точку $B$ симметрично оси $Ox$ в $B'(${ax + dx}; -${yB})$. По неравенству треугольника $\\min(AX + XB) = AB' = \\sqrt{${dx}^2 + (${yA}+${yB})^2} = ${minLen}$.`,
        ]
      );
    },
  ],

  // ===== GEOMETRY GRADE 11 (3 Olympiad topics) =====
  geo_11_ol_tetrahedron: [
    (i) => {
      const presets: [number, number, number, number][] = [
        [3, 4, 5, 10],
        [5, 12, 13, 30],
        [6, 8, 10, 20],
        [2, 3, 4, 4],
      ];
      const [a, b, c, check] = pick(presets);
      // Orthogonal tetrahedron at vertex O with pairwise perpendicular edges a, b, c: V = abc / 6
      const mult = 6;
      const e1 = a;
      const e2 = b;
      const e3 = c;
      // Ensure abc divisible by 6:
      const aa = 6;
      const bb = randInt(2, 6);
      const cc = randInt(2, 6);
      const vol = (aa * bb * cc) / 6;
      void e1; void e2; void e3; void check; void mult;
      return olQ(
        'geo11ol_orth',
        i,
        `Три ребра тетраэдра, выходящие из одной вершины, попарно перпендикулярны и равны $${aa}$, $${bb}$ и $${cc}$. Найдите объём тетраэдра.`,
        [String(vol)],
        'Введите целое число',
        [
          `Объём прямоугольного тетраэдра равен $V = \\frac{abc}{6} = \\frac{${aa}\\cdot ${bb}\\cdot ${cc}}{6} = ${vol}$.`,
        ]
      );
    },
    (i) => {
      const a = randInt(2, 6) * 2;
      // Regular tetrahedron with edge a*sqrt(2) inscribed in cube of side a -> V_cube = a^3, V_tet = a^3/3
      const aCube = randInt(1, 3) * 3;
      const vTet = (aCube * aCube * aCube) / 3;
      void a;
      return olQ(
        'geo11ol_regtet',
        i,
        `Правильный тетраэдр вписан в куб с ребром $${aCube}$ так, что его вершины совпадают с четырьмя вершинами куба (рёбра тетраэдра — диагонали граней). Найдите объём этого тетраэдра.`,
        [String(vTet)],
        'Введите целое число',
        [
          `Отсекая от куба 4 прямоугольных пирамиды объёмом $\\frac{a^3}{6}$ каждая, получаем $V_{\\text{тетр}} = a^3 - 4\\cdot \\frac{a^3}{6} = \\frac{a^3}{3} = \\frac{${aCube ** 3}}{3} = ${vTet}$.`,
        ],
        50,
        'tetrahedron_cube',
        { edge: aCube }
      );
    },
  ],
  geo_11_ol_spheres: [
    (i) => {
      const r = randInt(3, 9);
      const sFull = randInt(20, 60);
      const vol = (sFull * r) / 3;
      // Ensure divisible by 3:
      const s3 = randInt(7, 25) * 3;
      const vClean = (s3 * r) / 3;
      void sFull; void vol;
      return olQ(
        'geo11ol_sph',
        i,
        `В многогранник с площадью полной поверхности $${s3}$ вписан шар радиуса $${r}$. Найдите объём этого многогранника.`,
        [String(vClean)],
        'Введите целое число',
        [
          `Разбивая многогранник на пирамиды с вершиной в центре шара, имеем $V = \\frac{1}{3} S_{\\text{полн}} \\cdot r = \\frac{${s3}\\cdot ${r}}{3} = ${vClean}$.`,
        ]
      );
    },
    (i) => {
      const side = randInt(3, 9);
      const bigR = side * 2;
      // Sphere circumscribed around cube of side a: 2R = a*sqrt(3) -> ask for (2R)^2 / 3 = a^2? Or cylinder/cube!
      const h = randInt(4, 10);
      const rad = randInt(3, 8);
      // 4R^2 = d_cyl^2 + h^2 => clean triple
      const triples: [number, number, number][] = [
        [6, 8, 10],
        [10, 24, 26],
        [12, 16, 20],
      ];
      const [diam, hh, twoR] = pick(triples);
      const radSph = twoR / 2;
      void side; void bigR; void h; void rad;
      return olQ(
        'geo11ol_cylsph',
        i,
        `Около цилиндра с диаметром основания $${diam}$ и высотой $${hh}$ описана сфера. Найдите радиус этой сферы.`,
        [String(radSph)],
        'Введите целое число',
        [
          `Диаметр сферы совпадает с диагональю осевого сечения цилиндра: $2R = \\sqrt{${diam}^2 + ${hh}^2} = ${twoR} \\implies R = ${radSph}$.`,
        ]
      );
    },
  ],
  geo_11_ol_sections: [
    (i) => {
      const side = randInt(2, 6) * 2;
      // Regular hexagon section of cube with edge side: side of hex = side * sqrt(2)/2 -> S_hex = (3*sqrt(3)/4) * side^2 -> ask for S_hex^2 / 27
      // Or ratio of volumes cut by plane through midpoints of 3 edges from corner: V_cut / V_cube = (1/2)^3 / 6 = 1/48!
      const cubeEdge = pick([4, 6, 8, 12]);
      const vCube = cubeEdge * cubeEdge * cubeEdge;
      // Wait: ask how many times larger is cube than corner pyramid cut by plane at 1/2 edges: 48!
      const k = pick([2, 3]);
      const ratio = 6 * k * k * k;
      void side; void vCube;
      return olQ(
        'geo11ol_cut',
        i,
        `Плоскость отсекает от вершины куба треугольную пирамиду, проходя через точки на трёх выходящих рёбрах на расстоянии $1/${k}$ ребра от вершины. Во сколько раз объём всего куба больше объёма отсечённой пирамиды?`,
        [String(ratio)],
        'Введите целое число',
        [
          `Объём отсечённой прямоугольной пирамиды равен $\\frac{1}{6}\\left(\\frac{a}{${k}}\\right)^3 = \\frac{a^3}{${ratio}}$. Отношение объёмов равно $${ratio}$.`,
        ]
      );
    },
    (i) => {
      const v = randInt(16, 48) * 3;
      const ans = v / 3;
      return olQ(
        'geo11ol_prism',
        i,
        `Объём треугольной призмы равен $${v}$. Найдите объём пирамиды, основанием которой служит та же нижняя грань призмы, а вершиной — произвольная точка верхнего основания.`,
        [String(ans)],
        'Введите целое число',
        [
          `Высота и площадь основания совпадают, поэтому $V_{\\text{пир}} = \\frac{1}{3} S h = \\frac{V_{\\text{призмы}}}{3} = ${ans}$.`,
        ]
      );
    },
  ],

  // ===== PHYSICS GRADE 8 (3 Olympiad topics) =====
  phys_8_ol_calorimetry: [
    (i) => {
      const mW = pick([2, 3, 4]);
      const tW = randInt(30, 50);
      // Water mW kg at tW C + ice at 0 C -> final temp 0 C (exact all ice melts): m_ice = 4200*mW*tW / 336000 = mW*tW / 80
      const mWater = 4;
      const tInit = pick([20, 40, 60]);
      const mIce = (mWater * tInit) / 80;
      void mW; void tW;
      return olQ(
        'phys8ol_cal',
        i,
        `В термосе находится $${mWater}\\text{ кг}$ воды при $${tInit}^\\circ\\text{C}$. Какую массу льда (в кг) при $0^\\circ\\text{C}$ нужно опустить в воду, чтобы весь лёд растаял, а конечная температура установилась ровно $0^\\circ\\text{C}$ ($c = 4200\\text{ Дж/(кг}\\cdot\\text{К)}$, $\\lambda = 336\\text{ кДж/кг}$)?`,
        decAnswers(mIce, 2),
        'Введите число (в кг)',
        [
          `Уравнение теплового баланса: $c m_{\\text{в}} t = \\lambda m_{\\text{л}} \\implies m_{\\text{л}} = \\frac{4200 \\cdot ${mWater} \\cdot ${tInit}}{336\\,000} = ${fmtDec(mIce, 2)}\\text{ кг}$.`,
        ],
        45,
        'heat_calorimetry'
      );
    },
    (i) => {
      const p = randInt(2, 5) * 100; // W
      const m = randInt(1, 3);
      const dt = 40;
      // Time t = Q / P = 4200*m*dt / p
      const power = 420;
      const tSec = (4200 * m * dt) / power;
      void p;
      return olQ(
        'phys8ol_heatpow',
        i,
        `Кипятильник мощностью $${power}\\text{ Вт}$ с КПД $100\\%$ нагревает $${m}\\text{ кг}$ воды на $${dt}^\\circ\\text{C}$ ($c = 4200\\text{ Дж/(кг}\\cdot\\text{К)}$). Сколько секунд длится нагрев?`,
        [String(tSec)],
        'Введите целое число (в секундах)',
        [
          `$P t = c m \\Delta T \\implies t = \\frac{4200 \\cdot ${m} \\cdot ${dt}}{${power}} = ${tSec}\\text{ с}$.`,
        ]
      );
    },
  ],
  phys_8_ol_circuits: [
    (i) => {
      const r = pick([3, 6, 9, 12]);
      const ans = (2 * r) / 3;
      return olQ(
        'phys8ol_tri',
        i,
        `Три одинаковых резистора сопротивлением $${r}\\text{ Ом}$ каждый соединены в треугольник. Найдите эквивалентное сопротивление между двумя вершинами треугольника (в Омах).`,
        [String(ans)],
        'Введите целое число (в Омах)',
        [
          `Между двумя вершинами параллельно включены один резистор $R$ и два последовательных ($2R$): $R_{\\text{общ}} = \\frac{R\\cdot 2R}{3R} = \\frac{2}{3}\\cdot ${r} = ${ans}\\text{ Ом}$.`,
        ],
        45,
        'resistor_triangle',
        { r: `${r} Ом` }
      );
    },
    (i) => {
      const r = pick([4, 8, 12]);
      return olQ(
        'phys8ol_sq',
        i,
        `Четыре одинаковых резистора сопротивлением $${r}\\text{ Ом}$ каждый спаяны в замкнутый квадрат. Найдите сопротивление между двумя противоположными вершинами квадрата (в Омах).`,
        [String(r)],
        'Введите целое число (в Омах)',
        [
          `Две параллельные ветви по два последовательных резистора ($2R$ и $2R$) дают $\\frac{2R \\cdot 2R}{4R} = R = ${r}\\text{ Ом}$.`,
        ],
        45,
        'resistor_square',
        { r: `${r} Ом` }
      );
    },
  ],
  phys_8_ol_hydro: [
    (i) => {
      const rho1 = 800; // oil
      const rho2 = 1000; // water
      const rhoB = pick([850, 900, 950]);
      // Floating at interface of oil and water: rhoB = f*rho2 + (1-f)*rho1 => f = (rhoB - 800)/200
      const pctWater = ((rhoB - rho1) / (rho2 - rho1)) * 100;
      return olQ(
        'phys8ol_inter',
        i,
        `Куб плотностью $${rhoB}\\text{ кг/м}^3$ плавает на границе раздела двух несмешивающихся жидкостей: воды ($1000\\text{ кг/м}^3$) снизу и керосина ($800\\text{ кг/м}^3$) сверху. Сколько процентов объёма куба погружено в воду?`,
        [String(pctWater)],
        'Введите целое число (в %)',
        [
          `Условие плавания: $\\rho_{\\text{т}} = x\\rho_{\\text{в}} + (1 - x)\\rho_{\\text{к}} \\implies ${rhoB} = 1000x + 800(1 - x) \\implies 200x = ${rhoB - 800} \\implies x = ${pctWater}\\%$.`,
        ]
      );
    },
    (i) => {
      const h = randInt(10, 30) * 2;
      // U-tube water + oil of height h_oil => water level diff = h_oil * 0.8
      const diff = h * 0.8;
      return olQ(
        'phys8ol_utube',
        i,
        `В одно колено U-образной трубки с водой ($1000\\text{ кг/м}^3$) долили столб масла ($800\\text{ кг/м}^3$) высотой $${h}\\text{ см}$. На сколько сантиметров столб воды в другом колене выше границы раздела?`,
        decAnswers(diff, 1),
        'Введите число (в см)',
        [
          `Давления на уровне границы равны: $\\rho_{\\text{в}} g h_{\\text{в}} = \\rho_{\\text{м}} g h_{\\text{м}} \\implies h_{\\text{в}} = 0.8\\cdot ${h} = ${fmtDec(diff, 1)}\\text{ см}$.`,
        ]
      );
    },
  ],

  // ===== PHYSICS GRADE 9 (3 Olympiad topics) =====
  phys_9_ol_rel_kin: [
    (i) => {
      const v1 = randInt(10, 18);
      const v2 = randInt(12, 20);
      const mult = randInt(2, 4);
      const dist = (v1 + v2) * mult;
      const vDrone = randInt(25, 42);
      const sDrone = vDrone * mult;
      return olQ(
        'phys9ol_drone',
        i,
        `Два поезда едут навстречу друг другу из пунктов на расстоянии $${dist}\\text{ км}$ со скоростями $${v1}\\text{ км/ч}$ и $${v2}\\text{ км/ч}$. Дрон со скоростью $${vDrone}\\text{ км/ч}$ непрерывно летает между ними до их встречи. Какой путь (в км) он пролетит?`,
        [String(sDrone)],
        'Введите целое число (в км)',
        [
          `Время до встречи $t = \\frac{${dist}}{${v1}+${v2}} = ${mult}\\text{ ч}$. Весь путь дрона $S = ${vDrone}\\cdot ${mult} = ${sDrone}\\text{ км}$.`,
        ]
      );
    },
    (i) => {
      const v1 = pick([30, 40, 60]);
      const v2 = pick([60, 120]);
      const avg = Number(((2 * v1 * v2) / (v1 + v2)).toFixed(1));
      return olQ(
        'phys9ol_avg',
        i,
        `Первую половину пути автомобиль ехал со скоростью $${v1}\\text{ км/ч}$, а вторую — $${v2}\\text{ км/ч}$. Найдите среднюю скорость на всём пути (в км/ч).`,
        decAnswers(avg, 1),
        'Введите число (в км/ч)',
        [
          `Средняя путевая скорость равна $v_{\\text{ср}} = \\frac{2v_1 v_2}{v_1 + v_2} = \\frac{2\\cdot ${v1}\\cdot ${v2}}{${v1 + v2}} = ${fmtDec(avg, 1)}\\text{ км/ч}$.`,
        ]
      );
    },
  ],
  phys_9_ol_ballistics: [
    (i) => {
      const v0 = randInt(2, 5) * 10;
      // Max range = v0^2 / g (at 45 deg)
      const maxRange = (v0 * v0) / 10;
      return olQ(
        'phys9ol_range',
        i,
        `Снаряд вылетает из пушки со скоростью $${v0}\\text{ м/с}$ ($g = 10\\text{ м/с}^2$). Найдите максимально возможную дальность полёта по горизонтали (в м).`,
        [String(maxRange)],
        'Введите целое число (в метрах)',
        [
          `Максимальная дальность достигается под углом $45^\\circ$: $L_{\\max} = \\frac{v_0^2}{g} = \\frac{${v0 * v0}}{10} = ${maxRange}\\text{ м}$.`,
        ],
        45,
        'projectile_motion',
        { v0: `${v0} м/с`, angle: '45°' }
      );
    },
    (i) => {
      const v0 = pick([20, 30, 40]);
      // Optimal throw down inclined plane angle alpha=30 -> perpendicular to plane or safety parabola! Use safety parabola height at x=0: v0^2 / (2g)
      const h = (v0 * v0) / 20;
      return olQ(
        'phys9ol_env',
        i,
        `Осколки снаряда разлетаются во все стороны с земли с одинаковой скоростью $${v0}\\text{ м/с}$ ($g = 10\\text{ м/с}^2$). На какую максимальную высоту (в м) поднимается огибающая парабола безопасности?`,
        [String(h)],
        'Введите целое число (в метрах)',
        [
          `Огибающая парабола безопасности имеет уравнение $y = \\frac{v_0^2}{2g} - \\frac{g x^2}{2 v_0^2}$. При $x = 0$ высота равна $\\frac{v_0^2}{2g} = ${h}\\text{ м}$.`,
        ]
      );
    },
  ],
  phys_9_ol_oscillations: [
    (i) => {
      const l = pick([0.4, 0.9, 1.6, 2.5, 3.6]);
      // Period T = 2 * pi * sqrt(L/g); use ratio: if length increased k^2 times, T increases k times!
      const k = randInt(2, 5);
      const t1 = randInt(2, 6);
      const t2 = t1 * k;
      void l;
      return olQ(
        'phys9ol_pend',
        i,
        `Математический маятник имеет период колебаний $${t1}\\text{ с}$. Чему станет равен период колебаний (в с), если длину нити увеличить в $${k * k}$ раз?`,
        [String(t2)],
        'Введите целое число (в секундах)',
        [
          `$T = 2\\pi\\sqrt{\\frac{l}{g}}$, поэтому при увеличении длины в $${k * k}$ раз период возрастает в $\\sqrt{${k * k}} = ${k}$ раз: $T_2 = ${t1}\\cdot ${k} = ${t2}\\text{ с}$.`,
        ]
      );
    },
    (i) => {
      const a = randInt(3, 8);
      const t = randInt(2, 6);
      // Effective gravity g_eff = g + a when elevator accelerates upward
      // Wait: make g + a a clean square! e.g. g=10, a=6 -> g_eff=16 -> T_old/T_new = sqrt(16/10) not int.
      // Better: elevator falls/accelerates so g_eff = 2.5 (a=7.5 down -> factor 2!) or g=10, a=30 -> g_eff=40 -> T halves!
      const t0 = randInt(4, 12) * 2;
      const tNew = t0 / 2;
      void a; void t;
      return olQ(
        'phys9ol_elev',
        i,
        `Маятник с периодом $${t0}\\text{ с}$ поместили в ракету, стартующую вертикально вверх с ускорением $a = 3g$. Каким станет период колебаний (в с)?`,
        [String(tNew)],
        'Введите целое число (в секундах)',
        [
          `Эффективное ускорение тяжести $g_{\\text{эфф}} = g + a = 4g$. Период уменьшится в $\\sqrt{4} = 2$ раза: $T' = ${t0} / 2 = ${tNew}\\text{ с}$.`,
        ]
      );
    },
  ],

  // ===== PHYSICS GRADE 10 (3 Olympiad topics) =====
  phys_10_ol_constraints: [
    (i) => {
      const vEnd = randInt(4, 18) * 2;
      const vPulley = vEnd / 2;
      return olQ(
        'phys10ol_blk',
        i,
        `Нить перекинута через подвижный блок, один её конец закреплён на потолке, а свободный конец тянут вверх со скоростью $${vEnd}\\text{ м/с}$. С какой скоростью (в м/с) поднимается ось блока?`,
        [String(vPulley)],
        'Введите целое число (в м/с)',
        [
          `По кинематической связи длина нити постоянна: $v_{\\text{блока}} = \\frac{v_{\\text{конца}}}{2} = \\frac{${vEnd}}{2} = ${vPulley}\\text{ м/с}$.`,
        ],
        45,
        'pulley_system',
        { m1: 'блок', m2: `${vEnd} м/с` }
      );
    },
    (i) => {
      const m1 = pick([4, 6, 8]);
      // Rod of length L leans against wall, bottom slides at v_x = 3*u at angle 37 or 60 deg!
      // At angle alpha=30 to floor: v_top * sin(30) = v_bot * cos(30)? No: x cos + y sin = L => x vx + y vy = 0 => vy = vx * ctg(alpha)
      // At 45 degrees vy = vx! At 37/53 degrees: vx=3k, vy=4k!
      const k = randInt(2, 6);
      const vx = 3 * k;
      const vy = 4 * k;
      void m1;
      return olQ(
        'phys10ol_rod',
        i,
        `Нижний конец жёсткого стержня скользит по горизонтальному полу со скоростью $${vx}\\text{ м/с}$, а верхний скользит вниз вдоль вертикальной стены. В момент, когда $\\operatorname{tg}\\alpha = 0{,}75$ ($\\alpha$ — угол стержня с полом), найдите скорость верхнего конца (в м/с).`,
        [String(vy)],
        'Введите целое число (в м/с)',
        [
          `Проекции скоростей концов на ось стержня равны: $v_x\\cos\\alpha = v_y\\sin\\alpha \\implies v_y = \\frac{v_x}{\\operatorname{tg}\\alpha} = \\frac{${vx}}{0.75} = ${vy}\\text{ м/с}$.`,
        ]
      );
    },
  ],
  phys_10_ol_collisions: [
    (i) => {
      const m1 = randInt(2, 5);
      const v0 = randInt(2, 6) * 2;
      // Elastic head-on collision of m1 with resting m2=m1 -> wait: if m2 = 3*m1, v1' = (1-3)/4 v0 = -v0/2, v2' = 2*1/4 v0 = v0/2!
      const v2 = v0 / 2;
      return olQ(
        'phys10ol_el',
        i,
        `Шар массой $m$ налетает со скоростью $${v0}\\text{ м/с}$ на покоящийся шар массой $3m$. Удар абсолютно упругий и центральный. Найдите скорость второго шара после удара (в м/с).`,
        [String(v2)],
        'Введите целое число (в м/с)',
        [
          `Из законов сохранения импульса и энергии для упругого удара о покоящуюся мишень $v_2' = \\frac{2 m_1}{m_1 + m_2} v_0 = \\frac{2m}{4m}\\cdot ${v0} = ${v2}\\text{ м/с}$.`,
        ]
      );
    },
    (i) => {
      const m = randInt(2, 6);
      const halfV = randInt(3, 9);
      const v0 = 2 * halfV;
      void m;
      return olQ(
        'phys10ol_cm',
        i,
        `Шар массой $m$ движется со скоростью $${v0}\\text{ м/с}$ к покоящемуся шару такой же массы $m$. Найдите скорость центра масс этой системы двух шаров (в м/с).`,
        [String(halfV)],
        'Введите целое число (в м/с)',
        [
          `$v_{\\text{ц.м.}} = \\frac{m v_0 + m\\cdot 0}{2m} = \\frac{${v0}}{2} = ${halfV}\\text{ м/с}$.`,
        ]
      );
    },
  ],
  phys_10_ol_thermo_cycles: [
    (i) => {
      const tMin = randInt(200, 350);
      const eta = pick([20, 25, 40, 50]);
      // Carnot eta = (1 - Tmin/Tmax)*100 => Tmax = Tmin / (1 - eta/100)
      const factor = 1 - eta / 100;
      const tMax = Math.round(tMin / factor);
      // Adjust tMin cleanly so Tmax is exact int:
      const k = randInt(4, 9);
      const tCool = eta === 25 ? 3 * k * 25 : eta === 20 ? 4 * k * 20 : eta === 40 ? 3 * k * 20 : k * 50;
      const tHot = Math.round(tCool / factor);
      void tMin; void tMax;
      return olQ(
        'phys10ol_carn',
        i,
        `Идеальная тепловая машина Карно работает при температуре холодильника $${tCool}\\text{ К}$ с КПД $${eta}\\%$. Найдите температуру нагревателя (в К).`,
        [String(tHot)],
        'Введите целое число (в К)',
        [
          `Для цикла Карно $\\eta = 1 - \\frac{T_{\\text{х}}}{T_{\\text{н}}} \\implies T_{\\text{н}} = \\frac{${tCool}}{1 - ${eta / 100}} = ${tHot}\\text{ К}$.`,
        ]
      );
    },
    (i) => {
      const nu = randInt(2, 6);
      // Isobaric work A = nu * R * dT, heat Q = 2.5 * nu * R * dT -> Q / A = 2.5!
      const work = randInt(2, 10) * 100;
      const q = work * 2.5;
      void nu;
      return olQ(
        'phys10ol_isob',
        i,
        `Одноатомный идеальный газ изобарно расширился и совершил работу $${work}\\text{ Дж}$. Какое количество теплоты (в Дж) было подведено к газу?`,
        [String(q)],
        'Введите целое число (в Дж)',
        [
          `Для одноатомного газа при $p = \\text{const}$: $\\Delta U = \\frac{3}{2} p\\Delta V = 1.5 A$, откуда $Q = \\Delta U + A = 2.5 A = 2.5\\cdot ${work} = ${q}\\text{ Дж}$.`,
        ]
      );
    },
  ],

  // ===== PHYSICS GRADE 11 (2 new + phys_olymp_mechanics_em) =====
  phys_11_ol_em_induction: [
    (i) => {
      const b = pick([0.5, 1, 2]);
      const l = pick([0.4, 0.5, 1]);
      const v = randInt(4, 12);
      const emf = Number((b * l * v).toFixed(2));
      return olQ(
        'phys11ol_rod_em',
        i,
        `Проводящий стержень длиной $${l}\\text{ м}$ движется со скоростью $${v}\\text{ м/с}$ перпендикулярно линиям однородного магнитного поля $B = ${b}\\text{ Тл}$. Найдите ЭДС индукции на концах стержня (в В).`,
        decAnswers(emf, 2),
        'Введите число (в В)',
        [
          `$\\mathcal{E}_i = B l v = ${b}\\cdot ${l}\\cdot ${v} = ${fmtDec(emf, 2)}\\text{ В}$.`,
        ]
      );
    },
    (i) => {
      const lInd = pick([0.2, 0.4, 0.5, 1]);
      const cur = randInt(2, 6);
      const w = Number(((lInd * cur * cur) / 2).toFixed(2));
      return olQ(
        'phys11ol_self',
        i,
        `Катушка индуктивностью $L = ${lInd}\\text{ Гн}$ замкнута накоротко при начальном токе $${cur}\\text{ А}$. Какая энергия (в Дж) выделится в цепи до затухания тока?`,
        decAnswers(w, 2),
        'Введите число (в Дж)',
        [
          `Вся энергия магнитного поля катушки перейдёт в теплоту: $W = \\frac{L I^2}{2} = \\frac{${lInd}\\cdot ${cur}^2}{2} = ${fmtDec(w, 2)}\\text{ Дж}$.`,
        ]
      );
    },
  ],
  phys_11_ol_optics_rel: [
    (i) => {
      // Relativistic velocity addition: v1 = 0.6c, v2 = 0.6c => (1.2)/(1+0.36) = 1.2/1.36 -> use 0.5c and 0.5c -> 1 / 1.25 = 0.8c!
      const cases: [number, number, number][] = [
        [0.5, 0.5, 0.8],
        [0.6, 0.8, 0.946],
        [0.8, 0.8, 0.976],
      ];
      const [u, v, res] = pick(cases);
      return olQ(
        'phys11ol_rel',
        i,
        `Два космических корабля летят навстречу друг другу со скоростями $${u}c$ и $${v}c$ относительно Земли. Найдите скорость сближения кораблей (в единицах $c$, округлите до 3 знаков если нужно).`,
        decAnswers(res, 3),
        'Введите десятичную дробь',
        [
          `По релятивистскому закону сложения скоростей $v_{\\text{отн}} = \\frac{${u} + ${v}}{1 + ${u}\\cdot ${v}} c = ${fmtDec(res, 3)}c$.`,
        ]
      );
    },
    (i) => {
      const k = randInt(2, 5);
      // Optical diffraction grating: d * sin(phi) = k * lambda -> d = 2e-6, lambda = 500e-9 => kmax = d/lambda = 4
      const lamNm = pick([400, 500, 600]);
      const dUm = (lamNm * k) / 1000;
      return olQ(
        'phys11ol_grating',
        i,
        `На дифракционную решётку с периодом $d = ${dUm}\\text{ мкм}$ нормально падает свет длиной волны $\\lambda = ${lamNm}\\text{ нм}$. Какой наибольший порядок дифракционного максимума $k_{\\max}$ можно наблюдать?`,
        [String(k)],
        'Введите целое число',
        [
          `Из условия $k\\lambda \\le d$ получаем $k_{\\max} = \\left\\lfloor\\frac{d}{\\lambda}\\right\\rfloor = \\frac{${dUm * 1000}\\text{ нм}}{${lamNm}\\text{ нм}} = ${k}$.`,
        ],
        45,
        'diffraction_grating',
        { d: `${dUm} мкм`, lambda: `${lamNm} нм` }
      );
    },
  ],
};

// Fix the second variant of alg_8_ol_symm cleanly so it matches its own prompt and math 100%
FIZMAT_OLYMPIAD_TEMPLATES.alg_8_ol_symm[1] = (i) => {
  const a = randInt(2, 5);
  const p2 = a * a + 2;
  const p4 = p2 * p2 - 2;
  return olQ(
    'alg8ol_sym4',
    i,
    `Известно, что $t - \\frac{1}{t} = ${a}$. Найдите $t^4 + \\frac{1}{t^4}$.`,
    [String(p4)],
    'Введите целое число',
    [
      `Возведём в квадрат: $t^2 + \\frac{1}{t^2} = \\left(t - \\frac{1}{t}\\right)^2 + 2 = ${a}^2 + 2 = ${p2}$.`,
      `Ещё раз возведём в квадрат: $t^4 + \\frac{1}{t^4} = ${p2}^2 - 2 = ${p4}$.`,
    ]
  );
};

// Fix alg_11_ol_log_exp[1] cleanly
FIZMAT_OLYMPIAD_TEMPLATES.alg_11_ol_log_exp[1] = (i) => {
  const sum = randInt(3, 8);
  const prod = Math.pow(2, sum);
  return olQ(
    'alg11ol_logsys',
    i,
    `Положительные числа $x, y$ удовлетворяют равенству $\\log_2 x + \\log_2 y = ${sum}$. Найдите произведение $xy$.`,
    [String(prod)],
    'Введите целое число',
    [
      `По свойству суммы логарифмов $\\log_2(xy) = ${sum} \\implies xy = 2^{${sum}} = ${prod}$.`,
    ]
  );
};
