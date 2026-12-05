import {
  BlitzQuestion,
  EloCategory,
  FullProblem,
  PracticeQuestion,
} from '../types/smartEra';

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function fmtDec(val: number, digits = 2): string {
  const rounded = Number(val.toFixed(digits));
  return String(rounded);
}

function decAnswers(val: number, digits = 2): string[] {
  const s = fmtDec(val, digits);
  const comma = s.replace('.', ',');
  return s === comma ? [s] : [s, comma];
}

function makeBlitzOptions(correct: string, distractors: string[]): {
  options: string[];
  correctIndex: number;
} {
  const unique = new Set<string>([correct]);
  const pool: string[] = [correct];
  for (const d of distractors) {
    if (!unique.has(d)) {
      unique.add(d);
      pool.push(d);
    }
    if (pool.length === 4) break;
  }
  let fallback = 1;
  while (pool.length < 4) {
    const cand = String(fallback * 7);
    if (!unique.has(cand)) {
      unique.add(cand);
      pool.push(cand);
    }
    fallback++;
  }
  const tagged = pool.map((text, idx) => ({ text, ok: idx === 0 }));
  for (let i = tagged.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [tagged[i], tagged[j]] = [tagged[j], tagged[i]];
  }
  return {
    options: tagged.map((t) => t.text),
    correctIndex: tagged.findIndex((t) => t.ok),
  };
}

// =====================================================================
// 1. INFINITE PARAMETRIC PRACTICE GENERATORS (20 TASKS PER TOPIC)
// =====================================================================

type PracticeTemplate = (seq: number) => PracticeQuestion;

