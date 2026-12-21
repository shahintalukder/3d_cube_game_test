import React, { useMemo } from 'react';
import { getCubeStyle } from '../utils/cubeTextures';
import { getGoalTier, useGameStore } from '../store/useGameStore';

function DiamondIcon({ size = 28, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="diaTop" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e0f2fe" />
          <stop offset="50%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
      </defs>
      <polygon
        points="10,4 26,4 34,13 18,33 2,13"
        fill="url(#diaTop)"
        stroke="#0369a1"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <polygon points="10,4 26,4 23,13 13,13" fill="#bae6fd" opacity="0.85" />
      <polygon points="13,13 23,13 18,33" fill="#0ea5e9" opacity="0.8" />
      <polygon points="2,13 13,13 18,33" fill="#38bdf8" opacity="0.65" />
      <polygon points="23,13 34,13 18,33" fill="#0284c7" opacity="0.9" />
      <polygon points="10,4 13,13 2,13" fill="#e0f2fe" opacity="0.9" />
    </svg>
  );
}

function ChestIcon({ size = 26 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect
        x="4"
        y="12"
        width="24"
        height="15"
        rx="3"
        fill="#92400e"
        stroke="#451a03"
        strokeWidth="1.8"
      />
      <path
        d="M4 13 C4 7, 28 7, 28 13 Z"
        fill="#b45309"
        stroke="#451a03"
        strokeWidth="1.8"
      />
      <rect x="4" y="13" width="24" height="3.2" fill="#facc15" stroke="#451a03" strokeWidth="1" />
      <rect x="13" y="12" width="6" height="7" rx="1.2" fill="#fde047" stroke="#451a03" strokeWidth="1.3" />
      <circle cx="16" cy="15.5" r="1.2" fill="#78350f" />
    </svg>
  );
}

function MiniCubeBadge({ value, size = 'md', mystery = false, highlight = false }) {
  const style = mystery
    ? { bg: '#6b21a8', light: '#9333ea', dark: '#3b0764' }
    : getCubeStyle(value);

  const dims =
    size === 'lg'
      ? 'w-11 h-11 text-xs rounded-xl'
      : 'w-8 h-8 text-[10px] rounded-lg';

  return (
    <div
      className={`${dims} relative flex items-center justify-center font-black text-white select-none`}
      style={{
        background: `linear-gradient(135deg, ${style.light} 0%, ${style.bg} 55%, ${style.dark} 100%)`,
        boxShadow: highlight
          ? '0 0 18px rgba(255, 255, 255, 0.9), 0 4px 0 rgba(0,0,0,0.35), inset 0 2px 3px rgba(255,255,255,0.5)'
          : '0 3px 0 rgba(0,0,0,0.35), inset 0 2px 2px rgba(255,255,255,0.45)',
        border: highlight ? '2px solid #fef08a' : '1.5px solid rgba(255,255,255,0.35)',
      }}
    >
      <span className="text-stroke-sm leading-none tracking-tight">
        {mystery ? '?' : value}
      </span>
    </div>
  );
}

function MagnetIcon() {
  return (
    <svg width="46" height="46" viewBox="0 0 64 64" className="drop-shadow-md" aria-hidden="true">
      <g transform="rotate(-22 32 32)">
        {/* Left red prong */}
        <path
          d="M14 14 L14 35 C14 47 22 54 32 54 L32 42 C27 42 25 39 25 34 L25 14 Z"
          fill="#ef4444"
          stroke="#18181b"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* Right sky-blue prong */}
        <path
          d="M50 14 L50 35 C50 47 42 54 32 54 L32 42 C37 42 39 39 39 34 L39 14 Z"
          fill="#38bdf8"
          stroke="#18181b"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* Metallic silver pole tips */}
        <rect
          x="14"
          y="10"
          width="11"
          height="10"
          rx="2"
          fill="#e4e4e7"
          stroke="#18181b"
          strokeWidth="3"
        />
        <rect
          x="39"
          y="10"
          width="11"
          height="10"
          rx="2"
          fill="#e4e4e7"
          stroke="#18181b"
          strokeWidth="3"
        />
        {/* Glossy highlights */}
        <rect x="17" y="22" width="3" height="12" rx="1.5" fill="rgba(255,255,255,0.45)" />
        <rect x="44" y="22" width="3" height="12" rx="1.5" fill="rgba(255,255,255,0.45)" />
      </g>
    </svg>
  );
}

