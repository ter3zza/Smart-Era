import React, { useMemo, useState } from 'react';
import { Compass, Eye, Gauge, Rocket } from 'lucide-react';
import { MathText } from './MathText';

type SimLabId = 'ballistics' | 'lens' | 'trig' | 'inclined';

export const InteractiveSimulations: React.FC = () => {
  const [lab, setLab] = useState<SimLabId>('ballistics');

  // 1. Ballistics state
  const [v0, setV0] = useState(30);
  const [angleDeg, setAngleDeg] = useState(45);
  const [gravity, setGravity] = useState<10 | 9.8 | 1.62>(10);

  // 2. Thin Lens state
  const [focalLen, setFocalLen] = useState(20);
  const [objDist, setObjDist] = useState(35);

  // 3. Trig Unit Circle state
  const [trigDeg, setTrigDeg] = useState(60);

  // 4. Inclined plane state
  const [slopeDeg, setSlopeDeg] = useState(30);
  const [massKg, setMassKg] = useState(5);
  const [mu, setMu] = useState(0.25);

  // --- Computed Ballistics ---
  const ballistics = useMemo(() => {
    const rad = (angleDeg * Math.PI) / 180;
    const vx = v0 * Math.cos(rad);
    const vy = v0 * Math.sin(rad);
    const tFlight = (2 * vy) / gravity;
    const hMax = (vy * vy) / (2 * gravity);
    const range = vx * tFlight;

    const maxScaleX = Math.max(range * 1.12, 40);
    const maxScaleY = Math.max(hMax * 1.28, 15);
    const w = 520;
    const h = 230;
    const padL = 42;
    const padB = 28;
    const plotW = w - padL - 20;
    const plotH = h - padB - 20;

    const pts: string[] = [];
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const t = (tFlight * i) / steps;
      const x = vx * t;
      const y = vy * t - 0.5 * gravity * t * t;
      const sx = padL + (x / maxScaleX) * plotW;
      const sy = h - padB - (Math.max(0, y) / maxScaleY) * plotH;
      pts.push(`${sx.toFixed(1)},${sy.toFixed(1)}`);
    }

    const peakX = padL + ((range / 2) / maxScaleX) * plotW;
    const peakY = h - padB - (hMax / maxScaleY) * plotH;
    const landX = padL + (range / maxScaleX) * plotW;
    const groundY = h - padB;

    return {
      vx,
      vy,
      tFlight,
      hMax,
      range,
      polyline: pts.join(' '),
      peakX,
      peakY,
      landX,
      groundY,
      padL,
      w,
      h,
    };
  }, [v0, angleDeg, gravity]);

  // --- Computed Thin Lens ---
  const lens = useMemo(() => {
    const diff = objDist - focalLen;
    const fDist = Math.abs(diff) < 0.5 ? Infinity : (objDist * focalLen) / diff;
    const gamma = Number.isFinite(fDist) ? Math.abs(fDist / objDist) : Infinity;
    const isReal = Number.isFinite(fDist) && fDist > 0;
    const isVirtual = Number.isFinite(fDist) && fDist < 0;

    // SVG coordinate mapping centered at (260, 120)
    const cx = 260;
    const cy = 120;
    const scale = 2.1; // 1 cm = 2.1 px
    const objH = 42;
    const ox = Math.max(24, cx - objDist * scale);
    const fLeftX = cx - focalLen * scale;
    const fRightX = cx + focalLen * scale;

    let imgX = cx + 180;
    let imgH = 42;
    if (Number.isFinite(fDist)) {
      imgX = Math.max(24, Math.min(496, cx + fDist * scale));
      const signedMag = -fDist / objDist;
      imgH = Math.max(-85, Math.min(85, objH * signedMag));
    }

    return {
      fDist,
      gamma,
      isReal,
      isVirtual,
      cx,
      cy,
      ox,
      objH,
      fLeftX,
      fRightX,
      imgX,
      imgH,
    };
  }, [focalLen, objDist]);

  // --- Computed Trig Circle ---
  const trig = useMemo(() => {
    const rad = (trigDeg * Math.PI) / 180;
    const cosV = Math.cos(rad);
    const sinV = Math.sin(rad);
    const tanFinite = Math.abs(cosV) > 1e-4;
    const tanV = tanFinite ? sinV / cosV : null;

    const cx = 140;
    const cy = 130;
    const r = 92;
    const px = cx + r * cosV;
    const py = cy - r * sinV;

    const quadrant =
      trigDeg % 90 === 0
        ? 'На координатной оси'
        : trigDeg < 90
          ? 'I четверть (+cos, +sin)'
          : trigDeg < 180
            ? 'II четверть (−cos, +sin)'
            : trigDeg < 270
              ? 'III четверть (−cos, −sin)'
              : 'IV четверть (+cos, −sin)';

    return { rad, cosV, sinV, tanV, cx, cy, r, px, py, quadrant };
  }, [trigDeg]);

  // --- Computed Inclined Plane ---
  const inclined = useMemo(() => {
    const g = 10;
    const rad = (slopeDeg * Math.PI) / 180;
    const sinA = Math.sin(rad);
    const cosA = Math.cos(rad);
    const nForce = massKg * g * cosA;
    const slidePull = massKg * g * sinA;
    const maxStaticFriction = mu * nForce;
    const isSliding = slidePull > maxStaticFriction + 1e-6;
    const frictionForce = isSliding ? maxStaticFriction : slidePull;
    const accel = isSliding ? (slidePull - maxStaticFriction) / massKg : 0;

    return {
      nForce,
      slidePull,
      maxStaticFriction,
      frictionForce,
      isSliding,
      accel,
    };
  }, [slopeDeg, massKg, mu]);

  const labs: { id: SimLabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'ballistics', label: 'Баллистика', icon: Rocket },
    { id: 'lens', label: 'Тонкая линза', icon: Eye },
    { id: 'trig', label: 'Тригонометрия', icon: Compass },
    { id: 'inclined', label: 'Наклонная плоскость', icon: Gauge },
  ];

  return (
    <div className="space-y-5">
      <div className="se-card rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-lg font-bold">Интерактивная лаборатория</h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Изменяйте параметры в реальном времени и наблюдайте физику и геометрию на живых схемах.
          </p>
        </div>

        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-500/5">
          {labs.map((item) => {
            const Icon = item.icon;
            const active = lab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setLab(item.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'se-accent-btn shadow-sm'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* LAB 1: BALLISTICS */}
      {lab === 'ballistics' && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
          <div className="lg:col-span-3 se-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
              <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                Траектория броска под углом к горизонту
              </span>
              <span className="font-mono-num">g = {gravity} м/с²</span>
            </div>

            <svg
              viewBox={`0 0 ${ballistics.w} ${ballistics.h}`}
              className="w-full h-56 rounded-xl bg-zinc-500/5 border border-zinc-200/70 dark:border-zinc-800"
            >
              {/* Ground */}
              <line
                x1={ballistics.padL}
                y1={ballistics.groundY}
                x2={ballistics.w - 14}
                y2={ballistics.groundY}
                stroke="currentColor"
                strokeOpacity={0.35}
                strokeWidth={1.5}
              />
              {/* Vertical axis */}
              <line
                x1={ballistics.padL}
                y1={16}
                x2={ballistics.padL}
                y2={ballistics.groundY}
                stroke="currentColor"
                strokeOpacity={0.35}
                strokeWidth={1.5}
              />
              {/* Trajectory */}
              <polyline
                fill="none"
                stroke="#0A84FF"
                strokeWidth={3}
                strokeLinecap="round"
                points={ballistics.polyline}
              />
              {/* Peak dashed */}
              <line
                x1={ballistics.peakX}
                y1={ballistics.peakY}
                x2={ballistics.peakX}
                y2={ballistics.groundY}
                stroke="#10b981"
                strokeDasharray="4 4"
                strokeWidth={1.5}
              />
              <circle cx={ballistics.peakX} cy={ballistics.peakY} r={4.5} fill="#10b981" />
              <circle cx={ballistics.landX} cy={ballistics.groundY} r={4.5} fill="#f59e0b" />
              <text
                x={ballistics.peakX + 6}
                y={Math.max(18, ballistics.peakY - 6)}
                fontSize="11"
                fill="currentColor"
                className="font-mono-num"
              >
                H = {ballistics.hMax.toFixed(1)} м
              </text>
              <text
                x={Math.min(ballistics.w - 90, ballistics.landX - 30)}
                y={ballistics.groundY + 18}
                fontSize="11"
                fill="currentColor"
                className="font-mono-num"
              >
                L = {ballistics.range.toFixed(1)} м
              </text>
            </svg>

            <div className="rounded-xl bg-zinc-500/5 border border-zinc-200/70 dark:border-zinc-800 px-4 py-3 text-xs">
              <MathText
                text={`$v_{0x} = ${ballistics.vx.toFixed(1)}\\text{ м/с}, \\quad v_{0y} = ${ballistics.vy.toFixed(1)}\\text{ м/с}, \\quad T = \\frac{2v_0\\sin\\alpha}{g} = ${ballistics.tFlight.toFixed(2)}\\text{ с}$`}
                block
              />
            </div>
          </div>

          <div className="lg:col-span-2 se-card rounded-2xl p-5 space-y-5">
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-medium">
                <span>Начальная скорость (v₀)</span>
                <span className="font-mono-num font-bold">{v0} м/с</span>
              </div>
              <input
                type="range"
                min={10}
                max={60}
                value={v0}
                onChange={(e) => setV0(Number(e.target.value))}
                className="w-full accent-sky-500 cursor-pointer"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-medium">
                <span>Угол броска (α)</span>
                <span className="font-mono-num font-bold">{angleDeg}°</span>
              </div>
              <input
                type="range"
                min={10}
                max={80}
                value={angleDeg}
                onChange={(e) => setAngleDeg(Number(e.target.value))}
                className="w-full accent-sky-500 cursor-pointer"
              />
            </div>

            <div className="space-y-2">
              <div className="text-xs font-medium">Ускорение свободного падения (g)</div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { v: 10, label: 'ЕГЭ (10)' },
                    { v: 9.8, label: 'Земля (9.8)' },
                    { v: 1.62, label: 'Луна (1.62)' },
                  ] as const
                ).map((gOpt) => (
                  <button
                    key={gOpt.v}
                    type="button"
                    onClick={() => setGravity(gOpt.v)}
                    className={`rounded-xl border py-2 text-[11px] font-medium cursor-pointer ${
                      gravity === gOpt.v
                        ? 'se-accent-btn border-transparent'
                        : 'border-zinc-200 dark:border-zinc-800'
                    }`}
                  >
                    {gOpt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-zinc-200/70 dark:border-zinc-800 text-center">
              <div className="rounded-xl bg-zinc-500/5 p-2.5">
                <div className="text-[11px] text-zinc-500">Высота H</div>
                <div className="font-mono-num text-sm font-bold mt-0.5">{ballistics.hMax.toFixed(1)} м</div>
              </div>
              <div className="rounded-xl bg-zinc-500/5 p-2.5">
                <div className="text-[11px] text-zinc-500">Дальность L</div>
                <div className="font-mono-num text-sm font-bold mt-0.5">{ballistics.range.toFixed(1)} м</div>
              </div>
              <div className="rounded-xl bg-zinc-500/5 p-2.5">
                <div className="text-[11px] text-zinc-500">Время T</div>
                <div className="font-mono-num text-sm font-bold mt-0.5">{ballistics.tFlight.toFixed(2)} с</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LAB 2: THIN LENS */}
      {lab === 'lens' && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
          <div className="lg:col-span-3 se-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
              <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                Построение изображения в собирающей линзе
              </span>
              <span className="font-mono-num">
                {!Number.isFinite(lens.fDist)
                  ? 'Изображение в бесконечности (d = F)'
                  : lens.isReal
                    ? 'Действительное, перевёрнутое'
                    : 'Мнимое, прямое, увеличенное'}
              </span>
            </div>

            <svg
              viewBox="0 0 520 240"
              className="w-full h-56 rounded-xl bg-zinc-500/5 border border-zinc-200/70 dark:border-zinc-800"
            >
              {/* Optical Axis */}
              <line
                x1={10}
                y1={lens.cy}
                x2={510}
                y2={lens.cy}
                stroke="currentColor"
                strokeOpacity={0.35}
                strokeDasharray="6 4"
              />
              {/* Thin Convex Lens */}
              <line x1={lens.cx} y1={24} x2={lens.cx} y2={216} stroke="#0A84FF" strokeWidth={2.5} />
              <polyline points={`${lens.cx - 6},32 ${lens.cx},24 ${lens.cx + 6},32`} fill="none" stroke="#0A84FF" strokeWidth={2} />
              <polyline points={`${lens.cx - 6},208 ${lens.cx},216 ${lens.cx + 6},208`} fill="none" stroke="#0A84FF" strokeWidth={2} />

              {/* Focal points */}
              <circle cx={lens.fLeftX} cy={lens.cy} r={3.5} fill="#f59e0b" />
              <circle cx={lens.fRightX} cy={lens.cy} r={3.5} fill="#f59e0b" />
              <text x={lens.fLeftX - 5} y={lens.cy + 16} fontSize="11" fill="currentColor">F</text>
              <text x={lens.fRightX - 5} y={lens.cy + 16} fontSize="11" fill="currentColor">F</text>

              {/* Object Arrow */}
              <line
                x1={lens.ox}
                y1={lens.cy}
                x2={lens.ox}
                y2={lens.cy - lens.objH}
                stroke="#10b981"
                strokeWidth={3}
              />
              <circle cx={lens.ox} cy={lens.cy - lens.objH} r={3.5} fill="#10b981" />
              <text x={lens.ox - 10} y={lens.cy + 16} fontSize="10" fill="#10b981">d</text>

              {/* Principal Rays */}
              <line
                x1={lens.ox}
                y1={lens.cy - lens.objH}
                x2={lens.cx}
                y2={lens.cy - lens.objH}
                stroke="#f59e0b"
                strokeOpacity={0.7}
                strokeWidth={1.5}
              />
              {Number.isFinite(lens.fDist) && (
                <>
                  <line
                    x1={lens.cx}
                    y1={lens.cy - lens.objH}
                    x2={lens.isReal ? lens.imgX : 500}
                    y2={
                      lens.isReal
                        ? lens.cy - lens.imgH
                        : lens.cy - lens.objH + ((500 - lens.cx) / Math.max(1, lens.fRightX - lens.cx)) * lens.objH
                    }
                    stroke="#f59e0b"
                    strokeOpacity={0.7}
                    strokeWidth={1.5}
                  />
                  <line
                    x1={lens.ox}
                    y1={lens.cy - lens.objH}
                    x2={lens.isReal ? lens.imgX : lens.imgX}
                    y2={lens.cy - lens.imgH}
                    stroke="#a855f7"
                    strokeOpacity={0.75}
                    strokeDasharray={lens.isVirtual ? '4 3' : undefined}
                    strokeWidth={1.5}
                  />
                  {/* Image Arrow */}
                  <line
                    x1={lens.imgX}
                    y1={lens.cy}
                    x2={lens.imgX}
                    y2={lens.cy - lens.imgH}
                    stroke="#f43f5e"
                    strokeDasharray={lens.isVirtual ? '4 3' : undefined}
                    strokeWidth={3}
                  />
                  <circle cx={lens.imgX} cy={lens.cy - lens.imgH} r={3.5} fill="#f43f5e" />
                </>
              )}
            </svg>

            <div className="rounded-xl bg-zinc-500/5 border border-zinc-200/70 dark:border-zinc-800 px-4 py-3 text-xs">
              <MathText
                text={`$\\frac{1}{F} = \\frac{1}{d} + \\frac{1}{f} \\implies \\frac{1}{${focalLen}} = \\frac{1}{${objDist}} + \\frac{1}{f} \\implies f = ${
                  Number.isFinite(lens.fDist) ? `${lens.fDist.toFixed(1)}\\text{ см}` : '\\infty'
                }$`}
                block
              />
            </div>
          </div>

          <div className="lg:col-span-2 se-card rounded-2xl p-5 space-y-5">
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-medium">
                <span>Фокусное расстояние (F)</span>
                <span className="font-mono-num font-bold">{focalLen} см</span>
              </div>
              <input
                type="range"
                min={10}
                max={40}
                value={focalLen}
                onChange={(e) => setFocalLen(Number(e.target.value))}
                className="w-full accent-sky-500 cursor-pointer"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-medium">
                <span>Расстояние до предмета (d)</span>
                <span className="font-mono-num font-bold">{objDist} см</span>
              </div>
              <input
                type="range"
                min={8}
                max={95}
                value={objDist}
                onChange={(e) => setObjDist(Number(e.target.value))}
                className="w-full accent-sky-500 cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-zinc-200/70 dark:border-zinc-800 text-center">
              <div className="rounded-xl bg-zinc-500/5 p-2.5">
                <div className="text-[11px] text-zinc-500">Опт. сила D</div>
                <div className="font-mono-num text-sm font-bold mt-0.5">{(100 / focalLen).toFixed(2)} дптр</div>
              </div>
              <div className="rounded-xl bg-zinc-500/5 p-2.5">
                <div className="text-[11px] text-zinc-500">Расст. f</div>
                <div className="font-mono-num text-sm font-bold mt-0.5">
                  {Number.isFinite(lens.fDist) ? `${lens.fDist.toFixed(1)} см` : '∞'}
                </div>
              </div>
              <div className="rounded-xl bg-zinc-500/5 p-2.5">
                <div className="text-[11px] text-zinc-500">Увеличение Γ</div>
                <div className="font-mono-num text-sm font-bold mt-0.5">
                  {Number.isFinite(lens.gamma) ? `${lens.gamma.toFixed(2)}×` : '∞'}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LAB 3: TRIGONOMETRY UNIT CIRCLE */}
      {lab === 'trig' && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
          <div className="lg:col-span-3 se-card rounded-2xl p-5 flex flex-col sm:flex-row items-center gap-6">
            <svg
              viewBox="0 0 280 260"
              className="w-64 h-60 shrink-0 rounded-xl bg-zinc-500/5 border border-zinc-200/70 dark:border-zinc-800"
            >
              <line x1={20} y1={trig.cy} x2={260} y2={trig.cy} stroke="currentColor" strokeOpacity={0.3} />
              <line x1={trig.cx} y1={16} x2={trig.cx} y2={244} stroke="currentColor" strokeOpacity={0.3} />
              <circle
                cx={trig.cx}
                cy={trig.cy}
                r={trig.r}
                fill="none"
                stroke="currentColor"
                strokeOpacity={0.5}
                strokeWidth={1.75}
              />
              {/* cos projection */}
              <line x1={trig.cx} y1={trig.cy} x2={trig.px} y2={trig.cy} stroke="#0A84FF" strokeWidth={3} />
              {/* sin projection */}
              <line x1={trig.px} y1={trig.cy} x2={trig.px} y2={trig.py} stroke="#10b981" strokeWidth={3} />
              {/* Radius vector */}
              <line x1={trig.cx} y1={trig.cy} x2={trig.px} y2={trig.py} stroke="#f59e0b" strokeWidth={2.2} />
              <circle cx={trig.px} cy={trig.py} r={5} fill="#f59e0b" />
              <text x={242} y={trig.cy - 6} fontSize="10" fill="currentColor">cos</text>
              <text x={trig.cx + 6} y={28} fontSize="10" fill="currentColor">sin</text>
            </svg>

            <div className="flex-1 space-y-3 w-full">
              <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                {trig.quadrant}
              </div>
              <div className="rounded-xl bg-zinc-500/5 border border-zinc-200/70 dark:border-zinc-800 px-3.5 py-2.5 text-xs space-y-1.5">
                <div className="flex justify-between font-mono-num">
                  <span className="text-sky-500 font-semibold">cos({trigDeg}°)</span>
                  <span className="font-bold">{trig.cosV.toFixed(4)}</span>
                </div>
                <div className="flex justify-between font-mono-num">
                  <span className="text-emerald-500 font-semibold">sin({trigDeg}°)</span>
                  <span className="font-bold">{trig.sinV.toFixed(4)}</span>
                </div>
                <div className="flex justify-between font-mono-num">
                  <span className="text-amber-500 font-semibold">tg({trigDeg}°)</span>
                  <span className="font-bold">{trig.tanV !== null ? trig.tanV.toFixed(4) : 'не существует'}</span>
                </div>
                <div className="flex justify-between font-mono-num pt-1 border-t border-zinc-200/60 dark:border-zinc-800">
                  <span className="text-zinc-500">Радианы</span>
                  <span>{trig.rad.toFixed(3)} рад</span>
                </div>
              </div>
              <div className="text-xs">
                <MathText text={`$\\sin^2\\alpha + \\cos^2\\alpha = ${(trig.sinV ** 2 + trig.cosV ** 2).toFixed(2)}$`} />
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 se-card rounded-2xl p-5 space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-medium">
                <span>Угол α</span>
                <span className="font-mono-num font-bold">{trigDeg}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={360}
                value={trigDeg}
                onChange={(e) => setTrigDeg(Number(e.target.value))}
                className="w-full accent-sky-500 cursor-pointer"
              />
            </div>

            <div className="space-y-2">
              <div className="text-xs font-medium text-zinc-500">Табличные углы</div>
              <div className="flex flex-wrap gap-1.5">
                {[0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 270, 315].map((deg) => (
                  <button
                    key={deg}
                    type="button"
                    onClick={() => setTrigDeg(deg)}
                    className={`rounded-xl border px-2.5 py-1 text-xs font-mono-num cursor-pointer ${
                      trigDeg === deg
                        ? 'se-accent-btn border-transparent'
                        : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-500/10'
                    }`}
                  >
                    {deg}°
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LAB 4: INCLINED PLANE */}
      {lab === 'inclined' && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
          <div className="lg:col-span-3 se-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold">Силы на наклонной плоскости</span>
              <span
                className={`font-semibold ${
                  inclined.isSliding ? 'text-amber-500' : 'text-emerald-500'
                }`}
              >
                {inclined.isSliding
                  ? `Брусок скользит вниз (a = ${inclined.accel.toFixed(2)} м/с²)`
                  : 'Брусок в покое (tg α ≤ μ)'}
              </span>
            </div>

            <svg
              viewBox="0 0 420 200"
              className="w-full h-52 rounded-xl bg-zinc-500/5 border border-zinc-200/70 dark:border-zinc-800"
            >
              {(() => {
                const baseLeft = 60;
                const baseY = 172;
                const baseLen = 280;
                const h = Math.min(135, Math.tan((slopeDeg * Math.PI) / 180) * baseLen);
                const topX = baseLeft;
                const topY = baseY - h;
                const rightX = baseLeft + baseLen;
                const midX = (topX + rightX) / 2;
                const midY = (topY + baseY) / 2;
                return (
                  <>
                    <polygon
                      points={`${topX},${topY} ${baseLeft},${baseY} ${rightX},${baseY}`}
                      fill="currentColor"
                      fillOpacity={0.08}
                      stroke="currentColor"
                      strokeOpacity={0.45}
                      strokeWidth={1.75}
                    />
                    <g transform={`translate(${midX}, ${midY}) rotate(${slopeDeg})`}>
                      <rect
                        x={-20}
                        y={-24}
                        width={40}
                        height={24}
                        rx={4}
                        fill="#0A84FF"
                        fillOpacity={0.25}
                        stroke="#0A84FF"
                        strokeWidth={2}
                      />
                      {/* Normal N */}
                      <line x1={0} y1={-12} x2={0} y2={-62} stroke="#10b981" strokeWidth={2.5} />
                      <text x={5} y={-55} fontSize="11" fill="#10b981">N</text>
                      {/* Friction F_tr */}
                      <line x1={-10} y1={-12} x2={-58} y2={-12} stroke="#f59e0b" strokeWidth={2.5} />
                      <text x={-62} y={-18} fontSize="10" fill="#f59e0b">Fтр</text>
                    </g>
                    {/* Gravity mg vertical */}
                    <line x1={midX} y1={midY - 8} x2={midX} y2={midY + 46} stroke="#f43f5e" strokeWidth={2.5} />
                    <text x={midX + 6} y={midY + 44} fontSize="11" fill="#f43f5e">mg</text>
                  </>
                );
              })()}
            </svg>

            <div className="rounded-xl bg-zinc-500/5 border border-zinc-200/70 dark:border-zinc-800 px-4 py-3 text-xs">
              <MathText
                text={`$F_{\\text{скат}} = mg\\sin\\alpha = ${inclined.slidePull.toFixed(1)}\\text{ Н}, \\quad F_{\\text{тр,max}} = \\mu mg\\cos\\alpha = ${inclined.maxStaticFriction.toFixed(1)}\\text{ Н}$`}
                block
              />
            </div>
          </div>

          <div className="lg:col-span-2 se-card rounded-2xl p-5 space-y-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-medium">
                <span>Угол наклона (α)</span>
                <span className="font-mono-num font-bold">{slopeDeg}°</span>
              </div>
              <input
                type="range"
                min={5}
                max={65}
                value={slopeDeg}
                onChange={(e) => setSlopeDeg(Number(e.target.value))}
                className="w-full accent-sky-500 cursor-pointer"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-medium">
                <span>Масса бруска (m)</span>
                <span className="font-mono-num font-bold">{massKg} кг</span>
              </div>
              <input
                type="range"
                min={1}
                max={20}
                value={massKg}
                onChange={(e) => setMassKg(Number(e.target.value))}
                className="w-full accent-sky-500 cursor-pointer"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-medium">
                <span>Коэффициент трения (μ)</span>
                <span className="font-mono-num font-bold">{mu.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.05}
                max={0.85}
                step={0.05}
                value={mu}
                onChange={(e) => setMu(Number(e.target.value))}
                className="w-full accent-sky-500 cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-zinc-200/70 dark:border-zinc-800 text-center">
              <div className="rounded-xl bg-zinc-500/5 p-2.5">
                <div className="text-[11px] text-zinc-500">Реакция опоры N</div>
                <div className="font-mono-num text-sm font-bold mt-0.5">{inclined.nForce.toFixed(1)} Н</div>
              </div>
              <div className="rounded-xl bg-zinc-500/5 p-2.5">
                <div className="text-[11px] text-zinc-500">Сила трения</div>
                <div className="font-mono-num text-sm font-bold mt-0.5">{inclined.frictionForce.toFixed(1)} Н</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