const TOPIC_TEMPLATES: Record<string, PracticeTemplate[]> = {
  // 1. Квадратные уравнения и теорема Виета
  alg_8_vieta: [
    (i) => {
      const r1 = randInt(1, 9);
      const r2 = randInt(r1 + 1, 13);
      const p = -(r1 + r2);
      const q = r1 * r2;
      const ans = r1 * r1 + r2 * r2;
      return {
        id: `gen_vieta_sq_${i}_${Date.now()}`,
        prompt: `Корни уравнения $x^2 ${p >= 0 ? '+' : '-'} ${Math.abs(p)}x + ${q} = 0$ равны $x_1$ и $x_2$. Найдите $x_1^2 + x_2^2$.`,
        diagram: 'parabola_roots',
        acceptedAnswers: [String(ans)],
        formatHint: 'Введите целое число',
        solutionSteps: [
          `По теореме Виета $x_1 + x_2 = ${-p}$, а $x_1 x_2 = ${q}$.`,
          `$x_1^2 + x_2^2 = (x_1 + x_2)^2 - 2x_1 x_2 = ${(-p) ** 2} - ${2 * q} = ${ans}$.`,
        ],
        xpReward: 25,
      };
    },
    (i) => {
      const r1 = randInt(2, 8);
      const r2 = randInt(2, 9);
      const k = randInt(2, 5);
      const sum = (r1 + r2) * k;
      const prod = r1 * r2 * k;
      const ans = sum / prod;
      const g = gcd(sum, prod);
      const num = sum / g;
      const den = prod / g;
      const accepted = den === 1 ? [String(num)] : [`${num}/${den}`, ...decAnswers(ans, 2)];
      return {
        id: `gen_vieta_inv_${i}_${Date.now()}`,
        prompt: `Найдите сумму обратных величин $\\frac{1}{x_1} + \\frac{1}{x_2}$ для корней уравнения $${k}x^2 - ${sum}x + ${prod} = 0$.`,
        acceptedAnswers: accepted,
        formatHint: den === 1 ? 'Введите целое число' : 'Введите несократимую дробь a/b',
        solutionSteps: [
          `$\\frac{1}{x_1} + \\frac{1}{x_2} = \\frac{x_1 + x_2}{x_1 x_2} = \\frac{${sum}/${k}}{${prod}/${k}} = \\frac{${sum}}{${prod}}${den === 1 ? ` = ${num}` : ` = \\frac{${num}}{${den}}`}$.`,
        ],
        xpReward: 25,
      };
    },
    (i) => {
      const r1 = randInt(2, 10);
      const r2 = randInt(r1 + 1, 14);
      const shift = randInt(1, 6);
      const targetProd = r1 * r2;
      const a = targetProd + shift;
      return {
        id: `gen_vieta_param_${i}_${Date.now()}`,
        prompt: `При каком значении $a$ произведение корней уравнения $x^2 - ${r1 + r2}x + (a - ${shift}) = 0$ равно $${targetProd}$?`,
        acceptedAnswers: [String(a)],
        formatHint: 'Введите целое число',
        solutionSteps: [
          `По теореме Виета $x_1 x_2 = a - ${shift} = ${targetProd} \\implies a = ${a}$.`,
          `Дискриминант $D = ${(r1 + r2) ** 2} - 4\\cdot ${targetProd} = ${(r2 - r1) ** 2} > 0$, корни действительные.`,
        ],
        xpReward: 25,
      };
    },
    (i) => {
      const r1 = randInt(2, 8);
      const r2 = randInt(r1 + 2, 13);
      const p = r1 + r2;
      const q = r1 * r2;
      const diff = r2 - r1;
      return {
        id: `gen_vieta_diff_${i}_${Date.now()}`,
        prompt: `Найдите модуль разности корней $|x_1 - x_2|$ уравнения $x^2 - ${p}x + ${q} = 0$.`,
        acceptedAnswers: [String(diff)],
        formatHint: 'Введите целое число',
        solutionSteps: [
          `$(x_1 - x_2)^2 = (x_1 + x_2)^2 - 4x_1 x_2 = ${p * p} - ${4 * q} = ${diff * diff}$.`,
          `Следовательно, $|x_1 - x_2| = ${diff}$.`,
        ],
        xpReward: 25,
      };
    },
  ],

  // 2. Неравенства и метод интервалов
  alg_9_inequalities: [
    (i) => {
      const a = randInt(-6, -1);
      const b = randInt(2, 9);
      // (x - a)(x - b) <= 0 => integers in [a, b]
      const count = b - a + 1;
      return {
        id: `gen_ineq_cnt_${i}_${Date.now()}`,
        prompt: `Сколько целых решений имеет квадратное неравенство $(x ${a < 0 ? '+' : '-'} ${Math.abs(a)})(x - ${b}) \\le 0$?`,
        acceptedAnswers: [String(count)],
        formatHint: 'Введите целое число',
        solutionSteps: [
          `Корни $x = ${a}$ и $x = ${b}$. Методом интервалов решением является отрезок $[${a}; ${b}]$.`,
          `Количество целых чисел: $${b} - (${a}) + 1 = ${count}$.`,
        ],
        xpReward: 25,
      };
    },
    (i) => {
      const k = randInt(2, 7);
      const b = randInt(1, 15);
      const minX = Math.floor(b / k) + 1;
      return {
        id: `gen_ineq_lin_${i}_${Date.now()}`,
        prompt: `Найдите наименьшее целое решение неравенства $${k}x - ${b} > 0$.`,
        acceptedAnswers: [String(minX)],
        formatHint: 'Введите целое число',
        solutionSteps: [
          `$${k}x > ${b} \\implies x > \\frac{${b}}{${k}} \\approx ${(b / k).toFixed(2)}$.`,
          `Наименьшее целое число строго больше этого значения — $${minX}$.`,
        ],
        xpReward: 20,
      };
    },
    (i) => {
      const a = randInt(1, 5);
      const b = randInt(a + 2, a + 8);
      // (x - a)/(x - b) < 0 => integers strictly between a and b
      let sum = 0;
      for (let x = a + 1; x < b; x++) sum += x;
      return {
        id: `gen_ineq_frac_${i}_${Date.now()}`,
        prompt: `Найдите сумму всех целых решений неравенства $\\frac{x - ${a}}{x - ${b}} < 0$.`,
        acceptedAnswers: [String(sum)],
        formatHint: 'Введите целое число',
        solutionSteps: [
          `Методом интервалов получаем открытый интервал $(${a}; ${b})$.`,
          `Целые решения строго внутри интервала дают сумму $${sum}$.`,
        ],
        xpReward: 30,
      };
    },
  ],

  // 3. Арифметическая и геометрическая прогрессии
  alg_9_progressions: [
    (i) => {
      const a1 = randInt(2, 12);
      const d = randInt(2, 7);
      const n = randInt(6, 15);
      const an = a1 + (n - 1) * d;
      return {
        id: `gen_prog_an_${i}_${Date.now()}`,
        prompt: `Первый член арифметической прогрессии $a_1 = ${a1}$, разность $d = ${d}$. Найдите $a_{${n}}$.`,
        acceptedAnswers: [String(an)],
        formatHint: 'Введите целое число',
        solutionSteps: [
          `$a_{${n}} = a_1 + (${n}-1)d = ${a1} + ${n - 1}\\cdot ${d} = ${an}$.`,
        ],
        xpReward: 20,
      };
    },
    (i) => {
      const a1 = randInt(1, 8);
      const d = randInt(2, 6);
      const n = randInt(5, 12);
      const sn = ((2 * a1 + (n - 1) * d) * n) / 2;
      return {
        id: `gen_prog_sum_${i}_${Date.now()}`,
        prompt: `Найдите сумму первых $${n}$ членов арифметической прогрессии, если $a_1 = ${a1}$, $d = ${d}$.`,
        acceptedAnswers: [String(sn)],
        formatHint: 'Введите целое число',
        solutionSteps: [
          `$S_{${n}} = \\frac{2a_1 + (${n}-1)d}{2}\\cdot ${n} = \\frac{${2 * a1 + (n - 1) * d}}{2}\\cdot ${n} = ${sn}$.`,
        ],
        xpReward: 25,
      };
    },
    (i) => {
      const b1 = randInt(2, 5);
      const q = randInt(2, 3);
      const n = q === 2 ? randInt(4, 6) : randInt(3, 5);
      const sn = b1 * ((Math.pow(q, n) - 1) / (q - 1));
      return {
        id: `gen_prog_geo_${i}_${Date.now()}`,
        prompt: `В геометрической прогрессии $b_1 = ${b1}$ и знаменатель $q = ${q}$. Найдите сумму первых $${n}$ членов.`,
        acceptedAnswers: [String(sn)],
        formatHint: 'Введите целое число',
        solutionSteps: [
          `$S_{${n}} = b_1 \\cdot \\frac{q^{${n}} - 1}{q - 1} = ${b1}\\cdot \\frac{${Math.pow(q, n)} - 1}{${q - 1}} = ${sn}$.`,
        ],
        xpReward: 25,
      };
    },
  ],

  // 4. Тригонометрия и единичная окружность
  alg_10_trig: [
    (i) => {
      const k = randInt(2, 14) * 2; // even
      const angle = pick([15, 45, 75]);
      // k sin(angle) cos(angle) = (k/2) sin(2*angle)
      const val = angle === 15 ? k / 4 : angle === 45 ? k / 2 : k / 4;
      return {
        id: `gen_trig_dbl_${i}_${Date.now()}`,
        prompt: `Вычислите значение выражения $${k}\\sin(${angle}^\\circ)\\cos(${angle}^\\circ)$.`,
        diagram: 'trig_circle',
        acceptedAnswers: decAnswers(val, 2),
        formatHint: 'Введите число (при необходимости десятичную дробь)',
        solutionSteps: [
          `$${k}\\sin(${angle}^\\circ)\\cos(${angle}^\\circ) = ${k / 2}\\sin(${2 * angle}^\\circ) = ${val}$.`,
        ],
        xpReward: 30,
      };
    },
    (i) => {
      const cosChoices = [0.2, 0.4, 0.6, 0.8];
      const c = pick(cosChoices);
      const cos2 = Number((2 * c * c - 1).toFixed(2));
      return {
        id: `gen_trig_cos2_${i}_${Date.now()}`,
        prompt: `Найдите $\\cos(2\\alpha)$, если $\\cos\\alpha = ${c}$.`,
        acceptedAnswers: decAnswers(cos2, 2),
        formatHint: 'Введите десятичную дробь',
        solutionSteps: [
          `$\\cos(2\\alpha) = 2\\cos^2\\alpha - 1 = 2\\cdot (${c})^2 - 1 = ${cos2}$.`,
        ],
        xpReward: 25,
      };
    },
    (i) => {
      const triples: [number, number, number][] = [
        [3, 4, 5],
        [5, 12, 13],
        [8, 15, 17],
      ];
      const [a, b, c] = pick(triples);
      const mult = pick([1, 2, 5]);
      const raw = (a / b) * mult;
      return {
        id: `gen_trig_tan_${i}_${Date.now()}`,
        prompt: `Найдите $${mult}\\operatorname{tg}\\alpha$, если $\\sin\\alpha = \\frac{${a}}{${c}}$ и угол $\\alpha$ принадлежит II четверти.`,
        acceptedAnswers: decAnswers(-raw, 3),
        formatHint: 'Введите число со знаком (например, -0.75)',
        solutionSteps: [
          `Во II четверти косинус отрицателен: $\\cos\\alpha = -\\sqrt{1 - (${a}/${c})^2} = -\\frac{${b}}{${c}}$.`,
          `$\\operatorname{tg}\\alpha = -\\frac{${a}}{${b}}$, откуда $${mult}\\operatorname{tg}\\alpha = ${fmtDec(-raw, 3)}$.`,
        ],
        xpReward: 35,
      };
    },
  ],

  // 5. Логарифмы и степени
  alg_10_logs: [
    (i) => {
      const base = pick([2, 3, 5]);
      const exp = randInt(2, 4);
      const factor = randInt(2, 9);
      const num = Math.pow(base, exp) * factor;
      return {
        id: `gen_log_diff_${i}_${Date.now()}`,
        prompt: `Вычислите $\\log_{${base}} ${num} - \\log_{${base}} ${factor}$.`,
        acceptedAnswers: [String(exp)],
        formatHint: 'Введите целое число',
        solutionSteps: [
          `$\\log_{${base}} \\frac{${num}}{${factor}} = \\log_{${base}} ${Math.pow(base, exp)} = ${exp}$.`,
        ],
        xpReward: 25,
      };
    },
    (i) => {
      const base = pick([2, 3, 4, 5]);
      const p = randInt(2, 3);
      const a = randInt(2, 5);
      const b = randInt(1, 7);
      const rhs = Math.pow(base, p);
      // a*x - b = rhs => pick b so (rhs + b) divisible by a
      const rem = (rhs + b) % a;
      const adjB = b + (rem === 0 ? 0 : a - rem);
      const x = (rhs + adjB) / a;
      return {
        id: `gen_log_eq_${i}_${Date.now()}`,
        prompt: `Решите уравнение $\\log_{${base}}(${a}x - ${adjB}) = ${p}$.`,
        acceptedAnswers: [String(x)],
        formatHint: 'Введите целое число',
        solutionSteps: [
          `$${a}x - ${adjB} = ${base}^{${p}} = ${rhs} \\implies ${a}x = ${rhs + adjB} \\implies x = ${x}$.`,
        ],
        xpReward: 30,
      };
    },
    (i) => {
      const a = pick([2, 3, 5]);
      const p1 = randInt(2, 5);
      const p2 = randInt(1, 4);
      const p3 = randInt(1, 3);
      const ansExp = p1 + p2 - p3;
      const ans = Math.pow(a, ansExp);
      return {
        id: `gen_pow_simpl_${i}_${Date.now()}`,
        prompt: `Найдите значение выражения $\\frac{${a}^{${p1}} \\cdot ${a}^{${p2}}}{${a}^{${p3}}}$.`,
        acceptedAnswers: [String(ans)],
        formatHint: 'Введите целое число',
        solutionSteps: [
          `По свойствам степеней показатель равен $${p1} + ${p2} - ${p3} = ${ansExp}$.`,
          `$${a}^{${ansExp}} = ${ans}$.`,
        ],
        xpReward: 20,
      };
    },
  ],

  // 6. Производная и исследование функций
  alg_11_log_deriv: [
    (i) => {
      const a = randInt(1, 5);
      const b = randInt(2, 9);
      const x0 = randInt(1, 4);
      const val = 3 * a * x0 * x0 - b;
      return {
        id: `gen_deriv_val_${i}_${Date.now()}`,
        prompt: `Найдите значение производной функции $f(x) = ${a === 1 ? '' : a}x^3 - ${b}x + ${randInt(1, 9)}$ в точке $x_0 = ${x0}$.`,
        acceptedAnswers: [String(val)],
        formatHint: 'Введите целое число',
        solutionSteps: [
          `$f'(x) = ${3 * a}x^2 - ${b}$.`,
          `$f'(${x0}) = ${3 * a}\\cdot ${x0 * x0} - ${b} = ${val}$.`,
        ],
        xpReward: 25,
      };
    },
    (i) => {
      const xMin = randInt(1, 6);
      // f'(x) = 3(x^2 - xMin^2) = 3x^2 - 3*xMin^2 => f(x) = x^3 - 3*xMin^2 * x + C
      const coeff = 3 * xMin * xMin;
      return {
        id: `gen_deriv_min_${i}_${Date.now()}`,
        prompt: `Найдите точку минимума функции $f(x) = x^3 - ${coeff}x + ${randInt(3, 15)}$.`,
        acceptedAnswers: [String(xMin)],
        formatHint: 'Введите целое число',
        solutionSteps: [
          `$f'(x) = 3x^2 - ${coeff} = 0 \\implies x = \\pm ${xMin}$.`,
          `Знак производной меняется с «$-$» на «$+$» при переходе через $x = ${xMin}$.`,
        ],
        xpReward: 30,
      };
    },
    (i) => {
      const a = randInt(2, 6);
      const x0 = randInt(1, 5);
      const k = 2 * a * x0;
      return {
        id: `gen_deriv_tan_${i}_${Date.now()}`,
        prompt: `Найдите угловой коэффициент касательной к графику $y = ${a}x^2 + ${randInt(1, 8)}$ в точке с абсциссой $x_0 = ${x0}$.`,
        acceptedAnswers: [String(k)],
        formatHint: 'Введите целое число',
        solutionSteps: [
          `$k = y'(x_0) = ${2 * a}\\cdot ${x0} = ${k}$.`,
        ],
        xpReward: 25,
      };
    },
  ],

  // 7. Прямоугольный треугольник
  geo_8_right_triangle: [
    (i) => {
      const pairs: [number, number, number][] = [
        [1, 4, 2],
        [4, 9, 6],
        [2, 8, 4],
        [9, 16, 12],
        [4, 25, 10],
        [3, 12, 6],
      ];
      const [p, q, h] = pick(pairs);
      return {
        id: `gen_geo_alt_${i}_${Date.now()}`,
        prompt: `Проекции катетов прямоугольного треугольника на гипотенузу равны $${p}$ и $${q}$. Найдите высоту к гипотенузе.`,
        diagram: 'right_triangle_altitude',
        acceptedAnswers: [String(h)],
        formatHint: 'Введите целое число',
        solutionSteps: [
          `$h = \\sqrt{a_c \\cdot b_c} = \\sqrt{${p}\\cdot ${q}} = ${h}$.`,
        ],
        xpReward: 25,
      };
    },
    (i) => {
      const triples: [number, number, number][] = [
        [3, 4, 5],
        [5, 12, 13],
        [6, 8, 10],
        [8, 15, 17],
        [9, 12, 15],
      ];
      const [a, b, c] = pick(triples);
      const r = c / 2;
      return {
        id: `gen_geo_rad_${i}_${Date.now()}`,
        prompt: `Катеты прямоугольного треугольника равны $${a}$ и $${b}$. Найдите радиус описанной около него окружности.`,
        acceptedAnswers: decAnswers(r, 1),
        formatHint: 'Введите число',
        solutionSteps: [
          `Гипотенуза $c = \\sqrt{${a}^2 + ${b}^2} = ${c}$.`,
          `$R = \\frac{c}{2} = ${fmtDec(r, 1)}$.`,
        ],
        xpReward: 25,
      };
    },
    (i) => {
      const triples: [number, number, number][] = [
        [6, 8, 10],
        [9, 12, 15],
        [12, 16, 20],
        [15, 20, 25],
      ];
      const [a, b, c] = pick(triples);
      const h = (a * b) / c;
      return {
        id: `gen_geo_hc_${i}_${Date.now()}`,
        prompt: `Катеты прямоугольного треугольника равны $${a}$ и $${b}$. Найдите высоту, опущенную на гипотенузу.`,
        diagram: 'right_triangle_altitude',
        acceptedAnswers: decAnswers(h, 2),
        formatHint: 'Введите число',
        solutionSteps: [
          `Гипотенуза $c = ${c}$. Высота $h = \\frac{${a}\\cdot ${b}}{${c}} = ${fmtDec(h, 2)}$.`,
        ],
        xpReward: 30,
      };
    },
  ],

  // 8. Четырёхугольники, площади и теорема косинусов
  geo_8_quads_cos: [
    (i) => {
      const a = randInt(4, 14);
      const b = randInt(a + 2, a + 10);
      const h = randInt(3, 10);
      const area = ((a + b) / 2) * h;
      return {
        id: `gen_geo_trap_${i}_${Date.now()}`,
        prompt: `Основания трапеции равны $${a}$ и $${b}$, а высота равна $${h}$. Найдите площадь трапеции.`,
        acceptedAnswers: decAnswers(area, 1),
        formatHint: 'Введите число',
        solutionSteps: [
          `$S = \\frac{a + b}{2}\\cdot h = \\frac{${a} + ${b}}{2}\\cdot ${h} = ${fmtDec(area, 1)}$.`,
        ],
        xpReward: 20,
      };
    },
    (i) => {
      const d1 = randInt(4, 16) * 2;
      const d2 = randInt(3, 14) * 2;
      const area = (d1 * d2) / 2;
      return {
        id: `gen_geo_rhomb_${i}_${Date.now()}`,
        prompt: `Диагонали ромба равны $${d1}$ и $${d2}$. Найдите площадь ромба.`,
        acceptedAnswers: [String(area)],
        formatHint: 'Введите целое число',
        solutionSteps: [
          `$S = \\frac{d_1 d_2}{2} = \\frac{${d1}\\cdot ${d2}}{2} = ${area}$.`,
        ],
        xpReward: 20,
      };
    },
    (i) => {
      // Triangle with angle 60 deg: c^2 = a^2 + b^2 - ab
      const cases: [number, number, number][] = [
        [3, 8, 7],
        [5, 8, 7],
        [6, 16, 14],
        [10, 16, 14],
      ];
      const [a, b, c] = pick(cases);
      return {
        id: `gen_geo_cos60_${i}_${Date.now()}`,
        prompt: `В треугольнике две стороны равны $${a}$ и $${b}$, а угол между ними равен $60^\\circ$. Найдите третью сторону.`,
        acceptedAnswers: [String(c)],
        formatHint: 'Введите целое число',
        solutionSteps: [
          `По теореме косинусов $c^2 = ${a}^2 + ${b}^2 - 2\\cdot ${a}\\cdot ${b}\\cos 60^\\circ = ${a * a} + ${b * b} - ${a * b} = ${c * c}$.`,
          `$c = ${c}$.`,
        ],
        xpReward: 30,
      };
    },
  ],

  // 9. Окружности и углы
  geo_9_circles: [
    (i) => {
      const inscribed = randInt(18, 82);
      const central = inscribed * 2;
      return {
        id: `gen_circ_ang_${i}_${Date.now()}`,
        prompt: `Центральный угол $AOB$ равен $${central}^\\circ$. Найдите вписанный угол $ACB$, опирающийся на ту же дугу (в градусах).`,
        diagram: 'circle_inscribed_angle',
        acceptedAnswers: [String(inscribed)],
        formatHint: 'Введите целое число без знака градусов',
        solutionSteps: [
          `Вписанный угол вдвое меньше центрального: $${central}^\\circ / 2 = ${inscribed}^\\circ$.`,
        ],
        xpReward: 20,
      };
    },
    (i) => {
      const pairs: [number, number, number, number][] = [
        [4, 9, 6, 6],
        [3, 12, 4, 9],
        [6, 8, 4, 12],
        [5, 12, 6, 10],
        [4, 15, 6, 10],
      ];
      const [a1, a2, b1, b2] = pick(pairs);
      return {
        id: `gen_circ_chord_${i}_${Date.now()}`,
        prompt: `При пересечении двух хорд первая делится на отрезки $${a1}$ и $${a2}$, а один из отрезков второй хорды равен $${b1}$. Найдите второй отрезок второй хорды.`,
        acceptedAnswers: [String(b2)],
        formatHint: 'Введите целое число',
        solutionSteps: [
          `$${a1}\\cdot ${a2} = ${b1}\\cdot x \\implies x = \\frac{${a1 * a2}}{${b1}} = ${b2}$.`,
        ],
        xpReward: 25,
      };
    },
    (i) => {
      const sets: [number, number, number][] = [
        [6, 4, 9],
        [12, 9, 16],
        [10, 4, 25],
        [12, 8, 18],
      ];
      const [tang, ext, whole] = pick(sets);
      return {
        id: `gen_circ_sec_${i}_${Date.now()}`,
        prompt: `Из точки вне окружности проведены касательная длиной $${tang}$ и секущая, внешняя часть которой равна $${ext}$. Найдите всю длину секущей.`,
        acceptedAnswers: [String(whole)],
        formatHint: 'Введите целое число',
        solutionSteps: [
          `По теореме о касательной и секущей $${tang}^2 = ${ext}\\cdot AC \\implies AC = \\frac{${tang * tang}}{${ext}} = ${whole}$.`,
        ],
        xpReward: 30,
      };
    },
  ],

  // 10. Векторы
  geo_10_vectors: [
    (i) => {
      const x1 = randInt(-5, 6);
      const y1 = randInt(-5, 6);
      const z1 = randInt(-4, 5);
      const x2 = randInt(-4, 5);
      const y2 = randInt(-4, 5);
      const z2 = randInt(-4, 5);
      const dot = x1 * x2 + y1 * y2 + z1 * z2;
      return {
        id: `gen_vec_dot_${i}_${Date.now()}`,
        prompt: `Найдите скалярное произведение векторов $\\vec{a}(${x1}; ${y1}; ${z1})$ и $\\vec{b}(${x2}; ${y2}; ${z2})$.`,
        acceptedAnswers: [String(dot)],
        formatHint: 'Введите целое число',
        solutionSteps: [
          `$\\vec{a}\\cdot\\vec{b} = ${x1}\\cdot(${x2}) + ${y1}\\cdot(${y2}) + ${z1}\\cdot(${z2}) = ${dot}$.`,
        ],
        xpReward: 25,
      };
    },
    (i) => {
      const triples: [number, number, number][] = [
        [3, 4, 5],
        [5, 12, 13],
        [6, 8, 10],
        [8, 15, 17],
      ];
      const [vx, vy, len] = pick(triples);
      const sx = pick([1, -1]) * vx;
      const sy = pick([1, -1]) * vy;
      return {
        id: `gen_vec_len_${i}_${Date.now()}`,
        prompt: `Найдите длину (модуль) вектора $\\vec{v}(${sx}; ${sy})$.`,
        acceptedAnswers: [String(len)],
        formatHint: 'Введите целое число',
        solutionSteps: [
          `$|\\vec{v}| = \\sqrt{(${sx})^2 + (${sy})^2} = \\sqrt{${vx * vx + vy * vy}} = ${len}$.`,
        ],
        xpReward: 20,
      };
    },
    (i) => {
      const k = randInt(2, 5);
      const ax = randInt(-4, 5);
      const ay = randInt(-4, 5);
      const bx = randInt(-4, 5);
      const by = randInt(-4, 5);
      const rx = k * ax + bx;
      const ry = k * ay + by;
      const ans = rx * rx + ry * ry;
      return {
        id: `gen_vec_comb_${i}_${Date.now()}`,
        prompt: `Даны векторы $\\vec{a}(${ax}; ${ay})$ и $\\vec{b}(${bx}; ${by})$. Найдите квадрат длины вектора $\\vec{c} = ${k}\\vec{a} + \\vec{b}$.`,
        acceptedAnswers: [String(ans)],
        formatHint: 'Введите целое число',
        solutionSteps: [
          `$\\vec{c} = (${k}\\cdot ${ax} + ${bx};\\; ${k}\\cdot ${ay} + ${by}) = (${rx};\\; ${ry})$.`,
          `$|\\vec{c}|^2 = (${rx})^2 + (${ry})^2 = ${ans}$.`,
        ],
        xpReward: 25,
      };
    },
  ],

  // 11. Стереометрия
  geo_11_stereo: [
    (i) => {
      const side = randInt(2, 9) * 3;
      const h = randInt(3, 12);
      const vol = (side * side * h) / 3;
      return {
        id: `gen_st_pyr_${i}_${Date.now()}`,
        prompt: `В правильной четырёхугольной пирамиде сторона основания равна $${side}$, а высота равна $${h}$. Найдите объём пирамиды.`,
        diagram: 'pyramid_section',
        acceptedAnswers: [String(vol)],
        formatHint: 'Введите целое число',
        solutionSteps: [
          `$S_{\\text{осн}} = ${side}^2 = ${side * side}$, $V = \\frac{1}{3}\\cdot ${side * side}\\cdot ${h} = ${vol}$.`,
        ],
        xpReward: 25,
      };
    },
    (i) => {
      const k = randInt(2, 5);
      const ratio = k * k * k;
      return {
        id: `gen_st_scale_${i}_${Date.now()}`,
        prompt: `Во сколько раз увеличится объём шара, если его радиус увеличить в $${k}$ раза?`,
        acceptedAnswers: [String(ratio)],
        formatHint: 'Введите целое число',
        solutionSteps: [
          `Объём подобных тел пропорционален кубу коэффициента подобия: $${k}^3 = ${ratio}$.`,
        ],
        xpReward: 20,
      };
    },
    (i) => {
      const a = randInt(2, 8);
      const b = randInt(2, 8);
      const c = randInt(2, 8);
      const area = 2 * (a * b + b * c + a * c);
      return {
        id: `gen_st_box_${i}_${Date.now()}`,
        prompt: `Измерения прямоугольного параллелепипеда равны $${a}$, $${b}$ и $${c}$. Найдите площадь его полной поверхности.`,
        acceptedAnswers: [String(area)],
        formatHint: 'Введите целое число',
        solutionSteps: [
          `$S = 2(${a}\\cdot ${b} + ${b}\\cdot ${c} + ${a}\\cdot ${c}) = ${area}$.`,
        ],
        xpReward: 25,
      };
    },
  ],

  // 12. Кинематика равноускоренного движения
  phys_9_kinematics: [
    (i) => {
      const a = randInt(2, 8);
      const t = randInt(2, 10);
      const s = (a * t * t) / 2;
      return {
        id: `gen_kin_s_${i}_${Date.now()}`,
        prompt: `Тело стартует из состояния покоя с ускорением $${a}\\text{ м/с}^2$. Какой путь (в метрах) оно пройдёт за $${t}\\text{ с}$?`,
        diagram: 'kinematics_graph',
        acceptedAnswers: [String(s)],
        formatHint: 'Введите число (в метрах)',
        solutionSteps: [
          `$s = \\frac{a t^2}{2} = \\frac{${a}\\cdot ${t * t}}{2} = ${s}\\text{ м}$.`,
        ],
        xpReward: 25,
      };
    },
    (i) => {
      const a = randInt(2, 6);
      const t = randInt(3, 10);
      const v0 = a * t;
      const s = (v0 * v0) / (2 * a);
      return {
        id: `gen_kin_brake_${i}_${Date.now()}`,
        prompt: `Автомобиль движется со скоростью $${v0}\\text{ м/с}$ и начинает тормозить с постоянным ускорением $${a}\\text{ м/с}^2$. Найдите тормозной путь (в метрах).`,
        acceptedAnswers: [String(s)],
        formatHint: 'Введите целое число',
        solutionSteps: [
          `$s = \\frac{v_0^2}{2a} = \\frac{${v0 * v0}}{${2 * a}} = ${s}\\text{ м}$.`,
        ],
        xpReward: 25,
      };
    },
    (i) => {
      const t = randInt(2, 6);
      const v0 = t * 10;
      const h = (v0 * v0) / 20;
      return {
        id: `gen_kin_up_${i}_${Date.now()}`,
        prompt: `Тело брошено вертикально вверх со скоростью $${v0}\\text{ м/с}$ ($g = 10\\text{ м/с}^2$). Найдите максимальную высоту подъёма (в метрах).`,
        acceptedAnswers: [String(h)],
        formatHint: 'Введите целое число',
        solutionSteps: [
          `$H_{\\max} = \\frac{v_0^2}{2g} = \\frac{${v0 * v0}}{20} = ${h}\\text{ м}$.`,
        ],
        xpReward: 25,
      };
    },
  ],

  // 13. Движение по окружности и баллистика
  phys_9_circular_proj: [
    (i) => {
      const r = randInt(2, 10);
      const v = r * randInt(2, 5);
      const ac = (v * v) / r;
      return {
        id: `gen_circ_ac_${i}_${Date.now()}`,
        prompt: `Тело движется по окружности радиусом $${r}\\text{ м}$ со скоростью $${v}\\text{ м/с}$. Найдите центростремительное ускорение (в $\\text{м/с}^2$).`,
        diagram: 'circular_motion',
        acceptedAnswers: [String(ac)],
        formatHint: 'Введите целое число',
        solutionSteps: [
          `$a_c = \\frac{v^2}{R} = \\frac{${v * v}}{${r}} = ${ac}\\text{ м/с}^2$.`,
        ],
        xpReward: 25,
      };
    },
    (i) => {
      const vy = randInt(1, 5) * 10;
      const v0 = vy * 2; // angle 30 deg -> sin 30 = 0.5
      const h = (vy * vy) / 20;
      return {
        id: `gen_proj_h_${i}_${Date.now()}`,
        prompt: `Снаряд выпущен со скоростью $${v0}\\text{ м/с}$ под углом $30^\\circ$ к горизонту ($g = 10\\text{ м/с}^2$). Найдите максимальную высоту подъёма (в метрах).`,
        diagram: 'projectile_motion',
        acceptedAnswers: [String(h)],
        formatHint: 'Введите целое число',
        solutionSteps: [
          `$v_{0y} = ${v0}\\sin 30^\\circ = ${vy}\\text{ м/с}$.`,
          `$H = \\frac{v_{0y}^2}{2g} = \\frac{${vy * vy}}{20} = ${h}\\text{ м}$.`,
        ],
        xpReward: 30,
      };
    },
    (i) => {
      const h = randInt(1, 5) * 20; // 20, 40... wait let t be clean: h = 5 * t^2
      const t = randInt(2, 6);
      const height = 5 * t * t;
      const vx = randInt(5, 25);
      const dist = vx * t;
      return {
        id: `gen_proj_horiz_${i}_${Date.now()}`,
        prompt: `Камень брошен горизонтально с высоты $${height}\\text{ м}$ со скоростью $${vx}\\text{ м/с}$ ($g = 10\\text{ м/с}^2$). На каком расстоянии от места броска по горизонтали (в м) он упадёт?`,
        acceptedAnswers: [String(dist)],
        formatHint: 'Введите целое число',
        solutionSteps: [
          `Время падения $t = \\sqrt{\\frac{2h}{g}} = \\sqrt{\\frac{${2 * height}}{10}} = ${t}\\text{ с}$.`,
          `Дальность полёта $L = v_x t = ${vx}\\cdot ${t} = ${dist}\\text{ м}$.`,
        ],
        xpReward: 30,
      };
    },
  ],

  // 14. Динамика, силы трения и наклонная плоскость
  phys_10_dynamics: [
    (i) => {
      const m = randInt(2, 12);
      const mu = pick([0.1, 0.2, 0.25, 0.4, 0.5]);
      const f = Number((mu * m * 10).toFixed(2));
      return {
        id: `gen_dyn_fric_${i}_${Date.now()}`,
        prompt: `Брусок массой $${m}\\text{ кг}$ равномерно скользит по горизонтальной поверхности с коэффициентом трения $\\mu = ${mu}$ ($g = 10\\text{ м/с}^2$). Найдите силу трения (в Н).`,
        diagram: 'inclined_plane',
        acceptedAnswers: decAnswers(f, 2),
        formatHint: 'Введите число',
        solutionSteps: [
          `$F_{\\text{тр}} = \\mu mg = ${mu}\\cdot ${m}\\cdot 10 = ${fmtDec(f, 2)}\\text{ Н}$.`,
        ],
        xpReward: 25,
      };
    },
    (i) => {
      const m = randInt(2, 10);
      const f = m * randInt(2, 8);
      const a = f / m;
      return {
        id: `gen_dyn_newt_${i}_${Date.now()}`,
        prompt: `На тело массой $${m}\\text{ кг}$ действует равнодействующая сила $${f}\\text{ Н}$. Найдите ускорение тела (в $\\text{м/с}^2$).`,
        acceptedAnswers: [String(a)],
        formatHint: 'Введите целое число',
        solutionSteps: [
          `По II закону Ньютона $a = \\frac{F}{m} = \\frac{${f}}{${m}} = ${a}\\text{ м/с}^2$.`,
        ],
        xpReward: 20,
      };
    },
    (i) => {
      const m = randInt(2, 8);
      // angle 30 deg: F_slide = m * g * sin(30) = 5*m
      const fSlide = 5 * m;
      return {
        id: `gen_dyn_incl_${i}_${Date.now()}`,
        prompt: `Брусок массой $${m}\\text{ кг}$ покоится на гладкой наклонной плоскости с углом $30^\\circ$ к горизонту, удерживаемый нитью вдоль плоскости ($g = 10\\text{ м/с}^2$). Найдите силу натяжения нити (в Н).`,
        diagram: 'inclined_plane',
        acceptedAnswers: [String(fSlide)],
        formatHint: 'Введите целое число',
        solutionSteps: [
          `$T = mg\\sin 30^\\circ = ${m}\\cdot 10\\cdot 0{,}5 = ${fSlide}\\text{ Н}$.`,
        ],
        xpReward: 30,
      };
    },
  ],

  // 15. Импульс, работа и законы сохранения
  phys_10_conservation: [
    (i) => {
      const m = randInt(2, 10);
      const v = randInt(2, 12);
      const ek = (m * v * v) / 2;
      return {
        id: `gen_cons_ek_${i}_${Date.now()}`,
        prompt: `Найдите кинетическую энергию (в Дж) тела массой $${m}\\text{ кг}$, движущегося со скоростью $${v}\\text{ м/с}$.`,
        acceptedAnswers: [String(ek)],
        formatHint: 'Введите число',
        solutionSteps: [
          `$E_k = \\frac{mv^2}{2} = \\frac{${m}\\cdot ${v * v}}{2} = ${ek}\\text{ Дж}$.`,
        ],
        xpReward: 20,
      };
    },
    (i) => {
      const m1 = randInt(2, 5);
      const m2 = randInt(2, 6);
      const u = randInt(1, 5);
      const v2 = randInt(1, 4);
      // m1*v1 - m2*v2 = (m1+m2)*u => m1*v1 = (m1+m2)*u + m2*v2
      const rhs = (m1 + m2) * u + m2 * v2;
      const rem = rhs % m1;
      const adjU = u + (rem === 0 ? 0 : 0); // pick cleaner direct construction:
      const k = randInt(1, 4);
      const mm1 = 2 * k;
      const mm2 = 3 * k;
      const vv2 = 2;
      const uu = randInt(1, 4);
      const vv1 = (5 * uu + 3 * vv2) / 2; // always .5 or integer; make uu even!
      const uEven = randInt(1, 4) * 2;
      const v1Clean = (5 * uEven + 3 * vv2) / 2;
      return {
        id: `gen_cons_imp_${i}_${Date.now()}`,
        prompt: `Два пластилиновых шара массами $${mm1}\\text{ кг}$ и $${mm2}\\text{ кг}$ движутся навстречу друг другу со скоростями $${v1Clean}\\text{ м/с}$ и $${vv2}\\text{ м/с}$. Найдите модуль их общей скорости после удара (в $\\text{м/с}$).`,
        acceptedAnswers: [String(uEven)],
        formatHint: 'Введите целое число',
        solutionSteps: [
          `По закону сохранения импульса $(${mm1}\\cdot ${v1Clean} - ${mm2}\\cdot ${vv2}) = (${mm1} + ${mm2}) u$.`,
          `$u = \\frac{${mm1 * v1Clean - mm2 * vv2}}{${mm1 + mm2}} = ${uEven}\\text{ м/с}$.`,
        ],
        xpReward: 35,
      };
      void adjU;
    },
    (i) => {
      const k = randInt(2, 8) * 100; // N/m
      const xCm = randInt(5, 20); // cm
      const xM = xCm / 100;
      const ep = Number(((k * xM * xM) / 2).toFixed(2));
      return {
        id: `gen_cons_spring_${i}_${Date.now()}`,
        prompt: `Пружину жёсткостью $${k}\\text{ Н/м}$ сжали на $${xCm}\\text{ см}$. Найдите потенциальную энергию сжатой пружины (в Дж).`,
        acceptedAnswers: decAnswers(ep, 2),
        formatHint: 'Введите число (в Джоулях)',
        solutionSteps: [
          `$x = ${xM}\\text{ м}$. $E_p = \\frac{k x^2}{2} = \\frac{${k}\\cdot ${xM * xM}}{2} = ${fmtDec(ep, 2)}\\text{ Дж}$.`,
        ],
        xpReward: 30,
      };
    },
  ],

  // 16. МКТ и теплота
  phys_10_heat: [
    (i) => {
      const m = randInt(2, 6);
      const dt = randInt(10, 50);
      const qKj = (4200 * m * dt) / 1000;
      return {
        id: `gen_heat_water_${i}_${Date.now()}`,
        prompt: `Какое количество теплоты (в кДж) необходимо для нагревания $${m}\\text{ кг}$ воды на $${dt}^\\circ\\text{C}$ ($c = 4200\\text{ Дж/(кг}\\cdot\\text{К)}$)?`,
        diagram: 'heat_calorimetry',
        acceptedAnswers: decAnswers(qKj, 1),
        formatHint: 'Введите число (в килоджоулях)',
        solutionSteps: [
          `$Q = c m \\Delta t = 4200\\cdot ${m}\\cdot ${dt} = ${4200 * m * dt}\\text{ Дж} = ${fmtDec(qKj, 1)}\\text{ кДж}$.`,
        ],
        xpReward: 25,
      };
    },
    (i) => {
      const m = randInt(2, 8);
      const lambdaKj = 336; // kJ/kg
      const qKj = m * lambdaKj;
      return {
        id: `gen_heat_melt_${i}_${Date.now()}`,
        prompt: `Какое количество теплоты (в кДж) потребуется для плавления $${m}\\text{ кг}$ льда при температуре $0^\\circ\\text{C}$ ($\\lambda = 336\\text{ кДж/кг}$)?`,
        acceptedAnswers: [String(qKj)],
        formatHint: 'Введите целое число (в кДж)',
        solutionSteps: [
          `$Q = \\lambda m = 336\\cdot ${m} = ${qKj}\\text{ кДж}$.`,
        ],
        xpReward: 20,
      };
    },
    (i) => {
      const p1 = randInt(100, 300);
      const t1 = randInt(200, 350);
      const mult = pick([2, 3]);
      const t2 = t1 * mult;
      const p2 = p1 * mult;
      return {
        id: `gen_heat_isochor_${i}_${Date.now()}`,
        prompt: `При неизменном объёме идеальный газ с давлением $${p1}\\text{ кПа}$ при температуре $${t1}\\text{ К}$ нагрели до $${t2}\\text{ К}$. Найдите новое давление газа (в кПа).`,
        acceptedAnswers: [String(p2)],
        formatHint: 'Введите целое число',
        solutionSteps: [
          `Для изохорного процесса $\\frac{p_1}{T_1} = \\frac{p_2}{T_2} \\implies p_2 = ${p1}\\cdot \\frac{${t2}}{${t1}} = ${p2}\\text{ кПа}$.`,
        ],
        xpReward: 25,
      };
    },
    (i) => {
      const q1 = randInt(4, 12) * 100;
      const eta = pick([20, 25, 30, 40, 50]);
      const work = (q1 * eta) / 100;
      return {
        id: `gen_heat_kpd_${i}_${Date.now()}`,
        prompt: `Тепловой двигатель с КПД $${eta}\\%$ получил от нагревателя $${q1}\\text{ Дж}$ теплоты. Какую полезную работу (в Дж) он совершил?`,
        acceptedAnswers: [String(work)],
        formatHint: 'Введите целое число',
        solutionSteps: [
          `$A = \\eta \\cdot Q_{\\text{н}} = ${eta / 100}\\cdot ${q1} = ${work}\\text{ Дж}$.`,
        ],
        xpReward: 25,
      };
    },
  ],

  // 17. Электростатика и постоянный ток
  phys_10_electricity: [
    (i) => {
      const r = pick([1, 1.5, 2]);
      const current = randInt(2, 6);
      const extR = randInt(3, 12) - (r === 1.5 ? 0.5 : 0);
      const emf = current * (extR + r);
      return {
        id: `gen_el_ohm_${i}_${Date.now()}`,
        prompt: `Источник с ЭДС $${emf}\\text{ В}$ и внутренним сопротивлением $${r}\\text{ Ом}$ замкнут на резистор $${extR}\\text{ Ом}$. Найдите силу тока в цепи (в А).`,
        diagram: 'dc_circuit',
        acceptedAnswers: [String(current)],
        formatHint: 'Введите число (в Амперах)',
        solutionSteps: [
          `$I = \\frac{\\mathcal{E}}{R + r} = \\frac{${emf}}{${extR} + ${r}} = ${current}\\text{ А}$.`,
        ],
        xpReward: 25,
      };
    },
    (i) => {
      const pairs: [number, number, number][] = [
        [6, 3, 2],
        [12, 4, 3],
        [10, 10, 5],
        [12, 6, 4],
        [20, 5, 4],
        [15, 10, 6],
      ];
      const [r1, r2, req] = pick(pairs);
      return {
        id: `gen_el_par_${i}_${Date.now()}`,
        prompt: `Два резистора сопротивлениями $${r1}\\text{ Ом}$ и $${r2}\\text{ Ом}$ соединены параллельно. Найдите общее сопротивление участка (в Ом).`,
        acceptedAnswers: [String(req)],
        formatHint: 'Введите целое число',
        solutionSteps: [
          `$R_{\\text{общ}} = \\frac{${r1}\\cdot ${r2}}{${r1} + ${r2}} = \\frac{${r1 * r2}}{${r1 + r2}} = ${req}\\text{ Ом}$.`,
        ],
        xpReward: 25,
      };
    },
    (i) => {
      const cur = randInt(2, 6);
      const r = randInt(3, 10);
      const p = cur * cur * r;
      return {
        id: `gen_el_pow_${i}_${Date.now()}`,
        prompt: `По резистору сопротивлением $${r}\\text{ Ом}$ течёт постоянный ток силой $${cur}\\text{ А}$. Какая тепловая мощность (в Вт) выделяется на резисторе?`,
        acceptedAnswers: [String(p)],
        formatHint: 'Введите целое число',
        solutionSteps: [
          `$P = I^2 R = ${cur * cur}\\cdot ${r} = ${p}\\text{ Вт}$.`,
        ],
        xpReward: 20,
      };
    },
  ],

  // 18. Оптика, колебания и квантовая физика
  phys_11_optics_quantum: [
    (i) => {
      const pairs: [number, number, number][] = [
        [20, 30, 60],
        [15, 30, 30],
        [10, 15, 30],
        [12, 20, 30],
        [15, 20, 60],
      ];
      const [F, d, f] = pick(pairs);
      return {
        id: `gen_opt_lens_${i}_${Date.now()}`,
        prompt: `Предмет расположен на расстоянии $${d}\\text{ см}$ от собирающей линзы с фокусным расстоянием $${F}\\text{ см}$. На каком расстоянии от линзы (в см) получится изображение?`,
        diagram: 'convex_lens',
        acceptedAnswers: [String(f)],
        formatHint: 'Введите целое число (в см)',
        solutionSteps: [
          `$\\frac{1}{f} = \\frac{1}{${F}} - \\frac{1}{${d}} = \\frac{1}{${f}} \\implies f = ${f}\\text{ см}$.`,
        ],
        xpReward: 30,
      };
    },
    (i) => {
      const t = pick([0.01, 0.02, 0.04, 0.05]);
      const freq = Math.round(1 / t);
      return {
        id: `gen_opt_freq_${i}_${Date.now()}`,
        prompt: `Период колебаний в контуре равен $${t}\\text{ с}$. Найдите частоту колебаний (в Гц).`,
        acceptedAnswers: [String(freq)],
        formatHint: 'Введите целое число (в Гц)',
        solutionSteps: [
          `$\\nu = \\frac{1}{T} = \\frac{1}{${t}} = ${freq}\\text{ Гц}$.`,
        ],
        xpReward: 20,
      };
    },
    (i) => {
      const awyh = Number((randInt(15, 32) / 10).toFixed(1));
      const ek = Number((randInt(10, 35) / 10).toFixed(1));
      const ePhoton = Number((awyh + ek).toFixed(1));
      return {
        id: `gen_quant_photo_${i}_${Date.now()}`,
        prompt: `Энергия падающего фотона равна $${ePhoton}\\text{ эВ}$, а работа выхода электрона из металла составляет $${awyh}\\text{ эВ}$. Найдите максимальную кинетическую энергию фотоэлектронов (в эВ).`,
        acceptedAnswers: decAnswers(ek, 1),
        formatHint: 'Введите десятичную дробь',
        solutionSteps: [
          `По уравнению Эйнштейна $E_{k,\\max} = h\\nu - A_{\\text{вых}} = ${ePhoton} - ${awyh} = ${fmtDec(ek, 1)}\\text{ эВ}$.`,
        ],
        xpReward: 25,
      };
    },
  ],
};

