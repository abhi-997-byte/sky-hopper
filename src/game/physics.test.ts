import test from 'node:test';
import assert from 'node:assert/strict';
import { GAME_SETTINGS, getDifficultyForScore, getPlayerGameplayX } from './GameSettings';
import {
  ObstacleManager,
  checkObstaclesCollision,
  circleIntersectsRect,
  circleIntersectsRoundedRect,
  collectNewlyPassedObstacles,
  computeSafeGapY,
} from './Obstacles';
import {
  CHORD_PROGRESSION,
  MUSIC_TARGET_GAIN,
  PIANO_ARP,
  PIANO_MELODY,
  SPARKLE_NOTES,
  TOTAL_BARS,
  TOTAL_STEPS,
} from './BackgroundMusic';
import {
  collectNewlyReachedMilestones,
  getHighestMedal,
  getMedalForScore,
  isHigherMedal,
  type MedalTier,
} from './Medals';
import { Player } from './Player';
import type { Obstacle } from './types';

test('progressive difficulty curve scales smoothly every 5 points with fair diminishing returns', () => {
  const tier0 = getDifficultyForScore(0);
  const tier0Still = getDifficultyForScore(4);
  const tier1 = getDifficultyForScore(5);
  const tier3 = getDifficultyForScore(15);
  const tier6 = getDifficultyForScore(30);
  const extreme = getDifficultyForScore(500);

  assert.equal(tier0.obstacleSpeed, GAME_SETTINGS.initialObstacleSpeed);
  assert.equal(tier0.obstacleGap, GAME_SETTINGS.initialObstacleGap);
  assert.deepEqual(tier0, tier0Still);

  // Monotonic difficulty increase across tiers
  assert.ok(tier1.obstacleSpeed > tier0.obstacleSpeed);
  assert.ok(tier3.obstacleSpeed > tier1.obstacleSpeed);
  assert.ok(tier6.obstacleSpeed > tier3.obstacleSpeed);

  assert.ok(tier1.obstacleGap < tier0.obstacleGap);
  assert.ok(tier3.obstacleGap < tier1.obstacleGap);
  assert.ok(tier6.obstacleGap < tier3.obstacleGap);

  // Diminishing returns: jump from tier 0->1 is larger than late-game tier 5->6
  const earlyJump = tier1.obstacleSpeed - tier0.obstacleSpeed;
  const lateJump = getDifficultyForScore(30).obstacleSpeed - getDifficultyForScore(25).obstacleSpeed;
  assert.ok(earlyJump >= lateJump, 'difficulty curve tapers smoothly at higher tiers');

  // Respects safe limits and maintains readable time between obstacles (>= 0.9s)
  assert.equal(extreme.obstacleSpeed, GAME_SETTINGS.maxObstacleSpeed);
  assert.equal(extreme.obstacleGap, GAME_SETTINGS.minObstacleGap);
  assert.ok(
    extreme.obstacleGap >= GAME_SETTINGS.playerHitboxRadius * 8.5,
    'minimum gap remains comfortably passable'
  );
  assert.ok(
    extreme.obstacleSpacing / extreme.obstacleSpeed >= 0.9,
    'late-game obstacle rhythm preserves fair reaction time'
  );
});

