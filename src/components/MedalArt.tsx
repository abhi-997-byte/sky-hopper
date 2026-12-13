import type { MedalTier } from '../game/Medals';

interface MedalArtProps {
  tier: MedalTier;
  className?: string;
  idPrefix?: string;
  animated?: boolean;
}

/**
 * Custom vector SVG medals for SKY HOPPER:
 * - Bronze (20 pts): warm metallic bronze coin with engraved star & wing emblem
 * - Silver (50 pts): luminous polished silver coin with engraved twin-wing crest
 * - Diamond (100 pts): faceted ice-blue crystal diamond medal with sparkling light glints
 */
export function MedalArt({
  tier,
  className = 'w-14 h-16',
  idPrefix = 'medal',
  animated = false,
}: MedalArtProps) {
  if (tier === 'none') {
    return (
      <svg
        viewBox="0 0 64 72"
        className={className}
        role="img"
        aria-label="No medal earned yet"
      >
        <circle
          cx="32"
          cy="34"
          r="21"
          fill="#f3e8d0"
          stroke="#b3a182"
          strokeWidth="2.5"
          strokeDasharray="4 4"
        />
        <path
          d="M32 22 L35 29 L42.5 29.8 L36.8 34.8 L38.5 42 L32 38.2 L25.5 42 L27.2 34.8 L21.5 29.8 L29 29 Z"
          fill="#dfd0b3"
        />
      </svg>
    );
  }

  const uid = `${idPrefix}-${tier}`;

  if (tier === 'bronze') {
    return (
      <svg
        viewBox="0 0 64 72"
        className={`${className} ${animated ? 'animate-medal-float' : ''}`}
        role="img"
        aria-label="Bronze Medal"
      >
        <defs>
          <linearGradient id={`${uid}-rim`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffd7a8" />
            <stop offset="50%" stopColor="#d9833b" />
            <stop offset="100%" stopColor="#7c3a12" />
          </linearGradient>
          <radialGradient id={`${uid}-face`} cx="35%" cy="30%" r="72%">
            <stop offset="0%" stopColor="#ffdfb8" />
            <stop offset="45%" stopColor="#c97434" />
            <stop offset="100%" stopColor="#854015" />
          </radialGradient>
        </defs>

        {/* Ribbons */}
        <path
          d="M21 44 L15 67 L25 60 L30 68 L32 48 Z"
          fill="#2a9d8f"
          stroke="#182b45"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <path
          d="M43 44 L49 67 L39 60 L34 68 L32 48 Z"
          fill="#22867a"
          stroke="#182b45"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />

        {/* Metallic bronze coin */}
        <circle
          cx="32"
          cy="28"
          r="23"
          fill={`url(#${uid}-rim)`}
          stroke="#182b45"
          strokeWidth="3.2"
        />
        <circle
          cx="32"
          cy="28"
          r="17.5"
          fill={`url(#${uid}-face)`}
          stroke="#6b3210"
          strokeWidth="1.6"
        />

        {/* Warm metallic specular arc */}
        <path
          d="M19 18 C22.5 13.5 27.5 11.8 33 11.8"
          fill="none"
          stroke="#fff3dc"
          strokeWidth="2.6"
          strokeLinecap="round"
          opacity="0.72"
        />

        {/* Engraved wing & star symbol */}
        <path
          d="M17 29 C21 25, 25 25, 27 28 C23 29.5, 20 31, 17 29 Z"
          fill="#ffdca8"
          stroke="#612d0d"
          strokeWidth="1.2"
        />
        <path
          d="M47 29 C43 25, 39 25, 37 28 C41 29.5, 44 31, 47 29 Z"
          fill="#ffdca8"
          stroke="#612d0d"
          strokeWidth="1.2"
        />
        <path
          d="M32 17.5 L34.9 23.8 L41.8 24.6 L36.6 29.3 L38.1 36.1 L32 32.6 L25.9 36.1 L27.4 29.3 L22.2 24.6 L29.1 23.8 Z"
          fill="#ffe4b8"
          stroke="#612d0d"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (tier === 'silver') {
    return (
      <svg
        viewBox="0 0 64 72"
        className={`${className} ${animated ? 'animate-medal-float' : ''}`}
        role="img"
        aria-label="Silver Medal"
      >
        <defs>
          <linearGradient id={`${uid}-rim`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="48%" stopColor="#cbd5e1" />
            <stop offset="100%" stopColor="#64748b" />
          </linearGradient>
          <radialGradient id={`${uid}-face`} cx="35%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="46%" stopColor="#dbe4ee" />
            <stop offset="100%" stopColor="#7a8ba1" />
          </radialGradient>
        </defs>

        {/* Royal cobalt ribbons */}
        <path
          d="M21 44 L15 67 L25 60 L30 68 L32 48 Z"
          fill="#3b82f6"
          stroke="#182b45"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <path
          d="M43 44 L49 67 L39 60 L34 68 L32 48 Z"
          fill="#2563eb"
          stroke="#182b45"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />

        {/* Polished metallic silver coin */}
        <circle
          cx="32"
          cy="28"
          r="23"
          fill={`url(#${uid}-rim)`}
          stroke="#182b45"
          strokeWidth="3.2"
        />
        <circle
          cx="32"
          cy="28"
          r="17.5"
          fill={`url(#${uid}-face)`}
          stroke="#475569"
          strokeWidth="1.6"
        />

        {/* Diagonal polished silver highlight */}
        <path
          d="M19 20 L38 12"
          stroke="#ffffff"
          strokeWidth="4"
          strokeLinecap="round"
          opacity="0.55"
        />

        {/* Engraved twin soaring wings emblem */}
        <path
          d="M32 34 C25 32, 18 26, 17 20 C22 22, 26 24, 30 28 C28 24, 29 20, 32 17 C35 20, 36 24, 34 28 C38 24, 42 22, 47 20 C46 26, 39 32, 32 34 Z"
          fill="#f8fafc"
          stroke="#334155"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <circle cx="32" cy="27" r="2.6" fill="#ffffff" stroke="#334155" strokeWidth="1.4" />

        {/* Silver sparkle */}
        <path
          d="M48 11 L49.4 14.2 L52.6 15.6 L49.4 17 L48 20.2 L46.6 17 L43.4 15.6 L46.6 14.2 Z"
          fill="#ffffff"
          stroke="#182b45"
          strokeWidth="1.2"
        />
      </svg>
    );
  }

  // DIAMOND MEDAL (100+ pts)
  return (
    <svg
      viewBox="0 0 68 74"
      className={`${className} ${animated ? 'animate-medal-float' : ''}`}
      role="img"
      aria-label="Diamond Medal"
    >
      <defs>
        <linearGradient id={`${uid}-bezel`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="42%" stopColor="#7dd3fc" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
        <linearGradient id={`${uid}-gem-top`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#bae6fd" />
        </linearGradient>
        <linearGradient id={`${uid}-gem-mid`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e0f7ff" />
          <stop offset="55%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0369a1" />
        </linearGradient>
      </defs>

      {/* Crimson-gold prestige ribbons */}
      <path
        d="M22 46 L16 69 L27 62 L32 70 L34 50 Z"
        fill="#e63946"
        stroke="#182b45"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path
        d="M46 46 L52 69 L41 62 L36 70 L34 50 Z"
        fill="#c92a37"
        stroke="#182b45"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />

      {/* Radiant octagonal crystal frame */}
      <polygon
        points="34,4 50,11 58,28 50,45 34,52 18,45 10,28 18,11"
        fill={`url(#${uid}-bezel)`}
        stroke="#182b45"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />

      {/* Inner faceted crystal diamond gem */}
      <polygon
        points="23,19 45,19 51,27 34,44 17,27"
        fill={`url(#${uid}-gem-mid)`}
        stroke="#182b45"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      {/* Top crown facet */}
      <polygon
        points="23,19 45,19 40,27 28,27"
        fill={`url(#${uid}-gem-top)`}
        stroke="#0c4a6e"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Left/Right bevel & lower prism facets */}
      <polygon
        points="23,19 28,27 17,27"
        fill="#e0f2fe"
        stroke="#0c4a6e"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <polygon
        points="45,19 51,27 40,27"
        fill="#7dd3fc"
        stroke="#0c4a6e"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <polygon
        points="28,27 40,27 34,44"
        fill="#bae6fd"
        stroke="#0c4a6e"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />

      {/* Brilliant crystal sparkles */}
      <path
        d="M11 10 L12.8 14 L16.8 15.8 L12.8 17.6 L11 21.6 L9.2 17.6 L5.2 15.8 L9.2 14 Z"
        fill="#ffffff"
        stroke="#182b45"
        strokeWidth="1.2"
      />
      <path
        d="M56 8 L57.5 11.4 L60.9 12.9 L57.5 14.4 L56 17.8 L54.5 14.4 L51.1 12.9 L54.5 11.4 Z"
        fill="#e0f7ff"
        stroke="#182b45"
        strokeWidth="1.2"
      />
    </svg>
  );
}
