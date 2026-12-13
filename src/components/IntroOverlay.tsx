import { useEffect, useState } from 'react';

interface IntroOverlayProps {
  onComplete: () => void;
}

const INTRO_HOLD_MS = 2000;
const INTRO_EXIT_MS = 480;

const LIGHT_PARTICLES = [
  { left: '16%', top: '26%', size: 8, delay: '0.15s', dur: '2.2s' },
  { left: '28%', top: '64%', size: 6, delay: '0.35s', dur: '2.5s' },
  { left: '41%', top: '20%', size: 10, delay: '0.05s', dur: '2.1s' },
  { left: '62%', top: '22%', size: 7, delay: '0.25s', dur: '2.4s' },
  { left: '74%', top: '34%', size: 9, delay: '0.45s', dur: '2.0s' },
  { left: '83%', top: '62%', size: 6, delay: '0.20s', dur: '2.3s' },
  { left: '22%', top: '44%', size: 5, delay: '0.50s', dur: '2.4s' },
  { left: '79%', top: '48%', size: 7, delay: '0.30s', dur: '2.1s' },
];

/**
 * Full-screen cinematic SKY HOPPER brand intro that plays fresh on every page open or reload.
 * Animates the sky creature flying into the glowing sun crest, reveals the SKY HOPPER wordmark,
 * holds briefly, and dissolves smoothly into the live Start Screen.
 */