test('player physics features apex hang-time, smooth nose-hold rotation, max fall speed, ceiling cushion, and ground contact', () => {
  const player = new Player();
  player.resetForReady();

  // Verify buoyant apex hang-time gravity softening vs fast dive gravity
  player.vy = 0;
  const apexG = player.getEffectiveGravity();
  player.vy = 300;
  const fallG = player.getEffectiveGravity();
  assert.ok(apexG < GAME_SETTINGS.gravity, 'apex gravity is softened for buoyant control');
  assert.ok(fallG > GAME_SETTINGS.gravity, 'deep dive gravity is firmer for crisp feel');

  player.flap();
  assert.equal(player.vy, GAME_SETTINGS.flapVelocity);

  const startY = player.y;
  player.updatePlaying(1 / 120, 186);
  assert.ok(player.y < startY, 'flapping moves player upward');
  assert.ok(player.rotation < 0, 'ascending tilts character nose upward');

  // At subtle downward drift near apex (vy ~ 40), character should still hold a calm near-level/upward angle
  player.vy = 40;
  for (let i = 0; i < 8; i++) {
    player.updatePlaying(1 / 120, 186);
  }
  assert.ok(player.rotation < 0.05, 'character holds calm attitude across the apex before diving');

  // Simulate prolonged falling without flapping until maxFallVelocity and ground hit
  let hitGround = false;
  let maxObservedVy = 0;
  for (let i = 0; i < 420; i++) {
    const res = player.updatePlaying(1 / 120, 186);
    maxObservedVy = Math.max(maxObservedVy, player.vy);
    if (res.hitGround) {
      hitGround = true;
      break;
    }
  }
  assert.equal(hitGround, true, 'falling without flapping eventually hits ground');
  assert.ok(
    maxObservedVy <= GAME_SETTINGS.maxFallVelocity + 0.001,
    'vertical velocity never exceeds maxFallVelocity'
  );

  // Repeated flaps should cushion smoothly at the ceiling boundary
  player.resetForReady();
  for (let i = 0; i < 60; i++) {
    player.flap();
    player.updatePlaying(1 / 120, 186);
  }
  assert.ok(player.y >= GAME_SETTINGS.ceilingY, 'player is cleanly bounded at ceiling');
});

test('computeSafeGapY opens centered and enforces asymmetric physics-reachable shifts across speeds', () => {
  let seed = 1337;
  const rng = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  // Opening obstacle must sit in the welcoming central band
  const center = GAME_SETTINGS.playableHeight * 0.48;
  for (let i = 0; i < 40; i++) {
    const firstGap = computeSafeGapY(GAME_SETTINGS.initialObstacleGap, null, rng);
    assert.ok(
      Math.abs(firstGap - center) <= GAME_SETTINGS.firstGapCenterVariance + 0.001,
      'first obstacle spawns in welcoming central sky band'
    );
  }

  // Test across both early and high-speed tiers
  for (const score of [0, 25, 100]) {
    const { obstacleGap, obstacleSpeed, obstacleSpacing } = getDifficultyForScore(score);
    const minAllowed = GAME_SETTINGS.gapTopMargin + obstacleGap / 2;
    const maxAllowed = GAME_SETTINGS.playableHeight - GAME_SETTINGS.gapBottomMargin - obstacleGap / 2;

    let prev: number | null = null;
    for (let i = 0; i < 150; i++) {
      const nextY = computeSafeGapY(obstacleGap, prev, rng, obstacleSpeed, obstacleSpacing);
      assert.ok(nextY >= minAllowed - 0.001 && nextY <= maxAllowed + 0.001);
      if (prev !== null) {
        const delta = nextY - prev;
        assert.ok(
          delta >= -GAME_SETTINGS.maxGapUpDeltaY - 0.001,
          'upward gap climb stays within fair reachability limit'
        );
        assert.ok(
          delta <= GAME_SETTINGS.maxGapDownDeltaY + 0.001,
          'downward gap drop stays within fair reachability limit'
        );
      }
      prev = nextY;
    }
  }
});

