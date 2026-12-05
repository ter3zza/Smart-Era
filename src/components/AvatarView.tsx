import React from 'react';
import { Flame } from 'lucide-react';
import { getShopItem } from '../data/shopCatalog';
import { getWinStreakTier } from '../lib/elo';

interface AvatarViewProps {
  avatarId?: string;
  customAvatarUrl?: string;
  frameId: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  displayName?: string;
}

const MONOGRAM_GRADIENTS = [
  'linear-gradient(135deg, #27272a 0%, #52525b 100%)',
  'linear-gradient(135deg, #0f172a 0%, #1d4ed8 100%)',
  'linear-gradient(135deg, #064e3b 0%, #0d9488 100%)',
  'linear-gradient(135deg, #3b0764 0%, #7e22ce 100%)',
  'linear-gradient(135deg, #7c2d12 0%, #d97706 100%)',
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SE';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ''}${parts[1][0] || ''}`.toUpperCase();
}

function getMonogramBg(name: string): string {
  let sum = 0;
  for (let i = 0; i < name.length; i++) sum += name.charCodeAt(i);
  return MONOGRAM_GRADIENTS[sum % MONOGRAM_GRADIENTS.length];
}

export const AvatarView: React.FC<AvatarViewProps> = ({
  customAvatarUrl,
  frameId,
  size = 'md',
  displayName = 'SE',
}) => {
  const frame = getShopItem(frameId || 'frame_none');

  const dims = {
    sm: { box: 'w-9 h-9', pad: 'p-[2px]', text: 'text-xs' },
    md: { box: 'w-12 h-12', pad: 'p-[3px]', text: 'text-sm' },
    lg: { box: 'w-16 h-16', pad: 'p-[3.5px]', text: 'text-lg' },
    xl: { box: 'w-24 h-24', pad: 'p-[4px]', text: 'text-2xl' },
  }[size];

  const hasFancyFrame = frame.id !== 'frame_none';
  const hasPhoto = Boolean(customAvatarUrl && customAvatarUrl.trim().length > 0);

  return (
    <div className={`relative inline-flex shrink-0 items-center justify-center rounded-full ${dims.box}`}>
      {/* Animated pulsing outer aura for animated frames */}
      {frame.animated && hasFancyFrame && (
        <div
          aria-hidden="true"
          className="absolute -inset-1 rounded-full se-anim-aura blur-[5px] pointer-events-none"
          style={{ background: frame.gradientCss || frame.accentHex || '#6366f1' }}
        />
      )}

      {/* Outer Frame */}
      <div
        className={`absolute inset-0 rounded-full ${
          frame.animated && hasFancyFrame ? 'animate-spin-slow' : ''
        }`}
        style={{
          background: frame.gradientCss || 'linear-gradient(135deg, #a1a1aa, #52525b)',
          boxShadow: hasFancyFrame ? `0 0 18px -3px ${frame.accentHex || '#6366f1'}` : undefined,
        }}
      />

      {/* Inner Avatar Circle */}
      <div className={`relative z-10 w-full h-full rounded-full ${dims.pad} flex items-center justify-center`}>
        <div
          className={`w-full h-full rounded-full flex items-center justify-center text-white font-display font-bold select-none overflow-hidden border border-white/20 ${dims.text} ${
            hasPhoto ? 'bg-zinc-900' : ''
          }`}
          style={!hasPhoto ? { background: getMonogramBg(displayName) } : undefined}
        >
          {hasPhoto ? (
            <img
              src={customAvatarUrl}
              alt={displayName}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            <span>{getInitials(displayName)}</span>
          )}
        </div>
      </div>
    </div>
  );
};