export function IntroOverlay({ onComplete }: IntroOverlayProps) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const holdDelay = prefersReduced ? 850 : INTRO_HOLD_MS;
    const exitDelay = prefersReduced ? 260 : INTRO_EXIT_MS;

    const exitTimer = window.setTimeout(() => {
      setExiting(true);
    }, holdDelay);

    const doneTimer = window.setTimeout(() => {
      onComplete();
    }, holdDelay + exitDelay);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onComplete]);

  return (
    <div
      data-testid="intro-overlay"
      role="presentation"
      className={`fixed inset-0 z-50 overflow-hidden flex items-center justify-center select-none transition-[opacity,transform] duration-[480ms] ease-out ${
        exiting ? 'opacity-0 scale-[1.025] pointer-events-none' : 'opacity-100 scale-100 pointer-events-auto'
      }`}
      style={{
        background:
          'linear-gradient(180deg, #3ea3ee 0%, #6ac4fa 46%, #bde7ff 84%, #fef7d8 100%)',
      }}
    >
      {/* Warm golden radial sunrise aura */}
      <div
        aria-hidden="true"
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
      >
        <div
          className="intro-sun-aura -mt-16 w-[540px] h-[540px] sm:w-[760px] sm:h-[760px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(255,248,204,0.88) 0%, rgba(255,220,120,0.36) 36%, rgba(125,211,252,0) 70%)',
          }}
        />
      </div>

      {/* Ambient drifting vector clouds */}
      <svg
        aria-hidden="true"
        viewBox="0 0 220 90"
        className="intro-cloud-left absolute top-[14%] left-[4%] sm:left-[12%] w-36 sm:w-52 opacity-85 pointer-events-none"
      >
        <path
          d="M36 68 H182 C196 68, 206 58, 206 46 C206 34, 196 25, 184 26 C179 11, 163 4, 146 8 C134 1, 114 2, 102 14 C89 9, 73 14, 67 26 C50 24, 34 34, 32 49 C24 51, 20 68, 36 68 Z"
          fill="#ffffff"
          opacity="0.9"
        />
      </svg>

      <svg
        aria-hidden="true"
        viewBox="0 0 220 90"
        className="intro-cloud-right absolute bottom-[16%] right-[4%] sm:right-[13%] w-40 sm:w-56 opacity-80 pointer-events-none"
      >
        <path
          d="M36 68 H182 C196 68, 206 58, 206 46 C206 34, 196 25, 184 26 C179 11, 163 4, 146 8 C134 1, 114 2, 102 14 C89 9, 73 14, 67 26 C50 24, 34 34, 32 49 C24 51, 20 68, 36 68 Z"
          fill="#ffffff"
          opacity="0.88"
        />
      </svg>

      {/* Soft twinkling sky light particles */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        {LIGHT_PARTICLES.map((p, idx) => (
          <span
            key={idx}
            className="intro-particle absolute rounded-full"
            style={{
              left: p.left,
              top: p.top,
              width: `${p.size}px`,
              height: `${p.size}px`,
              background:
                'radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(255,228,132,0.75) 55%, rgba(255,228,132,0) 100%)',
              animationDelay: p.delay,
              animationDuration: p.dur,
            }}
          />
        ))}
      </div>

      {/* Center animated SKY HOPPER brand formation stage */}
      <div className="relative z-10 flex flex-col items-center px-6 text-center">
        {/* Sun + sky emblem where the bird flies in to complete the crest */}
        <div className="relative w-32 h-32 sm:w-40 sm:h-40 flex items-center justify-center">
          {/* Glowing orbital ring & sun disk */}
          <svg
            viewBox="0 0 140 140"
            className="intro-crest-ring w-full h-full overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="intro-sky-disk" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#7dd3fc" />
                <stop offset="55%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#0284c7" />
              </linearGradient>
              <radialGradient id="intro-sun-orb" cx="42%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#fffef2" />
                <stop offset="48%" stopColor="#ffe074" />
                <stop offset="100%" stopColor="#ff9f2e" />
              </radialGradient>
              <linearGradient id="intro-ring-grad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ffe580" />
                <stop offset="50%" stopColor="#ffffff" />
                <stop offset="100%" stopColor="#7dd3fc" />
              </linearGradient>
            </defs>

            <circle
              cx="70"
              cy="70"
              r="61"
              fill="none"
              stroke="url(#intro-ring-grad)"
              strokeWidth="4"
              strokeDasharray="18 9 5 9"
              strokeLinecap="round"
            />
            <circle
              cx="70"
              cy="70"
              r="52"
              fill="url(#intro-sky-disk)"
              stroke="#182b45"
              strokeWidth="5"
            />
            <circle
              cx="80"
              cy="55"
              r="27"
              fill="url(#intro-sun-orb)"
              stroke="#182b45"
              strokeWidth="3.2"
            />
            <circle cx="72" cy="46" r="5.5" fill="#ffffff" opacity="0.74" />

            {/* Soft horizon cloud inside emblem */}
            <path
              d="M25 88 C33 80, 48 80, 55 87 C63 78, 84 77, 93 86 C100 81, 109 82, 115 89 C105 108, 88 119, 70 119 C49 119, 33 107, 25 88 Z"
              fill="#ffffff"
              opacity="0.94"
            />
            <path
              d="M27 90 C37 83, 49 84, 56 90 C65 82, 83 82, 92 89 C99 84, 107 85, 113 91"
              fill="none"
              stroke="#bae6fd"
              strokeWidth="2.8"
              strokeLinecap="round"
            />

            {/* Crest sparkles */}
            <path
              d="M111 32 L113.5 38 L119.5 40.5 L113.5 43 L111 49 L108.5 43 L102.5 40.5 L108.5 38 Z"
              fill="#fff8d6"
              stroke="#182b45"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <circle cx="29" cy="42" r="3" fill="#ffe074" stroke="#182b45" strokeWidth="1.5" />
          </svg>

          {/* Flying bird character soaring in from bottom-left to lock onto the sun crest */}
          <svg
            viewBox="0 0 140 140"
            className="intro-bird-flight absolute inset-0 w-full h-full overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="intro-bird-body" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#fffef5" />
                <stop offset="60%" stopColor="#e0f2fe" />
                <stop offset="100%" stopColor="#7dd3fc" />
              </linearGradient>
            </defs>

            {/* Golden motion trail ribbons */}
            <path
              d="M10 86 C22 85, 34 81, 44 77"
              fill="none"
              stroke="#fff4b8"
              strokeWidth="3.5"
              strokeLinecap="round"
              opacity="0.82"
            />
            <path
              d="M16 95 C27 93, 37 89, 46 84"
              fill="none"
              stroke="#7dd3fc"
              strokeWidth="2.8"
              strokeLinecap="round"
              opacity="0.75"
            />

            <g transform="translate(10, 9) scale(1.02)">
              {/* Scarf */}
              <path
                d="M46 61 C36 62, 26 67, 17 64 C23 70, 34 71, 45 66 Z"
                fill="#ff8c2b"
                stroke="#182b45"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <path
                d="M45 64 C35 68, 28 74, 21 73 C27 77, 36 74, 46 68 Z"
                fill="#ffd166"
                stroke="#182b45"
                strokeWidth="2.6"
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
              {/* Rounded body */}
              <ellipse
                cx="60"
                cy="60"
                rx="18.5"
                ry="15.5"
                transform="rotate(-12 60 60)"
                fill="url(#intro-bird-body)"
                stroke="#182b45"
                strokeWidth="3.5"
              />
              <ellipse
                cx="62"
                cy="64"
                rx="12"
                ry="8.5"
                transform="rotate(-12 62 64)"
                fill="#fffef5"
              />
              {/* Head tuft */}
              <path
                d="M57 44 C56 36, 62 32, 67 36 C65 39, 64 42, 65 45"
                fill="#7dd3fc"
                stroke="#182b45"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Flapping foreground wing */}
              <g className="intro-wing-flap" style={{ transformOrigin: '48px 58px' }}>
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
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </g>
              {/* Beak & eye */}
              <path
                d="M76 54 L90 57 L77 62 Z"
                fill="#ffb703"
                stroke="#182b45"
                strokeWidth="2.8"
                strokeLinejoin="round"
              />
              <circle cx="69.5" cy="54" r="4.6" fill="#ffffff" stroke="#182b45" strokeWidth="2.3" />
              <circle cx="70.7" cy="53.8" r="2.5" fill="#182b45" />
              <circle cx="71.6" cy="52.6" r="1.05" fill="#ffffff" />
              <ellipse cx="66" cy="61" rx="3.1" ry="1.9" fill="#ff9e80" opacity="0.72" />
            </g>
          </svg>
        </div>

        {/* Cinematic SKY HOPPER wordmark reveal */}
        <div className="intro-wordmark relative mt-1 overflow-hidden px-3 py-1">
          <svg
            viewBox="0 0 380 112"
            className="w-[290px] sm:w-[370px] h-auto overflow-visible"
            role="img"
            aria-label="SKY HOPPER"
          >
            <defs>
              <linearGradient id="intro-sky-text" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="56%" stopColor="#e0f4ff" />
                <stop offset="100%" stopColor="#7dd3fc" />
              </linearGradient>
              <linearGradient id="intro-hopper-text" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fff3b0" />
                <stop offset="42%" stopColor="#ffd166" />
                <stop offset="100%" stopColor="#ff922b" />
              </linearGradient>
              <filter id="intro-logo-shadow" x="-10%" y="-12%" width="120%" height="140%">
                <feDropShadow dx="0" dy="5" stdDeviation="0" floodColor="#182b45" floodOpacity="1" />
                <feDropShadow dx="0" dy="12" stdDeviation="6" floodColor="#102542" floodOpacity="0.28" />
              </filter>
            </defs>

            {/* Left decorative wing */}
            <path
              d="M68 42 C46 37, 26 39, 14 48 C24 49, 36 50, 49 52 C35 55, 28 59, 34 64 C47 63, 59 58, 70 54 Z"
              fill="#fffef7"
              stroke="#182b45"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            {/* Right decorative wing */}
            <g transform="translate(380, 0) scale(-1, 1)">
              <path
                d="M68 42 C46 37, 26 39, 14 48 C24 49, 36 50, 49 52 C35 55, 28 59, 34 64 C47 63, 59 58, 70 54 Z"
                fill="#fffef7"
                stroke="#182b45"
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
            </g>

            <text
              x="190"
              y="48"
              textAnchor="middle"
              fontFamily="Fredoka, system-ui, sans-serif"
              fontWeight="700"
              fontSize="48"
              letterSpacing="5"
              fill="url(#intro-sky-text)"
              stroke="#182b45"
              strokeWidth="10.5"
              paintOrder="stroke fill"
              strokeLinejoin="round"
              filter="url(#intro-logo-shadow)"
            >
              SKY
            </text>
            <text
              x="190"
              y="99"
              textAnchor="middle"
              fontFamily="Fredoka, system-ui, sans-serif"
              fontWeight="700"
              fontSize="52"
              letterSpacing="3"
              fill="url(#intro-hopper-text)"
              stroke="#182b45"
              strokeWidth="11"
              paintOrder="stroke fill"
              strokeLinejoin="round"
              filter="url(#intro-logo-shadow)"
            >
              HOPPER
            </text>
          </svg>

          {/* Soft golden light sheen sweep across the wordmark */}
          <div
            aria-hidden="true"
            className="intro-sheen pointer-events-none absolute inset-y-0 -left-1/2 w-1/2"
            style={{
              background:
                'linear-gradient(105deg, transparent 20%, rgba(255,255,255,0.48) 50%, transparent 80%)',
            }}
          />
        </div>

        <p className="intro-tagline mt-1 font-display text-base sm:text-lg font-semibold tracking-wide text-[#fffef7] score-stroke-sm">
          A little flight. A big adventure.
        </p>
      </div>
    </div>
  );
}
