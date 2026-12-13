import { GAME_SETTINGS } from './GameSettings';
import { getHighestMedal, type MedalTier } from './Medals';

function getSafeStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const testKey = '__sky_hopper_test__';
      window.localStorage.setItem(testKey, '1');
      window.localStorage.removeItem(testKey);
      return window.localStorage;
    }
  } catch {
    // localStorage may be unavailable in restricted or private contexts
  }
  return null;
}

export function loadBestScore(): number {
  const storage = getSafeStorage();
  if (!storage) return 0;
  try {
    const raw = storage.getItem(GAME_SETTINGS.storageBestScoreKey);
    if (!raw) return 0;
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

export function saveBestScore(score: number): void {
  const storage = getSafeStorage();
  if (!storage) return;
  try {
    const normalized = Math.max(0, Math.floor(score));
    storage.setItem(GAME_SETTINGS.storageBestScoreKey, String(normalized));
  } catch {
    // Ignore quota or storage write errors
  }
}

export function loadHighestMedal(): MedalTier {
  const storage = getSafeStorage();
  if (!storage) return 'none';
  try {
    const raw = storage.getItem(GAME_SETTINGS.storageHighestMedalKey);
    if (raw === 'bronze' || raw === 'silver' || raw === 'diamond' || raw === 'none') {
      return raw;
    }
    return 'none';
  } catch {
    return 'none';
  }
}

export function saveHighestMedal(tier: MedalTier): void {
  const storage = getSafeStorage();
  if (!storage) return;
  try {
    const current = loadHighestMedal();
    const highest = getHighestMedal(current, tier);
    storage.setItem(GAME_SETTINGS.storageHighestMedalKey, highest);
  } catch {
    // Ignore quota or storage write errors
  }
}
