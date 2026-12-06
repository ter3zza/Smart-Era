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

const FrameOverlaySvg: React.FC<{ previewValue: string; accentHex?: string }> = ({
  previewValue,
  accentHex = '#fbbf24',
}) => {
  switch (previewValue) {
    case 'astrolabe_gold':
      return (
        <svg
          viewBox="0 0 120 120"
          aria-hidden="true"
          className="absolute -inset-[11%] w-[122%] h-[122%] pointer-events-none z-20"
        >
          <circle
            cx="60"
            cy="60"
            r="53"
            fill="none"
            stroke="#fde047"
            strokeWidth="1.2"
            strokeDasharray="2 4"
            className="origin-center animate-spin-reverse"
          />
          <circle cx="60" cy="60" r="49" fill="none" stroke="#b45309" strokeWidth="1" opacity="0.8" />
          {/* Cardinal brass pointers & turquoise studs */}
          <polygon points="60,2 64,12 56,12" fill="#fde047" stroke="#78350f" strokeWidth="0.7" />
          <polygon points="60,118 64,108 56,108" fill="#fde047" stroke="#78350f" strokeWidth="0.7" />
          <polygon points="2,60 12,56 12,64" fill="#fde047" stroke="#78350f" strokeWidth="0.7" />
          <polygon points="118,60 108,56 108,64" fill="#fde047" stroke="#78350f" strokeWidth="0.7" />
          <circle cx="60" cy="7" r="2.1" fill="#22d3ee" />
          <circle cx="60" cy="113" r="2.1" fill="#22d3ee" />
          <circle cx="7" cy="60" r="2.1" fill="#22d3ee" />
          <circle cx="113" cy="60" r="2.1" fill="#22d3ee" />
        </svg>
      );

    case 'cyber_hud':
      return (
        <svg
          viewBox="0 0 120 120"
          aria-hidden="true"
          className="absolute -inset-[10%] w-[120%] h-[120%] pointer-events-none z-20"
        >
          <g className="origin-center animate-spin-reverse">
            <circle
              cx="60"
              cy="60"
              r="54"
              fill="none"
              stroke="#22d3ee"
              strokeWidth="1.8"
              strokeDasharray="20 10 6 10"
              opacity="0.9"
            />
          </g>
          {/* Corner HUD brackets */}
          <path d="M18 30 L10 22 L10 12 L22 12" fill="none" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" />
          <path d="M102 30 L110 22 L110 12 L98 12" fill="none" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" />
          <path d="M18 90 L10 98 L10 108 L22 108" fill="none" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" />
          <path d="M102 90 L110 98 L110 108 L98 108" fill="none" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" />
          <circle cx="60" cy="7" r="2" fill="#f43f5e" />
          <circle cx="60" cy="113" r="2" fill="#22d3ee" />
        </svg>
      );

    case 'royal_emerald':
      return (
        <svg
          viewBox="0 0 120 120"
          aria-hidden="true"
          className="absolute -inset-[12%] w-[124%] h-[124%] pointer-events-none z-20"
        >
          <circle cx="60" cy="60" r="51" fill="none" stroke="#fde047" strokeWidth="1.6" />
          <circle cx="60" cy="60" r="54.5" fill="none" stroke="#10b981" strokeWidth="1" strokeDasharray="4 4" />
          {/* Top royal crown */}
          <path
            d="M46 13 L49 4 L55 9 L60 2 L65 9 L71 4 L74 13 Z"
            fill="#fde047"
            stroke="#92400e"
            strokeWidth="0.9"
          />
          {/* 4 Emerald cabochons */}
          <polygon points="60,5 63.5,9.5 60,14 56.5,9.5" fill="#10b981" stroke="#fef08a" strokeWidth="0.8" />
          <polygon points="60,106 63.5,110.5 60,115 56.5,110.5" fill="#10b981" stroke="#fef08a" strokeWidth="0.8" />
          <polygon points="9.5,56.5 14,60 9.5,63.5 5,60" fill="#10b981" stroke="#fef08a" strokeWidth="0.8" />
          <polygon points="110.5,56.5 115,60 110.5,63.5 106,60" fill="#10b981" stroke="#fef08a" strokeWidth="0.8" />
        </svg>
      );

    case 'crystal_shard':
      return (
        <svg
          viewBox="0 0 120 120"
          aria-hidden="true"
          className="absolute -inset-[12%] w-[124%] h-[124%] pointer-events-none z-20"
        >
          <polygon points="60,1 65,14 55,14" fill="#e0f2fe" stroke="#0284c7" strokeWidth="0.8" />
          <polygon points="60,119 65,106 55,106" fill="#e0f2fe" stroke="#0284c7" strokeWidth="0.8" />
          <polygon points="1,60 14,55 14,65" fill="#bae6fd" stroke="#0284c7" strokeWidth="0.8" />
          <polygon points="119,60 106,55 106,65" fill="#bae6fd" stroke="#0284c7" strokeWidth="0.8" />
          <polygon points="18,18 29,23 23,29" fill="#7dd3fc" stroke="#e0f2fe" strokeWidth="0.6" />
          <polygon points="102,18 91,23 97,29" fill="#7dd3fc" stroke="#e0f2fe" strokeWidth="0.6" />
          <polygon points="18,102 29,97 23,91" fill="#7dd3fc" stroke="#e0f2fe" strokeWidth="0.6" />
          <polygon points="102,102 91,97 97,91" fill="#7dd3fc" stroke="#e0f2fe" strokeWidth="0.6" />
        </svg>
      );

    case 'sakura_wreath':
      return (
        <svg
          viewBox="0 0 120 120"
          aria-hidden="true"
          className="absolute -inset-[11%] w-[122%] h-[122%] pointer-events-none z-20"
        >
          <path d="M18 82 A 48 48 0 0 1 78 12" fill="none" stroke="#9d174d" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
          <path d="M104 42 A 48 48 0 0 1 42 106" fill="none" stroke="#be185d" strokeWidth="2" strokeLinecap="round" opacity="0.65" />
          {/* Stylized 5-petal sakura blossoms */}
          {[
            { x: 24, y: 26, s: 1 },
            { x: 96, y: 24, s: 0.9 },
            { x: 95, y: 94, s: 1.05 },
            { x: 24, y: 92, s: 0.85 },
          ].map((b, idx) => (
            <g key={idx} transform={`translate(${b.x}, ${b.y}) scale(${b.s})`}>
              <circle cx="0" cy="-5" r="3.4" fill="#fbcfe8" />
              <circle cx="4.8" cy="-1.5" r="3.4" fill="#f9a8d4" />
              <circle cx="3" cy="4" r="3.4" fill="#fbcfe8" />
              <circle cx="-3" cy="4" r="3.4" fill="#f9a8d4" />
              <circle cx="-4.8" cy="-1.5" r="3.4" fill="#fbcfe8" />
              <circle cx="0" cy="0" r="2.1" fill="#fde047" />
            </g>
          ))}
        </svg>
      );

    case 'dragon_ember':
      return (
        <svg
          viewBox="0 0 120 120"
          aria-hidden="true"
          className="absolute -inset-[13%] w-[126%] h-[126%] pointer-events-none z-20"
        >
          <g className="origin-center animate-spin-reverse">
            <path d="M60 4 C66 10, 74 8, 78 14 C70 15, 65 13, 60 11 Z" fill="#fde047" opacity="0.9" />
            <path d="M116 60 C110 66, 112 74, 106 78 C105 70, 107 65, 109 60 Z" fill="#f97316" opacity="0.9" />
            <path d="M60 116 C54 110, 46 112, 42 106 C50 105, 55 107, 60 109 Z" fill="#fde047" opacity="0.9" />
            <path d="M4 60 C10 54, 8 46, 14 42 C15 50, 13 55, 11 60 Z" fill="#ef4444" opacity="0.9" />
          </g>
          <circle cx="60" cy="60" r="52" fill="none" stroke="#fb923c" strokeWidth="1.3" strokeDasharray="10 6" />
          <polygon points="60,4 64,11 60,16 56,11" fill="#ef4444" stroke="#fde047" strokeWidth="0.9" />
        </svg>
      );

    case 'void_singularity':
      return (
        <svg
          viewBox="0 0 120 120"
          aria-hidden="true"
          className="absolute -inset-[13%] w-[126%] h-[126%] pointer-events-none z-20"
        >
          <ellipse
            cx="60"
            cy="60"
            rx="56"
            ry="22"
            transform="rotate(-24 60 60)"
            fill="none"
            stroke="#22d3ee"
            strokeWidth="1.5"
            opacity="0.85"
          />
          <ellipse
            cx="60"
            cy="60"
            rx="56"
            ry="22"
            transform="rotate(24 60 60)"
            fill="none"
            stroke="#f472b6"
            strokeWidth="1.2"
            strokeDasharray="8 6"
            opacity="0.75"
          />
          <circle cx="13" cy="40" r="2.3" fill="#22d3ee" />
          <circle cx="107" cy="80" r="2.3" fill="#f472b6" />
        </svg>
      );

    case 'hologram_hex':
      return (
        <svg
          viewBox="0 0 120 120"
          aria-hidden="true"
          className="absolute -inset-[11%] w-[122%] h-[122%] pointer-events-none z-20"
        >
          <polygon
            points="60,4 109,32 109,88 60,116 11,88 11,32"
            fill="none"
            stroke="#22d3ee"
            strokeWidth="1.8"
            opacity="0.88"
          />
          <polygon
            points="60,9 104,35 104,85 60,111 16,85 16,35"
            fill="none"
            stroke="#c084fc"
            strokeWidth="1"
            strokeDasharray="6 4"
            opacity="0.75"
          />
          <circle cx="60" cy="4" r="2.5" fill="#fde047" />
          <circle cx="109" cy="32" r="2.2" fill="#22d3ee" />
          <circle cx="109" cy="88" r="2.2" fill="#ec4899" />
          <circle cx="60" cy="116" r="2.5" fill="#34d399" />
          <circle cx="11" cy="88" r="2.2" fill="#a855f7" />
          <circle cx="11" cy="32" r="2.2" fill="#22d3ee" />
        </svg>
      );

    case 'neon_katana':
      return (
        <svg
          viewBox="0 0 120 120"
          aria-hidden="true"
          className="absolute -inset-[11%] w-[122%] h-[122%] pointer-events-none z-20"
        >
          <g className="origin-center animate-spin-reverse">
            <path d="M16 32 A 52 52 0 0 1 92 14" fill="none" stroke="#f43f5e" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M104 88 A 52 52 0 0 1 28 106" fill="none" stroke="#22d3ee" strokeWidth="2.6" strokeLinecap="round" />
          </g>
          <line x1="12" y1="104" x2="26" y2="90" stroke="#fde047" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="94" y1="30" x2="108" y2="16" stroke="#22d3ee" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case 'golden_laurel':
      return (
        <svg
          viewBox="0 0 120 120"
          aria-hidden="true"
          className="absolute -inset-[11%] w-[122%] h-[122%] pointer-events-none z-20"
        >
          <path d="M28 98 C10 80, 6 48, 22 24" fill="none" stroke="#fde047" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M92 98 C110 80, 114 48, 98 24" fill="none" stroke="#fde047" strokeWidth="1.8" strokeLinecap="round" />
          <polygon points="60,3 63,11 71,11 65,16 67,24 60,19 53,24 55,16 49,11 57,11" fill="#fde047" stroke="#92400e" strokeWidth="0.7" />
        </svg>
      );

    case 'prismatic':
    case 'quantum_halo':
    case 'void_eclipse':
      return (
        <svg
          viewBox="0 0 120 120"
          aria-hidden="true"
          className="absolute -inset-[10%] w-[120%] h-[120%] pointer-events-none z-20"
        >
          <circle
            cx="60"
            cy="60"
            r="54"
            fill="none"
            stroke={accentHex}
            strokeWidth="1.3"
            strokeDasharray="12 8 3 8"
            className="origin-center animate-spin-reverse"
            opacity="0.85"
          />
          <circle cx="60" cy="6" r="2.2" fill="#ffffff" />
          <circle cx="60" cy="114" r="2.2" fill={accentHex} />
        </svg>
      );

    default:
      return null;
  }
};

export const AvatarView: React.FC<AvatarViewProps> = ({
  customAvatarUrl,
  frameId,
  size = 'md',
  displayName = 'SE',
}) => {
  const frame = getShopItem(frameId || 'frame_none');

  const dims = {
    sm: { box: 'w-9 h-9', pad: 'p-[2.5px]', text: 'text-xs' },
    md: { box: 'w-12 h-12', pad: 'p-[3px]', text: 'text-sm' },
    lg: { box: 'w-16 h-16', pad: 'p-[4px]', text: 'text-lg' },
    xl: { box: 'w-24 h-24', pad: 'p-[4.5px]', text: 'text-2xl' },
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
          style={{ backgroundImage: frame.gradientCss || undefined, backgroundColor: frame.accentHex || '#6366f1' }}
        />
      )}

      {/* Outer Frame Ring */}
      <div
        className={`absolute inset-0 rounded-full ${
          frame.animated && hasFancyFrame ? 'animate-spin-slow' : ''
        }`}
        style={{
          backgroundImage: frame.gradientCss || 'linear-gradient(135deg, #a1a1aa, #52525b)',
          boxShadow: hasFancyFrame ? `0 0 18px -3px ${frame.accentHex || '#6366f1'}` : undefined,
        }}
      />

      {/* Precision dark inner bezel so ornate rings stand apart from avatar photo */}
      {hasFancyFrame && (
        <div
          aria-hidden="true"
          className="absolute inset-[2px] rounded-full border border-white/25 pointer-events-none z-[5]"
        />
      )}

      {/* SVG Artisanal Ring Ornament Overlay */}
      {hasFancyFrame && (
        <FrameOverlaySvg previewValue={frame.previewValue} accentHex={frame.accentHex} />
      )}

      {/* Inner Avatar Circle */}
      <div className={`relative z-10 w-full h-full rounded-full ${dims.pad} flex items-center justify-center`}>
        <div
          className={`w-full h-full rounded-full flex items-center justify-center text-white font-display font-bold select-none overflow-hidden border border-white/25 ${dims.text} ${
            hasPhoto ? 'bg-zinc-900' : ''
          }`}
          style={!hasPhoto ? { backgroundImage: getMonogramBg(displayName) } : undefined}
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
        ? 'w-14 h-14 rounded-2xl text-2xl flex items-center justify-center'
        : 'text-xs px-2 py-0.5 rounded-lg';

  const isSeason = Boolean(badgeItem.seasonExclusive);

  return (
    <span
      className={`font-mono-num font-bold border inline-flex items-center justify-center shadow-sm ${sizeCls} ${
        badgeItem.animated ? 'se-anim-float se-anim-glow' : ''
      }`}
      style={{
        color: badgeItem.accentHex,
        borderColor: isSeason ? `${badgeItem.accentHex}99` : `${badgeItem.accentHex}55`,
        backgroundImage: isSeason
          ? `linear-gradient(135deg, ${badgeItem.accentHex}33 0%, rgba(255,255,255,0.08) 100%)`
          : undefined,
        backgroundColor: isSeason ? undefined : `${badgeItem.accentHex}20`,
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
        backgroundImage: banner.gradientCss || 'linear-gradient(135deg, #27272a, #18181b)',
        backgroundSize: banner.animated ? '220% 220%' : '100% 100%',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'center',
      }}
    >
      {/* Subtle depth vignette for contrast across all banners */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-white/5 pointer-events-none"
      />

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
            backgroundRepeat: 'repeat',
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
            backgroundRepeat: 'repeat',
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

      {/* --- 9 New Intricate Multi-Layered Scenic Banners --- */}
      {banner.previewValue === 'topographic_gold' && (
        <svg className="absolute inset-0 w-full h-full se-banner-drift" viewBox="0 0 400 140" preserveAspectRatio="none">
          <g fill="none" stroke="#fbbf24" strokeWidth="1.1" opacity="0.48">
            <path d="M-10 110 C 60 65, 130 130, 210 75 C 280 30, 350 90, 410 45" />
            <path d="M-10 85 C 70 40, 145 105, 225 55 C 295 10, 355 65, 410 25" strokeOpacity="0.7" />
            <path d="M15 140 C 90 95, 175 135, 255 95 C 325 60, 370 115, 415 80" strokeOpacity="0.6" />
            <ellipse cx="305" cy="68" rx="64" ry="34" strokeOpacity="0.55" />
            <ellipse cx="305" cy="68" rx="40" ry="20" stroke="#fde047" strokeWidth="1.4" strokeOpacity="0.85" />
            <ellipse cx="305" cy="68" rx="18" ry="8" stroke="#fef08a" strokeOpacity="0.95" />
          </g>
          <text x="292" y="62" fill="#fde047" fontSize="8" fontFamily="monospace" opacity="0.8">
            +3200
          </text>
        </svg>
      )}

      {banner.previewValue === 'bioluminescent_abyss' && (
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 140" preserveAspectRatio="none">
          {/* Deep caustic rays */}
          <polygon points="45,0 110,0 165,140 85,140" fill="#2dd4bf" opacity="0.09" />
          <polygon points="210,0 265,0 325,140 245,140" fill="#38bdf8" opacity="0.1" />
          {/* Glowing jellyfish */}
          <g className="se-banner-drift">
            <path d="M275 56 C275 30, 325 30, 325 56 Z" fill="#2dd4bf" fillOpacity="0.28" stroke="#5eead4" strokeWidth="1.4" />
            <path d="M285 56 Q280 85 288 108 M297 56 Q302 88 294 115 M309 56 Q314 82 308 106 M318 56 Q324 80 318 100" fill="none" stroke="#5eead4" strokeWidth="1.2" strokeOpacity="0.7" />
            <path d="M90 78 C90 60, 122 60, 122 78 Z" fill="#38bdf8" fillOpacity="0.22" stroke="#7dd3fc" strokeWidth="1.1" />
            <path d="M98 78 Q94 98 100 116 M106 78 Q110 100 105 118 M114 78 Q118 96 113 114" fill="none" stroke="#7dd3fc" strokeWidth="1" strokeOpacity="0.6" />
          </g>
          <circle cx="185" cy="42" r="2.2" fill="#99f6e4" opacity="0.85" />
          <circle cx="235" cy="95" r="1.8" fill="#7dd3fc" opacity="0.75" />
          <circle cx="55" cy="36" r="1.5" fill="#5eead4" opacity="0.8" />
        </svg>
      )}

      {banner.previewValue === 'solar_foundry' && (
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 140" preserveAspectRatio="none">
          <defs>
            <radialGradient id="solarOrb" cx="78%" cy="55%" r="48%">
              <stop offset="0%" stopColor="#fef08a" stopOpacity="0.95" />
              <stop offset="35%" stopColor="#f97316" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#7c2d12" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="100%" height="100%" fill="url(#solarOrb)" />
          <g className="se-banner-drift" fill="none">
            <path d="M250 110 C220 40, 290 12, 345 48" stroke="#fde047" strokeWidth="2" opacity="0.78" />
            <path d="M272 118 C252 62, 310 38, 368 68" stroke="#fb923c" strokeWidth="1.4" opacity="0.7" />
            <circle cx="312" cy="76" r="34" stroke="#fef08a" strokeWidth="1.2" strokeDasharray="6 5" opacity="0.65" />
          </g>
          <circle cx="95" cy="34" r="1.6" fill="#fde047" opacity="0.85" />
          <circle cx="148" cy="86" r="2" fill="#fb923c" opacity="0.8" />
          <circle cx="58" cy="96" r="1.4" fill="#fef08a" opacity="0.75" />
        </svg>
      )}

      {banner.previewValue === 'imperial_sakura' && (
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 140" preserveAspectRatio="none">
          {/* Glowing Full Moon */}
          <circle cx="290" cy="48" r="32" fill="#fdf2f8" fillOpacity="0.88" />
          <circle cx="290" cy="48" r="42" fill="#f472b6" fillOpacity="0.18" />
          {/* Mountain ridges */}
          <path d="M0 112 L95 72 L185 104 L285 68 L400 105 L400 140 L0 140 Z" fill="#311042" opacity="0.85" />
          {/* Pagoda silhouette */}
          <g fill="#160726" opacity="0.95">
            <rect x="278" y="66" width="24" height="54" />
            <polygon points="266,68 290,56 314,68" />
            <polygon points="269,82 290,71 311,82" />
            <polygon points="272,96 290,86 308,96" />
            <rect x="288.5" y="47" width="3" height="10" />
          </g>
          {/* Overhanging sakura branch & petals */}
          <path d="M0 24 Q68 38 138 22" fill="none" stroke="#1f0930" strokeWidth="3.2" />
          <g className="se-banner-drift">
            <circle cx="54" cy="28" r="4" fill="#fbcfe8" />
            <circle cx="84" cy="34" r="5" fill="#f472b6" />
            <circle cx="118" cy="24" r="4" fill="#fbcfe8" />
            <circle cx="164" cy="46" r="2.2" fill="#fbcfe8" opacity="0.85" />
            <circle cx="212" cy="32" r="2.5" fill="#f9a8d4" opacity="0.8" />
            <circle cx="356" cy="54" r="2.2" fill="#fbcfe8" opacity="0.85" />
          </g>
        </svg>
      )}

      {banner.previewValue === 'cyber_megacity' && (
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 140" preserveAspectRatio="none">
          {/* City skyline */}
          <g fill="#020617" opacity="0.92">
            <rect x="12" y="54" width="28" height="86" />
            <rect x="46" y="34" width="34" height="106" />
            <rect x="86" y="66" width="24" height="74" />
            <rect x="215" y="42" width="32" height="98" />
            <rect x="254" y="20" width="40" height="120" />
            <rect x="302" y="50" width="30" height="90" />
            <rect x="340" y="32" width="44" height="108" />
          </g>
          {/* Neon windows & lightbeams */}
          <g fill="#22d3ee" opacity="0.75">
            <rect x="54" y="44" width="4" height="22" />
            <rect x="64" y="44" width="4" height="22" />
            <rect x="264" y="32" width="18" height="3" fill="#f43f5e" />
            <rect x="264" y="42" width="18" height="3" />
            <rect x="350" y="44" width="22" height="3" fill="#a855f7" />
          </g>
          {/* Perspective cyber road */}
          <g stroke="#22d3ee" strokeOpacity="0.38" strokeWidth="1">
            <line x1="0" y1="118" x2="400" y2="118" />
            <line x1="0" y1="130" x2="400" y2="130" />
            <line x1="165" y1="108" x2="60" y2="140" />
            <line x1="185" y1="108" x2="175" y2="140" />
            <line x1="205" y1="108" x2="310" y2="140" />
          </g>
        </svg>
      )}

      {banner.previewValue === 'stained_cathedral' && (
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 140" preserveAspectRatio="none">
          <g transform="translate(305, 70)">
            <circle r="62" fill="#4c1d95" fillOpacity="0.42" stroke="#fde047" strokeWidth="1.8" />
            <circle r="44" fill="#db2777" fillOpacity="0.28" stroke="#e9d5ff" strokeWidth="1.2" />
            <circle r="24" fill="#0ea5e9" fillOpacity="0.45" stroke="#fde047" strokeWidth="1.2" />
            <circle r="9" fill="#fde047" fillOpacity="0.85" />
            {[0, 30, 60, 90, 120, 150].map((deg) => (
              <line
                key={deg}
                x1="-62"
                y1="0"
                x2="62"
                y2="0"
                stroke="#fde047"
                strokeWidth="1"
                strokeOpacity="0.7"
                transform={`rotate(${deg})`}
              />
            ))}
          </g>
          <polygon points="305,70 60,140 165,140" fill="#c084fc" opacity="0.09" />
          <polygon points="305,70 0,78 0,122" fill="#38bdf8" opacity="0.08" />
        </svg>
      )}

      {banner.previewValue === 'celestial_astrolabe' && (
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 140" preserveAspectRatio="none">
          <g transform="translate(295, 70)" fill="none">
            <circle r="54" stroke="#fde047" strokeWidth="1.5" opacity="0.75" />
            <circle r="46" stroke="#fbbf24" strokeWidth="1" strokeDasharray="3 4" opacity="0.8" />
            <ellipse rx="54" ry="20" transform="rotate(-22)" stroke="#38bdf8" strokeWidth="1.3" opacity="0.8" />
            <ellipse rx="54" ry="20" transform="rotate(28)" stroke="#fde047" strokeWidth="1.1" opacity="0.65" />
            <circle r="10" fill="#fde047" fillOpacity="0.25" stroke="#fef08a" strokeWidth="1.2" />
          </g>
          {/* Constellation line art */}
          <g stroke="#7dd3fc" strokeWidth="0.9" opacity="0.55">
            <polyline points="42,36 86,28 118,60 168,48 205,78" fill="none" />
          </g>
          <g fill="#fef08a">
            <circle cx="42" cy="36" r="2" />
            <circle cx="86" cy="28" r="2.2" />
            <circle cx="118" cy="60" r="1.8" />
            <circle cx="168" cy="48" r="2.3" />
            <circle cx="205" cy="78" r="1.8" />
          </g>
        </svg>
      )}

      {banner.previewValue === 'hologram_crystal' && (
        <svg className="absolute inset-0 w-full h-full se-banner-drift" viewBox="0 0 400 140" preserveAspectRatio="none">
          <polygon points="270,125 295,22 335,48 318,125" fill="#22d3ee" fillOpacity="0.28" stroke="#bae6fd" strokeWidth="1.2" />
          <polygon points="315,125 344,36 376,68 355,125" fill="#c084fc" fillOpacity="0.3" stroke="#e9d5ff" strokeWidth="1.2" />
          <polygon points="235,125 262,56 292,76 276,125" fill="#f472b6" fillOpacity="0.26" stroke="#fbcfe8" strokeWidth="1.1" />
          {/* Refraction rays */}
          <line x1="295" y1="22" x2="105" y2="105" stroke="#22d3ee" strokeWidth="1.2" strokeOpacity="0.45" />
          <line x1="295" y1="22" x2="145" y2="135" stroke="#c084fc" strokeWidth="1.2" strokeOpacity="0.4" />
          <line x1="295" y1="22" x2="65" y2="75" stroke="#fde047" strokeWidth="1" strokeOpacity="0.35" />
        </svg>
      )}

      {banner.previewValue === 'season_sovereign' && (
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 140" preserveAspectRatio="none">
          {/* Triumph Sunbeams */}
          <polygon points="295,70 110,0 185,0" fill="#fde047" opacity="0.09" />
          <polygon points="295,70 250,0 340,0" fill="#fbbf24" opacity="0.14" />
          <polygon points="295,70 400,15 400,125" fill="#fde047" opacity="0.09" />
          {/* Fluted marble/gold pillars */}
          <g fill="#f59e0b" opacity="0.22">
            <rect x="20" y="18" width="12" height="104" rx="2" />
            <rect x="38" y="28" width="10" height="94" rx="2" />
            <rect x="368" y="18" width="12" height="104" rx="2" />
          </g>
          {/* Sovereign Crown & Laurel Crest */}
          <g transform="translate(295, 70)">
            <circle r="48" fill="none" stroke="#fde047" strokeWidth="1.5" strokeDasharray="5 4" opacity="0.65" />
            <path d="M-28 24 C-38 8, -32 -14, -18 -26" fill="none" stroke="#fde047" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M28 24 C38 8, 32 -14, 18 -26" fill="none" stroke="#fde047" strokeWidth="2.2" strokeLinecap="round" />
            <path
              d="M-20 8 L-16 -14 L-6 -4 L0 -22 L6 -4 L16 -14 L20 8 Z"
              fill="#fde047"
              stroke="#78350f"
              strokeWidth="1.4"
            />
            <rect x="-20" y="10" width="40" height="6" rx="2" fill="#f59e0b" />
            <circle cx="0" cy="-2" r="2.6" fill="#ef4444" />
          </g>
          <circle cx="145" cy="36" r="1.8" fill="#fef08a" opacity="0.85" />
          <circle cx="195" cy="96" r="2.2" fill="#fde047" opacity="0.75" />
          <circle cx="95" cy="78" r="1.5" fill="#fde047" opacity="0.75" />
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