export function generatePracticeSetForTopic(
  topicId: string,
  count = 20,
  stableBatchKey?: string
): PracticeQuestion[] {
  const templates = TOPIC_TEMPLATES[topicId] || TOPIC_TEMPLATES.alg_8_vieta;
  const batch =
    stableBatchKey ||
    `r${Date.now().toString(36).slice(-4)}${Math.random().toString(36).slice(2, 5)}`;
  const out: PracticeQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const tpl = templates[i % templates.length];
    const q = tpl(i + 1);
    q.id = `${topicId}_${batch}_${i + 1}`;
    out.push(q);
  }
  return out;
}

// =====================================================================
// 2. PARAMETRIC BLITZ MATCH GENERATOR + 1% OLYMPIAD CHANCE
// =====================================================================

type BlitzBuilder = () => BlitzQuestion;

const BLITZ_MATH_BUILDERS: BlitzBuilder[] = [
  () => {
    const r1 = randInt(2, 9);
    const r2 = randInt(2, 11);
    const p = r1 + r2;
    const q = r1 * r2;
    const { options, correctIndex } = makeBlitzOptions(String(p), [
      String(-p),
      String(q),
      String(Math.abs(r1 - r2)),
    ]);
    return {
      id: `bzm_v_${Date.now()}_${Math.random()}`,
      category: 'math',
      subjectLabel: 'Алгебра · 8 кл.',
      grade: '8',
      difficulty: 1,
      prompt: `Чему равна сумма корней уравнения $x^2 - ${p}x + ${q} = 0$?`,
      options,
      correctIndex,
      explanation: `По теореме Виета $x_1 + x_2 = ${p}$ ($D = ${(r1 - r2) ** 2} \\ge 0$).`,
    };
  },
  () => {
    const base = pick([2, 3, 5]);
    const exp = randInt(2, 4);
    const f = randInt(2, 7);
    const num = Math.pow(base, exp) * f;
    const { options, correctIndex } = makeBlitzOptions(String(exp), [
      String(exp + 1),
      String(Math.pow(base, exp)),
      String(f),
    ]);
    return {
      id: `bzm_log_${Date.now()}_${Math.random()}`,
      category: 'math',
      subjectLabel: 'Алгебра · 10 кл.',
      grade: '10',
      difficulty: 2,
      prompt: `Вычислите $\\log_{${base}} ${num} - \\log_{${base}} ${f}$.`,
      options,
      correctIndex,
      explanation: `$\\log_{${base}}(${num}/${f}) = \\log_{${base}} ${Math.pow(base, exp)} = ${exp}$.`,
    };
  },
  () => {
    const k = pick([4, 8, 12, 16]);
    const ans = k / 4;
    const { options, correctIndex } = makeBlitzOptions(String(ans), [
      String(k / 2),
      String(k),
      String(ans + 1),
    ]);
    return {
      id: `bzm_tr_${Date.now()}_${Math.random()}`,
      category: 'math',
      subjectLabel: 'Алгебра · 10 кл.',
      grade: '10',
      difficulty: 2,
      prompt: `Чему равно значение $${k}\\sin 15^\\circ \\cos 15^\\circ$?`,
      options,
      correctIndex,
      explanation: `$${k}\\sin 15^\\circ \\cos 15^\\circ = ${k / 2}\\sin 30^\\circ = ${ans}$.`,
    };
  },
  () => {
    const a = randInt(2, 5);
    const b = randInt(1, 7);
    const x0 = randInt(2, 4);
    const ans = 3 * a * x0 * x0 - b;
    const { options, correctIndex } = makeBlitzOptions(String(ans), [
      String(ans + 4),
      String(a * x0 * x0 * x0 - b * x0),
      String(3 * a * x0 - b),
    ]);
    return {
      id: `bzm_dr_${Date.now()}_${Math.random()}`,
      category: 'math',
      subjectLabel: 'Алгебра · 11 кл.',
      grade: '11',
      difficulty: 2,
      prompt: `Найдите значение производной $f(x) = ${a}x^3 - ${b}x$ при $x = ${x0}$.`,
      options,
      correctIndex,
      explanation: `$f'(x) = ${3 * a}x^2 - ${b}$, откуда $f'(${x0}) = ${ans}$.`,
    };
  },
  () => {
    const triples: [number, number, number][] = [
      [6, 8, 10],
      [10, 24, 26],
      [12, 16, 20],
      [16, 30, 34],
    ];
    const [a, b, c] = pick(triples);
    const r = c / 2;
    const { options, correctIndex } = makeBlitzOptions(String(r), [
      String(c),
      String((a + b) / 2),
      String(r + 2),
    ]);
    return {
      id: `bzm_gr_${Date.now()}_${Math.random()}`,
      category: 'math',
      subjectLabel: 'Геометрия · 8 кл.',
      grade: '8',
      difficulty: 1,
      prompt: `Катеты прямоугольного треугольника равны $${a}$ и $${b}$. Найдите радиус описанной окружности.`,
      options,
      correctIndex,
      explanation: `Гипотенуза равна $${c}$, радиус описанной окружности равен половине гипотенузы: $R = ${r}$.`,
    };
  },
  () => {
    const ins = randInt(22, 74);
    const cent = ins * 2;
    const { options, correctIndex } = makeBlitzOptions(`${cent}°`, [
      `${ins}°`,
      `${Math.round(ins / 2)}°`,
      `${180 - cent}°`,
    ]);
    return {
      id: `bzm_circ_${Date.now()}_${Math.random()}`,
      category: 'math',
      subjectLabel: 'Геометрия · 9 кл.',
      grade: '9',
      difficulty: 1,
      prompt: `Вписанный угол равен $${ins}^\\circ$. Чему равен центральный угол, опирающийся на ту же дугу?`,
      options,
      correctIndex,
      explanation: `Центральный угол вдвое больше вписанного: $2 \\cdot ${ins}^\\circ = ${cent}^\\circ$.`,
    };
  },
  () => {
    const k = randInt(2, 4);
    const vRatio = k * k * k;
    const { options, correctIndex } = makeBlitzOptions(`в ${vRatio} раз`, [
      `в ${k * k} раз`,
      `в ${k} раз`,
      `в ${k * 3} раз`,
    ]);
    return {
      id: `bzm_st_${Date.now()}_${Math.random()}`,
      category: 'math',
      subjectLabel: 'Геометрия · 11 кл.',
      grade: '11',
      difficulty: 2,
      prompt: `Все линейные размеры конуса увеличили в $${k}$ раза. Во сколько раз увеличился его объём?`,
      options,
      correctIndex,
      explanation: `Объём пропорционален кубу коэффициента подобия: $${k}^3 = ${vRatio}$.`,
    };
  },
  () => {
    const a1 = randInt(2, 10);
    const d = randInt(3, 8);
    const n = randInt(5, 9);
    const an = a1 + (n - 1) * d;
    const { options, correctIndex } = makeBlitzOptions(String(an), [
      String(an + d),
      String(an - d),
      String(a1 + n * d),
    ]);
    return {
      id: `bzm_prg_${Date.now()}_${Math.random()}`,
      category: 'math',
      subjectLabel: 'Алгебра · 9 кл.',
      grade: '9',
      difficulty: 1,
      prompt: `В арифметической прогрессии $a_1 = ${a1}$, $d = ${d}$. Найдите $a_{${n}}$.`,
      options,
      correctIndex,
      explanation: `$a_{${n}} = ${a1} + ${n - 1}\\cdot ${d} = ${an}$.`,
    };
  },
  () => {
    const a = randInt(-4, -1);
    const b = randInt(2, 7);
    const cnt = b - a + 1;
    const { options, correctIndex } = makeBlitzOptions(String(cnt), [
      String(cnt - 2),
      String(b - a),
      String(cnt + 2),
    ]);
    return {
      id: `bzm_ineq_${Date.now()}_${Math.random()}`,
      category: 'math',
      subjectLabel: 'Алгебра · 9 кл.',
      grade: '9',
      difficulty: 2,
      prompt: `Сколько целых решений имеет неравенство $(x + ${Math.abs(a)})(x - ${b}) \\le 0$?`,
      options,
      correctIndex,
      explanation: `Отрезок $[${a}; ${b}]$ содержит $${b} - (${a}) + 1 = ${cnt}$ целых чисел.`,
    };
  },
  () => {
    const x1 = randInt(-3, 5);
    const y1 = randInt(-3, 5);
    const x2 = randInt(-3, 5);
    const y2 = randInt(-3, 5);
    const dot = x1 * x2 + y1 * y2;
    const { options, correctIndex } = makeBlitzOptions(String(dot), [
      String(dot + 3),
      String(x1 * y2 - x2 * y1),
      String(dot - 2),
    ]);
    return {
      id: `bzm_vec_${Date.now()}_${Math.random()}`,
      category: 'math',
      subjectLabel: 'Геометрия · 10 кл.',
      grade: '10',
      difficulty: 1,
      prompt: `Найдите скалярное произведение векторов $\\vec{a}(${x1}; ${y1})$ и $\\vec{b}(${x2}; ${y2})$.`,
      options,
      correctIndex,
      explanation: `$\\vec{a}\\cdot\\vec{b} = ${x1}\\cdot(${x2}) + ${y1}\\cdot(${y2}) = ${dot}$.`,
    };
  },
];

