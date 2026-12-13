import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CelebrationOverlay } from './components/CelebrationOverlay';
import { GameCanvas } from './components/GameCanvas';
import { GameHUD } from './components/GameHUD';
import { GameOverScreen } from './components/GameOverScreen';
import { IntroOverlay } from './components/IntroOverlay';
import { PauseScreen } from './components/PauseScreen';
import { StartScreen } from './components/StartScreen';
import { startContinuousBackgroundMusic } from './game/AudioManager';
import type { GameEngine } from './game/GameEngine';
import { getHighestMedal, getMedalForScore } from './game/Medals';
import { loadBestScore, loadHighestMedal } from './game/Storage';
import type { GameState, HudSnapshot } from './game/types';

function mapStateToBodyDataset(state: GameState, showIntro: boolean): string {
  if (showIntro) return 'intro';
  switch (state) {
    case 'MENU':
      return 'title';
    case 'READY':
      return 'ready';
    case 'PLAYING':
      return 'playing';
    case 'PAUSED':
      return 'paused';
    case 'GAME_OVER':
      return 'gameover';
  }
}

export default function App() {
  const autostart = useMemo(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    return params.get('autostart') === '1';
  }, []);

  // Replays on every full page load/reload; never saved to localStorage or sessionStorage.
  const [showIntro, setShowIntro] = useState<boolean>(() => !autostart);

  const engineRef = useRef<GameEngine | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(() => {
    const initialBest = loadBestScore();
    const initialHighest = getHighestMedal(loadHighestMedal(), getMedalForScore(initialBest));
    return {
      state: autostart ? 'READY' : 'MENU',
      score: 0,
      bestScore: initialBest,
      isNewBest: false,
      earnedMedal: 'none',
      highestMedal: initialHighest,
      isNewMedalUnlocked: false,
      activeCelebration: null,
      isDying: false,
    };
  });

  useEffect(() => {
    startContinuousBackgroundMusic();
  }, []);

  useEffect(() => {
    document.title = 'SKY HOPPER';
    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;
    let canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.rel = 'canonical';
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.href = canonicalUrl;
  }, []);

  useEffect(() => {
    document.title = 'SKY HOPPER';
    document.body.dataset.state = mapStateToBodyDataset(hud.state, showIntro);
  }, [hud.state, showIntro]);

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
  }, []);

  const handleHudChange = useCallback((snapshot: HudSnapshot) => {
    setHud(snapshot);
  }, []);

  const handlePlayFromMenu = useCallback(() => {
    engineRef.current?.enterReadyFromMenu();
  }, []);

  const handlePause = useCallback(() => {
    engineRef.current?.pause();
  }, []);

  const handleResume = useCallback(() => {
    engineRef.current?.resume();
  }, []);

  const handleRestart = useCallback(() => {
    engineRef.current?.startFreshGame();
  }, []);

  const handleMainMenu = useCallback(() => {
    engineRef.current?.returnToMenu();
  }, []);

  return (
    <main
      data-testid="game-stage"
      className="relative w-screen h-[100dvh] overflow-hidden select-none"
    >
      <GameCanvas
        autostart={autostart}
        introActive={showIntro}
        engineRef={engineRef}
        onHudChange={handleHudChange}
      />

      {!showIntro && hud.state === 'MENU' && (
        <StartScreen bestScore={hud.bestScore} onPlay={handlePlayFromMenu} />
      )}

      {!showIntro &&
        (hud.state === 'READY' || hud.state === 'PLAYING' || hud.state === 'PAUSED') && (
          <GameHUD
            state={hud.state}
            score={hud.score}
            isDying={hud.isDying}
            onPause={handlePause}
          />
        )}

      {!showIntro &&
        hud.state === 'PLAYING' &&
        !hud.isDying &&
        hud.activeCelebration !== null && (
          <CelebrationOverlay celebration={hud.activeCelebration} />
        )}

      {!showIntro && hud.state === 'PAUSED' && (
        <PauseScreen
          score={hud.score}
          bestScore={hud.bestScore}
          onResume={handleResume}
          onRestart={handleRestart}
          onMainMenu={handleMainMenu}
        />
      )}

      {!showIntro && hud.state === 'GAME_OVER' && (
        <GameOverScreen
          score={hud.score}
          bestScore={hud.bestScore}
          isNewBest={hud.isNewBest}
          earnedMedal={hud.earnedMedal}
          highestMedal={hud.highestMedal}
          isNewMedalUnlocked={hud.isNewMedalUnlocked}
          onPlayAgain={handleRestart}
          onMainMenu={handleMainMenu}
        />
      )}

      {showIntro && <IntroOverlay onComplete={handleIntroComplete} />}
    </main>
  );
}
