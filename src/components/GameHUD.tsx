import { PauseIcon } from './ArcadeIcons';
import { CornerBrandLogo } from './TitleLogo';
import type { GameState } from '../game/types';

interface GameHUDProps {
  state: GameState;
  score: number;
  isDying: boolean;
  onPause: () => void;
}

export function GameHUD({ state, score, isDying, onPause }: GameHUDProps) {
  const showScore = state === 'READY' || state === 'PLAYING' || state === 'PAUSED';
  const showPauseButton = state === 'PLAYING' && !isDying;

  return (
    <div className="absolute inset-0 z-10 pointer-events-none flex flex-col justify-between p-4 sm:p-6">
      {/* Top Bar: Subtle brand logo top-left, Score centered, Pause top-right */}
      <div className="relative w-full min-h-[56px] flex items-start justify-between">
        {/* Top-left subtle SKY HOPPER brand watermark */}
        <div className="pt-0.5 shrink-0">
          <CornerBrandLogo />
        </div>

        {/* Dead-center live score counter */}
        {showScore && (
          <div
            key={score}
            data-testid="hud-score"
            aria-label={`Score ${score}`}
            className={`absolute left-1/2 -translate-x-1/2 top-0 font-display text-[54px] sm:text-[66px] leading-none font-bold tabular-nums text-white score-stroke select-none ${
              score > 0 ? 'animate-score-pop' : ''
            }`}
          >
            {score}
          </div>
        )}

        {/* Top-right pause button */}
        <div className="flex items-center justify-end pointer-events-auto shrink-0 min-w-[44px]">
          {showPauseButton && (
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.stopPropagation();
                e.currentTarget.blur();
                onPause();
              }}
              aria-label="Pause game"
              title="Pause (P or Esc)"
              className="arcade-icon-btn w-11 h-11 rounded-xl flex items-center justify-center cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-white"
            >
              <PauseIcon className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* READY state floating instruction prompt (below center character) */}
      {state === 'READY' && (
        <div className="flex flex-col items-center mb-24 sm:mb-28 animate-float-gentle">
          <p className="font-display text-2xl sm:text-[28px] font-bold tracking-wide text-[#fff7d1] score-stroke-sm">
            GET READY!
          </p>
          <p className="mt-1.5 font-ui text-sm sm:text-base font-bold text-white score-stroke-sm">
            Tap, Click or Press SPACE to Fly
          </p>
        </div>
      )}
    </div>
  );
}