const BLITZ_PHYSICS_BUILDERS: BlitzBuilder[] = [
  () => {
    const t = randInt(2, 5);
    const h = 5 * t * t;
    const { options, correctIndex } = makeBlitzOptions(`${t} с`, [
      `${t * 2} с`,
      `${t + 1} с`,
      `${Math.max(1, t - 1)} с`,
    ]);
    return {
      id: `bzp_fall_${Date.now()}_${Math.random()}`,
      category: 'physics',
      subjectLabel: 'Кинематика · 9 кл.',
      grade: '9',
      difficulty: 1,
      prompt: `Тело падает с высоты $${h}\\text{ м}$ без начальной скорости ($g = 10\\text{ м/с}^2$). Сколько времени длится падение?`,
      options,
      correctIndex,
      explanation: `$t = \\sqrt{2h/g} = \\sqrt{${2 * h}/10} = ${t}\\text{ с}$.`,
    };
  },
  () => {
    const a = randInt(2, 6);
    const t = randInt(3, 8);
    const s = (a * t * t) / 2;
    const { options, correctIndex } = makeBlitzOptions(`${s} м`, [
      `${a * t} м`,
      `${a * t * t} м`,
      `${s + 10} м`,
    ]);
    return {
      id: `bzp_kin_${Date.now()}_${Math.random()}`,
      category: 'physics',
      subjectLabel: 'Кинематика · 9 кл.',
      grade: '9',
      difficulty: 1,
      prompt: `Тело из покоя разгоняется с ускорением $${a}\\text{ м/с}^2$. Какой путь оно пройдёт за $${t}\\text{ с}$?`,
      options,
      correctIndex,
      explanation: `$s = \\frac{at^2}{2} = \\frac{${a}\\cdot ${t * t}}{2} = ${s}\\text{ м}$.`,
    };
  },
  () => {
    const m = randInt(2, 8);
    const mu = pick([0.2, 0.25, 0.5]);
    const f = Number((mu * m * 10).toFixed(1));
    const { options, correctIndex } = makeBlitzOptions(`${f} Н`, [
      `${m * 10} Н`,
      `${Number((f * 2).toFixed(1))} Н`,
      `${Number((f / 2).toFixed(1))} Н`,
    ]);
    return {
      id: `bzp_dyn_${Date.now()}_${Math.random()}`,
      category: 'physics',
      subjectLabel: 'Динамика · 10 кл.',
      grade: '10',
      difficulty: 2,
      prompt: `Брусок массой $${m}\\text{ кг}$ скользит по столу с коэффициентом трения $${mu}$ ($g = 10\\text{ м/с}^2$). Чему равна сила трения?`,
      options,
      correctIndex,
      explanation: `$F_{\\text{тр}} = \\mu mg = ${mu}\\cdot ${m}\\cdot 10 = ${f}\\text{ Н}$.`,
    };
  },
  () => {
    const m = randInt(2, 6);
    const v = randInt(4, 10);
    const ek = (m * v * v) / 2;
    const { options, correctIndex } = makeBlitzOptions(`${ek} Дж`, [
      `${m * v} Дж`,
      `${m * v * v} Дж`,
      `${ek + 12} Дж`,
    ]);
    return {
      id: `bzp_ek_${Date.now()}_${Math.random()}`,
      category: 'physics',
      subjectLabel: 'Законы сохранения · 10 кл.',
      grade: '10',
      difficulty: 1,
      prompt: `Тело массой $${m}\\text{ кг}$ движется со скоростью $${v}\\text{ м/с}$. Чему равна его кинетическая энергия?`,
      options,
      correctIndex,
      explanation: `$E_k = \\frac{mv^2}{2} = ${ek}\\text{ Дж}$.`,
    };
  },
  () => {
    const m = randInt(1, 5);
    const dt = pick([10, 20, 30]);
    const q = Math.round((4200 * m * dt) / 1000);
    const { options, correctIndex } = makeBlitzOptions(`${q} кДж`, [
      `${q * 2} кДж`,
      `${Math.round(q / 2)} кДж`,
      `${m * dt} кДж`,
    ]);
    return {
      id: `bzp_heat_${Date.now()}_${Math.random()}`,
      category: 'physics',
      subjectLabel: 'Теплота · 8 кл.',
      grade: '8',
      difficulty: 2,
      prompt: `Сколько теплоты нужно для нагрева $${m}\\text{ кг}$ воды на $${dt}^\\circ\\text{C}$ ($c = 4200\\text{ Дж/(кг}\\cdot\\text{К)}$)?`,
      options,
      correctIndex,
      explanation: `$Q = cm\\Delta t = 4200\\cdot ${m}\\cdot ${dt} = ${q}\\text{ кДж}$.`,
    };
  },
  () => {
    const r = randInt(3, 12) * 2;
    const half = r / 2;
    const { options, correctIndex } = makeBlitzOptions(`${half} Ом`, [
      `${r * 2} Ом`,
      `${r} Ом`,
      `${half + 2} Ом`,
    ]);
    return {
      id: `bzp_dc_${Date.now()}_${Math.random()}`,
      category: 'physics',
      subjectLabel: 'Постоянный ток · 10 кл.',
      grade: '10',
      difficulty: 1,
      prompt: `Два одинаковых резистора по $${r}\\text{ Ом}$ соединили параллельно. Чему равно их общее сопротивление?`,
      options,
      correctIndex,
      explanation: `При параллельном соединении двух одинаковых резисторов $R_{\\text{общ}} = ${r} / 2 = ${half}\\text{ Ом}$.`,
    };
  },
  () => {
    const cur = randInt(2, 5);
    const rExt = randInt(3, 8);
    const rInt = randInt(1, 2);
    const emf = cur * (rExt + rInt);
    const { options, correctIndex } = makeBlitzOptions(`${cur} А`, [
      `${Number((emf / rExt).toFixed(1))} А`,
      `${cur + 1} А`,
      `${cur * 2} А`,
    ]);
    return {
      id: `bzp_emf_${Date.now()}_${Math.random()}`,
      category: 'physics',
      subjectLabel: 'Постоянный ток · 10 кл.',
      grade: '10',
      difficulty: 2,
      prompt: `Источник с ЭДС $${emf}\\text{ В}$ и внутренним сопротивлением $${rInt}\\text{ Ом}$ замкнут на резистор $${rExt}\\text{ Ом}$. Найдите силу тока.`,
      options,
      correctIndex,
      explanation: `$I = \\frac{\\mathcal{E}}{R + r} = \\frac{${emf}}{${rExt + rInt}} = ${cur}\\text{ А}$.`,
    };
  },
  () => {
    const dOpt = pick([2, 4, 5, 10]);
    const f = Number((1 / dOpt).toFixed(2));
    const { options, correctIndex } = makeBlitzOptions(`${f} м`, [
      `${dOpt} м`,
      `${Number((f * 2).toFixed(2))} м`,
      `${Number((f / 2).toFixed(2))} м`,
    ]);
    return {
      id: `bzp_opt_${Date.now()}_${Math.random()}`,
      category: 'physics',
      subjectLabel: 'Оптика · 11 кл.',
      grade: '11',
      difficulty: 2,
      prompt: `Оптическая сила линзы $D = ${dOpt}\\text{ дптр}$. Найдите её фокусное расстояние.`,
      options,
      correctIndex,
      explanation: `$F = 1 / D = 1 / ${dOpt} = ${f}\\text{ м}$.`,
    };
  },
  () => {
    const awyh = Number((randInt(15, 28) / 10).toFixed(1));
    const ek = Number((randInt(11, 32) / 10).toFixed(1));
    const ePh = Number((awyh + ek).toFixed(1));
    const { options, correctIndex } = makeBlitzOptions(`${ek} эВ`, [
      `${Number((ePh + awyh).toFixed(1))} эВ`,
      `${awyh} эВ`,
      `${Number((ek + 1).toFixed(1))} эВ`,
    ]);
    return {
      id: `bzp_quant_${Date.now()}_${Math.random()}`,
      category: 'physics',
      subjectLabel: 'Квантовая физика · 11 кл.',
      grade: '11',
      difficulty: 3,
      prompt: `Энергия фотона $${ePh}\\text{ эВ}$, работа выхода электрона $${awyh}\\text{ эВ}$. Найдите $E_{k,\\max}$.`,
      options,
      correctIndex,
      explanation: `По уравнению Эйнштейна $E_{k,\\max} = ${ePh} - ${awyh} = ${ek}\\text{ эВ}$.`,
    };
  },
  () => {
    const r = randInt(2, 6);
    const v = r * randInt(2, 4);
    const ac = (v * v) / r;
    const { options, correctIndex } = makeBlitzOptions(`${ac} м/с²`, [
      `${Math.round(v / r)} м/с²`,
      `${v * r} м/с²`,
      `${ac + 4} м/с²`,
    ]);
    return {
      id: `bzp_circ_${Date.now()}_${Math.random()}`,
      category: 'physics',
      subjectLabel: 'Движение по окружности · 9 кл.',
      grade: '9',
      difficulty: 2,
      prompt: `Точка движется по окружности радиусом $${r}\\text{ м}$ со скоростью $${v}\\text{ м/с}$. Найдите центростремительное ускорение.`,
      options,
      correctIndex,
      explanation: `$a_c = \\frac{v^2}{R} = \\frac{${v * v}}{${r}} = ${ac}\\text{ м/с}^2$.`,
    };
  },
  () => {
    const q1 = randInt(2, 6) * 100;
    const eta = pick([20, 25, 40, 50]);
    const work = (q1 * eta) / 100;
    const { options, correctIndex } = makeBlitzOptions(`${work} Дж`, [
      `${q1 - work} Дж`,
      `${work * 2} Дж`,
      `${Math.round(work / 2)} Дж`,
    ]);
    return {
      id: `bzp_kpd_${Date.now()}_${Math.random()}`,
      category: 'physics',
      subjectLabel: 'Термодинамика · 10 кл.',
      grade: '10',
      difficulty: 2,
      prompt: `Тепловая машина с КПД $${eta}\\%$ получила от нагревателя $${q1}\\text{ Дж}$. Какую работу она совершила?`,
      options,
      correctIndex,
      explanation: `$A = \\eta Q_{\\text{н}} = ${eta / 100}\\cdot ${q1} = ${work}\\text{ Дж}$.`,
    };
  },
];

