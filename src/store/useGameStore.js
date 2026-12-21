import { create } from 'zustand';
import { getCubeColor } from '../utils/cubeTextures.js';
import {
  playBombSound,
  playGameOverSound,
  playMagnetSound,
  playMergeSound,
  playMilestoneSound,
  playShootSound,
  setAudioMuted,
} from '../utils/sound.js';

export const BOARD_CONFIG = {
  INNER_WIDTH: 4.8,
  INNER_LENGTH: 11.0,
  BACK_Z: -5.4,
  FRONT_Z: 5.6,
  CUBE_SIZE: 0.96,
  LAUNCH_Z: 4.45,
  DANGER_LINE_Z: 3.35,
  AIM_CLAMP_X: 1.86,
  SHOOT_VELOCITY_Z: -22,
  RELOAD_COOLDOWN_MS: 450,
  SPAWN_GRACE_MS: 1200,
  DANGER_LIMIT_MS: 2000,
};

// Live Rapier RigidBody registry so merges, magnetic nudges, and power-ups read exact live positions
export const bodyRegistry = new Map();

// Synchronous deduplication Set so simultaneous frame collisions never double-merge
const mergingIds = new Set();

let nextEntityId = 1;
let reloadTimer = null;
let toastTimer = null;

function createId(prefix = 'cube') {
  return `${prefix}-${nextEntityId++}`;
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function pickNextSpawnValue() {
  const r = Math.random();
  if (r < 0.30) return 2;
  if (r < 0.58) return 4;
  if (r < 0.80) return 8;
  if (r < 0.93) return 16;
  return 32;
}

export function getCubeWorldPos(cube) {
  const rb = bodyRegistry.get(cube.id);
  if (rb) {
    try {
      const t = rb.translation();
      if (Number.isFinite(t.x) && Number.isFinite(t.y) && Number.isFinite(t.z)) {
        return [t.x, t.y, t.z];
      }
    } catch {
      // Body may have just been removed from the physics world
    }
  }
  return cube.position;
}

function createInitialCubes() {
  const now = performance.now() - 3000; // Already settled
  return [
    {
      id: createId(),
      value: 16,
      position: [-1.45, 0.52, -4.3],
      velocity: [0, 0, 0],
      angularVelocity: [0, 0, 0],
      spawnedAt: now,
      isMergeSpawn: false,
    },
    {
      id: createId(),
      value: 8,
      position: [-0.35, 0.52, -4.45],
      velocity: [0, 0, 0],
      angularVelocity: [0, 0, 0],
      spawnedAt: now,
      isMergeSpawn: false,
    },
    {
      id: createId(),
      value: 4,
      position: [0.8, 0.52, -4.2],
      velocity: [0, 0, 0],
      angularVelocity: [0, 0, 0],
      spawnedAt: now,
      isMergeSpawn: false,
    },
    {
      id: createId(),
      value: 2,
      position: [1.55, 0.52, -3.15],
      velocity: [0, 0, 0],
      angularVelocity: [0, 0, 0],
      spawnedAt: now,
      isMergeSpawn: false,
    },
  ];
}

function loadBestScore() {
  try {
    return Number(localStorage.getItem('chain_cube_best_score') || 0);
  } catch {
    return 0;
  }
}

function saveBestScore(score) {
  try {
    localStorage.setItem('chain_cube_best_score', String(score));
  } catch {
    // Ignore storage errors
  }
}

// Compute goal milestone tier from highest cube
export function getGoalTier(highestCube) {
  const milestones = [32, 64, 128, 256, 512, 1024, 2048, 4096, 8192, 16384];
  for (let i = 0; i < milestones.length; i++) {
    if (highestCube < milestones[i]) {
      const prev = i === 0 ? 16 : milestones[i - 1];
      const goal = milestones[i];
      const next = milestones[i + 1] || goal * 2;
      return { prev, goal, next };
    }
  }
  const goal = highestCube * 2;
  return { prev: highestCube, goal, next: goal * 2 };
}

export const useGameStore = create((set, get) => {
  const showToast = (message, tone = 'gold') => {
    const id = createId('toast');
    if (toastTimer) clearTimeout(toastTimer);
    set({ toast: { id, message, tone } });
    toastTimer = setTimeout(() => {
      set((state) => (state.toast?.id === id ? { toast: null } : state));
    }, 1800);
  };

  const executeMerge = (idA, idB, value, source = 'collision') => {
    if (idA === idB) return false;
    if (mergingIds.has(idA) || mergingIds.has(idB)) return false;

    const state = get();
    if (state.gameOver) return false;

    const cubeA = state.cubes.find((c) => c.id === idA);
    const cubeB = state.cubes.find((c) => c.id === idB);
    if (!cubeA || !cubeB) return false;
    if (cubeA.value !== value || cubeB.value !== value) return false;

    // Lock both IDs synchronously before state update
    mergingIds.add(idA);
    mergingIds.add(idB);

    const posA = getCubeWorldPos(cubeA);
    const posB = getCubeWorldPos(cubeB);

    const halfWidth = BOARD_CONFIG.INNER_WIDTH / 2 - BOARD_CONFIG.CUBE_SIZE / 2 - 0.08;
    const minZ = BOARD_CONFIG.BACK_Z + BOARD_CONFIG.CUBE_SIZE / 2 + 0.1;
    const maxZ = BOARD_CONFIG.FRONT_Z - BOARD_CONFIG.CUBE_SIZE / 2 - 0.35;

    const midX = clamp((posA[0] + posB[0]) / 2, -halfWidth, halfWidth);
    const midY = Math.max((posA[1] + posB[1]) / 2, 0.52) + 0.28;
    const midZ = clamp((posA[2] + posB[2]) / 2, minZ, maxZ);
    const midpoint = [midX, midY, midZ];

    const newValue = value * 2;

    // Magnetic Chain Nudge: steer hop gently toward another matching cube of newValue
    let hopVx = (Math.random() - 0.5) * 1.6;
    const hopVy = 6.5;
    let hopVz = -0.6 + (Math.random() - 0.5) * 1.4;

    const twinCandidates = state.cubes.filter(
      (c) =>
        c.id !== idA &&
        c.id !== idB &&
        !mergingIds.has(c.id) &&
        c.value === newValue
    );

    if (twinCandidates.length > 0) {
      let nearest = null;
      let nearestDistSq = Infinity;
      for (const candidate of twinCandidates) {
        const cPos = getCubeWorldPos(candidate);
        const dx = cPos[0] - midX;
        const dz = cPos[2] - midZ;
        const dSq = dx * dx + dz * dz;
        if (dSq < nearestDistSq) {
          nearestDistSq = dSq;
          nearest = cPos;
        }
      }
      if (nearest) {
        const dx = nearest[0] - midX;
        const dz = nearest[2] - midZ;
        // Aim gently along ballistic flight time (~0.75s) toward the matching twin
        hopVx = clamp(dx / 0.78, -5.2, 5.2);
        hopVz = clamp(dz / 0.78, -5.2, 5.2);
      }
    }

    const angularVelocity = [
      (Math.random() - 0.5) * 11,
      (Math.random() - 0.5) * 9,
      (Math.random() - 0.5) * 11,
    ];

    const nowMs = performance.now();
    const isChain = nowMs - state.lastMergeTime < 1000;
    const nextCombo = isChain ? state.comboCount + 1 : 0;

    if (source === 'magnet') {
      playMagnetSound();
      playMergeSound(nextCombo, newValue);
    } else {
      playMergeSound(nextCombo, newValue);
    }

    const prevTier = getGoalTier(state.highestCube);
    const newHighest = Math.max(state.highestCube, newValue);
    const reachedGoal = newHighest >= prevTier.goal;

    const diamondsEarned = 10 + (reachedGoal ? 50 : 0);
    const newDiamonds = state.diamonds + diamondsEarned;
    const newScore = state.score + newValue * (nextCombo + 1);
    const newBestScore = Math.max(state.bestScore, newScore);
    if (newBestScore > state.bestScore) {
      saveBestScore(newBestScore);
    }

    const spawnedCube = {
      id: createId(),
      value: newValue,
      position: midpoint,
      velocity: [hopVx, hopVy, hopVz],
      angularVelocity,
      spawnedAt: nowMs,
      isMergeSpawn: true,
    };

    const burstEffect = {
      id: createId('fx'),
      type: source === 'magnet' ? 'magnet' : 'merge',
      position: midpoint,
      value: newValue,
      color: getCubeColor(newValue),
      diamondsDelta: 10,
      comboCount: nextCombo,
      createdAt: nowMs,
    };

    set((curr) => ({
      cubes: [
        ...curr.cubes.filter((c) => c.id !== idA && c.id !== idB),
        spawnedCube,
      ],
      diamonds: newDiamonds,
      score: newScore,
      bestScore: newBestScore,
      highestCube: newHighest,
      lastMergeTime: nowMs,
      comboCount: nextCombo,
      magnetCount: reachedGoal ? curr.magnetCount + 1 : curr.magnetCount,
      bombCount: reachedGoal ? curr.bombCount + 1 : curr.bombCount,
      effects: [...curr.effects.slice(-14), burstEffect],
    }));

    if (reachedGoal) {
      playMilestoneSound();
      showToast(`GOAL ${prevTier.goal}! +50 Diamonds & +1 Power-ups!`, 'celebrate');
    } else if (nextCombo >= 2) {
      showToast(`CHAIN x${nextCombo + 1}!`, 'combo');
    }

    // Release IDs from deduplication set after physics cleanup
    setTimeout(() => {
      mergingIds.delete(idA);
      mergingIds.delete(idB);
    }, 600);

    return true;
  };

  return {
    cubes: createInitialCubes(),
    nextValue: 16,
    aimX: 0,
    isAiming: false,
    canShoot: true,
    hasShotOnce: false,
    diamonds: 0,
    score: 0,
    bestScore: loadBestScore(),
    highestCube: 16,
    lastMergeTime: 0,
    comboCount: 0,
    muted: false,
    magnetCount: 3,
    bombCount: 3,
    bombMode: false,
    gameOver: false,
    dangerProgress: 0,
    effects: [],
    toast: null,
    sessionKey: 1,

    setAimX: (x) => {
      const clamped = clamp(x, -BOARD_CONFIG.AIM_CLAMP_X, BOARD_CONFIG.AIM_CLAMP_X);
      set({ aimX: clamped });
    },

    setIsAiming: (isAiming) => set({ isAiming }),

    shootCube: (x) => {
      const state = get();
      if (!state.canShoot || state.gameOver || state.bombMode) return;

      const clampedX = clamp(
        x ?? state.aimX,
        -BOARD_CONFIG.AIM_CLAMP_X,
        BOARD_CONFIG.AIM_CLAMP_X
      );

      const launchedCube = {
        id: createId(),
        value: state.nextValue,
        position: [clampedX, 0.52, BOARD_CONFIG.LAUNCH_Z],
        velocity: [0, 0, BOARD_CONFIG.SHOOT_VELOCITY_Z],
        angularVelocity: [0, 0, 0],
        spawnedAt: performance.now(),
        isMergeSpawn: false,
      };

      playShootSound();

      if (reloadTimer) clearTimeout(reloadTimer);

      set((curr) => ({
        cubes: [...curr.cubes, launchedCube],
        canShoot: false,
        isAiming: false,
        hasShotOnce: true,
        aimX: clampedX,
      }));

      reloadTimer = setTimeout(() => {
        set((curr) => {
          if (curr.gameOver) return curr;
          return {
            canShoot: true,
            nextValue: pickNextSpawnValue(),
          };
        });
      }, BOARD_CONFIG.RELOAD_COOLDOWN_MS);
    },

    tryMerge: (idA, idB, value) => executeMerge(idA, idB, value, 'collision'),

    triggerMagnet: () => {
      const state = get();
      if (state.gameOver) return;

      if (state.magnetCount <= 0) {
        showToast('No Magnets left! Reach a Goal for more.', 'warn');
        return;
      }

      // Group active non-merging cubes by value and pick the highest-value matching pair
      const byValue = new Map();
      for (const cube of state.cubes) {
        if (mergingIds.has(cube.id)) continue;
        if (!byValue.has(cube.value)) byValue.set(cube.value, []);
        byValue.get(cube.value).push(cube);
      }

      let bestPair = null;
      let bestValue = -1;
      for (const [val, list] of byValue.entries()) {
        if (list.length >= 2 && val > bestValue) {
          bestValue = val;
          bestPair = [list[0], list[1]];
        }
      }

      if (!bestPair) {
        showToast('No matching pair on the board!', 'warn');
        return;
      }

      set((curr) => ({
        magnetCount: Math.max(0, curr.magnetCount - 1),
        bombMode: false,
      }));

      executeMerge(bestPair[0].id, bestPair[1].id, bestValue, 'magnet');
    },

    toggleBombMode: () => {
      const state = get();
      if (state.gameOver) return;
      if (!state.bombMode && state.bombCount <= 0) {
        showToast('No Bombs left! Reach a Goal for more.', 'warn');
        return;
      }
      set({ bombMode: !state.bombMode, isAiming: false });
    },

    destroyCubeWithBomb: (cubeId) => {
      const state = get();
      if (!state.bombMode || state.bombCount <= 0 || state.gameOver) return;
      if (mergingIds.has(cubeId)) return;

      const target = state.cubes.find((c) => c.id === cubeId);
      if (!target) return;

      mergingIds.add(cubeId);
      const pos = getCubeWorldPos(target);

      playBombSound();

      const bombFx = {
        id: createId('fx'),
        type: 'bomb',
        position: pos,
        value: target.value,
        color: getCubeColor(target.value),
        diamondsDelta: 0,
        comboCount: 0,
        createdAt: performance.now(),
      };

      set((curr) => ({
        cubes: curr.cubes.filter((c) => c.id !== cubeId),
        bombCount: Math.max(0, curr.bombCount - 1),
        bombMode: false,
        effects: [...curr.effects.slice(-14), bombFx],
      }));

      setTimeout(() => {
        mergingIds.delete(cubeId);
      }, 500);
    },

    removeEffect: (effectId) => {
      set((curr) => ({
        effects: curr.effects.filter((fx) => fx.id !== effectId),
      }));
    },

    setDangerProgress: (progress) => {
      const clamped = clamp(progress, 0, 1);
      if (Math.abs(get().dangerProgress - clamped) > 0.02 || clamped === 0 || clamped === 1) {
        set({ dangerProgress: clamped });
      }
    },

    triggerGameOver: () => {
      if (get().gameOver) return;
      playGameOverSound();
      if (reloadTimer) clearTimeout(reloadTimer);
      set({
        gameOver: true,
        canShoot: false,
        isAiming: false,
        bombMode: false,
        dangerProgress: 1,
      });
    },

    toggleMute: () => {
      const next = !get().muted;
      setAudioMuted(next);
      set({ muted: next });
    },

    resetGame: () => {
      if (reloadTimer) clearTimeout(reloadTimer);
      if (toastTimer) clearTimeout(toastTimer);
      mergingIds.clear();
      bodyRegistry.clear();
      set((curr) => ({
        cubes: createInitialCubes(),
        nextValue: 16,
        aimX: 0,
        isAiming: false,
        canShoot: true,
        hasShotOnce: false,
        diamonds: 0,
        score: 0,
        highestCube: 16,
        lastMergeTime: 0,
        comboCount: 0,
        magnetCount: 3,
        bombCount: 3,
        bombMode: false,
        gameOver: false,
        dangerProgress: 0,
        effects: [],
        toast: null,
        sessionKey: curr.sessionKey + 1,
      }));
    },
  };
});
