interface EmblemProps {
  idPrefix?: string;
  className?: string;
}

/**
 * Original SKY HOPPER emblem: cute stylized flying sky creature soaring across
 * a radiant circular sun & sky-ring crest in sky-blue, crisp white, and golden yellow.
 */
export function SkyHopperCrest({ idPrefix = 'hero', className = 'w-20 h-20' }: EmblemProps) {
  const skyDiskId = `${idPrefix}-sky-disk`;
  const sunOrbId = `${idPrefix}-sun-orb`;
  const birdBodyId = `${idPrefix}-bird-body`;
  const ringGradId = `${idPrefix}-ring-grad`;

  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={skyDiskId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7dd3fc" />
          <stop offset="55%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
        <radialGradient id={sunOrbId} cx="42%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#fffef2" />
          <stop offset="45%" stopColor="#ffe074" />
          <stop offset="100%" stopColor="#ff9f2e" />
        </radialGradient>
        <linearGradient id={birdBodyId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fffef5" />
          <stop offset="60%" stopColor="#e0f2fe" />
          <stop offset="100%" stopColor="#7dd3fc" />
        </linearGradient>
        <linearGradient id={ringGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffe580" />
          <stop offset="50%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#7dd3fc" />
        </linearGradient>
      </defs>

      {/* Outer radiant golden-sky orbital halo */}
      <circle
        cx="60"
        cy="60"
        r="53"
        fill="none"
        stroke={`url(#${ringGradId})`}
        strokeWidth="3.5"
        strokeDasharray="16 8 4 8"
        strokeLinecap="round"
        opacity="0.92"
      />

      {/* Main circular sky crest */}
      <circle
        cx="60"
        cy="60"
        r="45"
        fill={`url(#${skyDiskId})`}
        stroke="#182b45"
        strokeWidth="4.5"
      />

      {/* Glowing golden sun circle tucked behind the flying bird */}
      <circle
        cx="69"
        cy="47"
        r="24"
        fill={`url(#${sunOrbId})`}
        stroke="#182b45"
        strokeWidth="3"
      />
      <circle cx="62" cy="39" r="5" fill="#ffffff" opacity="0.72" />

      {/* Soft horizon cloud swoosh inside crest */}
      <path
        d="M21 76 C28 69, 41 69, 47 75 C54 67, 72 66, 80 74 C86 70, 94 71, 99 77 C90 93, 76 102, 60 102 C42 102, 28 92, 21 76 Z"
        fill="#ffffff"
        opacity="0.92"
      />
      <path
        d="M23 78 C31 72, 42 73, 48 78 C56 71, 71 71, 79 77 C85 73, 92 74, 97 79"
        fill="none"
        stroke="#bae6fd"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {/* Stylized soaring bird / sky creature */}
      <g transform="translate(0, -1)">
        {/* Flowing golden-orange scarf */}
        <path
          d="M46 61 C36 62, 26 67, 17 64 C23 70, 34 71, 45 66 Z"
          fill="#ff8c2b"
          stroke="#182b45"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path
          d="M45 64 C35 68, 28 74, 21 73 C27 77, 36 74, 46 68 Z"
          fill="#ffd166"
          stroke="#182b45"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Tail crest */}
        <path
          d="M41 59 L27 52 L33 61 L27 65 Z"
          fill="#38bdf8"
          stroke="#182b45"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />

        {/* Back wing */}
        <path
          d="M57 49 C53 33, 40 25, 31 30 C36 39, 44 48, 51 52 Z"
          fill="#bae6fd"
          stroke="#182b45"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />

        {/* Rounded sky-creature torso */}
        <ellipse
          cx="60"
          cy="60"
          rx="18.5"
          ry="15.5"
          transform="rotate(-12 60 60)"
          fill={`url(#${birdBodyId})`}
          stroke="#182b45"
          strokeWidth="3.4"
        />

        {/* Warm cream belly highlight */}
        <ellipse
          cx="62"
          cy="64"
          rx="12"
          ry="8.5"
          transform="rotate(-12 62 64)"
          fill="#fffef5"
        />

        {/* Crown tuft */}
        <path
          d="M57 44 C56 36, 62 32, 67 36 C65 39, 64 42, 65 45"
          fill="#7dd3fc"
          stroke="#182b45"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Expressive foreground wing with golden tip */}
        <path
          d="M52 57 C41 44, 26 42, 22 49 C28 56, 38 62, 50 63 Z"
          fill="#ffffff"
          stroke="#182b45"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M28 47 C34 50, 41 54, 47 58"
          fill="none"
          stroke="#ffd166"
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {/* Golden beak */}
        <path
          d="M76 54 L90 57 L77 62 Z"
          fill="#ffb703"
          stroke="#182b45"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />

        {/* Expressive bright eye */}
        <circle cx="69.5" cy="54" r="4.6" fill="#ffffff" stroke="#182b45" strokeWidth="2.2" />
        <circle cx="70.7" cy="53.8" r="2.5" fill="#182b45" />
        <circle cx="71.6" cy="52.6" r="1.05" fill="#ffffff" />

        {/* Rosy cheek */}
        <ellipse cx="66" cy="61" rx="3.1" ry="1.9" fill="#ff9e80" opacity="0.72" />
      </g>

      {/* Subtle golden sparkle stars */}
      <path
        d="M95 27 L97 32 L102 34 L97 36 L95 41 L93 36 L88 34 L93 32 Z"
        fill="#fff8d6"
        stroke="#182b45"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="24" cy="36" r="2.6" fill="#ffe074" stroke="#182b45" strokeWidth="1.4" />
    </svg>
  );
}