export const StyledNickname: React.FC<{
  name: string;
  nameStyleId?: string;
  className?: string;
}> = ({ name, nameStyleId, className = '' }) => {
  const styleItem = getShopItem(nameStyleId || 'namestyle_default');
  const isNameStyle = styleItem.category === 'nameStyle';
  const fontClass = (isNameStyle && styleItem.fontClass) || 'nick-font-sans';

  if (isNameStyle && styleItem.previewValue === 'vhs_glitch') {
    return (
      <span className={`${fontClass} se-glitch-text text-white dark:text-white ${className}`}>
        {name}
      </span>
    );
  }

  if (isNameStyle && styleItem.previewValue === 'liquid_chrome') {
    return (
      <span
        className={`${fontClass} se-chrome-text ${className}`}
        style={{ backgroundImage: styleItem.gradientCss }}
      >
        {name}
      </span>
    );
  }

  if (isNameStyle && styleItem.gradientCss) {
    return (
      <span
        className={`${fontClass} ${
          styleItem.animated ? 'se-gradient-text-anim' : 'se-gradient-text-static'
        } ${className}`}
        style={{
          backgroundImage: styleItem.gradientCss,
        }}
      >
        {name}
      </span>
    );
  }

  return (
    <span
      className={`${fontClass} ${className}`}
      style={isNameStyle && styleItem.accentHex ? { color: styleItem.accentHex } : undefined}
    >
      {name}
    </span>
  );
};

export const StyledTitle: React.FC<{
  titleId: string;
  className?: string;
}> = ({ titleId, className = '' }) => {
  const titleItem = getShopItem(titleId || 'title_novice');
  if (titleItem.gradientCss) {
    return (
      <span
        className={`font-semibold ${
          titleItem.animated ? 'se-gradient-text-anim' : 'se-gradient-text-static'
        } ${className}`}
        style={{ backgroundImage: titleItem.gradientCss }}
      >
        {titleItem.previewValue}
      </span>
    );
  }
  return (
    <span
      className={`font-medium ${titleItem.animated ? 'se-anim-glow' : ''} ${className}`}
      style={{ color: titleItem.accentHex }}
    >
      {titleItem.previewValue}
    </span>
  );
};

export const StyledBadge: React.FC<{
  badgeId: string;
  size?: 'xs' | 'sm' | 'lg';
}> = ({ badgeId, size = 'sm' }) => {
  const badgeItem = getShopItem(badgeId || 'badge_spark');
  const sizeCls =
    size === 'xs'
      ? 'text-[11px] px-1.5 py-0.5 rounded-md'
      : size === 'lg'
        ? 'w-12 h-12 rounded-2xl text-2xl flex items-center justify-center'
        : 'text-xs px-2 py-0.5 rounded-lg';

  return (
    <span
      className={`font-mono-num font-bold border inline-flex items-center justify-center ${sizeCls} ${
        badgeItem.animated ? 'se-anim-float se-anim-glow' : ''
      }`}
      style={{
        color: badgeItem.accentHex,
        borderColor: `${badgeItem.accentHex}55`,
        backgroundColor: `${badgeItem.accentHex}20`,
      }}
      title={badgeItem.name}
    >
      {badgeItem.previewValue}
    </span>
  );
};