// Rare Olympiad Builders (~1% in Blitz)
const OLYMPIAD_BLITZ_BUILDERS: BlitzBuilder[] = [
  () => {
    const k = randInt(60, 99) * 3;
    const { options, correctIndex } = makeBlitzOptions('2', ['1', '0', '-2']);
    return {
      id: `bz_olymp_x3_${Date.now()}_${Math.random()}`,
      category: 'math',
      subjectLabel: 'Олимпиадная алгебра',
      grade: '10–11',
      difficulty: 3,
      isOlympiad: true,
      prompt: `Число $x$ удовлетворяет равенству $x + \\frac{1}{x} = -1$. Найдите значение $x^{${k}} + \\frac{1}{x^{${k}}}$.`,
      options,
      correctIndex,
      explanation: `Из $x^2 + x + 1 = 0$ следует $x^3 = 1$. Так как показатель $${k}$ делится на $3$, $x^{${k}} = 1$, и сумма равна $1 + 1 = 2$.`,
    };
  },
  () => {
    const n = randInt(5, 9);
    const ans = n * n;
    const { options, correctIndex } = makeBlitzOptions(String(ans), [
      String(n * (n + 1)),
      String(2 * n),
      String(ans - 1),
    ]);
    return {
      id: `bz_olymp_sum_${Date.now()}_${Math.random()}`,
      category: 'math',
      subjectLabel: 'Олимпиадная математика',
      grade: '9–11',
      difficulty: 3,
      isOlympiad: true,
      prompt: `Чему равна сумма первых $${n}$ нечётных натуральных чисел $1 + 3 + 5 + \\dots + ${2 * n - 1}$?`,
      options,
      correctIndex,
      explanation: `Сумма первых $n$ нечётных чисел всегда равна $n^2 = ${n}^2 = ${ans}$.`,
    };
  },
  () => {
    const v1 = pick([40, 60]);
    const v2 = pick([60, 120]);
    const avg = Number(((2 * v1 * v2) / (v1 + v2)).toFixed(1));
    const { options, correctIndex } = makeBlitzOptions(`${avg} км/ч`, [
      `${(v1 + v2) / 2} км/ч`,
      `${Math.round(avg - 6)} км/ч`,
      `${Math.round(avg + 8)} км/ч`,
    ]);
    return {
      id: `bz_olymp_avgv_${Date.now()}_${Math.random()}`,
      category: 'physics',
      subjectLabel: 'Олимпиадная кинематика',
      grade: '9–11',
      difficulty: 3,
      isOlympiad: true,
      prompt: `Первую половину пути поезд шёл со скоростью $${v1}\\text{ км/ч}$, а вторую — со скоростью $${v2}\\text{ км/ч}$. Найдите среднюю путевую скорость.`,
      options,
      correctIndex,
      explanation: `Средняя скорость равна среднему гармоническому: $v_{\\text{ср}} = \\frac{2 v_1 v_2}{v_1 + v_2} = ${avg}\\text{ км/ч}$.`,
    };
  },
  () => {
    const r = pick([4, 6, 8, 12]);
    // 3 identical resistors R in delta/triangle: R_AB = (2R * R) / (3R) = 2R/3 -> pick R divisible by 3 or 2R/3 clean
    const rClean = pick([3, 6, 9, 12]);
    const rab = (2 * rClean) / 3;
    const { options, correctIndex } = makeBlitzOptions(`${rab} Ом`, [
      `${rClean} Ом`,
      `${rClean * 3} Ом`,
      `${rClean / 3} Ом`,
    ]);
    void r;
    return {
      id: `bz_olymp_tri_${Date.now()}_${Math.random()}`,
      category: 'physics',
      subjectLabel: 'Олимпиадный постоянный ток',
      grade: '10–11',
      difficulty: 3,
      isOlympiad: true,
      prompt: `Три одинаковых резистора сопротивлением $${rClean}\\text{ Ом}$ каждый соединили в замкнутый треугольник. Найдите сопротивление между двумя его вершинами.`,
      options,
      correctIndex,
      explanation: `Между двумя вершинами параллельно соединены один резистор $R$ и ветвь из двух последовательных ($2R$): $R_{AB} = \\frac{R \\cdot 2R}{3R} = \\frac{2}{3}R = ${rab}\\text{ Ом}$.`,
    };
  },
];

