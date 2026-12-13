import { PlayTriangleIcon, TrophyIcon } from './ArcadeIcons';
import { TitleLogo } from './TitleLogo';

interface StartScreenProps {
  bestScore: number;
  onPlay: () => void;
}

export function StartScreen({ bestScore, onPlay }: StartScreenProps) {
  return (
    <div
      className="absolute inset-0 z-20 flex flex-col items-center justify-between px-5 sm:px-8 pt-5 pb-7 sm:pt-6 sm:pb-9 pointer-events-none"
      role="region"
      aria-label="Start Screen"
    >
      {/* Top corner bar: Best score top-left */}
      <div className="w-full flex items-center justify-between">
        <div
          className="flex items-center gap-2 text-white"
          aria-label={`Best score ${bestScore}`}
        >
          <TrophyIcon className="w-5 h-5 shrink-0" />
          <div className="flex items-baseline gap-1.5">
            <span className="font-display text-xs sm:text-sm font-bold tracking-wider uppercase text-[#fff5d6] score-stroke-sm">
              Best
            </span>
            <span
              data-testid="start-best-score"
              className="font-display text-xl sm:text-2xl font-bold tabular-nums text-white score-stroke-sm"
            >
              {bestScore}
            </span>
          </div>
        </div>
      </div>

      {/* Upper sky title & subtitle — leaves wide-open center sky for Pip */}
      <div className="flex flex-col items-center text-center mt-1 sm:mt-2">
        <div className="animate-float-gentle">
          <TitleLogo idPrefix="start-screen" />
        </div>
        <p className="mt-1.5 font-display text-base sm:text-[19px] font-semibold tracking-wide text-[#fffef7] score-stroke-sm">
          A little flight. A big adventure.
        </p>
        <p className="mt-1.5 font-ui text-[12.5px] sm:text-sm font-bold tracking-wide text-[#fffef7] credit-stroke pointer-events-auto">
          Made with ❤️, passion &amp; precision by{' '}
          <a
            href="https://www.linkedin.com/in/punitbehera"
            target="_blank"
            rel="noopener noreferrer"
            className="creator-credit-link whitespace-nowrap rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffe28a]"
          >
            Punit Behera
          </a>
        </p>
      </div>

      {/* Wide unobstructed center sky window where Pip flies heroically */}
      <div className="flex-1 min-h-[120px] sm:min-h-[140px]" aria-hidden="true" />

      {/* Bottom primary CTA & control hint */}
      <div className="w-full flex flex-col items-center gap-3 pb-2 sm:pb-3 pointer-events-auto">
        <button
          type="button"
          data-start="true"
          onClick={(e) => {
            e.currentTarget.blur();
            onPlay();
          }}
          className="arcade-btn-primary w-full max-w-[270px] h-14 px-8 rounded-2xl flex items-center justify-center gap-3 cursor-pointer font-display text-2xl font-bold tracking-wider whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <PlayTriangleIcon className="btn-icon-nudge w-6 h-6 text-white shrink-0" />
          <span>PLAY NOW</span>
        </button>

        <p className="font-ui text-[13.5px] sm:text-sm font-bold tracking-wide text-[#fffef5] score-stroke-sm text-center">
          Tap, Click or Press SPACE to Fly.
        </p>
      </div>
    </div>
  );
}
