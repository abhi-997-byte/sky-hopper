import { useEffect, useState } from 'react';
import { getMedalInfo, type MedalTier } from '../game/Medals';
import { PlayTriangleIcon, TrophyIcon } from './ArcadeIcons';
import { MedalArt } from './MedalArt';

interface GameOverScreenProps {
  score: number;
  bestScore: number;
  isNewBest: boolean;
  earnedMedal: MedalTier;
  highestMedal: MedalTier;
  isNewMedalUnlocked: boolean;
  onPlayAgain: () => void;
  onMainMenu: () => void;
}

function getNextMedalHint(score: number): string | null {
  if (score < 20) return 'Reach 20 for Bronze';
  if (score < 50) return 'Reach 50 for Silver';
  if (score < 100) return 'Reach 100 for Diamond';
  return null;
}

export function GameOverScreen({
  score,
  bestScore,
  isNewBest,
  earnedMedal,
  highestMedal,
  isNewMedalUnlocked,
  onPlayAgain,
  onMainMenu,
}: GameOverScreenProps) {
  const [displayScore, setDisplayScore] = useState(score > 0 ? 0 : score);
  const medalInfo = getMedalInfo(earnedMedal);
  const highestMedalInfo = getMedalInfo(highestMedal);
  const nextHint = getNextMedalHint(score);

  useEffect(() => {
    if (score <= 0) {
      setDisplayScore(0);
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplayScore(score);
      return;
    }

    let frameId = 0;
    const duration = Math.min(480, 180 + score * 14);
    const start = performance.now();

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayScore(Math.round(score * eased));
      if (t < 1) {
        frameId = window.requestAnimationFrame(step);
      }
    };

    frameId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(frameId);
  }, [score]);

  return (
    <div
      className="animate-scrim-in absolute inset-0 z-30 flex items-center justify-center p-5 sm:p-6"
      style={{ backgroundColor: 'rgba(14, 30, 54, 0.58)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="gameover-title"
    >
      <div className="arcade-panel animate-modal-spring w-full max-w-[356px] rounded-3xl p-5 sm:p-6 flex flex-col items-center text-center">
        <h2
          id="gameover-title"
          className="font-display text-4xl font-bold tracking-wide text-[#e63946]"
          style={{ textShadow: '0 2px 0 rgba(24, 43, 69, 0.14)' }}
        >
          GAME OVER
        </h2>

        {/* Achievement & Personal Best badges */}
        {(isNewBest || isNewMedalUnlocked) && (
          <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
            {isNewBest && (
              <div
                data-testid="new-best-indicator"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#fff1d6] border-2 border-[#182b45] px-2.5 py-0.5 font-display text-xs font-bold tracking-wider uppercase text-[#c95c0f] animate-new-best"
              >
                <TrophyIcon className="w-3.5 h-3.5 shrink-0" />
                <span>NEW BEST!</span>
              </div>
            )}

            {isNewMedalUnlocked && medalInfo && (
              <div
                data-testid="new-medal-indicator"
                className="inline-flex items-center gap-1 rounded-lg bg-[#e0f2fe] border-2 border-[#182b45] px-2.5 py-0.5 font-display text-xs font-bold tracking-wider uppercase text-[#0369a1]"
              >
                <span>NEW MEDAL UNLOCKED!</span>
              </div>
            )}
          </div>
        )}

        {/* FINAL SCORE (with small animated medal badge beside it) & BEST SCORE */}
        <div className="animate-stagger-1 mt-4 w-full grid grid-cols-2 gap-2 py-3.5 border-y-2 border-[#e6d8bd]">
          <div className="flex flex-col items-center justify-center">
            <span className="font-ui text-[11px] font-bold uppercase tracking-wider text-[#5b6d82]">
              FINAL SCORE
            </span>
            <div className="mt-1 flex items-center justify-center gap-2">
              <span
                data-testid="gameover-score"
                className="font-display text-4xl font-bold tabular-nums text-[#182b45]"
              >
                {displayScore}
              </span>
              {earnedMedal !== 'none' && (
                <div data-testid="gameover-score-badge" className="shrink-0">
                  <MedalArt
                    tier={earnedMedal}
                    idPrefix="score-badge"
                    animated
                    className="w-7 h-8"
                  />
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col items-center justify-center border-l-2 border-[#e6d8bd]">
            <span className="font-ui text-[11px] font-bold uppercase tracking-wider text-[#5b6d82]">
              BEST SCORE
            </span>
            <span
              data-testid="gameover-best-score"
              className="mt-1 font-display text-4xl font-bold tabular-nums text-[#d96b1f]"
            >
              {bestScore}
            </span>
          </div>
        </div>

        {/* MEDAL EARNED showcase */}
        <div
          data-testid="gameover-medal-card"
          className="animate-stagger-1 mt-3.5 w-full rounded-2xl bg-[#f7eedc] border-2 border-[#decdae] px-4 py-3 flex items-center gap-3.5 text-left"
        >
          <div className="shrink-0">
            <MedalArt
              tier={earnedMedal}
              idPrefix="earned-card"
              animated={earnedMedal !== 'none'}
              className="w-13 h-14"
            />
          </div>

          <div className="flex-1 min-w-0">
            <p className="font-ui text-[11px] font-bold uppercase tracking-wider text-[#5b6d82]">
              MEDAL EARNED
            </p>
            <p
              data-testid="gameover-medal-name"
              className="font-display text-xl font-bold text-[#182b45] leading-tight truncate"
            >
              {medalInfo ? medalInfo.name : 'No Medal Yet'}
            </p>
            <p className="mt-0.5 font-ui text-xs font-semibold text-[#60748c]">
              {nextHint
                ? highestMedalInfo
                  ? `Record: ${highestMedalInfo.name} • ${nextHint}`
                  : nextHint
                : 'Highest Sky Crest Mastered!'}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="animate-stagger-2 mt-5 w-full flex flex-col gap-3">
          <button
            type="button"
            data-start="true"
            onClick={(e) => {
              e.currentTarget.blur();
              onPlayAgain();
            }}
            className="arcade-btn-primary w-full h-13 px-6 rounded-2xl flex items-center justify-center gap-2.5 cursor-pointer font-display text-xl font-bold tracking-wider whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#182b45]"
          >
            <PlayTriangleIcon className="btn-icon-nudge w-5 h-5 text-white shrink-0" />
            <span>PLAY AGAIN</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onMainMenu();
            }}
            className="arcade-btn-secondary w-full h-12 px-6 rounded-2xl flex items-center justify-center cursor-pointer font-display text-lg font-bold tracking-wide whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#182b45]"
          >
            MAIN MENU
          </button>
        </div>
      </div>
    </div>
  );
}