export function generateBlitzMatchSet(
  category: EloCategory,
  count = 10
): BlitzQuestion[] {
  const out: BlitzQuestion[] = [];
  for (let i = 0; i < count; i++) {
    // 1% chance per Blitz question (~1 in 100 Blitz tasks!) for an Olympiad task
    const isOlympiadRoll = Math.random() < 0.01;
    if (isOlympiadRoll) {
      const olympPool =
        category === 'general'
          ? OLYMPIAD_BLITZ_BUILDERS
          : OLYMPIAD_BLITZ_BUILDERS.filter((b) => b().category === category);
      const picked = olympPool.length > 0 ? pick(olympPool)() : pick(OLYMPIAD_BLITZ_BUILDERS)();
      out.push(picked);
      continue;
    }

    const useMath =
      category === 'math'
        ? true
        : category === 'physics'
          ? false
          : i % 2 === 0;
    const builder = useMath
      ? pick(BLITZ_MATH_BUILDERS)
      : pick(BLITZ_PHYSICS_BUILDERS);
    out.push(builder());
  }
  return out;
}

// =====================================================================
// 3. PARAMETRIC FULL MATCH GENERATOR (~14% OLYMPIAD CHANCE)
// =====================================================================

type FullBuilder = () => FullProblem;

const FULL_MATH_BUILDERS: FullBuilder[] = [
  () => {
    const r1 = randInt(2, 6);
    const r2 = randInt(r1 + 1, 9);
    const p = r1 + r2;
    const q = r1 * r2;
    const num = r1 * r1 + r2 * r2;
    const g = gcd(num, q);
    const nS = num / g;
    const dS = q / g;
    const accepted = dS === 1 ? [String(nS)] : [`${nS}/${dS}`];
    return {
      id: `fmm_v_${Date.now()}_${Math.random()}`,
      category: 'math',
      subjectLabel: 'Алгебра · 10 кл.',
      grade: '10',
      difficulty: 2,
      timeLimitSec: 480,
      title: 'Симметрическая система с корнями трёхчлена',
      prompt: `Числа $x_1$ и $x_2$ — корни уравнения $x^2 - ${p}x + ${q} = 0$. Найдите точное значение $\\frac{x_1}{x_2} + \\frac{x_2}{x_1}$ в виде несократимой дроби (или целого числа).`,
      diagram: 'parabola_roots',
      acceptedAnswers: accepted,
      formatHint: dS === 1 ? 'Формат: целое число' : 'Формат: несократимая дробь a/b',
      solutionSummary: `$\\frac{x_1^2+x_2^2}{x_1 x_2} = \\frac{${p}^2 - 2\\cdot ${q}}{${q}} = ${accepted[0]}$.`,
    };
  },
  () => {
    const pairs: [number, number, number][] = [
      [9, 16, 12],
      [4, 9, 6],
      [4, 25, 10],
      [9, 25, 15],
    ];
    const [p, q, h] = pick(pairs);
    const area = ((p + q) * h) / 2;
    return {
      id: `fmm_geo_${Date.now()}_${Math.random()}`,
      category: 'math',
      subjectLabel: 'Геометрия · 9 кл.',
      grade: '9',
      difficulty: 2,
      timeLimitSec: 540,
      title: 'Площадь прямоугольного треугольника через проекции катетов',
      prompt: `В прямоугольном треугольнике высота к гипотенузе делит её на отрезки длиной $${p}$ и $${q}$. Найдите площадь этого треугольника.`,
      diagram: 'right_triangle_altitude',
      acceptedAnswers: [String(area)],
      formatHint: 'Формат: целое число',
      solutionSummary: `Гипотенуза $c = ${p + q}$, высота $h = \\sqrt{${p}\\cdot ${q}} = ${h}$. Площадь $S = \\frac{1}{2}\\cdot ${p + q}\\cdot ${h} = ${area}$.`,
    };
  },
  () => {
    // f(x) = x^3 - 3x^2 - 9x + C on [-2; 4]: local max at x=-1 is 5+C, f(4) = 16-36+C = -20+C
    const c = randInt(5, 20);
    const ans = 5 + c;
    return {
      id: `fmm_drv_${Date.now()}_${Math.random()}`,
      category: 'math',
      subjectLabel: 'Алгебра · 11 кл.',
      grade: '11',
      difficulty: 3,
      timeLimitSec: 660,
      title: 'Наибольшее значение кубической функции на отрезке',
      prompt: `Найдите наибольшее значение функции $f(x) = x^3 - 3x^2 - 9x + ${c}$ на отрезке $[-2; 4]$.`,
      acceptedAnswers: [String(ans)],
      formatHint: 'Формат: целое число',
      solutionSummary: `$f'(x) = 3x^2 - 6x - 9 = 0 \\implies x = -1, x = 3$. Наибольшее значение достигается в точке $x = -1$: $f(-1) = ${ans}$.`,
    };
  },
  () => {
    const triples: [number, number, number][] = [
      [3, 4, 5],
      [6, 8, 10],
      [5, 12, 13],
    ];
    const [halfSide, apoph, edge] = pick(triples);
    const side = halfSide * 2;
    const latArea = 2 * side * apoph;
    return {
      id: `fmm_pyr_${Date.now()}_${Math.random()}`,
      category: 'math',
      subjectLabel: 'Стереометрия · 11 кл.',
      grade: '11',
      difficulty: 3,
      timeLimitSec: 600,
      title: 'Площадь боковой поверхности правильной пирамиды',
      prompt: `В правильной четырёхугольной пирамиде $SABCD$ сторона основания равна $${side}$, а боковое ребро равно $${edge}$. Найдите площадь боковой поверхности пирамиды.`,
      diagram: 'pyramid_section',
      acceptedAnswers: [String(latArea)],
      formatHint: 'Формат: целое число',
      solutionSummary: `Апофема грани $\\sqrt{${edge}^2 - ${halfSide}^2} = ${apoph}$. Площадь четырёх граней равна $4\\cdot \\frac{1}{2}\\cdot ${side}\\cdot ${apoph} = ${latArea}$.`,
    };
  },
];

