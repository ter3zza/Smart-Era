import { PracticeQuestion } from '../types/smartEra';
import { decAnswers, fmtDec, pick, PracticeTemplate, randInt } from './genHelpers';

function hbQ(
  idPrefix: string,
  seq: number,
  isOlympiad: boolean,
  prompt: string,
  acceptedAnswers: string[],
  formatHint: string,
  solutionSteps: string[]
): PracticeQuestion {
  return {
    id: `${idPrefix}_${seq}_${Date.now()}`,
    isOlympiad,
    prompt,
    acceptedAnswers,
    formatHint,
    solutionSteps,
    xpReward: isOlympiad ? 45 : 25,
  };
}

export const HIMBIO_TEMPLATES: Record<string, PracticeTemplate[]> = {
  // ================= CHEMISTRY GRADE 8 (1 std + 3 Olympiad) =================
  chem_8_std_moles: [
    (i) => {
      const mol = randInt(2, 8);
      const substance = pick([
        { name: '\\text{H}_2\\text{O}', m: 18 },
        { name: '\\text{CO}_2', m: 44 },
        { name: '\\text{CaCO}_3', m: 100 },
        { name: '\\text{NaOH}', m: 40 },
      ]);
      const mass = mol * substance.m;
      return hbQ(
        'ch8_mol',
        i,
        false,
        `Найдите массу (в граммах) $${mol}\\text{ моль}$ вещества $${substance.name}$ ($M = ${substance.m}\\text{ г/моль}$).`,
        [String(mass)],
        'Введите целое число (в граммах)',
        [
          `$m = \\nu \\cdot M = ${mol} \\cdot ${substance.m} = ${mass}\\text{ г}$.`,
        ]
      );
    },
    (i) => {
      const nMol = pick([0.5, 1, 1.5, 2, 2.5, 3]);
      const vol = Number((nMol * 22.4).toFixed(1));
      return hbQ(
        'ch8_vol',
        i,
        false,
        `Какой объём (в литрах) при н.у. займут $${nMol}\\text{ моль}$ газообразного азота ($V_m = 22{,}4\\text{ л/моль}$)?`,
        decAnswers(vol, 1),
        'Введите число (в литрах)',
        [
          `$V = \\nu \\cdot V_m = ${nMol} \\cdot 22{,}4 = ${fmtDec(vol, 1)}\\text{ л}$.`,
        ]
      );
    },
  ],
  chem_8_ol_stoich: [
    (i) => {
      // Fe + CuSO4 -> FeSO4 + Cu (delta M = +8 g/mol of reacted CuSO4)
      const k = randInt(1, 5);
      const nFe = k * 0.25;
      const mCu = Number((nFe * 64).toFixed(1));
      return hbQ(
        'ch8ol_lim',
        i,
        true,
        `К раствору, содержащему $${nFe}\\text{ моль}$ $\\text{CuSO}_4$, добавили $${k * 28}\\text{ г}$ порошка железа ($M(\\text{Fe}) = 56\\text{ г/моль}$, $M(\\text{Cu}) = 64\\text{ г/моль}$). Найдите массу выделившейся меди (в г), учитывая избыток реагента.`,
        decAnswers(mCu, 1),
        'Введите число (в граммах)',
        [
          `Количество железа $\\nu(\\text{Fe}) = \\frac{${k * 28}}{56} = ${0.5 * k}\\text{ моль} > \\nu(\\text{CuSO}_4) = ${nFe}\\text{ моль}$ (железо в избытке).`,
          `По недостатку $\\text{CuSO}_4$: $\\nu(\\text{Cu}) = ${nFe}\\text{ моль}$, $m(\\text{Cu}) = ${nFe}\\cdot 64 = ${fmtDec(mCu, 1)}\\text{ г}$.`,
        ]
      );
    },
    (i) => {
      // Gas density relative to H2 -> M = 2 * D_H2
      const dH2 = randInt(12, 32);
      const molar = dH2 * 2;
      return hbQ(
        'ch8ol_dens',
        i,
        true,
        `Относительная плотность неизвестного газа по водороду равна $${dH2}$. Найдите молярную массу этого газа (в г/моль).`,
        [String(molar)],
        'Введите целое число (г/моль)',
        [
          `$M(\\text{газа}) = D_{\\text{H}_2} \\cdot M(\\text{H}_2) = ${dH2} \\cdot 2 = ${molar}\\text{ г/моль}$.`,
        ]
      );
    },
  ],
  chem_8_ol_solutions: [
    (i) => {
      const mSalt = randInt(15, 45);
      const mWater = randInt(100, 300);
      // Choose clean percentages:
      const k = randInt(1, 5);
      const w = pick([10, 15, 20, 25]);
      const mSol = k * 100;
      const salt = (mSol * w) / 100;
      const addWater = mSol; // doubling solution mass halves mass fraction!
      const newW = w / 2;
      void mSalt; void mWater; void salt;
      return hbQ(
        'ch8ol_dil',
        i,
        true,
        `К $${mSol}\\text{ г}$ раствора с массовой долей соли $${w}\\%$ добавили ещё $${addWater}\\text{ г}$ чистой воды. Какой стала массовая доля соли (в %)?`,
        decAnswers(newW, 1),
        'Введите число (в %)',
        [
          `Масса соли неизменна: $m_{\\text{соли}} = ${mSol} \\cdot ${w / 100} = ${(mSol * w) / 100}\\text{ г}$.`,
          `Новая масса раствора $${mSol + addWater}\\text{ г}$, доля равна $\\frac{${(mSol * w) / 100}}{${mSol + addWater}}\\cdot 100\\% = ${fmtDec(newW, 1)}\\%$.`,
        ]
      );
    },
    (i) => {
      // Crystal hydrate CuSO4 * 5H2O (M = 250, CuSO4 = 160)
      const k = randInt(1, 4);
      const mHydrate = k * 25;
      const mSalt = k * 16;
      return hbQ(
        'ch8ol_cryst',
        i,
        true,
        `Сколько граммов безводного сульфата меди(II) $\\text{CuSO}_4$ ($M = 160\\text{ г/моль}$) содержится в $${mHydrate}\\text{ г}$ медного купороса $\\text{CuSO}_4\\cdot 5\\text{H}_2\\text{O}$ ($M = 250\\text{ г/моль}$)?`,
        [String(mSalt)],
        'Введите целое число (в граммах)',
        [
          `$\\nu(\\text{купороса}) = \\frac{${mHydrate}}{250} = ${fmtDec(mHydrate / 250, 2)}\\text{ моль}$.`,
          `Масса безводной соли $m = ${fmtDec(mHydrate / 250, 2)} \\cdot 160 = ${mSalt}\\text{ г}$.`,
        ]
      );
    },
  ],
  chem_8_ol_isotopes: [
    (i) => {
      // Cl-35 (75%) and Cl-37 (25%) style weighted average
      const a1 = pick([10, 35, 63, 79]);
      const a2 = a1 + 2;
      const p1 = pick([20, 40, 50, 75, 80]);
      const ar = Number(((a1 * p1 + a2 * (100 - p1)) / 100).toFixed(2));
      return hbQ(
        'ch8ol_iso',
        i,
        true,
        `Природный элемент состоит из двух изотопов с массовыми числами $${a1}$ (доля $${p1}\\%$) и $${a2}$ (доля $${100 - p1}\\%$). Вычислите среднюю относительную атомную массу элемента.`,
        decAnswers(ar, 2),
        'Введите десятичную дробь',
        [
          `$A_r = \\frac{${a1}\\cdot ${p1} + ${a2}\\cdot ${100 - p1}}{100} = ${fmtDec(ar, 2)}$.`,
        ]
      );
    },
    (i) => {
      const z = randInt(11, 26);
      const n = z + randInt(1, 5);
      const massNum = z + n;
      return hbQ(
        'ch8ol_nuc',
        i,
        true,
        `Нейтральный атом изотопа содержит $${z}$ электронов и $${n}$ нейтронов в ядре. Чему равно массовое число этого изотопа?`,
        [String(massNum)],
        'Введите целое число',
        [
          `Число протонов $Z$ равно числу электронов ($${z}$). Массовое число $A = Z + N = ${z} + ${n} = ${massNum}$.`,
        ]
      );
    },
  ],

  // ================= CHEMISTRY GRADE 9 (1 std + 3 Olympiad) =================
  chem_9_std_redox: [
    (i) => {
      const presets: [string, number][] = [
        ['\\text{KMnO}_4', 7],
        ['\\text{K}_2\\text{Cr}_2\\text{O}_7', 6],
        ['\\text{H}_2\\text{SO}_4', 6],
        ['\\text{HNO}_3', 5],
        ['\\text{NH}_3', -3],
      ];
      const [form, ox] = pick(presets);
      return hbQ(
        'ch9_ox',
        i,
        false,
        `Определите степень окисления центрального (подчёркнутого неметалла или d-металла: $\\text{Mn, Cr, S, N}$) элемента в соединении $${form}$.`,
        [ox > 0 ? `+${ox}` : String(ox), String(ox)],
        'Введите целое число (например, +7 или -3)',
        [
          `Сумма степеней окисления в нейтральной молекуле равна $0$: для $${form}$ получаем $${ox > 0 ? `+${ox}` : ox}$.`,
        ]
      );
    },
    (i) => {
      // Fe -> Fe3+ + 3e-
      const n = randInt(2, 6);
      const electrons = n * 3;
      return hbQ(
        'ch9_redox',
        i,
        false,
        `Сколько моль электронов отдают $${n}\\text{ моль}$ атомов алюминия при окислении до степени окисления $+3$?`,
        [String(electrons)],
        'Введите целое число',
        [
          `$\\text{Al}^0 - 3e^- \\to \\text{Al}^{3+}$, поэтому $${n}\\cdot 3 = ${electrons}\\text{ моль } e^-$.`,
        ]
      );
    },
  ],
  chem_9_ol_plates: [
    (i) => {
      // Fe plate in CuSO4: delta m = +8 g per 1 mol Cu
      const k = randInt(1, 5);
      const nCu = k * 0.25;
      const mStart = randInt(30, 60);
      const mEnd = mStart + 8 * nCu;
      return hbQ(
        'ch9ol_plate',
        i,
        true,
        `Железную пластинку массой $${mStart}\\text{ г}$ опустили в раствор сульфата меди(II). После вытеснения $${nCu}\\text{ моль}$ меди ($M(\\text{Fe}) = 56$, $M(\\text{Cu}) = 64$) пластинку вынули и высушили. Найдите новую массу пластинки (в г).`,
        decAnswers(mEnd, 1),
        'Введите число (в граммах)',
        [
          `При осаждении $1\\text{ моль}$ меди растворяется $1\\text{ моль}$ железа: $\\Delta m = 64 - 56 = +8\\text{ г/моль}$.`,
          `Новая масса: $${mStart} + 8\\cdot ${nCu} = ${fmtDec(mEnd, 1)}\\text{ г}$.`,
        ]
      );
    },
    (i) => {
      // Zn plate in CuSO4: delta m = -1 g per 1 mol Cu (65 -> 64)
      const nCu = pick([0.5, 1, 1.5, 2]);
      const mStart = randInt(40, 80);
      const mEnd = mStart - nCu;
      return hbQ(
        'ch9ol_zn',
        i,
        true,
        `Цинковую пластинку ($M(\\text{Zn}) = 65\\text{ г/моль}$) массой $${mStart}\\text{ г}$ выдержали в растворе $\\text{CuSO}_4$ до осаждения $${nCu}\\text{ моль}$ меди ($M = 64$). Какой стала масса пластинки (в г)?`,
        decAnswers(mEnd, 1),
        'Введите число (в граммах)',
        [
          `На каждый моль осевшей меди масса уменьшается на $65 - 64 = 1\\text{ г}$: $m = ${mStart} - ${nCu} = ${fmtDec(mEnd, 1)}\\text{ г}$.`,
        ]
      );
    },
  ],
  chem_9_ol_gas_mix: [
    (i) => {
      // Average molar mass of equimolar mixture of N2 (28) and O2 (32) -> 30, or CO2 (44) and H2 (2) -> 23
      const pairs: [string, number, string, number][] = [
        ['\\text{N}_2', 28, '\\text{O}_2', 32],
        ['\\text{CO}_2', 44, '\\text{CO}', 28],
        ['\\text{CH}_4', 16, '\\text{O}_2', 32],
      ];
      const [g1, m1, g2, m2] = pick(pairs);
      const mAvg = (m1 + m2) / 2;
      return hbQ(
        'ch9ol_gmix',
        i,
        true,
        `Найдите среднюю молярную массу (в г/моль) эквимолярной смеси газов $${g1}$ ($M = ${m1}$) и $${g2}$ ($M = ${m2}$).`,
        [String(mAvg)],
        'Введите целое число (г/моль)',
        [
          `При равных количествах вещества ($\\varphi_1 = \\varphi_2 = 0{,}5$): $M_{\\text{ср}} = \\frac{${m1} + ${m2}}{2} = ${mAvg}\\text{ г/моль}$.`,
        ]
      );
    },
    (i) => {
      // 2CO + O2 -> 2CO2: 10 L CO + 10 L O2 => remaining gas volume = 10 L CO2 + 5 L O2 = 15 L
      const vCo = randInt(2, 8) * 2;
      const vO2 = vCo;
      const vFinal = vCo + vO2 / 2;
      return hbQ(
        'ch9ol_comb',
        i,
        true,
        `Смесь $${vCo}\\text{ л}$ угарного газа $\\text{CO}$ и $${vO2}\\text{ л}$ кислорода $\\text{O}_2$ подожгли ($2\\text{CO} + \\text{O}_2 = 2\\text{CO}_2$). Найдите суммарный объём газов после реакции при исходных $T$ и $p$ (в литрах).`,
        [String(vFinal)],
        'Введите целое число (в литрах)',
        [
          `На $${vCo}\\text{ л}$ $\\text{CO}$ тратится $${vCo / 2}\\text{ л}$ $\\text{O}_2$, образуется $${vCo}\\text{ л}$ $\\text{CO}_2$, остаётся $${vO2 - vCo / 2}\\text{ л}$ $\\text{O}_2$.`,
          `Итоговый объём: $${vCo} + ${vO2 / 2} = ${vFinal}\\text{ л}$.`,
        ]
      );
    },
  ],
  chem_9_ol_electrolysis: [
    (i) => {
      // Electrolysis of CuCl2: CuCl2 -> Cu + Cl2. Gas = Cl2 (1 mol per 1 mol Cu)
      const nSalt = pick([0.5, 1, 1.5, 2]);
      const vGas = Number((nSalt * 22.4).toFixed(1));
      return hbQ(
        'ch9ol_el1',
        i,
        true,
        `При электролизе водного раствора $\\text{CuCl}_2$ на аноде выделился газ при полном разложении $${nSalt}\\text{ моль}$ соли. Найдите объём выделившегося газа при н.у. (в л).`,
        decAnswers(vGas, 1),
        'Введите число (в литрах)',
        [
          `$\\text{CuCl}_2 \\xrightarrow{\\text{эл.ток}} \\text{Cu} + \\text{Cl}_2\\uparrow$. $\\nu(\\text{Cl}_2) = ${nSalt}\\text{ моль} \\implies V = ${nSalt}\\cdot 22{,}4 = ${fmtDec(vGas, 1)}\\text{ л}$.`,
        ]
      );
    },
    (i) => {
      // Electrolysis of AgNO3: 4AgNO3 + 2H2O -> 4Ag + O2 + 4HNO3 -> 4 mol Ag : 1 mol O2
      const nO2 = pick([0.25, 0.5, 1]);
      const mAg = Number((4 * nO2 * 108).toFixed(1));
      return hbQ(
        'ch9ol_el2',
        i,
        true,
        `При электролизе раствора $\\text{AgNO}_3$ на аноде выделилось $${nO2}\\text{ моль}$ кислорода ($\\text{O}_2$). Какая масса серебра ($M = 108\\text{ г/моль}$) выделилась при этом на катоде (в г)?`,
        decAnswers(mAg, 1),
        'Введите число (в граммах)',
        [
          `Уравнение: $4\\text{AgNO}_3 + 2\\text{H}_2\\text{O} = 4\\text{Ag} + \\text{O}_2\\uparrow + 4\\text{HNO}_3$.`,
          `$\\nu(\\text{Ag}) = 4\\nu(\\text{O}_2) = ${4 * nO2}\\text{ моль} \\implies m(\\text{Ag}) = ${4 * nO2}\\cdot 108 = ${fmtDec(mAg, 1)}\\text{ г}$.`,
        ]
      );
    },
  ],

  // ================= CHEMISTRY GRADE 10 (1 std + 3 Olympiad) =================
  chem_10_std_hydrocarbons: [
    (i) => {
      const n = randInt(3, 8);
      const hCount = 2 * n + 2;
      return hbQ(
        'ch10_alk',
        i,
        false,
        `Сколько атомов водорода содержит молекула алкана с $${n}$ атомами углерода?`,
        [String(hCount)],
        'Введите целое число',
        [
          `Общая формула алканов $\\text{C}_n\\text{H}_{2n+2} \\implies 2\\cdot ${n} + 2 = ${hCount}$.`,
        ]
      );
    },
    (i) => {
      const n = randInt(2, 6);
      const molar = 14 * n; // alkene CnH2n
      return hbQ(
        'ch10_ene',
        i,
        false,
        `Найдите молярную массу алкена $\\text{C}_{${n}}\\text{H}_{${2 * n}}$ (в г/моль).`,
        [String(molar)],
        'Введите целое число (г/моль)',
        [
          `$M(\\text{C}_{${n}}\\text{H}_{${2 * n}}) = 12\\cdot ${n} + 1\\cdot ${2 * n} = 14\\cdot ${n} = ${molar}\\text{ г/моль}$.`,
        ]
      );
    },
  ],
  chem_10_ol_combustion: [
    (i) => {
      const nCo2 = randInt(3, 6);
      const nH2o = nCo2 + 1;
      const nC = nCo2;
      return hbQ(
        'ch10ol_comb',
        i,
        true,
        `При полном сгорании $1\\text{ моль}$ предельного углеводорода образовалось $${nCo2}\\text{ моль}$ $\\text{CO}_2$ и $${nH2o}\\text{ моль}$ воды. Сколько атомов углерода в молекуле углеводорода?`,
        [String(nC)],
        'Введите целое число',
        [
          `Каждый моль $\\text{CO}_2$ содержит $1\\text{ моль}$ атомов $\\text{C}$, поэтому в $1\\text{ моль}$ вещества ровно $${nC}$ атомов $\\text{C}$ (формула $\\text{C}_{${nC}}\\text{H}_{${2 * nH2o}}$).`,
        ]
      );
    },
    (i) => {
      // C_n H_{2n+2} + (1.5n + 0.5) O2 -> n CO2 + (n+1) H2O
      const n = pick([2, 4, 6]);
      const o2Coeff = 1.5 * n + 0.5;
      return hbQ(
        'ch10ol_o2',
        i,
        true,
        `Какое количество вещества кислорода (в моль) необходимо для полного сжигания $1\\text{ моль}$ алкана $\\text{C}_{${n}}\\text{H}_{${2 * n + 2}}$?`,
        decAnswers(o2Coeff, 1),
        'Введите число (в молях)',
        [
          `Баланс по кислороду: $\\nu(\\text{O}_2) = n + \\frac{n+1}{2} = 1{,}5\\cdot ${n} + 0{,}5 = ${fmtDec(o2Coeff, 1)}\\text{ моль}$.`,
        ]
      );
    },
  ],
  chem_10_ol_isomers: [
    (i) => {
      const presets: [string, number][] = [
        ['бутана $\\text{C}_4\\text{H}_{10}$', 2],
        ['пентана $\\text{C}_5\\text{H}_{12}$', 3],
        ['гексана $\\text{C}_6\\text{H}_{14}$', 5],
        ['гептана $\\text{C}_7\\text{H}_{16}$', 9],
      ];
      const [label, cnt] = pick(presets);
      return hbQ(
        'ch10ol_iso',
        i,
        true,
        `Сколько всего структурных изомеров существует для ${label}?`,
        [String(cnt)],
        'Введите целое число',
        [
          `Перебирая линейную и разветвлённые углеродные цепи без дубликатов симметрии, получаем ровно $${cnt}$ структурных изомера.`,
        ]
      );
    },
    (i) => {
      // Dibromopropanes C3H6Br2 -> 4 structural isomers (1,1; 2,2; 1,2; 1,3)
      const presets: [string, number][] = [
        ['дибромэтана $\\text{C}_2\\text{H}_4\\text{Br}_2$', 2],
        ['дибромпропана $\\text{C}_3\\text{H}_6\\text{Br}_2$', 4],
        ['монобромбутанов (всех структурных изомеров $\\text{C}_4\\text{H}_9\\text{Br}$)', 4],
      ];
      const [label, cnt] = pick(presets);
      return hbQ(
        'ch10ol_halo',
        i,
        true,
        `Сколько структурных изомеров имеет ${label}?`,
        [String(cnt)],
        'Введите целое число',
        [
          `Учитывая все неэквивалентные положения заместителей и разветвление скелета, получаем $${cnt}$.`,
        ]
      );
    },
  ],
  chem_10_ol_functional: [
    (i) => {
      // Esterification RCOOH + R'OH <-> RCOOR' + H2O (M_ester = M_acid + M_alc - 18)
      const mAcid = pick([46, 60, 74]); // HCOOH(46), CH3COOH(60), C2H5COOH(74)
      const mAlc = pick([32, 46, 60]); // CH3OH(32), C2H5OH(46), C3H7OH(60)
      const mEster = mAcid + mAlc - 18;
      return hbQ(
        'ch10ol_ester',
        i,
        true,
        `Карбоновая кислота с молярной массой $${mAcid}\\text{ г/моль}$ полностью прореагировала со спиртом ($M = ${mAlc}\\text{ г/моль}$) с образованием сложного эфира и воды. Найдите молярную массу сложного эфира (в г/моль).`,
        [String(mEster)],
        'Введите целое число (г/моль)',
        [
          `По закону сохранения массы при этерификации: $M_{\\text{эфира}} = M_{\\text{к-ты}} + M_{\\text{спирта}} - M(\\text{H}_2\\text{O}) = ${mAcid} + ${mAlc} - 18 = ${mEster}\\text{ г/моль}$.`,
        ]
      );
    },
    (i) => {
      // Saturated monohydric alcohol + Na -> 0.5 H2
      const nAlc = pick([0.4, 0.6, 1.0, 1.2]);
      const vH2 = Number((0.5 * nAlc * 22.4).toFixed(2));
      return hbQ(
        'ch10ol_alc',
        i,
        true,
        `Избыток металлического натрия прореагировал с $${nAlc}\\text{ моль}$ одноатомного спирта. Какой объём водорода выделился при н.у. (в литрах)?`,
        decAnswers(vH2, 2),
        'Введите число (в литрах)',
        [
          `$2\\text{ROH} + 2\\text{Na} = 2\\text{RONa} + \\text{H}_2\\uparrow$. $\\nu(\\text{H}_2) = 0{,}5\\cdot ${nAlc} = ${fmtDec(0.5 * nAlc, 2)}\\text{ моль} \\implies V = ${fmtDec(vH2, 2)}\\text{ л}$.`,
        ]
      );
    },
  ],

  // ================= CHEMISTRY GRADE 11 (1 std + 3 Olympiad) =================
  chem_11_std_kinetics_eq: [
    (i) => {
      const gamma = pick([2, 3]);
      const dt = randInt(2, 4) * 10;
      const factor = Math.pow(gamma, dt / 10);
      return hbQ(
        'ch11_vant',
        i,
        false,
        `Температурный коэффициент скорости реакции равен $\\gamma = ${gamma}$. Во сколько раз увеличится скорость реакции при повышении температуры на $${dt}^\\circ\\text{C}$?`,
        [String(factor)],
        'Введите целое число',
        [
          `По правилу Вант-Гоффа $\\frac{v_2}{v_1} = \\gamma^{\\Delta T / 10} = ${gamma}^{${dt / 10}} = ${factor}$.`,
        ]
      );
    },
    (i) => {
      const c1 = pick([1.2, 1.5, 2.0]);
      const c2 = pick([0.6, 0.9, 1.0]);
      const dt = pick([10, 20, 30]);
      const v = Number(((c1 - c2) / dt).toFixed(3));
      return hbQ(
        'ch11_rate',
        i,
        false,
        `За $${dt}\\text{ с}$ концентрация реагента снизилась с $${c1}\\text{ моль/л}$ до $${c2}\\text{ моль/л}$. Найдите среднюю скорость реакции (в моль/(л·с)).`,
        decAnswers(v, 3),
        'Введите десятичную дробь',
        [
          `$v = \\frac{${c1} - ${c2}}{${dt}} = ${fmtDec(v, 3)}\\text{ моль/(л}\\cdot\\text{с)}$.`,
        ]
      );
    },
  ],
  chem_11_ol_equilibrium: [
    (i) => {
      // A + B <-> C + D: initial A=2, B=2, equilibrium C=1 => A_eq=1, B_eq=1, D=1 => Kc = 1*1/(1*1) = 1; generalize with x!
      const cInit = randInt(3, 6);
      const x = randInt(1, cInit - 1);
      const rem = cInit - x;
      const kc = Number(((x * x) / (rem * rem)).toFixed(2));
      return hbQ(
        'ch11ol_kc',
        i,
        true,
        `Для реакции $\\text{A} + \\text{B} \\rightleftharpoons \\text{C} + \\text{D}$ начальные концентрации $A$ и $B$ равны по $${cInit}\\text{ моль/л}$ (продукты отсутствовали). К моменту равновесия образовалось $${x}\\text{ моль/л}$ вещества $C$. Найдите константу равновесия $K_c$.`,
        decAnswers(kc, 2),
        'Введите число',
        [
          `Равновесные концентрации: $[A] = [B] = ${cInit} - ${x} = ${rem}$, $[C] = [D] = ${x}$.`,
          `$K_c = \\frac{[C][D]}{[A][B]} = \\frac{${x}^2}{${rem}^2} = ${fmtDec(kc, 2)}$.`,
        ]
      );
    },
    (i) => {
      // N2 + 3H2 <-> 2NH3: Kp shift or Δn calculation
      const nH2 = randInt(2, 5);
      const nReactedN2 = 1;
      // If 1 mol N2 reacts, 3 mol H2 react and 2 mol NH3 form
      const initN2 = randInt(3, 6);
      const initH2 = randInt(5, 9);
      const eqN2 = initN2 - nReactedN2;
      const eqH2 = initH2 - 3 * nReactedN2;
      const eqNH3 = 2 * nReactedN2;
      const total = eqN2 + eqH2 + eqNH3;
      void nH2;
      return hbQ(
        'ch11ol_nh3',
        i,
        true,
        `В сосуде смешали $${initN2}\\text{ моль}$ $\\text{N}_2$ и $${initH2}\\text{ моль}$ $\\text{H}_2$ ($\\text{N}_2 + 3\\text{H}_2 \\rightleftharpoons 2\\text{NH}_3$). К моменту равновесия прореагировал $1\\text{ моль}$ азота. Найдите общее число моль газов в равновесной смеси.`,
        [String(total)],
        'Введите целое число',
        [
          `В равновесии: $\\text{N}_2: ${eqN2}$, $\\text{H}_2: ${eqH2}$, $\\text{NH}_3: ${eqNH3}$. Сумма = $${total}\\text{ моль}$.`,
        ]
      );
    },
  ],
  chem_11_ol_ph_buffers: [
    (i) => {
      const exp = randInt(1, 5);
      const ph = exp;
      return hbQ(
        'ch11ol_ph',
        i,
        true,
        `Концентрация ионов $\\text{H}^+$ в растворе сильной кислоты равна $10^{-${exp}}\\text{ моль/л}$. Чему равен водородный показатель $\\text{pH}$?`,
        [String(ph)],
        'Введите целое число',
        [
          `$\\text{pH} = -\\lg[\\text{H}^+] = -\\lg(10^{-${exp}}) = ${ph}$.`,
        ]
      );
    },
    (i) => {
      // Strong base NaOH with [OH-] = 10^-p -> pOH = p -> pH = 14 - p
      const pOh = randInt(1, 5);
      const ph = 14 - pOh;
      return hbQ(
        'ch11ol_poh',
        i,
        true,
        `Найдите $\\text{pH}$ водного раствора щёлочи $\\text{NaOH}$ при $25^\\circ\\text{C}$ с молярной концентрацией гидроксид-ионов $[\\text{OH}^-] = 10^{-${pOh}}\\text{ моль/л}$.`,
        [String(ph)],
        'Введите целое число',
        [
          `$\\text{pOH} = ${pOh}$, тогда $\\text{pH} = 14 - \\text{pOH} = 14 - ${pOh} = ${ph}$.`,
        ]
      );
    },
  ],
  chem_11_ol_thermochem: [
    (i) => {
      const q1 = randInt(100, 300);
      const q2 = randInt(250, 450);
      // C -> CO (+q1), CO -> CO2 (+q2) => C -> CO2 = q1 + q2
      const totalQ = q1 + q2;
      return hbQ(
        'ch11ol_hess',
        i,
        true,
        `По термохимическим уравнениям: теплота сгорания $1\\text{ моль}$ углерода до $\\text{CO}$ равна $${q1}\\text{ кДж}$, а доокисление $1\\text{ моль}$ $\\text{CO}$ до $\\text{CO}_2$ выделяет $${q2}\\text{ кДж}$. По закону Гесса найдите теплоту образования $1\\text{ моль}$ $\\text{CO}_2$ из простых веществ (в кДж).`,
        [String(totalQ)],
        'Введите целое число (в кДж)',
        [
          `Суммируя тепловые эффекты промежуточных стадий по закону Гесса: $Q = ${q1} + ${q2} = ${totalQ}\\text{ кДж}$.`,
        ]
      );
    },
    (i) => {
      const m = randInt(2, 6);
      const qPerMol = 890; // CH4 combustion kJ/mol
      const total = m * qPerMol;
      return hbQ(
        'ch11ol_tce',
        i,
        true,
        `Тепловой эффект реакции сгорания метана $\\text{CH}_4 + 2\\text{O}_2 = \\text{CO}_2 + 2\\text{H}_2\\text{O} + 890\\text{ кДж}$. Сколько килоджоулей теплоты выделится при сгорании $${m}\\text{ моль}$ метана?`,
        [String(total)],
        'Введите целое число (в кДж)',
        [
          `$Q = ${m}\\cdot 890 = ${total}\\text{ кДж}$.`,
        ]
      );
    },
  ],

  // ================= BIOLOGY GRADE 8 (1 std + 3 Olympiad) =================
  bio_8_std_anatomy: [
    (i) => {
      const teeth = pick([
        { label: 'молочных зубов у ребёнка в норме', cnt: 20 },
        { label: 'постоянных зубов у взрослого человека в норме', cnt: 32 },
        { label: 'шейных позвонков у большинства млекопитающих и человека', cnt: 7 },
        { label: 'пар рёбер в грудной клетке человека', cnt: 12 },
      ]);
      return hbQ(
        'bio8_anat',
        i,
        false,
        `Сколько ${teeth.label}?`,
        [String(teeth.cnt)],
        'Введите целое число',
        [
          `Анатомическая норма: $${teeth.cnt}$.`,
        ]
      );
    },
    (i) => {
      const layers = randInt(2, 5);
      // Heart chambers = 4, valves / cycles
      const pulse = randInt(60, 85);
      const beats5min = pulse * 5;
      void layers;
      return hbQ(
        'bio8_pulse',
        i,
        false,
        `Пульс человека в покое составляет $${pulse}\\text{ уд/мин}$. Сколько сокращений совершит сердце за $5$ минут?`,
        [String(beats5min)],
        'Введите целое число',
        [
          `$N = ${pulse} \\cdot 5 = ${beats5min}$ сокращений.`,
        ]
      );
    },
  ],
  bio_8_ol_cardio: [
    (i) => {
      const sv = pick([60, 70, 75, 80]); // stroke volume mL
      const hr = pick([60, 70, 80, 90]); // bpm
      const coL = Number(((sv * hr) / 1000).toFixed(2));
      return hbQ(
        'bio8ol_mok',
        i,
        true,
        `Систолический (ударный) объём левого желудочка равен $${sv}\\text{ мл}$, а частота сердечных сокращений — $${hr}\\text{ уд/мин}$. Вычислите минутный объём крови (МОК) в литрах в минуту.`,
        decAnswers(coL, 2),
        'Введите число (в л/мин)',
        [
          `$\\text{МОК} = \\text{УО} \\cdot \\text{ЧСС} = ${sv}\\cdot ${hr} = ${sv * hr}\\text{ мл/мин} = ${fmtDec(coL, 2)}\\text{ л/мин}$.`,
        ]
      );
    },
    (i) => {
      // Mean arterial pressure MAP = DBP + (SBP - DBP)/3
      const dbp = pick([70, 75, 80]);
      const diff = pick([30, 36, 42, 45]);
      const sbp = dbp + diff;
      const map = dbp + diff / 3;
      return hbQ(
        'bio8ol_map',
        i,
        true,
        `Артериальное давление спортсмена составляет $${sbp}/${dbp}\\text{ мм рт. ст.}$ Вычислите среднее артериальное давление по формуле $\\text{САД} = P_{\\text{диаст}} + \\frac{1}{3}(P_{\\text{сист}} - P_{\\text{диаст}})$ (в мм рт. ст.).`,
        [String(map)],
        'Введите целое число',
        [
          `$\\text{САД} = ${dbp} + \\frac{${sbp} - ${dbp}}{3} = ${dbp} + ${diff / 3} = ${map}\\text{ мм рт. ст.}$`,
        ]
      );
    },
  ],
  bio_8_ol_respiration: [
    (i) => {
      const tv = pick([450, 500, 550]); // tidal volume
      const irv = pick([1500, 1800, 2000]); // inspiratory reserve
      const erv = pick([1000, 1100, 1200]); // expiratory reserve
      const vc = tv + irv + erv;
      return hbQ(
        'bio8ol_jel',
        i,
        true,
        `Дыхательный объём лёгких равен $${tv}\\text{ мл}$, резервный объём вдоха — $${irv}\\text{ мл}$, резервный объём выдоха — $${erv}\\text{ мл}$. Найдите жизненную ёмкость лёгких (ЖЕЛ) в миллилитрах.`,
        [String(vc)],
        'Введите целое число (в мл)',
        [
          `$\\text{ЖЕЛ} = \\text{ДО} + \\text{РО}_{\\text{вд}} + \\text{РО}_{\\text{выд}} = ${tv} + ${irv} + ${erv} = ${vc}\\text{ мл}$.`,
        ]
      );
    },
    (i) => {
      // Alveolar ventilation: (TV - dead_space) * resp_rate
      const tv = pick([450, 500, 600]);
      const dead = 150;
      const rr = pick([12, 14, 16]);
      const alvL = Number((((tv - dead) * rr) / 1000).toFixed(2));
      return hbQ(
        'bio8ol_alv',
        i,
        true,
        `При частоте дыхания $${rr}$ вдохов в минуту и дыхательном объёме $${tv}\\text{ мл}$ объём анатомического мёртвого пространства составляет $150\\text{ мл}$. Найдите альвеолярную вентиляцию лёгких за минуту (в литрах).`,
        decAnswers(alvL, 2),
        'Введите число (в л/мин)',
        [
          `Эффективный альвеолярный объём одного вдоха: $${tv} - 150 = ${tv - dead}\\text{ мл}$.`,
          `За минуту: $${tv - dead}\\cdot ${rr} = ${(tv - dead) * rr}\\text{ мл} = ${fmtDec(alvL, 2)}\\text{ л}$.`,
        ]
      );
    },
  ],
  bio_8_ol_metabolism: [
    (i) => {
      // 1 mol glucose aerobic oxidation -> 38 ATP (2 glycolysis + 36 oxygen)
      const nGluc = randInt(2, 6);
      const atpTotal = nGluc * 38;
      return hbQ(
        'bio8ol_atp',
        i,
        true,
        `Сколько моль молекул АТФ синтезируется при полном аэробном расщеплении $${nGluc}\\text{ моль}$ глюкозы (в классическом суммарном подсчёте: $2$ на гликолизе $+ 36$ в кислородном этапе)?`,
        [String(atpTotal)],
        'Введите целое число',
        [
          `При полном окислении $1\\text{ моль}$ глюкозы образуется $38\\text{ моль}$ АТФ, итого $${nGluc}\\cdot 38 = ${atpTotal}\\text{ моль}$.`,
        ]
      );
    },
    (i) => {
      const mFat = randInt(5, 25);
      const mCarb = randInt(10, 30);
      // Fat ~ 38.9 kJ/g (use 39), Carbs/protein ~ 17.6 (use 17.6 or 17) -> clean 39 & 17!
      const kcal = Number((mFat * 38.9 + mCarb * 17.6).toFixed(1));
      const eClean = mFat * 39 + mCarb * 17;
      void kcal;
      return hbQ(
        'bio8ol_cal',
        i,
        true,
        `В рационе содержатся $${mFat}\\text{ г}$ жиров (энергетическая ценность $39\\text{ кДж/г}$) и $${mCarb}\\text{ г}$ углеводов ($17\\text{ кДж/г}$). Сколько килоджоулей энергии выделится при их полном окислении?`,
        [String(eClean)],
        'Введите целое число (в кДж)',
        [
          `$E = ${mFat}\\cdot 39 + ${mCarb}\\cdot 17 = ${mFat * 39} + ${mCarb * 17} = ${eClean}\\text{ кДж}$.`,
        ]
      );
    },
  ],

  // ================= BIOLOGY GRADE 9 (1 std + 3 Olympiad) =================
  bio_9_std_cell: [
    (i) => {
      const aa = randInt(12, 45);
      const nucCount = aa * 3;
      return hbQ(
        'bio9_cod',
        i,
        false,
        `Фрагмент белка состоит из $${aa}$ аминокислот. Сколько нуклеотидов в кодирующей цепи иРНК шифруют этот полипептид (без учёта стоп-кодона)?`,
        [String(nucCount)],
        'Введите целое число',
        [
          `Одну аминокислоту кодирует триплет (кодон) из $3$ нуклеотидов: $${aa} \\cdot 3 = ${nucCount}$.`,
        ]
      );
    },
    (i) => {
      const divisions = randInt(3, 6);
      const cells = Math.pow(2, divisions);
      return hbQ(
        'bio9_div',
        i,
        false,
        `Одна исходная клетка прошла последовательно $${divisions}$ циклов митотического деления. Сколько клеток образовалось?`,
        [String(cells)],
        'Введите целое число',
        [
          `После каждого митоза число клеток удваивается: $2^{${divisions}} = ${cells}$.`,
        ]
      );
    },
  ],
  bio_9_ol_mitosis: [
    (i) => {
      const n = randInt(8, 24) * 2; // diploid 2n
      // Metaphase of mitosis: 2n chromosomes, 4c DNA
      const dnaMetaphase = 2 * n;
      return hbQ(
        'bio9ol_mit',
        i,
        true,
        `Диплоидный набор соматической клетки животного равен $2n = ${n}$. Сколько молекул ДНК содержится в этой клетке в метафазе митоза?`,
        [String(dnaMetaphase)],
        'Введите целое число',
        [
          `После репликации в интерфазе формула метафазы митоза $2n4c$: хромосом $${n}$, а молекул ДНК вдвое больше — $${dnaMetaphase}$.`,
        ]
      );
    },
    (i) => {
      const n = pick([14, 16, 20, 24, 38, 46]);
      // Telophase II of meiosis: nc = n/2 chromosomes and n/2 DNA
      const gamete = n / 2;
      return hbQ(
        'bio9ol_mei',
        i,
        true,
        `Соматическая клетка растения имеет $2n = ${n}$ хромосом. Сколько хромосом окажется в ядре каждой образовавшейся гаметы после окончания мейоза II ($nc$)?`,
        [String(gamete)],
        'Введите целое число',
        [
          `В результате мейоза происходит редукция числа хромосом вдвое: $n = ${n} / 2 = ${gamete}$.`,
        ]
      );
    },
  ],
  bio_9_ol_chargaff: [
    (i) => {
      const pctA = randInt(14, 34);
      // A=T, G=C => A + G = 50% => G = 50 - A
      const pctG = 50 - pctA;
      return hbQ(
        'bio9ol_char',
        i,
        true,
        `В двуцепочечной молекуле ДНК доля адениловых нуклеотидов ($\\text{А}$) составляет $${pctA}\\%$. Какова процентная доля гуаниловых нуклеотидов ($\\text{Г}$)?`,
        [String(pctG)],
        'Введите целое число (в %)',
        [
          `По правилу Чаргаффа $\\text{А} = \\text{Т} = ${pctA}\\%$, а сумма $\\text{А} + \\text{Г} = 50\\% \\implies \\text{Г} = 50 - ${pctA} = ${pctG}\\%$.`,
        ]
      );
    },
    (i) => {
      const trna = randInt(15, 45);
      // 1 tRNA carries 1 amino acid, encoded by 1 triplet (3 nucleotides in mRNA, 6 in dsDNA)
      const dsDnaNuc = trna * 6;
      return hbQ(
        'bio9ol_trna',
        i,
        true,
        `В синтезе фрагмента полипептида приняли участие $${trna}$ молекул тРНК. Сколько всего нуклеотидов содержат ОБЕ цепи кодирующего участка двуцепочечной ДНК (без интронов и стоп-кодона)?`,
        [String(dsDnaNuc)],
        'Введите целое число',
        [
          `Одна тРНК приносит $1$ аминокислоту ($1$ триплет $= 3$ нуклеотида в одной цепи и $6$ в двуцепочечной ДНК): $${trna}\\cdot 6 = ${dsDnaNuc}$.`,
        ]
      );
    },
  ],
  bio_9_ol_enzymes: [
    (i) => {
      const vmax = pick([60, 80, 100, 120]);
      const km = pick([2, 4, 5]);
      // Michaelis-Menten at [S] = Km: v = Vmax / 2; at [S] = 3*Km: v = 0.75 * Vmax
      const mult = pick([1, 3]);
      const s = mult * km;
      const v = mult === 1 ? vmax / 2 : 0.75 * vmax;
      return hbQ(
        'bio9ol_mm',
        i,
        true,
        `Максимальная скорость ферментативной реакции $V_{\\max} = ${vmax}\\text{ мкмоль/мин}$, а константа Михаэлиса $K_m = ${km}\\text{ мМ}$. Найдите скорость реакции $v$ при концентрации субстрата $[S] = ${s}\\text{ мМ}$ по уравнению Михаэлиса–Ментен.`,
        [String(v)],
        'Введите число (мкмоль/мин)',
        [
          `$v = \\frac{V_{\\max}[S]}{K_m + [S]} = \\frac{${vmax}\\cdot ${s}}{${km} + ${s}} = ${v}\\text{ мкмоль/мин}$.`,
        ]
      );
    },
    (i) => {
      const q10 = 2;
      const dt = pick([10, 20]);
      const v0 = randInt(5, 15);
      const v1 = v0 * Math.pow(q10, dt / 10);
      return hbQ(
        'bio9ol_q10',
        i,
        true,
        `Скорость каталазной реакции при $20^\\circ\\text{C}$ равна $${v0}\\text{ мкмоль/с}$. Находясь в зоне оптимума до $40^\\circ\\text{C}$ с температурным коэффициентом $Q_{10} = 2$, какой станет скорость при повышении температуры на $${dt}^\\circ\\text{C}$?`,
        [String(v1)],
        'Введите целое число',
        [
          `$v = ${v0} \\cdot 2^{${dt / 10}} = ${v1}\\text{ мкмоль/с}$.`,
        ]
      );
    },
  ],

  // ================= BIOLOGY GRADE 10 (1 std + 3 Olympiad) =================
  bio_10_std_genetics: [
    (i) => {
      const total = randInt(4, 15) * 40;
      const rec = total / 4;
      return hbQ(
        'bio10_mend',
        i,
        false,
        `При скрещивании двух гетерозиготных растений гороха $Aa \\times Aa$ получено $${total}$ семян. Сколько семян по теоретическому расщеплению Менделя будут нести рецессивный признак ($aa$)?`,
        [String(rec)],
        'Введите целое число',
        [
          `Расщепление по фенотипу $3 : 1$, доля рецессивной гомозиготы $aa$ равна $1/4$: $${total} / 4 = ${rec}$.`,
        ]
      );
    },
    (i) => {
      const hetPairs = randInt(2, 5);
      const gametes = Math.pow(2, hetPairs);
      return hbQ(
        'bio10_gam',
        i,
        false,
        `Сколько различных типов гамет образует особь с генотипом, гетерозиготным по $${hetPairs}$ независимо наследуемым генам (например, $AaBb...$)?`,
        [String(gametes)],
        'Введите целое число',
        [
          `Число типов гамет равно $2^k = 2^{${hetPairs}} = ${gametes}$.`,
        ]
      );
    },
  ],
  bio_10_ol_hardy: [
    (i) => {
      const qPct = pick([1, 4, 9, 16, 25]); // q^2 in percent!
      const q = Math.sqrt(qPct / 100);
      const p = 1 - q;
      const hetPct = Math.round(2 * p * q * 100);
      return hbQ(
        'bio10ol_hw',
        i,
        true,
        `В равновесной по Харди–Вайнбергу популяции доля рецессивных гомозигот ($aa$) составляет $${qPct}\\%$. Найдите процент гетерозигот ($Aa$) в этой популяции.`,
        [String(hetPct)],
        'Введите целое число (в %)',
        [
          `$q^2 = ${qPct / 100} \\implies q = ${fmtDec(q, 2)}$, тогда $p = 1 - q = ${fmtDec(p, 2)}$.`,
          `Доля гетерозигот $2pq = 2\\cdot ${fmtDec(p, 2)}\\cdot ${fmtDec(q, 2)} = ${hetPct}\\%$.`,
        ]
      );
    },
    (i) => {
      const p = pick([0.6, 0.7, 0.8, 0.9]);
      const q = Number((1 - p).toFixed(1));
      const domPct = Math.round((p * p + 2 * p * q) * 100);
      return hbQ(
        'bio10ol_hwdom',
        i,
        true,
        `Частота доминантного аллеля $A$ в идеальной популяции равна $p = ${p}$. Сколько процентов особей обладают доминантным фенотипом ($AA + Aa$)?`,
        [String(domPct)],
        'Введите целое число (в %)',
        [
          `$q = 1 - ${p} = ${q}$, доля рецессивного фенотипа $q^2 = ${fmtDec(q * q, 2)}$.`,
          `Доля доминантного фенотипа $1 - q^2 = ${domPct}\\%$.`,
        ]
      );
    },
  ],
  bio_10_ol_linkage: [
    (i) => {
      const recombPct = pick([12, 16, 20, 24]);
      const total = 1000;
      const eachRecomb = (total * (recombPct / 100)) / 2;
      return hbQ(
        'bio10ol_morg',
        i,
        true,
        `Расстояние между двумя сцепленными генами $A$ и $B$ составляет $${recombPct}$ морганид. В анализирующем скрещивании дигетерозиготы получено $1000$ потомков. Сколько особей будет принадлежать к ОДНОМУ из двух кроссоверных фенотипов?`,
        [String(eachRecomb)],
        'Введите целое число',
        [
          `Суммарно кроссоверных потомков $${recombPct}\\%$ от $1000$, т.е. $${recombPct * 10}$. На каждый из двух кроссоверных классов приходится пополам: $${eachRecomb}$.`,
        ]
      );
    },
    (i) => {
      const total = pick([400, 500, 1000]);
      const crossCount = pick([40, 80, 120]);
      // Adjust cleanly:
      const k = randInt(2, 6);
      const t = k * 100;
      const recomb = k * 16; // 16% -> 16 cM
      void total; void crossCount;
      return hbQ(
        'bio10ol_cm',
        i,
        true,
        `В анализирующем скрещивании получено $${t}$ потомков, из которых суммарно $${recomb}$ особей имеют кроссоверные фенотипы. Найдите расстояние между генами в морганидах (см).`,
        ['16'],
        'Введите целое число (в морганидах)',
        [
          `Расстояние в морганидах равно проценту кроссоверов: $\\frac{${recomb}}{${t}}\\cdot 100\\% = 16$ морганид.`,
        ]
      );
    },
  ],
  bio_10_ol_polyhybrid: [
    (i) => {
      // Epistasis 9:3:4 or 12:3:1 -> number of phenotypic classes or count from 1600
      const total = pick([160, 320, 480, 640]);
      const ratio = 3; // e.g., 9:3:4 recessive epistasis -> double recessive + epistatic = 4/16
      const count4 = (total * 4) / 16;
      void ratio;
      return hbQ(
        'bio10ol_epist',
        i,
        true,
        `При рецессивном эпистазе дигетерозигот расщепление по фенотипу составляет $9 : 3 : 4$. Среди $${total}$ потомков сколько особей проявят фенотип четвёртой доли (маскируемый класс «$4$»)?`,
        [String(count4)],
        'Введите целое число',
        [
          `Доля этого фенотипа составляет $\\frac{4}{16} = \\frac{1}{4}$: $\\frac{${total}}{4} = ${count4}$.`,
        ]
      );
    },
    (i) => {
      // Polygenic skin color / polymerism: A1a1A2a2 x A1a1A2a2 -> (2+2+1) = 5 phenotypic classes
      const loci = randInt(2, 4);
      const classes = 2 * loci + 1;
      return hbQ(
        'bio10ol_poly',
        i,
        true,
        `Количественный признак контролируется $${loci}$ парами независимо наследуемых полимерных генов с аддитивным эффектом. Сколько различных фенотипических классов образуется по числу доминантных аллелей (от $0$ до $${2 * loci}$)?`,
        [String(classes)],
        'Введите целое число',
        [
          `Число доминантных аллелей меняется от $0$ до $2n = ${2 * loci}$, что даёт $2n + 1 = ${classes}$ фенотипических класса.`,
        ]
      );
    },
  ],

  // ================= BIOLOGY GRADE 11 (1 std + 3 Olympiad) =================
  bio_11_std_ecology: [
    (i) => {
      const producers = randInt(2, 9) * 1000;
      const secondary = producers / 100;
      return hbQ(
        'bio11_ecol',
        i,
        false,
        `Биомасса продуцентов составляет $${producers}\\text{ кг}$. Какая биомасса (в кг) перейдёт на уровень консументов II порядка по правилу экологической пирамиды ($10\\%$)?`,
        [String(secondary)],
        'Введите число (в кг)',
        [
          `Продуценты ($${producers}$) $\\to$ консументы I ($${producers / 10}$) $\\to$ консументы II ($${secondary}\\text{ кг}$).`,
        ]
      );
    },
    (i) => {
      const predator = randInt(2, 8);
      const grass = predator * 1000;
      return hbQ(
        'bio11_chain',
        i,
        false,
        `Сколько килограммов травы (продуцентов) требуется для прироста $${predator}\\text{ кг}$ биомассы хищника (консумента III порядка) в 4-звенной цепи питания по правилу $10\\%$?`,
        [String(grass)],
        'Введите целое число (в кг)',
        [
          `Через 3 перехода ($10^3 = 1000$ раз): $${predator}\\cdot 1000 = ${grass}\\text{ кг}$.`,
        ]
      );
    },
  ],
  bio_11_ol_trophic: [
    (i) => {
      const mEagle = randInt(2, 5);
      // Chain: algae -> zooplankton -> small fish -> big fish -> eagle (4 transfers = 10^4)
      const algae = mEagle * 10000;
      return hbQ(
        'bio11ol_troph',
        i,
        true,
        `В водной экосистеме цепь состоит из 5 звеньев: водоросли $\\to$ рачки $\\to$ мелкая рыба $\\to$ хищная рыба $\\to$ орлан. Какая масса водорослей (в кг) нужна для образования $${mEagle}\\text{ кг}$ биомассы орлана (правило $10\\%$)?`,
        [String(algae)],
        'Введите целое число (в кг)',
        [
          `В цепи из 5 звеньев ровно $4$ трофических перехода: $M_{\\text{водор}} = ${mEagle} \\cdot 10^4 = ${algae}\\text{ кг}$.`,
        ]
      );
    },
    (i) => {
      // Energy pyramid: NPP = 12000 kJ/m^2/yr, efficiency = 10% -> ask energy at 3rd level (1% = 120)
      const eProd = randInt(4, 15) * 1000;
      const eCons2 = eProd / 100;
      return hbQ(
        'bio11ol_en',
        i,
        true,
        `Чистая первичная продукция луга равна $${eProd}\\text{ кДж/(м}^2\\cdot\\text{год)}$. Сколько килоджоулей на м² в год доступно консументам II порядка по правилу Линдемана ($10\\%$)?`,
        [String(eCons2)],
        'Введите целое число',
        [
          `После двух переходов: $${eProd} \\cdot 0{,}1^2 = ${eCons2}\\text{ кДж/(м}^2\\cdot\\text{год)}$.`,
        ]
      );
    },
  ],
  bio_11_ol_evolution: [
    (i) => {
      const taxa = randInt(4, 9);
      // Rooted bifurcating phylogenetic tree with N species has N - 1 internal branching nodes!
      const nodes = taxa - 1;
      return hbQ(
        'bio11ol_clad',
        i,
        true,
        `Укоренённое дихотомическое (строго бифуркационное) филогенетическое дерево связывает $${taxa}$ современных видов. Сколько внутренних узлов ветвления (точек дивергенции предковых линий) в таком дереве?`,
        [String(nodes)],
        'Введите целое число',
        [
          `В бинарном дереве с $N$ листьями число внутренних узлов равно $N - 1 = ${taxa} - 1 = ${nodes}$.`,
        ]
      );
    },
    (i) => {
      const h2 = pick([0.4, 0.5, 0.6, 0.8]);
      const diff = randInt(5, 15);
      // Breeder's equation: R = h^2 * S
      const resp = Number((h2 * diff).toFixed(1));
      return hbQ(
        'bio11ol_breed',
        i,
        true,
        `Наследуемость признака (в узком смысле) $h^2 = ${h2}$, а селекционный дифференциал отбора составляет $S = ${diff}\\text{ г}$. Найдите ожидаемый ответ на искусственный отбор $R = h^2 S$ (в г).`,
        decAnswers(resp, 1),
        'Введите число',
        [
          `По уравнению селекционера $R = h^2 \\cdot S = ${h2} \\cdot ${diff} = ${fmtDec(resp, 1)}\\text{ г}$.`,
        ]
      );
    },
  ],
  bio_11_ol_population: [
    (i) => {
      const n0 = randInt(2, 6) * 50;
      const r = pick([2, 3]);
      const t = randInt(2, 4);
      const nt = n0 * Math.pow(r, t);
      return hbQ(
        'bio11ol_exp',
        i,
        true,
        `Популяция численностью $N_0 = ${n0}$ особей размножается без ограничений с множителем прироста $\\lambda = ${r}$ за поколение. Какой станет численность через $${t}$ поколений?`,
        [String(nt)],
        'Введите целое число',
        [
          `$N_t = N_0 \\cdot \\lambda^t = ${n0}\\cdot ${r}^{${t}} = ${nt}$ особей.`,
        ]
      );
    },
    (i) => {
      // Logistic growth dN/dt max at N = K/2
      const k = randInt(4, 16) * 100;
      const nOpt = k / 2;
      return hbQ(
        'bio11ol_log',
        i,
        true,
        `Ёмкость среды для популяции оленей равна $K = ${k}$ особей. При какой численности популяции $N$ скорость её логистического роста $\\frac{dN}{dt} = rN\\left(1 - \\frac{N}{K}\\right)$ максимальна?`,
        [String(nOpt)],
        'Введите целое число',
        [
          `Парабола $N(K - N)$ достигает максимума в вершине: $N = \\frac{K}{2} = \\frac{${k}}{2} = ${nOpt}$.`,
        ]
      );
    },
  ],
};