test('rounded-rect cap collision eliminates phantom corner hits while catching genuine impacts', () => {
  const obs: Obstacle = {
    id: 1,
    x: 100,
    prevX: 100,
    width: 68,
    gapY: 320,
    gapHeight: 172,
    passed: false,
    variant: 0,
    clearFlash: 0,
  };

  const r = GAME_SETTINGS.playerHitboxRadius;
  const gapTop = obs.gapY - obs.gapHeight / 2; // 234
  const gapBottom = obs.gapY + obs.gapHeight / 2; // 406

  // Center of gap -> clear
  assert.equal(checkObstaclesCollision(134, 320, r, [obs]), false);

  // Grazing right through the open gap with 2px clearance -> fair pass
  assert.equal(checkObstaclesCollision(134, gapTop + r + 2, r, [obs]), false);
  assert.equal(checkObstaclesCollision(134, gapBottom - r - 2, r, [obs]), false);

  // Genuine impact with upper & lower caps -> collision detected
  assert.equal(checkObstaclesCollision(134, gapTop + r - 3, r, [obs]), true);
  assert.equal(checkObstaclesCollision(134, gapBottom - r + 3, r, [obs]), true);

  // Rounded corner test: circle sitting outside a rounded corner should NOT trigger a phantom square-box hit
  const box = { x: 100, y: 100, width: 40, height: 24 };
  // Top-left corner is at (100, 100); a circle at (95, 95) with r=8 hits a square box (dist=7.07 < 8)
  // but misses a rounded box with cornerRadius=6 (center of corner arc is (106,106), dist=15.56 > 8+6=14)!
  assert.equal(circleIntersectsRect(95, 95, 8, box), true);
  assert.equal(circleIntersectsRoundedRect(95, 95, 8, box, 6), false);
});

test('scoring counts each obstacle strictly once when player passes its midpoint', () => {
  const obs: Obstacle = {
    id: 1,
    x: 120,
    prevX: 120,
    width: 68,
    gapY: 320,
    gapHeight: 172,
    passed: false,
    variant: 0,
    clearFlash: 0,
  };

  assert.equal(collectNewlyPassedObstacles(118, [obs]).length, 0);
  assert.equal(obs.passed, false);

  obs.x = 80;
  const firstPass = collectNewlyPassedObstacles(118, [obs]);
  assert.equal(firstPass.length, 1);
  assert.equal(obs.passed, true);

  obs.x = 50;
  assert.equal(collectNewlyPassedObstacles(118, [obs]).length, 0);
});

test('ObstacleManager generates obstacles continuously, tracks prevX for interpolation, and resets cleanly', () => {
  const manager = new ObstacleManager();
  manager.spawnInitial(0);
  assert.equal(manager.obstacles.length, 1);

  for (let i = 0; i < 600; i++) {
    manager.update(1 / 120, 0, GAME_SETTINGS.playerX);
  }
  assert.ok(manager.obstacles.length >= 2, 'obstacles spawn continuously over time');
  assert.ok(
    manager.obstacles[0].prevX > manager.obstacles[0].x,
    'prevX tracks previous simulation step for smooth sub-frame interpolation'
  );

  manager.reset();
  assert.equal(manager.obstacles.length, 0, 'reset clears all obstacles');
});

test('responsive worldWidth scales player anchor and spawns obstacles cleanly at right edge on widescreen and mobile', () => {
  const mobileWorldWidth = 342; // 390x844
  const desktopWorldWidth = 1184; // 1440x900

  const mobileX = getPlayerGameplayX(mobileWorldWidth);
  const desktopX = getPlayerGameplayX(desktopWorldWidth);

  assert.ok(mobileX >= 82 && mobileX < mobileWorldWidth * 0.4, 'mobile player X leaves forward sightline');
  assert.ok(desktopX >= 300 && desktopX <= 420, 'desktop player X caps cleanly to preserve sightline');

  const wideManager = new ObstacleManager();
  wideManager.spawnInitial(0, desktopWorldWidth);
  assert.equal(wideManager.obstacles.length, 1);
  assert.ok(
    wideManager.obstacles[0].x >= desktopWorldWidth,
    'initial widescreen obstacle spawns off the right edge of the wide viewport'
  );

  for (let i = 0; i < 900; i++) {
    wideManager.update(1 / 120, 0, desktopX, undefined, desktopWorldWidth);
  }
  assert.ok(
    wideManager.obstacles.length >= 4,
    'wide viewport maintains multiple evenly spaced obstacles spanning the sky'
  );
});

