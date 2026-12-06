import React, { useId } from 'react';
import { DiagramType } from '../types/smartEra';

interface DiagramViewProps {
  type: DiagramType;
  params?: Record<string, string | number>;
  className?: string;
}

const pStr = (params: Record<string, string | number> | undefined, key: string, fallback: string): string => {
  const v = params?.[key];
  return v === undefined || v === null || v === '' ? fallback : String(v);
};

export const DiagramView: React.FC<DiagramViewProps> = ({ type, params, className = '' }) => {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');

  const mBlue = `url(#${uid}-arr-blue)`;
  const mGreen = `url(#${uid}-arr-green)`;
  const mRed = `url(#${uid}-arr-red)`;
  const mAmber = `url(#${uid}-arr-amber)`;
  const mMuted = `url(#${uid}-arr-muted)`;

  const sharedDefs = (
    <defs>
      <marker id={`${uid}-arr-blue`} viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
        <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#3b82f6" />
      </marker>
      <marker id={`${uid}-arr-green`} viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
        <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#10b981" />
      </marker>
      <marker id={`${uid}-arr-red`} viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
        <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#ef4444" />
      </marker>
      <marker id={`${uid}-arr-amber`} viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
        <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#f59e0b" />
      </marker>
      <marker id={`${uid}-arr-muted`} viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="currentColor" fillOpacity="0.55" />
      </marker>
    </defs>
  );

  return (
    <div
      className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/50 p-4 flex flex-col items-center justify-center ${className}`}
    >
      {/* 1. Parabola roots (exact Bézier intersection: M 70 24 Q 170 264 270 24 -> roots at x=120,220 on y=114; vertex (170,144)) */}
      {type === 'parabola_roots' && (
        <svg viewBox="0 0 340 180" className="w-full max-w-[340px] h-auto text-zinc-800 dark:text-zinc-200">
          {sharedDefs}
          {/* Grid axes */}
          <line x1="20" y1="114" x2="316" y2="114" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.4" markerEnd={mMuted} />
          <line x1="88" y1="164" x2="88" y2="16" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.4" markerEnd={mMuted} />
          <text x="322" y="118" fontSize="11" fill="currentColor" fillOpacity="0.7" className="font-mono-num">x</text>
          <text x="76" y="20" fontSize="11" fill="currentColor" fillOpacity="0.7" className="font-mono-num">y</text>

          {/* Symmetry axis */}
          <line x1="170" y1="22" x2="170" y2="152" stroke="#f59e0b" strokeOpacity="0.5" strokeDasharray="3 3" strokeWidth="1.3" />

          {/* Exact parabola */}
          <path d="M 70 24 Q 170 264 270 24" fill="none" stroke="#3b82f6" strokeWidth="2.4" strokeLinecap="round" />

          {/* Roots ON the curve */}
          <circle cx="120" cy="114" r="4.5" fill="#10b981" />
          <circle cx="220" cy="114" r="4.5" fill="#10b981" />
          {/* Vertex */}
          <circle cx="170" cy="144" r="4" fill="#f59e0b" />

          <text x="115" y="131" textAnchor="end" fontSize="11" fill="#10b981" className="font-mono-num">
            {pStr(params, 'x1', 'x₁')}
          </text>
          <text x="226" y="131" textAnchor="start" fontSize="11" fill="#10b981" className="font-mono-num">
            {pStr(params, 'x2', 'x₂')}
          </text>
          <text x="170" y="162" textAnchor="middle" fontSize="10" fill="#f59e0b" className="font-mono-num">
            x₀ = (x₁ + x₂) / 2
          </text>
          {params?.eq && (
            <text x="242" y="24" textAnchor="middle" fontSize="10.5" fill="#3b82f6" className="font-mono-num">
              {String(params.eq)}
            </text>
          )}
        </svg>
      )}

      {/* 2. Unit trigonometric circle (O(125,102), R=68, alpha=40° => P(177.1, 58.3)) */}
      {type === 'trig_circle' && (
        <svg viewBox="0 0 280 202" className="w-full max-w-[280px] h-auto text-zinc-800 dark:text-zinc-200">
          {sharedDefs}
          <line x1="26" y1="102" x2="246" y2="102" stroke="currentColor" strokeOpacity="0.38" strokeWidth="1.4" markerEnd={mMuted} />
          <line x1="125" y1="184" x2="125" y2="16" stroke="currentColor" strokeOpacity="0.38" strokeWidth="1.4" markerEnd={mMuted} />
          <circle cx="125" cy="102" r="68" fill="none" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.8" />

          {/* Angle sector */}
          <path d="M 147 102 A 22 22 0 0 0 141.9 87.9" fill="none" stroke="#3b82f6" strokeWidth="1.6" />
          {/* Right angle at projection H(177.1, 102) */}
          <polyline points="170.1,102 170.1,95 177.1,95" fill="none" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.2" />

          {/* Radius & projections */}
          <line x1="125" y1="102" x2="177.1" y2="58.3" stroke="#3b82f6" strokeWidth="2.3" />
          <line x1="177.1" y1="58.3" x2="177.1" y2="102" stroke="#ef4444" strokeDasharray="3.5 2.5" strokeWidth="1.8" />
          <line x1="125" y1="102" x2="177.1" y2="102" stroke="#10b981" strokeWidth="2.3" />

          <circle cx="125" cy="102" r="2.6" fill="currentColor" />
          <circle cx="177.1" cy="58.3" r="4.5" fill="#3b82f6" />

          <text x="115" y="114" fontSize="10" fill="currentColor" fillOpacity="0.7" className="font-mono-num">O</text>
          <text x="184" y="54" fontSize="11" fill="currentColor" className="font-mono-num">P(cos α, sin α)</text>
          <text x="151" y="94" fontSize="10.5" fill="#3b82f6" className="font-mono-num">α</text>
          <text x="183" y="83" fontSize="10.5" fill="#ef4444" className="font-mono-num">sin α</text>
          <text x="150" y="116" textAnchor="middle" fontSize="10.5" fill="#10b981" className="font-mono-num">cos α</text>
          <text x="249" y="106" fontSize="10" fill="currentColor" fillOpacity="0.65" className="font-mono-num">x</text>
          <text x="131" y="21" fontSize="10" fill="currentColor" fillOpacity="0.65" className="font-mono-num">y</text>
        </svg>
      )}

      {/* 3. Right triangle with altitude (exact 3-4-5: A(40,138), B(290,138), C(130,18), H(130,138)) */}
      {type === 'right_triangle_altitude' && (
        <svg viewBox="0 0 330 176" className="w-full max-w-[330px] h-auto text-zinc-800 dark:text-zinc-200">
          <polygon points="40,138 290,138 130,18" fill="rgba(59,130,246,0.08)" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          <line x1="130" y1="18" x2="130" y2="138" stroke="#3b82f6" strokeWidth="2" strokeDasharray="4 3" />

          {/* Exact rotated right-angle square at C */}
          <polyline points="123.4,26.8 132.2,33.4 138.8,24.6" fill="none" stroke="currentColor" strokeOpacity="0.75" strokeWidth="1.4" />
          {/* Right-angle square at H */}
          <polyline points="130,126 142,126 142,138" fill="none" stroke="#3b82f6" strokeWidth="1.4" />

          <text x="31" y="146" textAnchor="middle" fontSize="12" fill="currentColor">A</text>
          <text x="299" y="146" textAnchor="middle" fontSize="12" fill="currentColor">B</text>
          <text x="130" y="12" textAnchor="middle" fontSize="12" fill="currentColor">C</text>
          <text x="130" y="154" textAnchor="middle" fontSize="12" fill="#3b82f6">H</text>

          <text x="137" y="84" fontSize="11" fill="#3b82f6" className="font-mono-num">
            {pStr(params, 'h', 'h')}
          </text>

          {params?.ac !== undefined ? (
            <text x="85" y="155" textAnchor="middle" fontSize="11" fill="currentColor" className="font-mono-num">
              {String(params.ac)}
            </text>
          ) : (
            <text x="85" y="155" textAnchor="middle" fontSize="11" fill="currentColor" className="font-mono-num">
              a<tspan fontSize="8" dy="2.5">c</tspan>
            </text>
          )}

          {params?.bc !== undefined ? (
            <text x="210" y="155" textAnchor="middle" fontSize="11" fill="currentColor" className="font-mono-num">
              {String(params.bc)}
            </text>
          ) : (
            <text x="210" y="155" textAnchor="middle" fontSize="11" fill="currentColor" className="font-mono-num">
              b<tspan fontSize="8" dy="2.5">c</tspan>
            </text>
          )}

          {params?.aSide !== undefined && (
            <text x="74" y="72" textAnchor="end" fontSize="11" fill="#10b981" className="font-mono-num">
              {String(params.aSide)}
            </text>
          )}
          {params?.bSide !== undefined && (
            <text x="220" y="72" textAnchor="start" fontSize="11" fill="#10b981" className="font-mono-num">
              {String(params.bSide)}
            </text>
          )}
        </svg>
      )}

      {/* 4. Inscribed and central angles on circle (O(140,98), R=68, A(-140°)=(87.9,141.7), B(-40°)=(192.1,141.7), C(75°)=(157.6,32.3)) */}
      {type === 'circle_inscribed_angle' && (
        <svg viewBox="0 0 280 192" className="w-full max-w-[280px] h-auto text-zinc-800 dark:text-zinc-200">
          <circle cx="140" cy="98" r="68" fill="none" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.9" />
          {/* Central angle triangle OAB */}
          <polygon points="140,98 87.9,141.7 192.1,141.7" fill="rgba(16,185,129,0.12)" stroke="#10b981" strokeWidth="1.8" strokeLinejoin="round" />
          {/* Inscribed angle ACB */}
          <polyline points="87.9,141.7 157.6,32.3 192.1,141.7" fill="none" stroke="#3b82f6" strokeWidth="2.1" strokeLinejoin="round" />
          {/* Angle arcs */}
          <path d="M 124.7 110.9 A 20 20 0 0 0 155.3 110.9" fill="none" stroke="#10b981" strokeWidth="1.6" />
          <path d="M 145.7 51.1 A 22 22 0 0 0 164.2 53.3" fill="none" stroke="#3b82f6" strokeWidth="1.6" />

          <circle cx="140" cy="98" r="3" fill="currentColor" />
          <circle cx="87.9" cy="141.7" r="3" fill="currentColor" />
          <circle cx="192.1" cy="141.7" r="3" fill="currentColor" />
          <circle cx="157.6" cy="32.3" r="3" fill="#3b82f6" />

          <text x="140" y="88" textAnchor="middle" fontSize="11" fill="currentColor">O</text>
          <text x="158" y="21" textAnchor="middle" fontSize="11" fill="#3b82f6" className="font-mono-num">
            C ({pStr(params, 'inscribed', 'α')})
          </text>
          <text x="76" y="152" textAnchor="end" fontSize="11" fill="currentColor">A</text>
          <text x="204" y="152" textAnchor="start" fontSize="11" fill="currentColor">B</text>
          <text x="140" y="128" textAnchor="middle" fontSize="10.5" fill="#10b981" className="font-mono-num">
            {pStr(params, 'central', '2α')}
          </text>
        </svg>
      )}

      {/* 5. Isosceles trapezoid inscribed in circle (Ptolemy's theorem) */}
      {type === 'trapezoid_circle' && (
        <svg viewBox="0 0 280 194" className="w-full max-w-[280px] h-auto text-zinc-800 dark:text-zinc-200">
          <circle cx="140" cy="98" r="68" fill="none" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.8" />
          {/* Inscribed trapezoid A(81.1,132) B(101,42.3) C(179,42.3) D(198.9,132) */}
          <polygon points="81.1,132 101,42.3 179,42.3 198.9,132" fill="rgba(59,130,246,0.1)" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          {/* Diagonals */}
          <line x1="81.1" y1="132" x2="179" y2="42.3" stroke="#10b981" strokeWidth="1.9" strokeDasharray="4 3" />
          <line x1="198.9" y1="132" x2="101" y2="42.3" stroke="#10b981" strokeWidth="1.9" strokeDasharray="4 3" />

          <circle cx="81.1" cy="132" r="2.8" fill="currentColor" />
          <circle cx="101" cy="42.3" r="2.8" fill="currentColor" />
          <circle cx="179" cy="42.3" r="2.8" fill="currentColor" />
          <circle cx="198.9" cy="132" r="2.8" fill="currentColor" />

          <text x="72" y="143" textAnchor="end" fontSize="11" fill="currentColor">A</text>
          <text x="95" y="34" textAnchor="end" fontSize="11" fill="currentColor">B</text>
          <text x="185" y="34" textAnchor="start" fontSize="11" fill="currentColor">C</text>
          <text x="208" y="143" textAnchor="start" fontSize="11" fill="currentColor">D</text>

          <text x="140" y="37" textAnchor="middle" fontSize="10.5" fill="#3b82f6" className="font-mono-num">
            {pStr(params, 'a', 'a')}
          </text>
          <text x="140" y="146" textAnchor="middle" fontSize="10.5" fill="#3b82f6" className="font-mono-num">
            {pStr(params, 'b', 'b')}
          </text>
          <text x="80" y="87" textAnchor="end" fontSize="10.5" fill="#f59e0b" className="font-mono-num">
            {pStr(params, 'c', 'c')}
          </text>
          <text x="199" y="87" textAnchor="start" fontSize="10.5" fill="#f59e0b" className="font-mono-num">
            {pStr(params, 'c', 'c')}
          </text>
          <text x="155" y="96" fontSize="10.5" fill="#10b981" className="font-mono-num">
            {pStr(params, 'd', 'd')}
          </text>
        </svg>
      )}

      {/* 6. Tangent and secant from external point A(40,115), O(205,95), R=62 -> K(175.1,40.7), B(146.3,115), C(263.7,115) */}
      {type === 'tangent_secant' && (
        <svg viewBox="0 0 320 182" className="w-full max-w-[320px] h-auto text-zinc-800 dark:text-zinc-200">
          <circle cx="205" cy="95" r="62" fill="rgba(59,130,246,0.05)" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.9" />
          {/* Radius to tangent point K */}
          <line x1="205" y1="95" x2="175.1" y2="40.7" stroke="currentColor" strokeOpacity="0.45" strokeDasharray="3 3" strokeWidth="1.4" />
          {/* Tangent AK */}
          <line x1="40" y1="115" x2="175.1" y2="40.7" stroke="#3b82f6" strokeWidth="2.3" />
          {/* Secant ABC */}
          <line x1="40" y1="115" x2="263.7" y2="115" stroke="#10b981" strokeWidth="2.2" />

          <circle cx="205" cy="95" r="2.6" fill="currentColor" />
          <circle cx="40" cy="115" r="3.5" fill="currentColor" />
          <circle cx="175.1" cy="40.7" r="3.8" fill="#3b82f6" />
          <circle cx="146.3" cy="115" r="3.5" fill="#10b981" />
          <circle cx="263.7" cy="115" r="3.5" fill="#10b981" />

          <text x="32" y="119" textAnchor="end" fontSize="11" fill="currentColor">A</text>
          <text x="175" y="29" textAnchor="middle" fontSize="11" fill="#3b82f6">K</text>
          <text x="142" y="131" textAnchor="middle" fontSize="11" fill="#10b981">B</text>
          <text x="272" y="129" textAnchor="start" fontSize="11" fill="#10b981">C</text>
          <text x="213" y="96" fontSize="10" fill="currentColor" fillOpacity="0.65">O</text>

          <text x="98" y="68" textAnchor="end" fontSize="10.5" fill="#3b82f6" className="font-mono-num">
            {pStr(params, 'ak', 'AK')}
          </text>
          <text x="93" y="131" textAnchor="middle" fontSize="10.5" fill="#10b981" className="font-mono-num">
            {pStr(params, 'ab', 'AB')}
          </text>
          <text x="205" y="131" textAnchor="middle" fontSize="10.5" fill="#10b981" className="font-mono-num">
            {pStr(params, 'bc', 'BC')}
          </text>
          <text x="72" y="168" textAnchor="middle" fontSize="10" fill="currentColor" fillOpacity="0.7" className="font-mono-num">
            AK² = AB · AC
          </text>
        </svg>
      )}

      {/* 7. Inscribed circle in right triangle (A(60,40), C(60,145), B(200,145); r=35, I(95,110)) */}
      {type === 'circle_incircle_right' && (
        <svg viewBox="0 0 280 182" className="w-full max-w-[280px] h-auto text-zinc-800 dark:text-zinc-200">
          <polygon points="60,40 60,145 200,145" fill="rgba(59,130,246,0.08)" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          <polyline points="60,133 72,133 72,145" fill="none" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.4" />
          <circle cx="95" cy="110" r="35" fill="rgba(16,185,129,0.12)" stroke="#10b981" strokeWidth="2" />
          <circle cx="95" cy="110" r="2.8" fill="#10b981" />

          {/* Radii to tangent points */}
          <line x1="95" y1="110" x2="60" y2="110" stroke="#10b981" strokeDasharray="3 2" strokeWidth="1.4" />
          <line x1="95" y1="110" x2="95" y2="145" stroke="#10b981" strokeDasharray="3 2" strokeWidth="1.4" />
          <line x1="95" y1="110" x2="116" y2="82" stroke="#10b981" strokeDasharray="3 2" strokeWidth="1.4" />

          <text x="51" y="42" textAnchor="end" fontSize="11" fill="currentColor">A</text>
          <text x="51" y="154" textAnchor="end" fontSize="11" fill="currentColor">C</text>
          <text x="208" y="154" textAnchor="start" fontSize="11" fill="currentColor">B</text>
          <text x="109" y="101" fontSize="10.5" fill="#10b981" className="font-mono-num">
            {pStr(params, 'r', 'r')}
          </text>
          <text x="48" y="92" textAnchor="end" fontSize="11" fill="#3b82f6" className="font-mono-num">
            {pStr(params, 'a', 'a')}
          </text>
          <text x="132" y="162" textAnchor="middle" fontSize="11" fill="#3b82f6" className="font-mono-num">
            {pStr(params, 'b', 'b')}
          </text>
          <text x="148" y="83" textAnchor="start" fontSize="11" fill="currentColor" className="font-mono-num">
            {pStr(params, 'c', 'c')}
          </text>
          <text x="218" y="55" textAnchor="middle" fontSize="10" fill="#10b981" className="font-mono-num">
            r = (a+b−c)/2
          </text>
        </svg>
      )}

      {/* 8. Regular square pyramid SABCD with center O, height h, and parallel section */}
      {type === 'pyramid_section' && (
        <svg viewBox="0 0 290 192" className="w-full max-w-[290px] h-auto text-zinc-800 dark:text-zinc-200">
          {/* Base back edges dashed */}
          <line x1="55" y1="152" x2="105" y2="112" stroke="currentColor" strokeOpacity="0.55" strokeDasharray="4 3" strokeWidth="1.5" />
          <line x1="105" y1="112" x2="238" y2="122" stroke="currentColor" strokeOpacity="0.55" strokeDasharray="4 3" strokeWidth="1.5" />
          <line x1="146.5" y1="22" x2="105" y2="112" stroke="currentColor" strokeOpacity="0.55" strokeDasharray="4 3" strokeWidth="1.5" />
          {/* Base diagonals dashed */}
          <line x1="55" y1="152" x2="238" y2="122" stroke="currentColor" strokeOpacity="0.25" strokeDasharray="3 3" strokeWidth="1.2" />
          <line x1="188" y1="162" x2="105" y2="112" stroke="currentColor" strokeOpacity="0.25" strokeDasharray="3 3" strokeWidth="1.2" />

          {/* Parallel section */}
          <polygon points="100.8,87 167.3,92 192.3,72 125.8,67" fill="rgba(59,130,246,0.2)" stroke="#3b82f6" strokeWidth="1.7" strokeLinejoin="round" />

          {/* Front base edges */}
          <polyline points="55,152 188,162 238,122" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
          {/* Front lateral edges */}
          <line x1="146.5" y1="22" x2="55" y2="152" stroke="currentColor" strokeWidth="1.9" />
          <line x1="146.5" y1="22" x2="188" y2="162" stroke="currentColor" strokeWidth="1.9" />
          <line x1="146.5" y1="22" x2="238" y2="122" stroke="currentColor" strokeWidth="1.9" />

          {/* Height SO */}
          <line x1="146.5" y1="22" x2="146.5" y2="137" stroke="#f59e0b" strokeDasharray="3.5 2.5" strokeWidth="1.8" />
          <polyline points="146.5,127 156.5,127 156.5,137" fill="none" stroke="#f59e0b" strokeWidth="1.3" />
          <circle cx="146.5" cy="137" r="2.6" fill="#f59e0b" />

          <text x="146.5" y="15" textAnchor="middle" fontSize="11.5" fill="currentColor">S</text>
          <text x="45" y="158" textAnchor="end" fontSize="11" fill="currentColor">A</text>
          <text x="192" y="175" textAnchor="middle" fontSize="11" fill="currentColor">B</text>
          <text x="247" y="124" textAnchor="start" fontSize="11" fill="currentColor">C</text>
          <text x="100" y="106" textAnchor="end" fontSize="11" fill="currentColor" fillOpacity="0.75">D</text>
          <text x="138" y="147" textAnchor="end" fontSize="10.5" fill="#f59e0b">O</text>
          <text x="152" y="108" fontSize="10.5" fill="#f59e0b" className="font-mono-num">
            {pStr(params, 'h', 'h')}
          </text>
          {params?.side !== undefined && (
            <text x="120" y="172" textAnchor="middle" fontSize="10.5" fill="#3b82f6" className="font-mono-num">
              {String(params.side)}
            </text>
          )}
          {params?.edge !== undefined && (
            <text x="220" y="74" textAnchor="start" fontSize="10.5" fill="currentColor" className="font-mono-num">
              {String(params.edge)}
            </text>
          )}
        </svg>
      )}

      {/* 9. Regular tetrahedron inscribed in a cube */}
      {type === 'tetrahedron_cube' && (
        <svg viewBox="0 0 260 192" className="w-full max-w-[260px] h-auto text-zinc-800 dark:text-zinc-200">
          {/* Hidden cube edges */}
          <line x1="65" y1="155" x2="105" y2="127" stroke="currentColor" strokeOpacity="0.35" strokeDasharray="3 3" strokeWidth="1.3" />
          <line x1="105" y1="127" x2="195" y2="127" stroke="currentColor" strokeOpacity="0.35" strokeDasharray="3 3" strokeWidth="1.3" />
          <line x1="105" y1="127" x2="105" y2="37" stroke="currentColor" strokeOpacity="0.35" strokeDasharray="3 3" strokeWidth="1.3" />

          {/* Visible cube frame */}
          <rect x="65" y="65" width="90" height="90" fill="none" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.5" />
          <polyline points="65,65 105,37 195,37 195,127 155,155" fill="none" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.5" />
          <line x1="155" y1="65" x2="195" y2="37" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.5" />

          {/* Inscribed regular tetrahedron A1(65,65), C1(195,37), B(155,155), D(105,127) */}
          <polygon points="65,65 195,37 155,155" fill="rgba(59,130,246,0.16)" stroke="#3b82f6" strokeWidth="2.1" strokeLinejoin="round" />
          <line x1="65" y1="65" x2="105" y2="127" stroke="#3b82f6" strokeDasharray="4 3" strokeWidth="1.7" />
          <line x1="195" y1="37" x2="105" y2="127" stroke="#3b82f6" strokeDasharray="4 3" strokeWidth="1.7" />
          <line x1="155" y1="155" x2="105" y2="127" stroke="#3b82f6" strokeDasharray="4 3" strokeWidth="1.7" />

          <circle cx="65" cy="65" r="3.2" fill="#3b82f6" />
          <circle cx="195" cy="37" r="3.2" fill="#3b82f6" />
          <circle cx="155" cy="155" r="3.2" fill="#3b82f6" />
          <circle cx="105" cy="127" r="3.2" fill="#3b82f6" />

          <text x="56" y="64" textAnchor="end" fontSize="10.5" fill="#3b82f6">A₁</text>
          <text x="202" y="38" textAnchor="start" fontSize="10.5" fill="#3b82f6">C₁</text>
          <text x="158" y="170" textAnchor="middle" fontSize="10.5" fill="#3b82f6">B</text>
          <text x="108" y="121" textAnchor="start" fontSize="10.5" fill="#3b82f6">D</text>
          <text x="110" y="171" textAnchor="middle" fontSize="10.5" fill="currentColor" className="font-mono-num">
            {pStr(params, 'edge', 'a')}
          </text>
          <text x="225" y="168" textAnchor="middle" fontSize="10" fill="#10b981" className="font-mono-num">
            V = a³/3
          </text>
        </svg>
      )}

      {/* 10. Kinematics velocity-time graph */}
      {type === 'kinematics_graph' && (
        <svg viewBox="0 0 320 172" className="w-full max-w-[320px] h-auto text-zinc-800 dark:text-zinc-200">
          {sharedDefs}
          <line x1="44" y1="138" x2="296" y2="138" stroke="currentColor" strokeOpacity="0.65" strokeWidth="1.6" markerEnd={mMuted} />
          <line x1="44" y1="142" x2="44" y2="16" stroke="currentColor" strokeOpacity="0.65" strokeWidth="1.6" markerEnd={mMuted} />

          <polygon points="44,104 228,40 228,138 44,138" fill="rgba(59,130,246,0.16)" />
          <line x1="44" y1="104" x2="228" y2="40" stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="228" y1="40" x2="228" y2="138" stroke="currentColor" strokeDasharray="3 3" strokeOpacity="0.5" />
          <line x1="44" y1="40" x2="228" y2="40" stroke="currentColor" strokeDasharray="3 3" strokeOpacity="0.35" />

          <circle cx="44" cy="104" r="3" fill="#3b82f6" />
          <circle cx="228" cy="40" r="3.5" fill="#3b82f6" />

          <text x="24" y="23" textAnchor="middle" fontSize="11" fill="currentColor" className="font-mono-num">v(t)</text>
          <text x="292" y="153" textAnchor="middle" fontSize="11" fill="currentColor" className="font-mono-num">t</text>
          <text x="36" y="107" textAnchor="end" fontSize="10.5" fill="currentColor" className="font-mono-num">
            {pStr(params, 'v0', 'v₀')}
          </text>
          <text x="36" y="44" textAnchor="end" fontSize="10.5" fill="currentColor" className="font-mono-num">v</text>
          <text x="228" y="153" textAnchor="middle" fontSize="10.5" fill="currentColor" className="font-mono-num">
            {pStr(params, 't', 't₁')}
          </text>
          <text x="136" y="108" textAnchor="middle" fontSize="11" fill="#3b82f6" className="font-mono-num">S = площадь</text>
        </svg>
      )}

      {/* 11. Inclined plane (exact 5-12-13 wedge: A(35,145), B(275,145), C(275,45), alpha=22.62°, block flush at M(155,95), CM at (150.4, 83.9)) */}
      {type === 'inclined_plane' && (
        <svg viewBox="0 0 320 182" className="w-full max-w-[320px] h-auto text-zinc-800 dark:text-zinc-200">
          {sharedDefs}
          <polygon points="35,145 275,145 275,45" fill="rgba(113,113,122,0.12)" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          {/* Angle arc alpha at (35,145) */}
          <path d="M 74 145 A 39 39 0 0 0 71 130" fill="none" stroke="currentColor" strokeOpacity="0.65" strokeWidth="1.5" />
          <text x="82" y="139" fontSize="11" fill="currentColor" className="font-mono-num">
            {pStr(params, 'angle', 'α')}
          </text>

          {/* Block & slope-aligned forces */}
          <g transform="translate(155, 95) rotate(-22.62)">
            <rect x="-20" y="-24" width="40" height="24" rx="3" fill="rgba(59,130,246,0.22)" stroke="#3b82f6" strokeWidth="2" />
            <text x="0" y="-8.5" textAnchor="middle" fontSize="10" fill="#3b82f6" className="font-mono-num">
              {pStr(params, 'm', 'm')}
            </text>
            {/* Normal N */}
            <line x1="0" y1="-12" x2="0" y2="-56" stroke="#10b981" strokeWidth="2" markerEnd={mGreen} />
            <text x="7" y="-50" fontSize="10.5" fill="#10b981" className="font-mono-num">N</text>
            {/* Friction or Tension along slope */}
            <line x1="0" y1="-12" x2="48" y2="-12" stroke="#f59e0b" strokeWidth="2" markerEnd={mAmber} />
            {params?.tLabel ? (
              <text x="48" y="-19" textAnchor="middle" fontSize="10.5" fill="#f59e0b" className="font-mono-num">
                {String(params.tLabel)}
              </text>
            ) : (
              <text x="46" y="-19" textAnchor="middle" fontSize="10.5" fill="#f59e0b" className="font-mono-num">
                F<tspan fontSize="7.5" dy="2">тр</tspan>
              </text>
            )}
          </g>

          {/* Exact CM dot and vertical gravity mg */}
          <circle cx="150.4" cy="83.9" r="2.5" fill="#ef4444" />
          <line x1="150.4" y1="83.9" x2="150.4" y2="136" stroke="#ef4444" strokeWidth="2" markerEnd={mRed} />
          <text x="157" y="131" fontSize="10.5" fill="#ef4444" className="font-mono-num">mg</text>
        </svg>
      )}

      {/* 12. Horizontal surface friction */}
      {type === 'horizontal_friction' && (
        <svg viewBox="0 0 320 168" className="w-full max-w-[320px] h-auto text-zinc-800 dark:text-zinc-200">
          {sharedDefs}
          {/* Floor and ground hatch */}
          <line x1="25" y1="118" x2="295" y2="118" stroke="currentColor" strokeWidth="2" />
          {[35, 55, 75, 95, 115, 135, 155, 175, 195, 215, 235, 255, 275].map((x) => (
            <line key={x} x1={x} y1="118" x2={x - 7} y2="127" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.2" />
          ))}

          {/* Block flush on floor */}
          <rect x="128" y="78" width="60" height="40" rx="4" fill="rgba(59,130,246,0.2)" stroke="#3b82f6" strokeWidth="2" />
          <circle cx="158" cy="98" r="2.6" fill="currentColor" />
          <text x="158" y="92" textAnchor="middle" fontSize="10.5" fill="#3b82f6" className="font-mono-num">
            {pStr(params, 'm', 'm')}
          </text>

          {/* Normal N */}
          <line x1="158" y1="98" x2="158" y2="30" stroke="#10b981" strokeWidth="2" markerEnd={mGreen} />
          <text x="166" y="37" fontSize="11" fill="#10b981" className="font-mono-num">N</text>

          {/* Gravity mg */}
          <line x1="158" y1="98" x2="158" y2="154" stroke="#ef4444" strokeWidth="2" markerEnd={mRed} />
          <text x="166" y="152" fontSize="11" fill="#ef4444" className="font-mono-num">mg</text>

          {/* Friction F_tr pointing left */}
          <line x1="128" y1="106" x2="66" y2="106" stroke="#f59e0b" strokeWidth="2.1" markerEnd={mAmber} />
          <text x="95" y="97" textAnchor="middle" fontSize="10.5" fill="#f59e0b" className="font-mono-num">
            F<tspan fontSize="7.5" dy="2">тр</tspan>
          </text>

          {/* Velocity vector right */}
          <line x1="188" y1="94" x2="246" y2="94" stroke="#3b82f6" strokeWidth="2.1" markerEnd={mBlue} />
          <text x="242" y="84" textAnchor="middle" fontSize="11" fill="#3b82f6" className="font-mono-num">v</text>

          <text x="262" y="138" textAnchor="middle" fontSize="10" fill="currentColor" fillOpacity="0.7" className="font-mono-num">
            {pStr(params, 'mu', 'μ')}
          </text>
        </svg>
      )}

      {/* 13. Simple DC circuit (broken wires around component gaps — zero cover boxes!) */}
      {type === 'dc_circuit' && (
        <svg viewBox="0 0 320 176" className="w-full max-w-[320px] h-auto text-zinc-800 dark:text-zinc-200">
          {sharedDefs}
          {/* Wire loop leaving clean gap [126..194] at top for R, and [152..168] at bottom for battery */}
          <path d="M 126 38 H 56 Q 50 38 50 44 V 130 Q 50 136 56 136 H 152" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M 194 38 H 264 Q 270 38 270 44 V 130 Q 270 136 264 136 H 168" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />

          {/* Resistor R */}
          <rect x="126" y="26" width="68" height="24" rx="3" fill="rgba(59,130,246,0.12)" stroke="#3b82f6" strokeWidth="2" />
          <text x="160" y="42" textAnchor="middle" fontSize="11" fill="#3b82f6" className="font-mono-num">
            {pStr(params, 'r', 'R')}
          </text>

          {/* EMF Battery (+ long thin left plate at x=152, - short thick right plate at x=168) */}
          <line x1="152" y1="118" x2="152" y2="154" stroke="#ef4444" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="168" y1="126" x2="168" y2="146" stroke="#ef4444" strokeWidth="4" strokeLinecap="round" />
          <text x="142" y="125" textAnchor="middle" fontSize="11" fill="#ef4444" className="font-mono-num">+</text>
          <text x="178" y="125" textAnchor="middle" fontSize="11" fill="#ef4444" className="font-mono-num">−</text>
          <text x="160" y="168" textAnchor="middle" fontSize="11.5" fill="#ef4444" className="font-mono-num">
            {params?.emf ? (
              `${params.emf}, r = ${params.rInt ?? '?'}`
            ) : (
              <>
                <tspan fontFamily="Georgia, 'Times New Roman', serif" fontStyle="italic">ℰ</tspan>, r
              </>
            )}
          </text>

          {/* Current arrow on left wire */}
          <line x1="34" y1="104" x2="34" y2="70" stroke="#10b981" strokeWidth="2" markerEnd={mGreen} />
          <text x="23" y="91" textAnchor="middle" fontSize="11.5" fill="#10b981" className="font-mono-num">I</text>
        </svg>
      )}

      {/* 14. Mixed DC circuit: EMF + series R1 + two parallel R2 || R3 */}
      {type === 'dc_circuit_mixed' && (
        <svg viewBox="0 0 360 194" className="w-full max-w-[360px] h-auto text-zinc-800 dark:text-zinc-200">
          {sharedDefs}
          {/* Left vertical + top wire up to R1 */}
          <path d="M 168 148 H 56 Q 50 148 50 142 V 56 Q 50 50 56 50 H 78" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
          {/* Series resistor R1 */}
          <rect x="78" y="38" width="60" height="24" rx="3" fill="rgba(59,130,246,0.14)" stroke="#3b82f6" strokeWidth="2" />
          <text x="108" y="54" textAnchor="middle" fontSize="10.5" fill="#3b82f6" className="font-mono-num">
            {pStr(params, 'r1', 'R₁')}
          </text>

          {/* Wire from R1 to split node (166, 50) */}
          <line x1="138" y1="50" x2="166" y2="50" stroke="currentColor" strokeWidth="1.9" />
          <circle cx="166" cy="50" r="3.4" fill="currentColor" />

          {/* Upper parallel branch (y=26) */}
          <polyline points="166,50 166,26 198,26" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
          <rect x="198" y="14" width="64" height="24" rx="3" fill="rgba(59,130,246,0.1)" stroke="#3b82f6" strokeWidth="1.9" />
          <text x="230" y="30" textAnchor="middle" fontSize="10.5" fill="#3b82f6" className="font-mono-num">
            {pStr(params, 'r2', 'R₂')}
          </text>
          <polyline points="262,26 294,26 294,50" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />

          {/* Lower parallel branch (y=74) */}
          <polyline points="166,50 166,74 198,74" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
          <rect x="198" y="62" width="64" height="24" rx="3" fill="rgba(59,130,246,0.1)" stroke="#3b82f6" strokeWidth="1.9" />
          <text x="230" y="78" textAnchor="middle" fontSize="10.5" fill="#3b82f6" className="font-mono-num">
            {pStr(params, 'r3', 'R₃')}
          </text>
          <polyline points="262,74 294,74 294,50" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />

          {/* Rejoin node (294, 50) -> right wire -> bottom battery */}
          <circle cx="294" cy="50" r="3.4" fill="currentColor" />
          <path d="M 294 50 H 314 Q 320 50 320 56 V 142 Q 320 148 314 148 H 186" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />

          {/* EMF Battery at x=168 (+) and x=186 (-) */}
          <line x1="168" y1="130" x2="168" y2="166" stroke="#ef4444" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="186" y1="138" x2="186" y2="158" stroke="#ef4444" strokeWidth="4" strokeLinecap="round" />
          <text x="157" y="137" textAnchor="middle" fontSize="11" fill="#ef4444" className="font-mono-num">+</text>
          <text x="197" y="137" textAnchor="middle" fontSize="11" fill="#ef4444" className="font-mono-num">−</text>
          <text x="177" y="182" textAnchor="middle" fontSize="11.5" fill="#ef4444" className="font-mono-num">
            {params?.emf ? (
              <>
                <tspan fontFamily="Georgia, 'Times New Roman', serif" fontStyle="italic">ℰ</tspan> = {params.emf}, r = {params.rInt ?? '1 Ом'}
              </>
            ) : (
              <>
                <tspan fontFamily="Georgia, 'Times New Roman', serif" fontStyle="italic">ℰ</tspan>, r
              </>
            )}
          </text>

          {/* Current arrow on left wire */}
          <line x1="33" y1="118" x2="33" y2="82" stroke="#10b981" strokeWidth="2.1" markerEnd={mGreen} />
          <text x="21" y="104" textAnchor="middle" fontSize="11.5" fill="#10b981" className="font-mono-num">I</text>
        </svg>
      )}

      {/* 15. Parallel resistors R1 || R2 */}
      {type === 'dc_circuit_parallel' && (
        <svg viewBox="0 0 320 162" className="w-full max-w-[320px] h-auto text-zinc-800 dark:text-zinc-200">
          <line x1="34" y1="81" x2="88" y2="81" stroke="currentColor" strokeWidth="1.9" />
          <line x1="232" y1="81" x2="286" y2="81" stroke="currentColor" strokeWidth="1.9" />
          <circle cx="34" cy="81" r="3.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="286" cy="81" r="3.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="88" cy="81" r="3.4" fill="currentColor" />
          <circle cx="232" cy="81" r="3.4" fill="currentColor" />

          {/* Upper branch */}
          <polyline points="88,81 88,42 126,42" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
          <rect x="126" y="30" width="68" height="24" rx="3" fill="rgba(59,130,246,0.12)" stroke="#3b82f6" strokeWidth="2" />
          <text x="160" y="46" textAnchor="middle" fontSize="11" fill="#3b82f6" className="font-mono-num">
            {pStr(params, 'r1', 'R₁')}
          </text>
          <polyline points="194,42 232,42 232,81" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />

          {/* Lower branch */}
          <polyline points="88,81 88,120 126,120" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
          <rect x="126" y="108" width="68" height="24" rx="3" fill="rgba(59,130,246,0.12)" stroke="#3b82f6" strokeWidth="2" />
          <text x="160" y="124" textAnchor="middle" fontSize="11" fill="#3b82f6" className="font-mono-num">
            {pStr(params, 'r2', 'R₂')}
          </text>
          <polyline points="194,120 232,120 232,81" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />

          <text x="24" y="85" textAnchor="end" fontSize="11" fill="currentColor">A</text>
          <text x="296" y="85" textAnchor="start" fontSize="11" fill="currentColor">B</text>
        </svg>
      )}

      {/* 16. Two parallel capacitors C1 (charged to U) & C2 (uncharged) connected via switch K */}
      {type === 'capacitor_circuit' && (
        <svg viewBox="0 0 320 174" className="w-full max-w-[320px] h-auto text-zinc-800 dark:text-zinc-200">
          {/* Top branch C1 */}
          <polyline points="64,88 64,40 152,40" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
          <polyline points="168,40 256,40 256,88" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
          {/* C1 parallel plates */}
          <line x1="152" y1="22" x2="152" y2="58" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" />
          <line x1="168" y1="22" x2="168" y2="58" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" />
          <text x="140" y="25" textAnchor="end" fontSize="10.5" fill="#ef4444" className="font-mono-num">+</text>
          <text x="180" y="25" textAnchor="start" fontSize="10.5" fill="#3b82f6" className="font-mono-num">−</text>
          <text x="160" y="72" textAnchor="middle" fontSize="10.5" fill="#3b82f6" className="font-mono-num">
            {pStr(params, 'c1', 'C₁')} ({pStr(params, 'u', 'U')})
          </text>

          {/* Bottom branch C2 */}
          <polyline points="64,88 64,132 152,132" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
          <polyline points="168,132 256,132 256,88" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
          <line x1="152" y1="114" x2="152" y2="150" stroke="#10b981" strokeWidth="3" strokeLinecap="round" />
          <line x1="168" y1="114" x2="168" y2="150" stroke="#10b981" strokeWidth="3" strokeLinecap="round" />
          <text x="160" y="164" textAnchor="middle" fontSize="10.5" fill="#10b981" className="font-mono-num">
            {pStr(params, 'c2', 'C₂')}
          </text>

          {/* Switch K on left vertical branch */}
          <circle cx="64" cy="70" r="3" fill="#f59e0b" />
          <circle cx="64" cy="96" r="3" fill="#f59e0b" />
          <line x1="64" y1="96" x2="50" y2="73" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" />
          <text x="41" y="88" textAnchor="end" fontSize="10.5" fill="#f59e0b" className="font-mono-num">K</text>
        </svg>
      )}

      {/* 17. Wheatstone bridge R1..R5 */}
      {type === 'wheatstone_bridge' && (
        <svg viewBox="0 0 340 190" className="w-full max-w-[340px] h-auto text-zinc-800 dark:text-zinc-200">
          {/* Input terminals */}
          <line x1="28" y1="95" x2="56" y2="95" stroke="currentColor" strokeWidth="1.9" />
          <line x1="284" y1="95" x2="312" y2="95" stroke="currentColor" strokeWidth="1.9" />
          <circle cx="28" cy="95" r="3.4" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="312" cy="95" r="3.4" fill="none" stroke="currentColor" strokeWidth="1.8" />

          {/* Left split A(56,95) to top-left & bottom-left */}
          <polyline points="56,95 56,36 86,36" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <polyline points="56,95 56,154 86,154" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="56" cy="95" r="3.2" fill="currentColor" />

          {/* R1 & R2 */}
          <rect x="86" y="25" width="54" height="22" rx="3" fill="rgba(59,130,246,0.12)" stroke="#3b82f6" strokeWidth="1.8" />
          <text x="113" y="40" textAnchor="middle" fontSize="10" fill="#3b82f6" className="font-mono-num">{pStr(params, 'r1', 'R₁')}</text>
          <line x1="140" y1="36" x2="200" y2="36" stroke="currentColor" strokeWidth="1.8" />
          <rect x="200" y="25" width="54" height="22" rx="3" fill="rgba(59,130,246,0.12)" stroke="#3b82f6" strokeWidth="1.8" />
          <text x="227" y="40" textAnchor="middle" fontSize="10" fill="#3b82f6" className="font-mono-num">{pStr(params, 'r2', 'R₂')}</text>

          {/* R3 & R4 */}
          <rect x="86" y="143" width="54" height="22" rx="3" fill="rgba(16,185,129,0.12)" stroke="#10b981" strokeWidth="1.8" />
          <text x="113" y="158" textAnchor="middle" fontSize="10" fill="#10b981" className="font-mono-num">{pStr(params, 'r3', 'R₃')}</text>
          <line x1="140" y1="154" x2="200" y2="154" stroke="currentColor" strokeWidth="1.8" />
          <rect x="200" y="143" width="54" height="22" rx="3" fill="rgba(16,185,129,0.12)" stroke="#10b981" strokeWidth="1.8" />
          <text x="227" y="158" textAnchor="middle" fontSize="10" fill="#10b981" className="font-mono-num">{pStr(params, 'r4', 'R₄')}</text>

          {/* Right rejoin B(284,95) */}
          <polyline points="254,36 284,36 284,95" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <polyline points="254,154 284,154 284,95" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="284" cy="95" r="3.2" fill="currentColor" />

          {/* Bridge R5 between (170,36) and (170,154) */}
          <line x1="170" y1="36" x2="170" y2="70" stroke="currentColor" strokeWidth="1.8" />
          <rect x="152" y="70" width="36" height="50" rx="3" fill="rgba(245,158,11,0.12)" stroke="#f59e0b" strokeWidth="1.8" />
          <text x="170" y="99" textAnchor="middle" fontSize="10" fill="#f59e0b" className="font-mono-num">{pStr(params, 'r5', 'R₅')}</text>
          <line x1="170" y1="120" x2="170" y2="154" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="170" cy="36" r="3.2" fill="currentColor" />
          <circle cx="170" cy="154" r="3.2" fill="currentColor" />

          <text x="18" y="99" textAnchor="end" fontSize="10.5" fill="currentColor">A</text>
          <text x="322" y="99" textAnchor="start" fontSize="10.5" fill="currentColor">B</text>
        </svg>
      )}

      {/* 18. Triangle of equal resistors R */}
      {type === 'resistor_triangle' && (
        <svg viewBox="0 0 280 182" className="w-full max-w-[280px] h-auto text-zinc-800 dark:text-zinc-200">
          {/* Terminal leads A & B */}
          <line x1="30" y1="142" x2="68" y2="142" stroke="currentColor" strokeWidth="1.9" />
          <line x1="212" y1="142" x2="250" y2="142" stroke="currentColor" strokeWidth="1.9" />
          <circle cx="30" cy="142" r="3.4" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="250" cy="142" r="3.4" fill="none" stroke="currentColor" strokeWidth="1.8" />

          {/* Bottom side A(68,142) -> B(212,142) */}
          <line x1="68" y1="142" x2="112" y2="142" stroke="currentColor" strokeWidth="1.9" />
          <rect x="112" y="131" width="56" height="22" rx="3" fill="rgba(59,130,246,0.12)" stroke="#3b82f6" strokeWidth="1.8" />
          <text x="140" y="146" textAnchor="middle" fontSize="10.5" fill="#3b82f6" className="font-mono-num">{pStr(params, 'r', 'R')}</text>
          <line x1="168" y1="142" x2="212" y2="142" stroke="currentColor" strokeWidth="1.9" />

          {/* Left side A(68,142) -> C(140,28), midpoint (104,85), angle -57.7° */}
          <line x1="68" y1="142" x2="89" y2="108.7" stroke="currentColor" strokeWidth="1.9" />
          <line x1="119" y1="61.3" x2="140" y2="28" stroke="currentColor" strokeWidth="1.9" />
          <g transform="translate(104, 85) rotate(-57.7)">
            <rect x="-28" y="-11" width="56" height="22" rx="3" fill="rgba(59,130,246,0.12)" stroke="#3b82f6" strokeWidth="1.8" />
            <text x="0" y="4" textAnchor="middle" fontSize="10.5" fill="#3b82f6" className="font-mono-num">{pStr(params, 'r', 'R')}</text>
          </g>

          {/* Right side C(140,28) -> B(212,142), midpoint (176,85), angle +57.7° */}
          <line x1="140" y1="28" x2="161" y2="61.3" stroke="currentColor" strokeWidth="1.9" />
          <line x1="191" y1="108.7" x2="212" y2="142" stroke="currentColor" strokeWidth="1.9" />
          <g transform="translate(176, 85) rotate(57.7)">
            <rect x="-28" y="-11" width="56" height="22" rx="3" fill="rgba(59,130,246,0.12)" stroke="#3b82f6" strokeWidth="1.8" />
            <text x="0" y="4" textAnchor="middle" fontSize="10.5" fill="#3b82f6" className="font-mono-num">{pStr(params, 'r', 'R')}</text>
          </g>

          <circle cx="68" cy="142" r="3.4" fill="#10b981" />
          <circle cx="212" cy="142" r="3.4" fill="#10b981" />
          <circle cx="140" cy="28" r="3" fill="currentColor" />
          <text x="20" y="146" textAnchor="end" fontSize="11" fill="#10b981">A</text>
          <text x="260" y="146" textAnchor="start" fontSize="11" fill="#10b981">B</text>
        </svg>
      )}

      {/* 19. Square of equal resistors R between opposite corners */}
      {type === 'resistor_square' && (
        <svg viewBox="0 0 280 184" className="w-full max-w-[280px] h-auto text-zinc-800 dark:text-zinc-200">
          <line x1="26" y1="92" x2="60" y2="92" stroke="currentColor" strokeWidth="1.9" />
          <line x1="220" y1="92" x2="254" y2="92" stroke="currentColor" strokeWidth="1.9" />
          <circle cx="26" cy="92" r="3.4" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="254" cy="92" r="3.4" fill="none" stroke="currentColor" strokeWidth="1.8" />

          {/* Diamond vertices A(60,92), B(140,24), C(220,92), D(140,160) */}
          {[
            { x1: 60, y1: 92, x2: 140, y2: 24, mx: 100, my: 58, ang: -40.4 },
            { x1: 140, y1: 24, x2: 220, y2: 92, mx: 180, my: 58, ang: 40.4 },
            { x1: 60, y1: 92, x2: 140, y2: 160, mx: 100, my: 126, ang: 40.4 },
            { x1: 140, y1: 160, x2: 220, y2: 92, mx: 180, my: 126, ang: -40.4 },
          ].map((e, idx) => {
            const dx = e.x2 - e.x1;
            const dy = e.y2 - e.y1;
            const len = Math.hypot(dx, dy);
            const ux = dx / len;
            const uy = dy / len;
            const half = 24;
            return (
              <g key={idx}>
                <line x1={e.x1} y1={e.y1} x2={e.mx - ux * half} y2={e.my - uy * half} stroke="currentColor" strokeWidth="1.9" />
                <line x1={e.mx + ux * half} y1={e.my + uy * half} x2={e.x2} y2={e.y2} stroke="currentColor" strokeWidth="1.9" />
                <g transform={`translate(${e.mx}, ${e.my}) rotate(${e.ang})`}>
                  <rect x={-half} y="-10" width={half * 2} height="20" rx="3" fill="rgba(59,130,246,0.12)" stroke="#3b82f6" strokeWidth="1.8" />
                  <text x="0" y="3.5" textAnchor="middle" fontSize="10" fill="#3b82f6" className="font-mono-num">{pStr(params, 'r', 'R')}</text>
                </g>
              </g>
            );
          })}

          <circle cx="60" cy="92" r="3.4" fill="#10b981" />
          <circle cx="220" cy="92" r="3.4" fill="#10b981" />
          <text x="17" y="96" textAnchor="end" fontSize="11" fill="#10b981">A</text>
          <text x="263" y="96" textAnchor="start" fontSize="11" fill="#10b981">C</text>
        </svg>
      )}

      {/* 20. 12-resistor cube across main diagonal */}
      {type === 'resistor_cube' && (
        <svg viewBox="0 0 290 210" className="w-full max-w-[290px] h-auto text-zinc-800 dark:text-zinc-200">
          {(() => {
            // Front: FLB(66,166), FRB(166,166), FRT(166,66), FLT(66,66)
            // Back:  BLB(116,130), BRB(216,130), BRT(216,30), BLT(116,30)
            const pts: Record<string, [number, number]> = {
              FLB: [66, 166],
              FRB: [166, 166],
              FRT: [166, 66],
              FLT: [66, 66],
              BLB: [116, 130],
              BRB: [216, 130],
              BRT: [216, 30],
              BLT: [116, 30],
            };
            const edges: [string, string, boolean][] = [
              ['FLB', 'BLB', true],
              ['BLB', 'BRB', true],
              ['BLB', 'BLT', true],
              ['FLB', 'FRB', false],
              ['FRB', 'FRT', false],
              ['FRT', 'FLT', false],
              ['FLT', 'FLB', false],
              ['FLT', 'BLT', false],
              ['BLT', 'BRT', false],
              ['FRT', 'BRT', false],
              ['FRB', 'BRB', false],
              ['BRB', 'BRT', false],
            ];
            return (
              <>
                {/* Terminal leads at FLB and BRT */}
                <line x1="30" y1="184" x2="66" y2="166" stroke="#10b981" strokeWidth="2.2" />
                <line x1="216" y1="30" x2="254" y2="16" stroke="#10b981" strokeWidth="2.2" />
                <circle cx="30" cy="184" r="3.4" fill="none" stroke="#10b981" strokeWidth="1.8" />
                <circle cx="254" cy="16" r="3.4" fill="none" stroke="#10b981" strokeWidth="1.8" />

                {edges.map(([aKey, bKey, back], idx) => {
                  const [x1, y1] = pts[aKey];
                  const [x2, y2] = pts[bKey];
                  const mx = (x1 + x2) / 2;
                  const my = (y1 + y2) / 2;
                  const dx = x2 - x1;
                  const dy = y2 - y1;
                  const len = Math.hypot(dx, dy);
                  const ux = dx / len;
                  const uy = dy / len;
                  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
                  const half = 11;
                  return (
                    <g key={idx} opacity={back ? 0.55 : 1}>
                      <line x1={x1} y1={y1} x2={mx - ux * half} y2={my - uy * half} stroke="currentColor" strokeWidth={back ? 1.4 : 1.8} />
                      <line x1={mx + ux * half} y1={my + uy * half} x2={x2} y2={y2} stroke="currentColor" strokeWidth={back ? 1.4 : 1.8} />
                      <g transform={`translate(${mx}, ${my}) rotate(${ang})`}>
                        <rect x={-half} y="-4.5" width={half * 2} height="9" rx="2" fill="rgba(59,130,246,0.18)" stroke="#3b82f6" strokeWidth="1.4" />
                      </g>
                    </g>
                  );
                })}

                <circle cx="66" cy="166" r="4" fill="#10b981" />
                <circle cx="216" cy="30" r="4" fill="#10b981" />
                <text x="24" y="196" textAnchor="middle" fontSize="11" fill="#10b981">A</text>
                <text x="262" y="20" textAnchor="start" fontSize="11" fill="#10b981">B</text>
                <text x="144" y="198" textAnchor="middle" fontSize="10.5" fill="#3b82f6" className="font-mono-num">
                  12 × {pStr(params, 'r', 'R')}
                </text>
              </>
            );
          })()}
        </svg>
      )}

      {/* 21. Movable + fixed pulley kinematic constraint system */}
      {type === 'pulley_system' && (
        <svg viewBox="0 0 300 192" className="w-full max-w-[300px] h-auto text-zinc-800 dark:text-zinc-200">
          {sharedDefs}
          {/* Ceiling support */}
          <line x1="48" y1="22" x2="236" y2="22" stroke="currentColor" strokeWidth="2.2" />
          {[58, 76, 94, 112, 130, 148, 166, 184, 202, 220].map((x) => (
            <line key={x} x1={x} y1="22" x2={x + 6} y2="14" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.2" />
          ))}

          {/* Fixed pulley axle & wheel at (168, 52), r=22 */}
          <line x1="168" y1="22" x2="168" y2="52" stroke="currentColor" strokeWidth="2" />
          <circle cx="168" cy="52" r="22" fill="rgba(59,130,246,0.12)" stroke="#3b82f6" strokeWidth="2" />
          <circle cx="168" cy="52" r="3.5" fill="currentColor" />

          {/* Movable pulley at (124, 114), r=22 */}
          <circle cx="124" cy="114" r="22" fill="rgba(16,185,129,0.12)" stroke="#10b981" strokeWidth="2" />
          <circle cx="124" cy="114" r="3.5" fill="currentColor" />

          {/* Exact tangent rope path: anchor(102,22) -> (102,114) -> under movable -> (146,114) -> (146,52) -> over fixed -> (190,116) */}
          <path
            d="M 102 22 V 114 A 22 22 0 0 0 146 114 V 52 A 22 22 0 0 1 190 52 V 118"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Mass m1 hanging from movable pulley axle (124,114) */}
          <line x1="124" y1="114" x2="124" y2="146" stroke="currentColor" strokeWidth="1.8" />
          <rect x="106" y="146" width="36" height="26" rx="4" fill="rgba(59,130,246,0.2)" stroke="#3b82f6" strokeWidth="1.9" />
          <text x="124" y="163" textAnchor="middle" fontSize="10.5" fill="#3b82f6" className="font-mono-num">
            {pStr(params, 'm1', 'm₁')}
          </text>

          {/* Mass m2 at end of rope (190, 118) */}
          <rect x="174" y="118" width="32" height="24" rx="4" fill="rgba(239,68,68,0.18)" stroke="#ef4444" strokeWidth="1.9" />
          <text x="190" y="134" textAnchor="middle" fontSize="10.5" fill="#ef4444" className="font-mono-num">
            {pStr(params, 'm2', 'm₂')}
          </text>

          {/* Kinematic velocity/acceleration arrows */}
          <line x1="80" y1="150" x2="80" y2="174" stroke="#3b82f6" strokeWidth="1.8" markerEnd={mBlue} />
          <text x="72" y="166" textAnchor="end" fontSize="10" fill="#3b82f6" className="font-mono-num">a₁</text>
          <line x1="222" y1="138" x2="222" y2="104" stroke="#ef4444" strokeWidth="1.8" markerEnd={mRed} />
          <text x="230" y="124" textAnchor="start" fontSize="10" fill="#ef4444" className="font-mono-num">2a₁</text>
        </svg>
      )}

      {/* 22. Converging lens (exact ray intersection: F=46, d=78, objH=36 -> f=112.125, img=(272.1, 141.75)) */}
      {type === 'convex_lens' && (
        <svg viewBox="0 0 330 176" className="w-full max-w-[330px] h-auto text-zinc-800 dark:text-zinc-200">
          {sharedDefs}
          {/* Optical axis */}
          <line x1="16" y1="90" x2="314" y2="90" stroke="currentColor" strokeOpacity="0.45" strokeDasharray="5 3" strokeWidth="1.4" />
          {/* Converging lens */}
          <line x1="160" y1="20" x2="160" y2="160" stroke="#3b82f6" strokeWidth="2.5" />
          <polyline points="154,28 160,18 166,28" fill="none" stroke="#3b82f6" strokeWidth="2" />
          <polyline points="154,152 160,162 166,152" fill="none" stroke="#3b82f6" strokeWidth="2" />

          {/* Ray 1: parallel -> refracted through F2(206,90) to exact image tip (272.1, 141.75) */}
          <line x1="82" y1="54" x2="160" y2="54" stroke="#f59e0b" strokeWidth="1.7" />
          <line x1="160" y1="54" x2="272.1" y2="141.75" stroke="#f59e0b" strokeWidth="1.7" />
          {/* Ray 2: straight through optical center O(160,90) to exact image tip (272.1, 141.75) */}
          <line x1="82" y1="54" x2="272.1" y2="141.75" stroke="#f59e0b" strokeDasharray="4 3" strokeWidth="1.5" />

          {/* Object arrow (82,90) -> (82,54) */}
          <line x1="82" y1="90" x2="82" y2="56" stroke="#10b981" strokeWidth="2.4" markerEnd={mGreen} />
          {/* Real inverted image arrow (272.1,90) -> (272.1,141.75) */}
          <line x1="272.1" y1="90" x2="272.1" y2="139.5" stroke="#ef4444" strokeWidth="2.4" markerEnd={mRed} />

          {/* Focal points & center */}
          <circle cx="114" cy="90" r="2.8" fill="currentColor" />
          <circle cx="206" cy="90" r="2.8" fill="currentColor" />
          <circle cx="160" cy="90" r="2.4" fill="#3b82f6" />

          <text x="114" y="105" textAnchor="middle" fontSize="10" fill="currentColor" className="font-mono-num">
            {pStr(params, 'F', 'F')}
          </text>
          <text x="206" y="81" textAnchor="middle" fontSize="10" fill="currentColor" className="font-mono-num">
            {pStr(params, 'F', 'F')}
          </text>

          {/* Distance labels d and f */}
          <line x1="82" y1="118" x2="160" y2="118" stroke="#10b981" strokeOpacity="0.6" strokeWidth="1.2" />
          <text x="121" y="131" textAnchor="middle" fontSize="10.5" fill="#10b981" className="font-mono-num">
            {pStr(params, 'd', 'd')}
          </text>
          <line x1="160" y1="74" x2="272" y2="74" stroke="#ef4444" strokeOpacity="0.6" strokeWidth="1.2" />
          <text x="228" y="68" textAnchor="middle" fontSize="10.5" fill="#ef4444" className="font-mono-num">
            {pStr(params, 'f', 'f')}
          </text>
        </svg>
      )}

      {/* 23. Diffraction grating d sin(phi) = k * lambda */}
      {type === 'diffraction_grating' && (
        <svg viewBox="0 0 320 176" className="w-full max-w-[320px] h-auto text-zinc-800 dark:text-zinc-200">
          {sharedDefs}
          {/* Incident parallel light rays */}
          {[56, 88, 120].map((y) => (
            <line key={y} x1="26" y1={y} x2="108" y2={y} stroke="#f59e0b" strokeWidth="1.8" markerEnd={mAmber} />
          ))}
          <text x="64" y="42" textAnchor="middle" fontSize="11" fill="#f59e0b" className="font-mono-num">
            {pStr(params, 'lambda', 'λ')}
          </text>

          {/* Grating bars with 3 clear slits centered at 56, 88, 120 */}
          <line x1="114" y1="24" x2="114" y2="48" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <line x1="114" y1="64" x2="114" y2="80" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <line x1="114" y1="96" x2="114" y2="112" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <line x1="114" y1="128" x2="114" y2="152" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          <text x="98" y="106" textAnchor="end" fontSize="10.5" fill="currentColor" className="font-mono-num">
            {pStr(params, 'd', 'd')}
          </text>

          {/* Central axis k = 0 */}
          <line x1="114" y1="88" x2="278" y2="88" stroke="currentColor" strokeOpacity="0.45" strokeDasharray="4 3" strokeWidth="1.4" />
          {/* Diffracted order rays */}
          <line x1="114" y1="88" x2="274" y2="38" stroke="#3b82f6" strokeWidth="2" markerEnd={mBlue} />
          <line x1="114" y1="88" x2="274" y2="138" stroke="#3b82f6" strokeWidth="2" markerEnd={mBlue} />
          <path d="M 154 88 A 40 40 0 0 0 152.2 76.1" fill="none" stroke="#10b981" strokeWidth="1.6" />
          <text x="163" y="80" fontSize="10.5" fill="#10b981" className="font-mono-num">φ</text>

          {/* Screen */}
          <line x1="278" y1="20" x2="278" y2="156" stroke="currentColor" strokeOpacity="0.55" strokeWidth="2" />
          <circle cx="278" cy="88" r="3" fill="currentColor" />
          <circle cx="278" cy="38" r="3.5" fill="#3b82f6" />
          <circle cx="278" cy="138" r="3.5" fill="#3b82f6" />
          <text x="285" y="42" fontSize="10" fill="#3b82f6" className="font-mono-num">k = +1</text>
          <text x="285" y="92" fontSize="10" fill="currentColor" className="font-mono-num">k = 0</text>
          <text x="285" y="142" fontSize="10" fill="#3b82f6" className="font-mono-num">k = −1</text>

          <text x="195" y="166" textAnchor="middle" fontSize="10" fill="currentColor" fillOpacity="0.7" className="font-mono-num">
            d sin φ = kλ
          </text>
        </svg>
      )}

      {/* 24. Projectile motion (exact Bézier M 38 140 Q 160 -12 282 140 -> tangent v0 to (82, 85.3), peak (160, 64)) */}
      {type === 'projectile_motion' && (
        <svg viewBox="0 0 320 176" className="w-full max-w-[320px] h-auto text-zinc-800 dark:text-zinc-200">
          {sharedDefs}
          <line x1="20" y1="140" x2="300" y2="140" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.8" />
          <path d="M 38 140 Q 160 -12 282 140" fill="none" stroke="#3b82f6" strokeWidth="2.3" strokeDasharray="5 3" />

          {/* Exact initial tangent vector v0 */}
          <line x1="38" y1="140" x2="82" y2="85.3" stroke="#10b981" strokeWidth="2.3" markerEnd={mGreen} />
          {/* Launch angle arc */}
          <path d="M 72 140 A 34 34 0 0 0 59.3 113.5" fill="none" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.4" />

          {/* Max height dashed line */}
          <line x1="160" y1="64" x2="160" y2="140" stroke="#f59e0b" strokeDasharray="3.5 2.5" strokeWidth="1.7" />
          <circle cx="160" cy="64" r="3" fill="#f59e0b" />
          <circle cx="38" cy="140" r="3.2" fill="#10b981" />
          <circle cx="282" cy="140" r="3.2" fill="#3b82f6" />

          <text x="68" y="80" fontSize="11" fill="#10b981" className="font-mono-num">
            {pStr(params, 'v0', 'v₀')}
          </text>
          <text x="74" y="131" fontSize="10.5" fill="currentColor" className="font-mono-num">
            {pStr(params, 'angle', 'α')}
          </text>
          <text x="167" y="106" fontSize="10.5" fill="#f59e0b" className="font-mono-num">
            H<tspan fontSize="7.5" dy="2.5">max</tspan>
          </text>
          <text x="160" y="157" textAnchor="middle" fontSize="10.5" fill="currentColor" fillOpacity="0.75" className="font-mono-num">
            L
          </text>
        </svg>
      )}

      {/* 25. Calorimetry phase transition curve */}
      {type === 'heat_calorimetry' && (
        <svg viewBox="0 0 320 174" className="w-full max-w-[320px] h-auto text-zinc-800 dark:text-zinc-200">
          {sharedDefs}
          <line x1="38" y1="140" x2="298" y2="140" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.5" markerEnd={mMuted} />
          <line x1="38" y1="144" x2="38" y2="18" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.5" markerEnd={mMuted} />

          {/* Phase temperature guide lines */}
          <line x1="38" y1="98" x2="282" y2="98" stroke="currentColor" strokeOpacity="0.2" strokeDasharray="3 3" strokeWidth="1.1" />
          <line x1="38" y1="48" x2="282" y2="48" stroke="currentColor" strokeOpacity="0.2" strokeDasharray="3 3" strokeWidth="1.1" />

          <polyline
            points="44,128 96,98 164,98 224,48 282,48"
            fill="none"
            stroke="#ef4444"
            strokeWidth="2.4"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <circle cx="96" cy="98" r="3.5" fill="#3b82f6" />
          <circle cx="164" cy="98" r="3.5" fill="#3b82f6" />
          <circle cx="224" cy="48" r="3.5" fill="#f59e0b" />

          <text x="20" y="25" textAnchor="middle" fontSize="10.5" fill="currentColor" className="font-mono-num">t, °C</text>
          <text x="30" y="102" textAnchor="end" fontSize="9.5" fill="currentColor" fillOpacity="0.6" className="font-mono-num">0°</text>
          <text x="30" y="52" textAnchor="end" fontSize="9.5" fill="currentColor" fillOpacity="0.6" className="font-mono-num">100°</text>
          <text x="294" y="155" textAnchor="middle" fontSize="10.5" fill="currentColor" className="font-mono-num">Q</text>

          <text x="130" y="90" textAnchor="middle" fontSize="10" fill="#3b82f6" className="font-mono-num">λm (плавл.)</text>
          <text x="192" y="68" textAnchor="end" fontSize="10" fill="#ef4444" className="font-mono-num">cmΔt</text>
          <text x="253" y="39" textAnchor="middle" fontSize="10" fill="#f59e0b" className="font-mono-num">Lm (кип.)</text>
        </svg>
      )}

      {/* 26. Uniform circular motion (O(130,96), r=58, point at 45° (171,55), perpendicular v and radial ac) */}
      {type === 'circular_motion' && (
        <svg viewBox="0 0 280 186" className="w-full max-w-[280px] h-auto text-zinc-800 dark:text-zinc-200">
          {sharedDefs}
          <circle cx="130" cy="96" r="58" fill="none" stroke="currentColor" strokeOpacity="0.45" strokeDasharray="5 3" strokeWidth="1.8" />
          <circle cx="130" cy="96" r="3" fill="currentColor" />
          <line x1="130" y1="96" x2="171" y2="55" stroke="currentColor" strokeOpacity="0.65" strokeWidth="1.6" />

          {/* Right angle between R and tangent velocity v */}
          <polyline points="164,62 171,69 178,62" fill="none" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.3" />

          {/* Velocity vector tangent at 45° (dx=+36, dy=+36) */}
          <line x1="171" y1="55" x2="210" y2="94" stroke="#10b981" strokeWidth="2.3" markerEnd={mGreen} />
          {/* Centripetal acceleration toward O (dx=-28, dy=+28) */}
          <line x1="171" y1="55" x2="142" y2="84" stroke="#ef4444" strokeWidth="2.3" markerEnd={mRed} />

          <circle cx="171" cy="55" r="4.8" fill="#3b82f6" />

          <text x="142" y="75" fontSize="10.5" fill="currentColor" className="font-mono-num">
            {pStr(params, 'r', 'R')}
          </text>
          <text x="216" y="88" fontSize="11" fill="#10b981" className="font-mono-num">
            {pStr(params, 'v', 'v')}
          </text>
          <text x="131" y="90" textAnchor="end" fontSize="10.5" fill="#ef4444" className="font-mono-num">
            a<tspan fontSize="7.5" dy="2.5">c</tspan>
          </text>
          <text x="120" y="109" textAnchor="end" fontSize="10.5" fill="currentColor" className="font-mono-num">O</text>
        </svg>
      )}
    </div>
  );
};