export const BannerArtwork: React.FC<{ bannerId: string; className?: string }> = ({
  bannerId,
  className = '',
}) => {
  const banner = getShopItem(bannerId || 'banner_minimal');
  return (
    <div
      className={`relative overflow-hidden ${banner.animated ? 'animate-streak-shimmer' : ''} ${className}`}
      style={{
        background: banner.gradientCss || 'linear-gradient(135deg, #27272a, #18181b)',
        backgroundSize: banner.animated ? '220% 220%' : undefined,
      }}
    >
      {banner.previewValue === 'slate_grid' && (
        <svg className="absolute inset-0 w-full h-full opacity-20" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="sgGrid" width="22" height="22" patternUnits="userSpaceOnUse">
              <path d="M 22 0 L 0 0 0 22" fill="none" stroke="white" strokeWidth="0.6" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#sgGrid)" />
        </svg>
      )}
      {banner.previewValue === 'blueprint' && (
        <svg className="absolute inset-0 w-full h-full opacity-25" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="bpGrid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="white" strokeWidth="0.7" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#bpGrid)" />
          <circle cx="80%" cy="50%" r="54" fill="none" stroke="white" strokeWidth="1.2" strokeDasharray="4 4" />
        </svg>
      )}
      {banner.previewValue === 'crystal_lattice' && (
        <svg className="absolute inset-0 w-full h-full opacity-25" viewBox="0 0 400 120" preserveAspectRatio="none">
          <polygon points="0,120 75,30 150,120" fill="none" stroke="#bae6fd" strokeWidth="1.1" />
          <polygon points="75,30 165,15 150,120" fill="none" stroke="#7dd3fc" strokeWidth="1.1" />
          <polygon points="165,15 260,75 150,120" fill="none" stroke="#38bdf8" strokeWidth="1.1" />
          <polygon points="260,75 340,10 400,100" fill="none" stroke="#bae6fd" strokeWidth="1.1" />
        </svg>
      )}
      {banner.previewValue === 'oscilloscope' && (
        <svg className="absolute inset-0 w-full h-full opacity-35" viewBox="0 0 400 120" preserveAspectRatio="none">
          <path d="M0 60 Q 50 10, 100 60 T 200 60 T 300 60 T 400 60" fill="none" stroke="#6ee7b7" strokeWidth="2" />
          <path d="M0 60 Q 50 95, 100 60 T 200 60 T 300 60 T 400 60" fill="none" stroke="#34d399" strokeWidth="1.2" strokeDasharray="4 4" />
        </svg>
      )}
      {banner.previewValue === 'aurora' && (
        <svg className="absolute inset-0 w-full h-full opacity-35 se-banner-drift" viewBox="0 0 400 120" preserveAspectRatio="none">
          <path d="M0 70 C 90 20, 180 105, 290 45 T 420 55" fill="none" stroke="#5eead4" strokeWidth="2.5" />
          <path d="M0 95 C 120 45, 210 115, 320 60 T 420 75" fill="none" stroke="#7dd3fc" strokeWidth="1.6" />
        </svg>
      )}
      {banner.previewValue === 'sakura_drift' && (
        <div
          className="absolute inset-0 opacity-45 se-banner-drift"
          style={{
            backgroundImage:
              'radial-gradient(circle at 18% 35%, rgba(244,114,182,0.75) 2px, transparent 2px), radial-gradient(circle at 65% 25%, rgba(251,207,232,0.65) 2.5px, transparent 2.5px), radial-gradient(circle at 82% 72%, rgba(244,114,182,0.7) 2px, transparent 2px)',
            backgroundSize: '64px 64px',
          }}
        />
      )}
      {banner.previewValue === 'sunset_synth' && (
        <svg className="absolute inset-0 w-full h-full opacity-25 se-banner-drift" viewBox="0 0 400 120" preserveAspectRatio="none">
          <circle cx="310" cy="70" r="42" fill="none" stroke="#fda4af" strokeWidth="1.4" />
          <line x1="0" y1="88" x2="400" y2="88" stroke="#fb7185" strokeWidth="1.2" />
          <line x1="0" y1="100" x2="400" y2="100" stroke="#fb923c" strokeWidth="1" />
        </svg>
      )}
      {banner.previewValue === 'thermal_map' && (
        <svg className="absolute inset-0 w-full h-full opacity-30 se-banner-drift" viewBox="0 0 400 120" preserveAspectRatio="none">
          <ellipse cx="320" cy="60" rx="140" ry="70" fill="none" stroke="#fde047" strokeWidth="1.4" />
          <ellipse cx="320" cy="60" rx="95" ry="46" fill="none" stroke="#fb923c" strokeWidth="1.4" />
          <ellipse cx="320" cy="60" rx="50" ry="24" fill="none" stroke="#ffffff" strokeWidth="1.2" />
        </svg>
      )}
      {banner.previewValue === 'magnetic_field' && (
        <svg className="absolute inset-0 w-full h-full opacity-35 se-banner-drift" viewBox="0 0 400 120" preserveAspectRatio="none">
          <ellipse cx="200" cy="60" rx="110" ry="38" fill="none" stroke="#7dd3fc" strokeWidth="1.4" />
          <ellipse cx="200" cy="60" rx="165" ry="56" fill="none" stroke="#38bdf8" strokeWidth="1.2" strokeDasharray="5 4" />
        </svg>
      )}
      {banner.previewValue === 'emerald_circuit' && (
        <svg className="absolute inset-0 w-full h-full opacity-35 se-banner-drift" viewBox="0 0 400 120" preserveAspectRatio="none">
          <path d="M0 30 H90 L120 60 H240 L270 30 H400" fill="none" stroke="#34d399" strokeWidth="1.6" />
          <path d="M0 85 H140 L170 60 H310 L340 85 H400" fill="none" stroke="#22d3ee" strokeWidth="1.4" />
          <circle cx="120" cy="60" r="3.5" fill="#6ee7b7" />
          <circle cx="240" cy="60" r="3.5" fill="#22d3ee" />
        </svg>
      )}
      {banner.previewValue === 'quantum_waves' && (
        <svg className="absolute inset-0 w-full h-full opacity-40 se-banner-drift" viewBox="0 0 400 120" preserveAspectRatio="none">
          <path d="M0 60 Q 40 20, 80 60 T 160 60 T 240 60 T 320 60 T 400 60" fill="none" stroke="#a5b4fc" strokeWidth="1.8" />
          <path d="M0 60 Q 40 100, 80 60 T 160 60 T 240 60 T 320 60 T 400 60" fill="none" stroke="#22d3ee" strokeWidth="1.5" />
        </svg>
      )}
      {banner.previewValue === 'cyber_matrix' && (
        <svg className="absolute inset-0 w-full h-full opacity-30 se-banner-drift" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="cmGrid" width="20" height="20" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.2" fill="#22d3ee" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#cmGrid)" />
        </svg>
      )}
      {(banner.previewValue === 'nebula' || banner.previewValue === 'golden_constellation') && (
        <div
          className="absolute inset-0 opacity-50 se-banner-drift"
          style={{
            backgroundImage:
              banner.previewValue === 'golden_constellation'
                ? 'radial-gradient(circle at 22% 40%, rgba(253,224,71,0.85) 1.5px, transparent 1.5px), radial-gradient(circle at 72% 35%, rgba(251,191,36,0.75) 2px, transparent 2px), radial-gradient(circle at 48% 72%, rgba(255,255,255,0.6) 1.2px, transparent 1.2px)'
                : 'radial-gradient(circle at 20% 35%, rgba(255,255,255,0.45) 1px, transparent 1px), radial-gradient(circle at 75% 65%, rgba(255,255,255,0.5) 1.5px, transparent 1.5px), radial-gradient(circle at 55% 25%, rgba(56,189,248,0.45) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
      )}
      {banner.previewValue === 'camo_woodland' && (
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 140" preserveAspectRatio="none">
          <path d="M-20 20 Q 45 -5 95 35 T 195 25 Q 235 65 170 85 T 45 75 Z" fill="#4d7c0f" opacity="0.82" />
          <path d="M160 80 Q 220 30 295 55 T 420 40 L 420 130 Q 330 140 250 110 Z" fill="#78350f" opacity="0.72" />
          <path d="M40 90 Q 115 55 185 115 T 310 120 L 280 155 L 15 155 Z" fill="#14532d" opacity="0.85" />
          <path d="M250 -10 Q 320 25 365 5 T 420 35 L 420 -10 Z" fill="#a3e635" opacity="0.32" />
          <circle cx="95" cy="95" r="26" fill="#451a03" opacity="0.6" />
        </svg>
      )}
      {banner.previewValue === 'camo_urban' && (
        <svg className="absolute inset-0 w-full h-full opacity-85" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="urbanPixCamo" width="48" height="48" patternUnits="userSpaceOnUse">
              <rect x="0" y="0" width="16" height="12" fill="#1e293b" />
              <rect x="16" y="4" width="14" height="10" fill="#64748b" />
              <rect x="32" y="0" width="16" height="16" fill="#0f172a" />
              <rect x="6" y="16" width="20" height="12" fill="#94a3b8" opacity="0.55" />
              <rect x="26" y="20" width="18" height="14" fill="#334155" />
              <rect x="0" y="32" width="14" height="16" fill="#475569" />
              <rect x="18" y="34" width="22" height="14" fill="#020617" opacity="0.75" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#urbanPixCamo)" />
        </svg>
      )}
      {banner.previewValue === 'camo_arctic' && (
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 140" preserveAspectRatio="none">
          <polygon points="0,0 130,0 85,75 0,55" fill="#f8fafc" opacity="0.85" />
          <polygon points="130,0 245,0 210,85 85,75" fill="#94a3b8" opacity="0.65" />
          <polygon points="245,0 400,0 400,65 290,95 210,85" fill="#cbd5e1" opacity="0.8" />
          <polygon points="0,55 85,75 140,140 0,140" fill="#475569" opacity="0.85" />
          <polygon points="85,75 210,85 265,140 140,140" fill="#e2e8f0" opacity="0.75" />
          <polygon points="290,95 400,65 400,140 265,140" fill="#1e293b" opacity="0.8" />
        </svg>
      )}
      {banner.previewValue === 'forged_carbon' && (
        <>
          <div className="absolute inset-0 se-carbon-weave opacity-95" />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent"
          />
        </>
      )}
      {banner.previewValue === 'aero_horizon' && (
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 140" preserveAspectRatio="none">
          <path d="M0 95 Q 110 58 240 88 T 400 72 L 400 140 L 0 140 Z" fill="#22c55e" opacity="0.92" />
          <path d="M0 112 Q 160 76 310 108 T 400 96 L 400 140 L 0 140 Z" fill="#16a34a" opacity="0.9" />
          <circle cx="88" cy="36" r="18" fill="white" fillOpacity="0.24" stroke="white" strokeOpacity="0.55" strokeWidth="1.2" />
          <circle cx="108" cy="48" r="9" fill="white" fillOpacity="0.3" />
          <circle cx="325" cy="32" r="22" fill="white" fillOpacity="0.22" stroke="white" strokeOpacity="0.55" strokeWidth="1.2" />
          <circle cx="290" cy="56" r="11" fill="#bae6fd" fillOpacity="0.38" />
        </svg>
      )}
      {banner.previewValue === 'vhs_glitch' && (
        <>
          <div className="absolute inset-0 se-crt-scan opacity-80" />
          <svg className="absolute inset-0 w-full h-full se-banner-drift" viewBox="0 0 400 140" preserveAspectRatio="none">
            <rect x="20" y="22" width="140" height="5" fill="#22d3ee" opacity="0.7" />
            <rect x="25" y="25" width="140" height="5" fill="#f43f5e" opacity="0.65" />
            <rect x="210" y="72" width="170" height="6" fill="#22d3ee" opacity="0.6" />
            <rect x="204" y="75" width="170" height="6" fill="#ec4899" opacity="0.55" />
            <rect x="70" y="106" width="110" height="4" fill="#ffffff" opacity="0.5" />
          </svg>
        </>
      )}
      {banner.previewValue === 'manga_speed' && (
        <svg className="absolute inset-0 w-full h-full se-banner-drift" viewBox="0 0 400 140" preserveAspectRatio="none">
          <g stroke="white" strokeOpacity="0.26" strokeWidth="1.6">
            <line x1="200" y1="70" x2="0" y2="0" />
            <line x1="200" y1="70" x2="60" y2="0" />
            <line x1="200" y1="70" x2="130" y2="0" />
            <line x1="200" y1="70" x2="270" y2="0" />
            <line x1="200" y1="70" x2="340" y2="0" />
            <line x1="200" y1="70" x2="400" y2="10" />
            <line x1="200" y1="70" x2="400" y2="65" />
            <line x1="200" y1="70" x2="400" y2="130" />
            <line x1="200" y1="70" x2="310" y2="140" />
            <line x1="200" y1="70" x2="100" y2="140" />
            <line x1="200" y1="70" x2="0" y2="120" />
            <line x1="200" y1="70" x2="0" y2="65" />
          </g>
          <path d="M275 18 L355 5 L335 44 Z" fill="#ef4444" opacity="0.45" />
        </svg>
      )}
      {banner.previewValue === 'stonks' && (
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 140" preserveAspectRatio="none">
          <defs>
            <pattern id="stonksGrid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#4ade80" strokeOpacity="0.16" strokeWidth="0.8" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#stonksGrid)" />
          <rect x="65" y="88" width="8" height="24" fill="#22c55e" opacity="0.6" />
          <rect x="115" y="74" width="8" height="30" fill="#4ade80" opacity="0.7" />
          <rect x="165" y="82" width="8" height="18" fill="#ef4444" opacity="0.55" />
          <rect x="215" y="54" width="8" height="36" fill="#4ade80" opacity="0.8" />
          <rect x="265" y="38" width="8" height="44" fill="#86efac" opacity="0.85" />
          <polyline
            points="10,122 85,100 140,108 205,70 265,64 352,18"
            fill="none"
            stroke="#fde047"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polygon points="356,14 336,16 348,32" fill="#fde047" />
        </svg>
      )}
      {banner.previewValue === 'this_is_fine' && (
        <svg className="absolute inset-0 w-full h-full se-banner-drift" viewBox="0 0 400 140" preserveAspectRatio="none">
          <path d="M0 140 Q 25 75 55 108 Q 85 45 120 105 Q 155 58 190 112 Q 230 35 270 104 Q 310 55 345 106 Q 375 68 400 115 L 400 140 Z" fill="#f97316" opacity="0.78" />
          <path d="M15 140 Q 55 88 95 122 Q 145 72 195 124 Q 255 62 305 120 Q 355 82 400 130 L 400 140 Z" fill="#fde047" opacity="0.52" />
          <g transform="translate(310, 42)" opacity="0.88">
            <rect x="0" y="14" width="26" height="24" rx="5" fill="#f4f4f5" />
            <path d="M26 19 C34 19, 34 31, 26 31" fill="none" stroke="#f4f4f5" strokeWidth="3" />
            <path d="M8 9 Q10 3 7 0 M16 9 Q18 3 15 0" fill="none" stroke="#fef08a" strokeWidth="1.6" strokeLinecap="round" />
          </g>
        </svg>
      )}
      {banner.previewValue === 'gigachad' && (
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 140" preserveAspectRatio="none">
          <polygon points="200,0 60,140 165,140" fill="white" opacity="0.08" />
          <polygon points="200,0 245,140 355,140" fill="white" opacity="0.11" />
          <polygon points="315,15 352,48 345,110 292,115 282,52" fill="#e4e4e7" opacity="0.14" stroke="#f4f4f5" strokeOpacity="0.28" strokeWidth="1.2" />
          <line x1="0" y1="115" x2="400" y2="115" stroke="white" strokeOpacity="0.16" strokeWidth="1" />
        </svg>
      )}
      {(banner.previewValue === 'obsidian_gold' ||
        banner.previewValue === 'supernova_rift' ||
        banner.previewValue === 'blackhole_accretion' ||
        banner.previewValue === 'prism_stream') && (
        <svg className="absolute inset-0 w-full h-full opacity-35 se-banner-drift" viewBox="0 0 400 120" preserveAspectRatio="none">
          <path
            d="M0 90 Q120 10 240 80 T400 30"
            fill="none"
            stroke={
              banner.previewValue === 'obsidian_gold'
                ? '#fde047'
                : banner.previewValue === 'blackhole_accretion'
                  ? '#fb923c'
                  : banner.previewValue === 'prism_stream'
                    ? '#22d3ee'
                    : '#f472b6'
            }
            strokeWidth="1.6"
          />
          <path
            d="M0 110 Q160 40 290 95 T400 60"
            fill="none"
            stroke={
              banner.previewValue === 'obsidian_gold'
                ? '#f59e0b'
                : banner.previewValue === 'blackhole_accretion'
                  ? '#fde047'
                  : banner.previewValue === 'prism_stream'
                    ? '#f472b6'
                    : '#22d3ee'
            }
            strokeWidth="1.1"
          />
        </svg>
      )}
    </div>
  );
};

export const WinStreakBadge: React.FC<{ streak: number; compact?: boolean }> = ({
  streak,
  compact = false,
}) => {
  const tier = getWinStreakTier(streak);
  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1 transition-all duration-300 ${tier.badgeClass} ${tier.borderClass} ${tier.glowClass}`}
      title={`Серия побед: ${streak} (${tier.label})`}
    >
      <Flame className={`w-3.5 h-3.5 ${tier.textClass}`} />
      <span className={`font-mono-num text-xs font-semibold whitespace-nowrap ${tier.textClass}`}>
        {streak}
      </span>
      {!compact && (
        <span className={`text-[11px] font-medium whitespace-nowrap ${tier.textClass}`}>
          · {tier.label}
        </span>
      )}
    </div>
  );
};

export const DISCORD_INVITE_URL = 'https://discord.com/invite/PvpD9pRTZs';

export const DiscordIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189z" />
  </svg>
);