test('BackgroundMusic 8-bar loop has balanced mix headroom and valid step notes across 128 steps', () => {
  assert.equal(TOTAL_BARS, 8);
  assert.equal(TOTAL_STEPS, 128);
  assert.equal(CHORD_PROGRESSION.length, TOTAL_BARS);
  assert.ok(MUSIC_TARGET_GAIN > 0 && MUSIC_TARGET_GAIN <= 0.3, 'music stays soft under SFX');

  for (const chord of CHORD_PROGRESSION) {
    assert.ok(chord.bassFreq > 60 && chord.bassFreq < 250);
    assert.ok(chord.padFreqs.length >= 4);
    for (const freq of chord.padFreqs) {
      assert.ok(freq > 150 && freq < 1200);
    }
  }

  for (const layer of [PIANO_MELODY, PIANO_ARP, SPARKLE_NOTES]) {
    const steps = Object.keys(layer).map(Number);
    assert.ok(steps.length > 0);
    for (const step of steps) {
      assert.ok(step >= 0 && step < TOTAL_STEPS, `step ${step} within loop bounds`);
      const note = layer[step];
      assert.ok(note.freq > 100 && note.durSteps >= 1 && note.velocity > 0 && note.velocity <= 1);
    }
  }
});

test('medal progression awards only highest tier and triggers each milestone once per run', () => {
  assert.equal(getMedalForScore(0), 'none');
  assert.equal(getMedalForScore(19), 'none');
  assert.equal(getMedalForScore(20), 'bronze');
  assert.equal(getMedalForScore(49), 'bronze');
  assert.equal(getMedalForScore(50), 'silver');
  assert.equal(getMedalForScore(99), 'silver');
  assert.equal(getMedalForScore(100), 'diamond');
  assert.equal(getMedalForScore(240), 'diamond');

  assert.equal(getHighestMedal('bronze', 'diamond'), 'diamond');
  assert.equal(isHigherMedal('silver', 'bronze'), true);
  assert.equal(isHigherMedal('bronze', 'silver'), false);

  const triggered = new Set<Exclude<MedalTier, 'none'>>();

  assert.equal(collectNewlyReachedMilestones(19, triggered).length, 0);

  const at20 = collectNewlyReachedMilestones(20, triggered);
  assert.equal(at20.length, 1);
  assert.equal(at20[0].tier, 'bronze');
  assert.equal(at20[0].achievementTitle, 'BRONZE ACHIEVED!');
  triggered.add('bronze');

  // Re-evaluating at 20 or 21 must never re-trigger Bronze
  assert.equal(collectNewlyReachedMilestones(20, triggered).length, 0);
  assert.equal(collectNewlyReachedMilestones(35, triggered).length, 0);

  const at50 = collectNewlyReachedMilestones(50, triggered);
  assert.equal(at50.length, 1);
  assert.equal(at50[0].tier, 'silver');
  assert.equal(at50[0].achievementTitle, 'SILVER ACHIEVED!');
  triggered.add('silver');

  const at100 = collectNewlyReachedMilestones(100, triggered);
  assert.equal(at100.length, 1);
  assert.equal(at100[0].tier, 'diamond');
  assert.equal(at100[0].achievementTitle, 'DIAMOND ACHIEVED!');
  triggered.add('diamond');

  assert.equal(collectNewlyReachedMilestones(125, triggered).length, 0);
});

test('player defeat animation rotates, falls, and fades out naturally after collision', () => {
  const player = new Player();
  player.resetForReady();
  player.triggerImpact();
  assert.equal(player.isHurt, true);
  assert.equal(player.deathOpacity, 1);

  for (let i = 0; i < 120; i++) {
    player.updateDying(1 / 120);
  }
  assert.ok(player.rotation > 1.2, 'player tumbles/rotates downward after impact');
  assert.equal(player.deathOpacity, 0, 'player fades out completely as he drops past the ground');
});
