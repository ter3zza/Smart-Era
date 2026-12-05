import React from 'react';
import { DiagramType } from '../types/smartEra';

interface DiagramViewProps {
  type: DiagramType;
  className?: string;
}

export const DiagramView: React.FC<DiagramViewProps> = ({ type, className = '' }) => {
  return (
    <div
      className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-900/60 p-4 flex flex-col items-center justify-center ${className}`}
    >
      {type === 'parabola_roots' && (
        <svg viewBox="0 0 320 170" className="w-full max-w-[320px] h-auto text-zinc-800 dark:text-zinc-200">
          <line x1="20" y1="125" x2="300" y2="125" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.5" />
          <line x1="110" y1="15" x2="110" y2="155" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.5" />
          <path d="M 55 20 Q 165 215 275 20" fill="none" stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="93" cy="125" r="4.5" fill="#10b981" />
          <circle cx="237" cy="125" r="4.5" fill="#10b981" />
          <circle cx="165" cy="117" r="3.5" fill="#f59e0b" />
          <text x="86" y="143" fontSize="11" fill="currentColor" className="font-mono-num">x₁</text>
          <text x="232" y="143" fontSize="11" fill="currentColor" className="font-mono-num">x₂</text>
          <text x="160" y="106" fontSize="10" fill="#f59e0b" className="font-mono-num">x₀ = (x₁+x₂)/2</text>
        </svg>
      )}

      {type === 'trig_circle' && (
        <svg viewBox="0 0 260 190" className="w-full max-w-[260px] h-auto text-zinc-800 dark:text-zinc-200">
          <line x1="20" y1="95" x2="240" y2="95" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.5" />
          <line x1="130" y1="12" x2="130" y2="178" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.5" />
          <circle cx="130" cy="95" r="65" fill="none" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.8" />
          <line x1="130" y1="95" x2="176" y2="49" stroke="#3b82f6" strokeWidth="2.4" />
          <line x1="176" y1="49" x2="176" y2="95" stroke="#ef4444" strokeDasharray="3 3" strokeWidth="1.6" />
          <line x1="130" y1="95" x2="176" y2="95" stroke="#10b981" strokeWidth="2.2" />
          <circle cx="176" cy="49" r="4.5" fill="#3b82f6" />
          <text x="182" y="47" fontSize="11" fill="currentColor" className="font-mono-num">P(cos α, sin α)</text>
          <text x="148" y="88" fontSize="10" fill="#3b82f6" className="font-mono-num">α</text>
          <text x="180" y="76" fontSize="10" fill="#ef4444" className="font-mono-num">sin α</text>
          <text x="140" y="109" fontSize="10" fill="#10b981" className="font-mono-num">cos α</text>
        </svg>
      )}

      {type === 'right_triangle_altitude' && (
        <svg viewBox="0 0 320 165" className="w-full max-w-[320px] h-auto text-zinc-800 dark:text-zinc-200">
          <polygon points="35,130 285,130 125,35" fill="rgba(59,130,246,0.08)" stroke="currentColor" strokeWidth="2" />
          <line x1="125" y1="35" x2="125" y2="130" stroke="#3b82f6" strokeWidth="2" strokeDasharray="4 3" />
          <rect x="125" y="118" width="12" height="12" fill="none" stroke="#3b82f6" strokeWidth="1.4" />
          <text x="24" y="142" fontSize="12" fill="currentColor">A</text>
          <text x="288" y="142" fontSize="12" fill="currentColor">B</text>
          <text x="121" y="25" fontSize="12" fill="currentColor">C</text>
          <text x="121" y="146" fontSize="12" fill="#3b82f6">H</text>
          <text x="131" y="88" fontSize="11" fill="#3b82f6" className="font-mono-num">h</text>
          <text x="74" y="145" fontSize="11" fill="currentColor" className="font-mono-num">a_c</text>
          <text x="200" y="145" fontSize="11" fill="currentColor" className="font-mono-num">b_c</text>
        </svg>
      )}

      {type === 'circle_inscribed_angle' && (
        <svg viewBox="0 0 260 185" className="w-full max-w-[260px] h-auto text-zinc-800 dark:text-zinc-200">
          <circle cx="130" cy="95" r="66" fill="none" stroke="currentColor" strokeOpacity="0.55" strokeWidth="2" />
          <circle cx="130" cy="95" r="3" fill="currentColor" />
          <polygon points="130,95 76,133 184,133" fill="rgba(16,185,129,0.12)" stroke="#10b981" strokeWidth="1.8" />
          <polyline points="76,133 145,31 184,133" fill="none" stroke="#3b82f6" strokeWidth="2" />
          <text x="134" y="92" fontSize="11" fill="currentColor">O</text>
          <text x="142" y="24" fontSize="11" fill="#3b82f6">C (α)</text>
          <text x="62" y="143" fontSize="11" fill="currentColor">A</text>
          <text x="188" y="143" fontSize="11" fill="currentColor">B</text>
          <text x="120" y="114" fontSize="10" fill="#10b981" className="font-mono-num">2α</text>
        </svg>
      )}

      {type === 'pyramid_section' && (
        <svg viewBox="0 0 280 185" className="w-full max-w-[280px] h-auto text-zinc-800 dark:text-zinc-200">
          <polygon points="55,145 190,155 235,118 100,110" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <line x1="145" y1="22" x2="55" y2="145" stroke="currentColor" strokeWidth="1.8" />
          <line x1="145" y1="22" x2="190" y2="155" stroke="currentColor" strokeWidth="1.8" />
          <line x1="145" y1="22" x2="235" y2="118" stroke="currentColor" strokeWidth="1.8" />
          <line x1="145" y1="22" x2="100" y2="110" stroke="currentColor" strokeDasharray="4 3" strokeOpacity="0.6" strokeWidth="1.5" />
          <polygon points="100,83 167,88 190,70 122,66" fill="rgba(59,130,246,0.22)" stroke="#3b82f6" strokeWidth="1.8" />
          <line x1="145" y1="22" x2="145" y2="132" stroke="#f59e0b" strokeDasharray="3 3" strokeWidth="1.6" />
          <text x="149" y="24" fontSize="11" fill="currentColor">S</text>
          <text x="150" y="106" fontSize="10" fill="#f59e0b" className="font-mono-num">h</text>
        </svg>
      )}

      {type === 'kinematics_graph' && (
        <svg viewBox="0 0 320 165" className="w-full max-w-[320px] h-auto text-zinc-800 dark:text-zinc-200">
          <line x1="40" y1="135" x2="295" y2="135" stroke="currentColor" strokeWidth="1.6" />
          <line x1="40" y1="20" x2="40" y2="135" stroke="currentColor" strokeWidth="1.6" />
          <polygon points="40,105 220,40 220,135 40,135" fill="rgba(59,130,246,0.16)" />
          <line x1="40" y1="105" x2="220" y2="40" stroke="#3b82f6" strokeWidth="2.5" />
          <line x1="220" y1="40" x2="220" y2="135" stroke="currentColor" strokeDasharray="3 3" strokeOpacity="0.5" />
          <text x="20" y="25" fontSize="11" fill="currentColor" className="font-mono-num">v(t)</text>
          <text x="285" y="148" fontSize="11" fill="currentColor" className="font-mono-num">t</text>
          <text x="20" y="108" fontSize="10" fill="currentColor" className="font-mono-num">v₀</text>
          <text x="108" y="105" fontSize="11" fill="#3b82f6" className="font-mono-num">S = площадь</text>
        </svg>
      )}

      {type === 'inclined_plane' && (
        <svg viewBox="0 0 320 175" className="w-full max-w-[320px] h-auto text-zinc-800 dark:text-zinc-200">
          <polygon points="35,140 275,140 275,45" fill="rgba(113,113,122,0.1)" stroke="currentColor" strokeWidth="2" />
          <g transform="translate(155, 88) rotate(-21.6)">
            <rect x="-18" y="-20" width="36" height="22" rx="4" fill="#3b82f6" fillOpacity="0.22" stroke="#3b82f6" strokeWidth="2" />
            <line x1="0" y1="-9" x2="0" y2="-48" stroke="#10b981" strokeWidth="2" />
            <text x="4" y="-42" fontSize="10" fill="#10b981" className="font-mono-num">N</text>
            <line x1="0" y1="-9" x2="36" y2="-9" stroke="#f59e0b" strokeWidth="2" />
            <text x="26" y="-15" fontSize="10" fill="#f59e0b" className="font-mono-num">Fтр</text>
          </g>
          <line x1="158" y1="84" x2="158" y2="132" stroke="#ef4444" strokeWidth="2" />
          <text x="163" y="128" fontSize="10" fill="#ef4444" className="font-mono-num">mg</text>
          <text x="72" y="133" fontSize="11" fill="currentColor" className="font-mono-num">α</text>
        </svg>
      )}

      {type === 'dc_circuit' && (
        <svg viewBox="0 0 320 165" className="w-full max-w-[320px] h-auto text-zinc-800 dark:text-zinc-200">
          <rect x="45" y="32" width="230" height="100" rx="8" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <rect x="130" y="21" width="60" height="22" rx="4" fill="var(--surface-card)" stroke="#3b82f6" strokeWidth="2" />
          <text x="150" y="36" fontSize="11" fill="#3b82f6" className="font-mono-num">R</text>
          <rect x="122" y="120" width="76" height="24" rx="4" fill="var(--surface-card)" stroke="none" />
          <line x1="148" y1="117" x2="148" y2="147" stroke="#ef4444" strokeWidth="2.5" />
          <line x1="162" y1="124" x2="162" y2="140" stroke="#ef4444" strokeWidth="3.5" />
          <text x="170" y="148" fontSize="10" fill="#ef4444" className="font-mono-num">ℰ, r</text>
          <text x="24" y="85" fontSize="11" fill="#10b981" className="font-mono-num">I →</text>
        </svg>
      )}

      {type === 'convex_lens' && (
        <svg viewBox="0 0 320 165" className="w-full max-w-[320px] h-auto text-zinc-800 dark:text-zinc-200">
          <line x1="15" y1="85" x2="305" y2="85" stroke="currentColor" strokeOpacity="0.45" strokeDasharray="5 3" strokeWidth="1.4" />
          <line x1="160" y1="20" x2="160" y2="150" stroke="#3b82f6" strokeWidth="2.5" />
          <polyline points="154,28 160,18 166,28" fill="none" stroke="#3b82f6" strokeWidth="2" />
          <polyline points="154,142 160,152 166,142" fill="none" stroke="#3b82f6" strokeWidth="2" />
          <line x1="65" y1="85" x2="65" y2="48" stroke="#10b981" strokeWidth="2.5" />
          <line x1="65" y1="48" x2="160" y2="48" stroke="#f59e0b" strokeWidth="1.5" />
          <line x1="160" y1="48" x2="280" y2="134" stroke="#f59e0b" strokeWidth="1.5" />
          <line x1="65" y1="48" x2="280" y2="134" stroke="#f59e0b" strokeDasharray="3 3" strokeWidth="1.4" />
          <line x1="255" y1="85" x2="255" y2="125" stroke="#ef4444" strokeWidth="2.5" />
          <circle cx="110" cy="85" r="2.8" fill="currentColor" />
          <circle cx="210" cy="85" r="2.8" fill="currentColor" />
          <text x="105" y="100" fontSize="10" fill="currentColor">F</text>
          <text x="206" y="100" fontSize="10" fill="currentColor">F</text>
          <text x="58" y="100" fontSize="10" fill="#10b981">d</text>
          <text x="251" y="78" fontSize="10" fill="#ef4444">f</text>
        </svg>
      )}

      {type === 'projectile_motion' && (
        <svg viewBox="0 0 320 165" className="w-full max-w-[320px] h-auto text-zinc-800 dark:text-zinc-200">
          <line x1="20" y1="138" x2="300" y2="138" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.6" />
          <path d="M 35 138 Q 160 -5 285 138" fill="none" stroke="#3b82f6" strokeWidth="2.4" strokeDasharray="5 3" />
          <line x1="35" y1="138" x2="88" y2="80" stroke="#10b981" strokeWidth="2.4" />
          <line x1="160" y1="67" x2="160" y2="138" stroke="#f59e0b" strokeDasharray="3 3" strokeWidth="1.6" />
          <text x="72" y="76" fontSize="11" fill="#10b981" className="font-mono-num">v₀</text>
          <text x="62" y="132" fontSize="10" fill="currentColor" className="font-mono-num">α</text>
          <text x="166" y="106" fontSize="10" fill="#f59e0b" className="font-mono-num">H_max</text>
        </svg>
      )}

      {type === 'heat_calorimetry' && (
        <svg viewBox="0 0 320 165" className="w-full max-w-[320px] h-auto text-zinc-800 dark:text-zinc-200">
          <line x1="36" y1="135" x2="292" y2="135" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.6" />
          <line x1="36" y1="20" x2="36" y2="135" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.6" />
          <polyline
            points="44,125 96,95 162,95 224,48 278,48"
            fill="none"
            stroke="#ef4444"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <circle cx="96" cy="95" r="3.5" fill="#3b82f6" />
          <circle cx="162" cy="95" r="3.5" fill="#3b82f6" />
          <circle cx="224" cy="48" r="3.5" fill="#f59e0b" />
          <text x="18" y="26" fontSize="10" fill="currentColor" className="font-mono-num">t°C</text>
          <text x="282" y="149" fontSize="10" fill="currentColor" className="font-mono-num">Q</text>
          <text x="108" y="88" fontSize="10" fill="#3b82f6" className="font-mono-num">λm (плавл.)</text>
          <text x="165" y="78" fontSize="10" fill="#ef4444" className="font-mono-num">cmΔt</text>
          <text x="234" y="42" fontSize="10" fill="#f59e0b" className="font-mono-num">Lm (кип.)</text>
        </svg>
      )}

      {type === 'circular_motion' && (
        <svg viewBox="0 0 260 185" className="w-full max-w-[260px] h-auto text-zinc-800 dark:text-zinc-200">
          <circle cx="130" cy="95" r="58" fill="none" stroke="currentColor" strokeOpacity="0.45" strokeDasharray="5 3" strokeWidth="1.8" />
          <circle cx="130" cy="95" r="3" fill="currentColor" />
          <line x1="130" y1="95" x2="171" y2="54" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.5" />
          <circle cx="171" cy="54" r="5" fill="#3b82f6" />
          <line x1="171" y1="54" x2="206" y2="89" stroke="#10b981" strokeWidth="2.3" />
          <line x1="171" y1="54" x2="142" y2="83" stroke="#ef4444" strokeWidth="2.3" />
          <text x="145" y="71" fontSize="10" fill="currentColor" className="font-mono-num">R</text>
          <text x="206" y="84" fontSize="11" fill="#10b981" className="font-mono-num">v</text>
          <text x="132" y="79" fontSize="10" fill="#ef4444" className="font-mono-num">a_c</text>
          <text x="116" y="109" fontSize="10" fill="currentColor" className="font-mono-num">O</text>
        </svg>
      )}
    </div>
  );
};