const FULL_PHYSICS_BUILDERS: FullBuilder[] = [
  () => {
    const vy = randInt(1, 4) * 10;
    const v0 = vy * 2;
    const h = (vy * vy) / 20;
    return {
      id: `fmp_proj_${Date.now()}_${Math.random()}`,
      category: 'physics',
      subjectLabel: 'Кинематика · 10 кл.',
      grade: '10',
      difficulty: 2,
      timeLimitSec: 540,
      title: 'Бросок тела под углом к горизонту',
      prompt: `Мяч брошен с поверхности земли со скоростью $${v0}\\text{ м/с}$ под углом $30^\\circ$ к горизонту ($g = 10\\text{ м/с}^2$). Найдите максимальную высоту подъёма (в метрах).`,
      diagram: 'projectile_motion',
      acceptedAnswers: [String(h)],
      formatHint: 'Формат: целое число (в метрах)',
      solutionSummary: `$v_{0y} = ${v0}\\sin 30^\\circ = ${vy}\\text{ м/с}$, $H = \\frac{v_{0y}^2}{2g} = ${h}\\text{ м}$.`,
    };
  },
  () => {
    const r1 = randInt(2, 5);
    const rParEach = randInt(2, 5) * 2;
    const rInt = 1;
    const rTotal = r1 + rParEach / 2 + rInt;
    const cur = randInt(2, 4);
    const emf = cur * rTotal;
    const powerR1 = cur * cur * r1;
    return {
      id: `fmp_dc_${Date.now()}_${Math.random()}`,
      category: 'physics',
      subjectLabel: 'Постоянный ток · 10 кл.',
      grade: '10',
      difficulty: 2,
      timeLimitSec: 600,
      title: 'Смешанное соединение резисторов и мощность тока',
      prompt: `Источник с ЭДС $${emf}\\text{ В}$ и внутренним сопротивлением $1\\text{ Ом}$ подключён к цепи из последовательного резистора $${r1}\\text{ Ом}$ и двух параллельных резисторов по $${rParEach}\\text{ Ом}$. Найдите мощность (в Вт), выделяемую на резисторе $${r1}\\text{ Ом}$.`,
      diagram: 'dc_circuit',
      acceptedAnswers: [String(powerR1)],
      formatHint: 'Формат: число (в Ваттах)',
      solutionSummary: `$R_{\\text{внеш}} = ${r1} + ${rParEach / 2} = ${r1 + rParEach / 2}\\text{ Ом}$, $I = ${emf}/${rTotal} = ${cur}\\text{ А}$, $P_1 = I^2 R_1 = ${powerR1}\\text{ Вт}$.`,
    };
  },
  () => {
    // Heat balance: water mass mW at tW, ice at 0°C melts completely and reaches tFinal
    // 4200 * mW * (tW - tFinal) = mIce * (336000 + 4200 * tFinal)
    // Choose mIce cleanly! Let tFinal = 10 -> 378000 = 4200 * 90. So mW*(tW - 10) = 90 * mIce
    const mIce = pick([0.5, 1, 1.5, 2]);
    const rhsFactor = 90 * mIce; // need mW * (tW - 10) = rhsFactor
    const mW = 3;
    const tW = 10 + rhsFactor / mW;
    return {
      id: `fmp_heat_${Date.now()}_${Math.random()}`,
      category: 'physics',
      subjectLabel: 'Термодинамика и теплота · 10 кл.',
      grade: '10',
      difficulty: 3,
      timeLimitSec: 720,
      title: 'Тепловой баланс при плавлении льда',
      prompt: `В калориметр налили $${mW}\\text{ кг}$ воды при температуре $${tW}^\\circ\\text{C}$ и опустили лёд при $0^\\circ\\text{C}$. После таяния всего льда установилась температура $10^\\circ\\text{C}$ ($c = 4200\\text{ Дж/(кг}\\cdot\\text{К)}$, $\\lambda = 336\\,000\\text{ Дж/кг}$). Найдите массу льда (в кг).`,
      diagram: 'heat_calorimetry',
      acceptedAnswers: decAnswers(mIce, 1),
      formatHint: 'Формат: число в кг (например, 1.5)',
      solutionSummary: `$c m_1 (${tW}-10) = m_{\\text{л}}(\\lambda + c\\cdot 10) \\implies m_{\\text{л}} = ${fmtDec(mIce, 1)}\\text{ кг}$.`,
    };
  },
  () => {
    const sets: [number, number, number, number][] = [
      [10, 15, 30, 2],
      [12, 16, 48, 3],
      [10, 12, 60, 5],
    ];
    const [F, d, f, mag] = pick(sets);
    const hObj = randInt(2, 6);
    const hImg = hObj * mag;
    return {
      id: `fmp_lens_${Date.now()}_${Math.random()}`,
      category: 'physics',
      subjectLabel: 'Оптика · 11 кл.',
      grade: '11',
      difficulty: 3,
      timeLimitSec: 540,
      title: 'Собирающая линза и линейное увеличение',
      prompt: `Предмет высотой $${hObj}\\text{ см}$ находится перед собирающей линзой на расстоянии $${d}\\text{ см}$. Фокусное расстояние линзы равно $${F}\\text{ см}$. Найдите высоту действительного изображения (в см).`,
      diagram: 'convex_lens',
      acceptedAnswers: [String(hImg)],
      formatHint: 'Формат: целое число (в см)',
      solutionSummary: `$f = ${f}\\text{ см}$, увеличение $\\Gamma = f/d = ${mag}$, высота изображения $H = ${hObj}\\cdot ${mag} = ${hImg}\\text{ см}$.`,
    };
  },
];

