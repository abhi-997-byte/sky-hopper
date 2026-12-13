import type { CelebrationEvent } from '../game/types';
import { MedalArt } from './MedalArt';

interface CelebrationOverlayProps {
  celebration: CelebrationEvent;
}

const TIER_STYLES = {
  bronze: {
    border: '#d97724',
    pillBg: '#ffedd5',
    titleColor: '#b45309',
    glow: 'radial-gradient(circle, rgba(255,214,102,0.72) 0%, rgba(245,158,11,0.18) 52%, rgba(245,158,11,0) 74%)',
  },
  silver: {
    border: '#64748b',
    pillBg: '#f1f5f9',
    titleColor: '#334155',
    glow: 'radial-gradient(circle, rgba(255,255,255,0.84) 0%, rgba(186,230,253,0.34) 52%, rgba(186,230,253,0) 74%)',
  },
  diamond: {
    border: '#0284c7',
    pillBg: '#e0f2fe',
    titleColor: '#0369a1',
    glow: 'radial-gradient(circle, rgba(165,243,252,0.88) 0%, rgba(56,189,248,0.35) 52%, rgba(56,189,248,0) 74%)',
  },
} as const;

/**
 * Non-blocking upper-sky milestone celebration toast + radiant animated medal.
 * Stays pointer-events-none in the upper band so player flight control & center sky stay clear.
 */
export function CelebrationOverlay({ celebration }: CelebrationOverlayProps) {
  const theme = TIER_STYLES[celebration.tier];

  return (
    <div
      key={celebration.id}
      data-testid="milestone-celebration"
      data-tier={celebration.tier}
      role="status"
      aria-live="polite"
      className="pointer-events-none absolute inset-x-0 top-[76px] sm:top-[88px] z-20 flex flex-col items-center px-4 select-none"
    >
      <div className="animate-celebration-banner relative flex flex-col items-center">
        {/* Soft glowing rays & aura behind the milestone medal */}
        <div
          aria-hidden="true"
          className="animate-celebration-rays absolute -top-6 w-36 h-36 sm:w-44 sm:h-44 rounded-full pointer-events-none"
          style={{ background: theme.glow }}
        />

        {/* Animated milestone medal emblem */}
        <div className="relative z-10 animate-medal-pop mb-[-12px]">
          <MedalArt
            tier={celebration.tier}
            idPrefix={`celebrate-${celebration.id}`}
            animated
            className="w-16 h-[72px] sm:w-20 sm:h-[88px] drop-shadow-[0_6px_14px_rgba(16,37,66,0.35)]"
          />
        </div>

        {/* Crisp SKY HOPPER parchment achievement notification banner */}
        <div
          className="relative z-10 rounded-2xl px-5 py-2.5 sm:px-6 sm:py-3 text-center border-[3px] border-[#182b45]"
          style={{
            backgroundColor: '#fffaf0',
            boxShadow: `0 6px 0 #182b45, 0 14px 28px rgba(14, 30, 54, 0.34), inset 0 0 0 3px ${theme.pillBg}`,
          }}
        >
          <p
            className="font-display text-lg sm:text-2xl font-bold tracking-wider leading-tight"
            style={{ color: theme.titleColor }}
          >
            {celebration.title}
          </p>
          <p className="mt-0.5 font-ui text-xs sm:text-sm font-bold text-[#182b45]">
            {celebration.subtitle}
          </p>
        </div>
      </div>
    </div>
  );
}