function BombIcon() {
  return (
    <svg width="48" height="48" viewBox="0 0 64 64" className="drop-shadow-md" aria-hidden="true">
      {/* Burning fuse spark */}
      <path
        d="M21 15 Q16 8 11 10"
        fill="none"
        stroke="#78350f"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <circle cx="11" cy="10" r="4" fill="#facc15" />
      <circle cx="11" cy="10" r="2" fill="#ffffff" />
      {/* Fuse cap */}
      <rect
        x="18"
        y="12"
        width="10"
        height="8"
        rx="2"
        transform="rotate(-28 23 16)"
        fill="#a16207"
        stroke="#18181b"
        strokeWidth="2.6"
      />
      {/* Glossy purple bomb body */}
      <circle
        cx="34"
        cy="37"
        r="21"
        fill="#9333ea"
        stroke="#18181b"
        strokeWidth="3"
      />
      {/* Top shine crescent */}
      <ellipse
        cx="26"
        cy="27"
        rx="6"
        ry="3.5"
        transform="rotate(-32 26 27)"
        fill="rgba(255,255,255,0.42)"
      />
      {/* Bright yellow star badge */}
      <polygon
        points="35,25 38.4,32.5 46.5,33.4 40.3,38.9 42,47 35,42.8 28,47 29.7,38.9 23.5,33.4 31.6,32.5"
        fill="#fde047"
        stroke="#ca8a04"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function HUD() {
  const diamonds = useGameStore((s) => s.diamonds);
  const score = useGameStore((s) => s.score);
  const bestScore = useGameStore((s) => s.bestScore);
  const highestCube = useGameStore((s) => s.highestCube);
  const cubes = useGameStore((s) => s.cubes);
  const muted = useGameStore((s) => s.muted);
  const magnetCount = useGameStore((s) => s.magnetCount);
  const bombCount = useGameStore((s) => s.bombCount);
  const bombMode = useGameStore((s) => s.bombMode);
  const gameOver = useGameStore((s) => s.gameOver);
  const dangerProgress = useGameStore((s) => s.dangerProgress);
  const hasShotOnce = useGameStore((s) => s.hasShotOnce);
  const toast = useGameStore((s) => s.toast);

  const toggleMute = useGameStore((s) => s.toggleMute);
  const triggerMagnet = useGameStore((s) => s.triggerMagnet);
  const toggleBombMode = useGameStore((s) => s.toggleBombMode);
  const resetGame = useGameStore((s) => s.resetGame);

  const { prev, goal } = useMemo(() => getGoalTier(highestCube), [highestCube]);

  // Calculate lively bar fill toward current goal milestone
  const goalFillPct = useMemo(() => {
    const boardSum = cubes.reduce((acc, c) => acc + c.value, 0);
    const prevCount = cubes.filter((c) => c.value === prev).length;
    const baseRatio = Math.min(0.65, (boardSum / (goal * 1.45)) * 0.65);
    const pairBonus = prevCount >= 2 ? 0.25 : prevCount === 1 ? 0.12 : 0;
    return Math.min(94, Math.max(18, Math.round((baseRatio + pairBonus) * 100)));
  }, [cubes, prev, goal]);

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3 sm:p-4">
      {/* TOP BAR */}
      <div className="flex items-start justify-between gap-2">
        {/* Top Left: Rounded Dark Pill Diamond Counter */}
        <div className="pointer-events-auto flex items-center gap-2 rounded-full border-2 border-white/25 bg-zinc-900/75 py-1 pl-2 pr-4 shadow-lg backdrop-blur-xs">
          <DiamondIcon size={28} className="-ml-1 drop-shadow" />
          <span className="text-stroke-sm text-lg font-black tracking-wide text-white sm:text-xl">
            {diamonds}
          </span>
        </div>

        {/* Top Center: Goal Progress Bar */}
        <div className="flex flex-col items-center pt-1">
          <div className="relative flex items-center gap-2">
            {/* Background progress track */}
            <div className="relative h-4 w-44 overflow-hidden rounded-full border-2 border-white/80 bg-zinc-900/70 shadow-md sm:w-56">
              <div
                className="h-full rounded-full bg-gradient-to-r from-lime-400 via-green-400 to-emerald-400 transition-all duration-500 ease-out"
                style={{ width: `${goalFillPct}%` }}
              />
            </div>

            {/* Left completed milestone cube + checkmark */}
            <div className="absolute -left-2 top-1/2 -translate-y-1/2 flex flex-col items-center">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                className="-mb-1.5 drop-shadow"
                aria-hidden="true"
              >
                <path
                  d="M4 12.5 L9.5 18 L20 6"
                  fill="none"
                  stroke="#22c55e"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M4 12.5 L9.5 18 L20 6"
                  fill="none"
                  stroke="#bbf7d0"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <MiniCubeBadge value={prev} size="sm" />
            </div>

            {/* Center target Goal cube + treasure chest */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
              <div className="-mb-1 drop-shadow">
                <ChestIcon size={26} />
              </div>
              <MiniCubeBadge value={goal} size="lg" highlight />
              <span className="text-stroke-dark mt-0.5 text-sm font-black tracking-wide text-white">
                Goal
              </span>
            </div>

            {/* Right mystery next-tier cube + mini chest */}
            <div className="absolute -right-2 top-1/2 -translate-y-1/2 flex flex-col items-center">
              <div className="-mb-1 opacity-95 drop-shadow">
                <ChestIcon size={19} />
              </div>
              <MiniCubeBadge value={goal * 2} size="sm" mystery />
            </div>
          </div>
        </div>

        {/* Top Right: Score pill + quick Reset button */}
        <div className="pointer-events-auto flex items-center gap-2">
          <div className="hidden flex-col items-end rounded-2xl border border-white/25 bg-zinc-900/65 px-3 py-1 text-right shadow-md backdrop-blur-xs sm:flex">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
              Score
            </span>
            <span className="text-stroke-sm -mt-0.5 text-base font-black text-white">
              {score.toLocaleString()}
            </span>
          </div>
          <button
            type="button"
            onClick={resetGame}
            title="Restart Game"
            aria-label="Restart Game"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 border-white/40 bg-zinc-900/70 text-white shadow-md transition active:scale-90 hover:bg-zinc-800/85"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
              <path d="M3 3v5h5" />
            </svg>
          </button>
        </div>
      </div>

      {/* FLOATING STATUS BANNERS (Bomb Mode / Danger Warning / Celebration Toast) */}
      <div className="pointer-events-none fixed left-1/2 top-24 z-30 flex -translate-x-1/2 flex-col items-center gap-2">
        {bombMode && !gameOver && (
          <div className="pointer-events-auto animate-pulse-soft flex items-center gap-2.5 rounded-full border-2 border-yellow-300 bg-gradient-to-r from-red-600 to-orange-500 px-4 py-1.5 shadow-xl">
            <span className="text-stroke-sm text-sm font-black text-white sm:text-base">
              Tap any cube to destroy!
            </span>
            <button
              type="button"
              onClick={toggleBombMode}
              className="cursor-pointer rounded-full bg-black/30 px-2.5 py-0.5 text-xs font-extrabold text-white hover:bg-black/45"
            >
              Cancel
            </button>
          </div>
        )}

        {dangerProgress > 0.15 && !gameOver && (
          <div className="animate-pulse rounded-full border-2 border-red-200 bg-red-600/90 px-4 py-1 shadow-lg">
            <span className="text-stroke-sm text-xs font-black tracking-wider text-white sm:text-sm">
              DANGER ZONE — CLEAR LINE!
            </span>
          </div>
        )}

        {toast && (
          <div
            key={toast.id}
            className={`animate-pop-in rounded-full border-2 px-4 py-1.5 shadow-xl ${
              toast.tone === 'celebrate'
                ? 'border-yellow-200 bg-gradient-to-r from-amber-500 via-yellow-500 to-orange-500'
                : toast.tone === 'combo'
                ? 'border-cyan-200 bg-gradient-to-r from-indigo-600 to-fuchsia-600'
                : 'border-white/50 bg-zinc-900/85'
            }`}
          >
            <span className="text-stroke-sm text-sm font-black text-white">
              {toast.message}
            </span>
          </div>
        )}
      </div>

      {/* LEFT SIDE CONTROLS: Sound, Magnet, Bomb */}
      <div className="pointer-events-none fixed left-3 top-[16%] z-20 flex flex-col items-center gap-5 sm:left-5">
        {/* Audio Mute / Unmute Button (Vibrant Purple Pill like Reference) */}
        <button
          type="button"
          onClick={toggleMute}
          aria-label={muted ? 'Unmute audio' : 'Mute audio'}
          className="pointer-events-auto flex h-13 w-13 cursor-pointer items-center justify-center rounded-full border-2 border-fuchsia-300/80 bg-gradient-to-b from-fuchsia-500 to-purple-700 text-white shadow-[0_4px_0_#581c87,0_8px_16px_rgba(0,0,0,0.28)] transition active:translate-y-0.5 active:scale-95 hover:brightness-110"
        >
          {muted ? (
            <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
              <path d="M11 5L6 9H2v6h4l5 4V5z" />
              <path
                d="M22 9l-6 6M16 9l6 6"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
              <path d="M11 5L6 9H2v6h4l5 4V5z" />
              <path
                d="M15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>
          )}
        </button>

        {/* Magnet Power-Up */}
        <button
          type="button"
          onClick={triggerMagnet}
          disabled={gameOver}
          aria-label={`Magnet power-up (${magnetCount} left)`}
          className={`pointer-events-auto group relative flex cursor-pointer flex-col items-center transition active:scale-90 hover:scale-105 ${
            magnetCount <= 0 ? 'opacity-55 grayscale-[40%]' : ''
          }`}
        >
          <div className="relative">
            <MagnetIcon />
            <span className="text-stroke-dark absolute -right-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-sky-500 px-1 text-sm font-black text-white shadow ring-2 ring-white">
              {magnetCount}
            </span>
          </div>
          <span className="text-stroke-dark -mt-1 text-sm font-black tracking-wide text-white">
            Magnet
          </span>
        </button>

        {/* Bomb Power-Up */}
        <button
          type="button"
          onClick={toggleBombMode}
          disabled={gameOver}
          aria-label={`Bomb power-up (${bombCount} left)`}
          aria-pressed={bombMode}
          className={`pointer-events-auto group relative flex cursor-pointer flex-col items-center rounded-2xl p-1 transition active:scale-90 hover:scale-105 ${
            bombMode
              ? 'animate-pulse-soft ring-4 ring-yellow-300 bg-red-500/35 shadow-[0_0_24px_rgba(239,68,68,0.75)]'
              : ''
          } ${bombCount <= 0 && !bombMode ? 'opacity-55 grayscale-[40%]' : ''}`}
        >
          <div className="relative">
            <BombIcon />
            <span className="text-stroke-dark absolute -right-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-fuchsia-600 px-1 text-sm font-black text-white shadow ring-2 ring-white">
              {bombCount}
            </span>
          </div>
          <span className="text-stroke-dark -mt-1 text-sm font-black tracking-wide text-white">
            Bomb
          </span>
        </button>
      </div>

      {/* BOTTOM SUBTLE DRAG HINT BEFORE FIRST SHOT */}
      <div className="flex justify-center pb-2">
        {!hasShotOnce && !gameOver && (
          <div className="rounded-full border border-white/35 bg-zinc-900/55 px-4 py-1.5 backdrop-blur-xs shadow-md">
            <span className="text-stroke-sm text-xs font-extrabold tracking-wide text-white sm:text-sm">
              Drag to aim • Release to shoot
            </span>
          </div>
        )}
      </div>

      {/* GAME OVER MODAL */}
      {gameOver && (
        <div className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
          <div className="animate-pop-in w-full max-w-sm rounded-3xl border-4 border-amber-300 bg-gradient-to-b from-amber-50 to-orange-100 p-6 text-center shadow-2xl">
            <h2 className="text-stroke-dark text-4xl font-black tracking-wide text-amber-400">
              Game Over!
            </h2>
            <p className="mt-1 text-sm font-bold text-amber-900/75">
              A cube stayed past the danger line!
            </p>

            {/* Highest Cube Showcase */}
            <div className="mt-5 flex flex-col items-center">
              <span className="text-xs font-extrabold uppercase tracking-wider text-amber-800/70">
                Highest Cube
              </span>
              <div className="mt-2 scale-125">
                <MiniCubeBadge value={highestCube} size="lg" highlight />
              </div>
            </div>

            {/* Stats Row */}
            <div className="mt-6 grid grid-cols-3 gap-2">
              <div className="rounded-2xl bg-white/80 p-2.5 shadow-inner">
                <div className="text-[11px] font-bold uppercase text-amber-900/60">
                  Score
                </div>
                <div className="text-lg font-black text-amber-950">
                  {score.toLocaleString()}
                </div>
              </div>
              <div className="rounded-2xl bg-white/80 p-2.5 shadow-inner">
                <div className="text-[11px] font-bold uppercase text-amber-900/60">
                  Best
                </div>
                <div className="text-lg font-black text-amber-950">
                  {bestScore.toLocaleString()}
                </div>
              </div>
              <div className="rounded-2xl bg-white/80 p-2.5 shadow-inner">
                <div className="text-[11px] font-bold uppercase text-sky-700/80">
                  Diamonds
                </div>
                <div className="flex items-center justify-center gap-1 text-lg font-black text-sky-600">
                  <DiamondIcon size={18} />
                  {diamonds}
                </div>
              </div>
            </div>

            {/* Glossy Play Again CTA */}
            <button
              type="button"
              onClick={resetGame}
              className="mt-6 w-full cursor-pointer rounded-2xl border-2 border-lime-200 bg-gradient-to-b from-lime-400 to-green-600 py-3.5 text-xl font-black tracking-wide text-white shadow-[0_5px_0_#15803d,0_10px_20px_rgba(21,128,61,0.35)] transition active:translate-y-1 active:shadow-[0_2px_0_#15803d] hover:brightness-105"
            >
              <span className="text-stroke-sm">Play Again</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