const OLYMPIAD_FULL_BUILDERS: FullBuilder[] = [
  () => {
    // Classic Olympiad algebra: if x + 1/x = k, find x^3 + 1/x^3 = k^3 - 3k
    const k = randInt(3, 6);
    const ans = k * k * k - 3 * k;
    return {
      id: `fmo_alg_${Date.now()}_${Math.random()}`,
      category: 'math',
      subjectLabel: 'Олимпиадная алгебра',
      grade: '9–11',
      difficulty: 3,
      timeLimitSec: 720,
      isOlympiad: true,
      title: 'Олимпиадная задача: степень суммы обратных величин',
      prompt: `Известно, что $x + \\frac{1}{x} = ${k}$. Найдите точное значение выражения $x^3 + \\frac{1}{x^3}$.`,
      acceptedAnswers: [String(ans)],
      formatHint: 'Формат: целое число',
      solutionSummary: `$(x + 1/x)^3 = x^3 + 1/x^3 + 3(x + 1/x) \\implies x^3 + 1/x^3 = ${k}^3 - 3\\cdot ${k} = ${ans}$.`,
    };
  },
  () => {
    // Olympiad kinematics: relative motion of dog/fly between two cyclists
    const v1 = randInt(10, 18);
    const v2 = randInt(12, 20);
    const dist = (v1 + v2) * randInt(2, 4);
    const vFly = randInt(25, 40);
    const time = dist / (v1 + v2);
    const flyDist = vFly * time;
    return {
      id: `fmo_fly_${Date.now()}_${Math.random()}`,
      category: 'physics',
      subjectLabel: 'Олимпиадная кинематика',
      grade: '9–11',
      difficulty: 3,
      timeLimitSec: 660,
      isOlympiad: true,
      title: 'Олимпиадная задача: полёт дрона между встречными поездами',
      prompt: `Два поезда выехали навстречу друг другу из городов на расстоянии $${dist}\\text{ км}$ со скоростями $${v1}\\text{ км/ч}$ и $${v2}\\text{ км/ч}$. Одновременно с первым поездом вылетел дрон со скоростью $${vFly}\\text{ км/ч}$, который бесконечно курсирует между поездами до их встречи. Какой общий путь (в км) пролетит дрон?`,
      acceptedAnswers: [String(flyDist)],
      formatHint: 'Формат: целое число (в км)',
      solutionSummary: `Время до встречи поездов $t = \\frac{${dist}}{${v1} + ${v2}} = ${time}\\text{ ч}$. Дрон летит всё это время: $S = ${vFly}\\cdot ${time} = ${flyDist}\\text{ км}$.`,
    };
  },
  () => {
    // Geometry Olympiad: radius of inscribed circle in right triangle r = (a + b - c)/2
    const triples: [number, number, number][] = [
      [5, 12, 13],
      [8, 15, 17],
      [7, 24, 25],
      [9, 40, 41],
    ];
    const [a, b, c] = pick(triples);
    const mult = randInt(1, 3);
    const aa = a * mult;
    const bb = b * mult;
    const cc = c * mult;
    const r = (aa + bb - cc) / 2;
    return {
      id: `fmo_incirc_${Date.now()}_${Math.random()}`,
      category: 'math',
      subjectLabel: 'Олимпиадная геометрия',
      grade: '8–10',
      difficulty: 3,
      timeLimitSec: 600,
      isOlympiad: true,
      title: 'Олимпиадная задача: вписанная окружность и гипотенуза',
      prompt: `В прямоугольном треугольнике катеты равны $${aa}$ и $${bb}$. Найдите радиус вписанной в него окружности.`,
      diagram: 'right_triangle_altitude',
      acceptedAnswers: [String(r)],
      formatHint: 'Формат: целое число',
      solutionSummary: `Гипотенуза $c = \\sqrt{${aa}^2 + ${bb}^2} = ${cc}$. По формуле $r = \\frac{a + b - c}{2} = \\frac{${aa} + ${bb} - ${cc}}{2} = ${r}$.`,
    };
  },
  () => {
    // Physics Olympiad: Wheatstone bridge or symmetric cube/triangle network
    const r = pick([6, 12, 18, 24]);
    // 12 resistors of resistance R forming a wire cube: R_diag = 5R/6
    const ans = (5 * r) / 6;
    return {
      id: `fmo_cube_${Date.now()}_${Math.random()}`,
      category: 'physics',
      subjectLabel: 'Олимпиадный постоянный ток',
      grade: '10–11',
      difficulty: 3,
      timeLimitSec: 780,
      isOlympiad: true,
      title: 'Олимпиадная задача: сопротивление проволочного куба',
      prompt: `Из $12$ одинаковых резисторов сопротивлением $${r}\\text{ Ом}$ каждый спаян проволочный куб. Найдите эквивалентное сопротивление (в Ом) между двумя противоположными по главной диагонали вершинами куба.`,
      diagram: 'dc_circuit',
      acceptedAnswers: [String(ans)],
      formatHint: 'Формат: целое число (в Омах)',
      solutionSummary: `По симметрии токи делятся на 3 ветви, затем на 6 и снова на 3: $R_{\\text{диаг}} = \\frac{R}{3} + \\frac{R}{6} + \\frac{R}{3} = \\frac{5}{6}R = ${ans}\\text{ Ом}$.`,
    };
  },
];

export function generateFullMatchSet(
  category: EloCategory,
  count = 3
): FullProblem[] {
  const out: FullProblem[] = [];
  for (let i = 0; i < count; i++) {
    // ~14% chance per task in Full Match (noticeably more frequent than Blitz's 1%, without cluttering)
    if (Math.random() < 0.14) {
      const olympPool =
        category === 'general'
          ? OLYMPIAD_FULL_BUILDERS
          : OLYMPIAD_FULL_BUILDERS.filter((b) => b().category === category);
      const picked = olympPool.length > 0 ? pick(olympPool)() : pick(OLYMPIAD_FULL_BUILDERS)();
      out.push(picked);
      continue;
    }

    const useMath =
      category === 'math'
        ? true
        : category === 'physics'
          ? false
          : i % 2 === 0;
    const builder = useMath
      ? pick(FULL_MATH_BUILDERS)
      : pick(FULL_PHYSICS_BUILDERS);
    out.push(builder());
  }
  return out;
}
