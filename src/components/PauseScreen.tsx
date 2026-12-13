import { PlayTriangleIcon, RestartIcon } from './ArcadeIcons';

interface PauseScreenProps {
  score: number;
  bestScore: number;
  onResume: () => void;
  onRestart: () => void;
  onMainMenu: () => void;
}

export function PauseScreen({
  score,
  bestScore,
  onResume,
  onRestart,
  onMainMenu,
}: PauseScreenProps) {
  return (
    <div
      className="animate-scrim-in absolute inset-0 z-30 flex items-center justify-center p-6"
      style={{ backgroundColor: 'rgba(14, 30, 54, 0.56)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-title"
    >
      <div className="arcade-panel animate-modal-spring w-full max-w-[320px] rounded-3xl p-6 flex flex-col items-center text-center">
        <h2
          id="pause-title"
          className="font-display text-4xl font-bold tracking-wide text-[#182b45]"
        >
          PAUSED
        </h2>

        <div className="animate-stagger-1 mt-4 w-full grid grid-cols-2 gap-3 py-3 border-y-2 border-[#e6d8bd]">
          <div className="flex flex-col items-center">
            <span className="font-ui text-xs font-bold uppercase tracking-wider text-[#5b6d82]">
              Score
            </span>
            <span className="mt-0.5 font-display text-3xl font-bold tabular-nums text-[#182b45]">
              {score}
            </span>
          </div>
          <div className="flex flex-col items-center border-l-2 border-[#e6d8bd]">
            <span className="font-ui text-xs font-bold uppercase tracking-wider text-[#5b6d82]">
              Best
            </span>
            <span className="mt-0.5 font-display text-3xl font-bold tabular-nums text-[#d96b1f]">
              {bestScore}
            </span>
          </div>
        </div>

        <div className="animate-stagger-2 mt-5 w-full flex flex-col gap-3">
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onResume();
            }}
            className="arcade-btn-primary w-full h-12 px-5 rounded-2xl flex items-center justify-center gap-2.5 cursor-pointer font-display text-xl font-bold tracking-wide whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#182b45]"
          >
            <PlayTriangleIcon className="btn-icon-nudge w-5 h-5 text-white shrink-0" />
            <span>Resume</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onRestart();
            }}
            className="arcade-btn-secondary w-full h-12 px-5 rounded-2xl flex items-center justify-center gap-2 cursor-pointer font-display text-lg font-bold tracking-wide whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#182b45]"
          >
            <RestartIcon className="btn-icon-spin w-5 h-5 shrink-0" />
            <span>Restart</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onMainMenu();
            }}
            className="mt-1 py-2 font-ui text-sm font-bold text-[#4a607a] hover:text-[#182b45] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#182b45] rounded-lg"
          >
            Main Menu
          </button>
        </div>
      </div>
    </div>
  );
}