/**
 * Full hero SKY HOPPER logo with emblem crest + custom SKY HOPPER vector wordmark.
 */
export function TitleLogo({ idPrefix = 'title-hero' }: { idPrefix?: string }) {
  const skyGradId = `${idPrefix}-sky-text`;
  const hopperGradId = `${idPrefix}-hopper-text`;
  const shadowId = `${idPrefix}-shadow`;

  return (
    <div className="flex flex-col items-center select-none" aria-label="SKY HOPPER">
      <div className="relative flex items-center justify-center mb-[-10px] sm:mb-[-12px] z-10">
        <SkyHopperCrest
          idPrefix={`${idPrefix}-crest`}
          className="w-[74px] h-[74px] sm:w-[88px] sm:h-[88px] drop-shadow-[0_6px_14px_rgba(14,35,66,0.28)]"
        />
      </div>

      <svg
        viewBox="0 0 380 112"
        className="w-[270px] sm:w-[340px] h-auto overflow-visible"
        role="img"
        aria-label="SKY HOPPER"
      >
        <defs>
          <linearGradient id={skyGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="56%" stopColor="#e0f4ff" />
            <stop offset="100%" stopColor="#7dd3fc" />
          </linearGradient>
          <linearGradient id={hopperGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fff3b0" />
            <stop offset="42%" stopColor="#ffd166" />
            <stop offset="100%" stopColor="#ff922b" />
          </linearGradient>
          <filter id={shadowId} x="-10%" y="-12%" width="120%" height="140%">
            <feDropShadow dx="0" dy="5" stdDeviation="0" floodColor="#182b45" floodOpacity="1" />
            <feDropShadow dx="0" dy="11" stdDeviation="6" floodColor="#102542" floodOpacity="0.28" />
          </filter>
        </defs>

        {/* Left decorative speed wing */}
        <path
          d="M68 42 C46 37, 26 39, 14 48 C24 49, 36 50, 49 52 C35 55, 28 59, 34 64 C47 63, 59 58, 70 54 Z"
          fill="#fffef7"
          stroke="#182b45"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path
          d="M62 46 C46 44, 34 45, 25 48"
          fill="none"
          stroke="#7dd3fc"
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {/* Right decorative speed wing */}
        <g transform="translate(380, 0) scale(-1, 1)">
          <path
            d="M68 42 C46 37, 26 39, 14 48 C24 49, 36 50, 49 52 C35 55, 28 59, 34 64 C47 63, 59 58, 70 54 Z"
            fill="#fffef7"
            stroke="#182b45"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <path
            d="M62 46 C46 44, 34 45, 25 48"
            fill="none"
            stroke="#7dd3fc"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>

        {/* SKY wordmark */}
        <text
          x="190"
          y="48"
          textAnchor="middle"
          fontFamily="Fredoka, system-ui, sans-serif"
          fontWeight="700"
          fontSize="48"
          letterSpacing="5"
          fill={`url(#${skyGradId})`}
          stroke="#182b45"
          strokeWidth="10.5"
          paintOrder="stroke fill"
          strokeLinejoin="round"
          filter={`url(#${shadowId})`}
        >
          SKY
        </text>

        {/* HOPPER wordmark */}
        <text
          x="190"
          y="99"
          textAnchor="middle"
          fontFamily="Fredoka, system-ui, sans-serif"
          fontWeight="700"
          fontSize="52"
          letterSpacing="3"
          fill={`url(#${hopperGradId})`}
          stroke="#182b45"
          strokeWidth="11"
          paintOrder="stroke fill"
          strokeLinejoin="round"
          filter={`url(#${shadowId})`}
        >
          HOPPER
        </text>
      </svg>
    </div>
  );
}

/**
 * Subtle corner brand emblem + compact wordmark visible during active gameplay.
 */
export function CornerBrandLogo() {
  return (
    <div
      data-testid="corner-brand-logo"
      className="flex items-center gap-1.5 sm:gap-2 opacity-85 select-none pointer-events-none"
      aria-label="SKY HOPPER"
    >
      <SkyHopperCrest
        idPrefix="hud-corner"
        className="w-8 h-8 sm:w-10 sm:h-10 shrink-0 drop-shadow-[0_2px_6px_rgba(16,37,66,0.28)]"
      />
      <div className="flex flex-col leading-none">
        <span className="font-display text-[11px] sm:text-[14px] font-bold tracking-wider text-white score-stroke-sm">
          SKY
        </span>
        <span className="font-display text-[11px] sm:text-[14px] font-bold tracking-wide text-[#ffd166] score-stroke-sm -mt-0.5">
          HOPPER
        </span>
      </div>
    </div>
  );
}
