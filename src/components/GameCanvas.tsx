import { useEffect, useRef } from 'react';
import { GameEngine } from '../game/GameEngine';
import type { HudSnapshot } from '../game/types';

interface GameCanvasProps {
  autostart: boolean;
  introActive: boolean;
  engineRef: React.MutableRefObject<GameEngine | null>;
  onHudChange: (snapshot: HudSnapshot) => void;
}

/**
 * Isolated Canvas host component that mounts GameEngine exactly once.
 * Never tears down the canvas or animation loop when React HUD state updates.
 */
export function GameCanvas({
  autostart,
  introActive,
  engineRef,
  onHudChange,
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onHudChangeRef = useRef(onHudChange);
  const introActiveRef = useRef(introActive);

  useEffect(() => {
    onHudChangeRef.current = onHudChange;
  }, [onHudChange]);

  useEffect(() => {
    introActiveRef.current = introActive;
  }, [introActive]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new GameEngine(
      canvas,
      {
        onHudChange: (snapshot) => {
          onHudChangeRef.current(snapshot);
        },
      },
      autostart
    );

    engineRef.current = engine;
    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('e2e') === '1') {
      (window as unknown as { __skyHopperEngine?: GameEngine }).__skyHopperEngine = engine;
    }
    engine.startLoop();

    const handleResize = () => {
      engine.syncCanvasResolution();
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        engine.pauseForVisibility();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (introActiveRef.current) return;

      const state = engine.getState();

      if (e.code === 'Space' || e.code === 'ArrowUp') {
        if (state === 'READY' || state === 'PLAYING') {
          e.preventDefault();
          engine.handleFlapInput();
        } else if (state === 'MENU' && e.code === 'Space') {
          e.preventDefault();
          engine.enterReadyFromMenu();
        } else if (state === 'GAME_OVER' && e.code === 'Space') {
          e.preventDefault();
          engine.startFreshGame();
        }
        return;
      }

      if (e.code === 'Enter') {
        if (state === 'MENU') {
          e.preventDefault();
          engine.enterReadyFromMenu();
        } else if (state === 'GAME_OVER') {
          e.preventDefault();
          engine.startFreshGame();
        }
        return;
      }

      if (e.code === 'KeyP' || e.key === 'p' || e.key === 'P' || e.code === 'Escape') {
        if (state === 'PLAYING' || state === 'PAUSED') {
          e.preventDefault();
          engine.togglePause();
        }
        return;
      }

      if (e.code === 'KeyR' || e.key === 'r' || e.key === 'R') {
        if (state === 'PAUSED' || state === 'GAME_OVER') {
          e.preventDefault();
          engine.startFreshGame();
        }
      }
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('keydown', handleKeyDown, { passive: false });
    document.addEventListener('visibilitychange', handleVisibilityChange);

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        engine.syncCanvasResolution();
      });
      resizeObserver.observe(canvas);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      resizeObserver?.disconnect();
      engine.destroy();
      engineRef.current = null;
    };
  }, [autostart, engineRef]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (introActiveRef.current) return;
    const engine = engineRef.current;
    if (!engine) return;
    const state = engine.getState();
    if (state === 'READY' || state === 'PLAYING') {
      e.preventDefault();
      engine.handleFlapInput();
    }
  };

  return (
    <canvas
      ref={canvasRef}
      data-testid="game-canvas"
      aria-label="SKY HOPPER game playfield"
      onPointerDown={handlePointerDown}
      onContextMenu={(e) => e.preventDefault()}
      className="block w-full h-full touch-none select-none cursor-pointer"
    />
  );
}
