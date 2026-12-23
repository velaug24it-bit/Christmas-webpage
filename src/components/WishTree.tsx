import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ListFilter,
  Pause,
  Play,
  Plus,
  RotateCw,
  Share2,
  Shuffle,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { TREE_VISIBLE_ORNAMENT_LIMIT } from '../config/villageConfig';
import { Wish } from '../types/village';
import { Ornament, ORNAMENT_COLORS } from './Ornament';

interface ConicalSlot {
  y: number;
  radius: number;
  baseAngle: number;
}

// 48 conical 3D slots distributed around the full 360° pine tree silhouette.
const TREE_SLOTS: ConicalSlot[] = (() => {
  const tiers = [
    { y: 21, radius: 7, angles: [-25, 155] },
    { y: 30, radius: 13, angles: [-45, 25, 115, 215] },
    { y: 39, radius: 18, angles: [-60, -10, 48, 130, 225] },
    { y: 49, radius: 22, angles: [-72, -30, 15, 62, 118, 180, 240] },
    { y: 59, radius: 27, angles: [-80, -42, -5, 34, 76, 132, 188, 248] },
    {
      y: 69,
      radius: 31,
      angles: [-82, -50, -18, 16, 52, 88, 136, 180, 226, 268],
    },
    {
      y: 79,
      radius: 34,
      angles: [-85, -55, -26, 4, 34, 64, 96, 132, 170, 208, 244, 275],
    },
  ];

  // Interleave tiers so the first 8-12 wishes spread nicely across top-to-bottom front & sides,
  // while additional wishes fill the full 360° circumference.
  const slots: ConicalSlot[] = [];
  const maxLen = Math.max(...tiers.map((t) => t.angles.length));
  for (let col = 0; col < maxLen; col++) {
    for (let row = 0; row < tiers.length; row++) {
      const tier = tiers[row];
      if (col < tier.angles.length) {
        const yWave = (col % 2 === 0 ? -1 : 1) * 1.1;
        slots.push({
          y: Number((tier.y + yWave).toFixed(1)),
          radius: tier.radius,
          baseAngle: tier.angles[col],
        });
      }
    }
  }
  return slots;
})();

const TreeFoliageSvg: React.FC<{
  variant: 'front' | 'sideA' | 'sideB';
  prefersReducedMotion: boolean | null;
}> = ({ variant, prefersReducedMotion }) => {
  const isFront = variant === 'front';
  const topColor = isFront ? '#2c7a52' : variant === 'sideA' ? '#216341' : '#1b5336';
  const midColor = isFront ? '#1d6142' : variant === 'sideA' ? '#175035' : '#12422b';
  const lowColor = isFront ? '#14452f' : variant === 'sideA' ? '#0f3725' : '#0b2c1d';

  return (
    <svg
      viewBox="0 0 360 450"
      className="h-full w-full drop-shadow-[0_14px_26px_rgba(0,0,0,0.45)]"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`starGlow-${variant}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff8d6" stopOpacity="1" />
          <stop offset="45%" stopColor="#f4c453" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#f4c453" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Tree Trunk */}
      <rect x="162" y="372" width="36" height="46" rx="5" fill="#5c3820" />

      {/* Bottom Tier */}
      <path
        d="M180 182 L316 378 Q250 394 180 390 Q110 394 44 378 Z"
        fill={lowColor}
      />
      <path
        d="M52 372 Q84 362 110 374 Q145 364 180 376 Q215 364 250 374 Q276 362 308 372 Q285 385 252 384 Q215 391 180 387 Q145 391 108 384 Q75 385 52 372Z"
        fill="#eef4fc"
        opacity="0.2"
      />

      {/* Middle Tier */}
      <path
        d="M180 112 L286 286 Q230 302 180 298 Q130 302 74 286 Z"
        fill={midColor}
      />
      <path
        d="M84 280 Q118 270 148 282 Q180 272 212 282 Q242 270 276 280 Q245 294 180 294 Q115 294 84 280Z"
        fill="#eef4fc"
        opacity="0.18"
      />

      {/* Upper-Mid Tier */}
      <path
        d="M180 68 L252 198 Q216 212 180 208 Q144 212 108 198 Z"
        fill={topColor}
      />

      {/* Top Crown Tier */}
      <path
        d="M180 42 L222 122 Q198 132 180 130 Q162 132 138 122 Z"
        fill={topColor}
      />

      {/* Warm Golden Garland Strings */}
      <path
        d="M148 118 Q180 136 214 120"
        stroke="#f4c453"
        strokeWidth="2.2"
        strokeDasharray="4 6"
        fill="none"
        opacity="0.7"
      />
      <path
        d="M118 192 Q180 222 244 192"
        stroke="#f4c453"
        strokeWidth="2.5"
        strokeDasharray="5 7"
        fill="none"
        opacity="0.7"
      />
      <path
        d="M86 276 Q180 318 276 276"
        stroke="#f4c453"
        strokeWidth="2.8"
        strokeDasharray="5 7"
        fill="none"
        opacity="0.72"
      />
      <path
        d="M58 364 Q180 404 304 364"
        stroke="#f4c453"
        strokeWidth="3"
        strokeDasharray="6 8"
        fill="none"
        opacity="0.75"
      />

      {/* Twinkling Lights */}
      {[
        [180, 96],
        [158, 150],
        [204, 150],
        [132, 218],
        [226, 216],
        [104, 304],
        [180, 316],
        [254, 302],
        [82, 358],
        [278, 356],
      ].map(([cx, cy], idx) => (
        <circle
          key={idx}
          cx={cx}
          cy={cy}
          r="3"
          fill={idx % 2 === 0 ? '#ffd97d' : '#fff6d6'}
          className={prefersReducedMotion ? '' : 'animate-warm-pulse'}
          style={{ animationDelay: `${(idx % 5) * 0.4}s` }}
        />
      ))}

      {/* Top Golden Star */}
      <circle cx="180" cy="34" r="26" fill={`url(#starGlow-${variant})`} />
      <path
        d="M180 12 L185.4 24.6 L199 26 L188.6 35.2 L191.6 48.6 L180 41.4 L168.4 48.6 L171.4 35.2 L161 26 L174.6 24.6 Z"
        fill="#ffd97d"
        stroke="#b88318"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  );
};

interface WishTreeProps {
  wishes: Wish[];
  totalCount: number;
  isAdmin: boolean;
  latestPostedId: string | null;
  onOpenWishForm: () => void;
  onOpenAllWishes: () => void;
  onShareTree: () => void;
  onDeleteWish: (wishId: string) => Promise<void>;
}

export const WishTree: React.FC<WishTreeProps> = ({
  wishes,
  totalCount,
  isAdmin,
  latestPostedId,
  onOpenWishForm,
  onOpenAllWishes,
  onShareTree,
  onDeleteWish,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [selectedWishId, setSelectedWishId] = useState<string | null>(null);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // 360-degree rotation state
  const [rotationDeg, setRotationDeg] = useState(0);
  const [autoRotate, setAutoRotate] = useState(() => !prefersReducedMotion);
  const [isDragging, setIsDragging] = useState(false);

  const dragStartRef = useRef<{ x: number; startDeg: number } | null>(null);
  const spinBurstRef = useRef<number | null>(null);

  // Gentle 360° turntable loop
  useEffect(() => {
    if (!autoRotate || isDragging || selectedWishId || prefersReducedMotion) {
      return;
    }

    let animId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      setRotationDeg((prev) => (prev + dt * 20) % 360);
      animId = window.requestAnimationFrame(tick);
    };

    animId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(animId);
  }, [autoRotate, isDragging, selectedWishId, prefersReducedMotion]);

  // Smooth one-shot 360-degree spin burst
  const triggerFullSpin = () => {
    if (prefersReducedMotion) return;
    if (spinBurstRef.current !== null) {
      window.cancelAnimationFrame(spinBurstRef.current);
    }

    const startDeg = rotationDeg;
    const startTime = performance.now();
    const duration = 1500;

    const animateSpin = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      setRotationDeg((startDeg + eased * 360) % 360);
      if (t < 1) {
        spinBurstRef.current = window.requestAnimationFrame(animateSpin);
      } else {
        spinBurstRef.current = null;
      }
    };

    spinBurstRef.current = window.requestAnimationFrame(animateSpin);
  };

  useEffect(() => {
    return () => {
      if (spinBurstRef.current !== null) {
        window.cancelAnimationFrame(spinBurstRef.current);
      }
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, startDeg: rotationDeg };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const next = (dragStartRef.current.startDeg + dx * 0.65) % 360;
    setRotationDeg(next < 0 ? next + 360 : next);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setIsDragging(false);
    dragStartRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const visibleWishes = useMemo(() => {
    if (wishes.length <= TREE_VISIBLE_ORNAMENT_LIMIT && shuffleSeed === 0) {
      return wishes;
    }
    if (shuffleSeed === 0) {
      return wishes.slice(0, TREE_VISIBLE_ORNAMENT_LIMIT);
    }
    const copy = [...wishes];
    let s = shuffleSeed * 9301 + 49297;
    for (let i = copy.length - 1; i > 0; i--) {
      s = (s * 9301 + 49297) % 233280;
      const j = s % (i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, TREE_VISIBLE_ORNAMENT_LIMIT);
  }, [wishes, shuffleSeed]);

  const selectedWish = useMemo(() => {
    if (!selectedWishId) return null;
    return wishes.find((w) => w.id === selectedWishId) ?? null;
  }, [wishes, selectedWishId]);

  const handleDelete = async (wishId: string) => {
    setDeletingId(wishId);
    try {
      await onDeleteWish(wishId);
      if (selectedWishId === wishId) setSelectedWishId(null);
    } finally {
      setDeletingId(null);
    }
  };

  const displayAngle = Math.round(((rotationDeg % 360) + 360) % 360);

  return (
    <section
      aria-label="Community Wish Tree"
      className="relative flex flex-col items-center"
    >
      {/* Tree Stats & Primary Actions Bar */}
      <div className="mb-3 flex flex-wrap items-center justify-center gap-2.5">
        <div className="flex min-h-[40px] items-center gap-2 rounded-full border border-gold-400/35 bg-navy-900/85 px-4 py-1.5 text-sm font-semibold text-gold-200 shadow-glow">
          <Sparkles className="h-4 w-4 text-gold-300" />
          <span>
            {totalCount.toLocaleString()}{' '}
            {totalCount === 1 ? 'Wish' : 'Wishes'} Hung
          </span>
        </div>

        <button
          type="button"
          onClick={onOpenWishForm}
          className="flex min-h-[44px] items-center gap-2 rounded-full bg-gradient-to-r from-crimson-500 to-crimson-600 px-5 py-2 text-sm font-bold text-white shadow-lg transition hover:from-crimson-400 hover:to-crimson-500 focus:outline-none focus:ring-2 focus:ring-gold-300"
        >
          <Plus className="h-4 w-4" />
          <span>Hang a Wish</span>
        </button>

        <button
          type="button"
          onClick={onShareTree}
          className="flex min-h-[44px] items-center gap-2 rounded-full border border-gold-400/35 bg-navy-800/85 px-4 py-2 text-sm font-semibold text-gold-100 transition hover:border-gold-300 hover:bg-navy-700 focus:outline-none focus:ring-2 focus:ring-gold-300"
        >
          <Share2 className="h-4 w-4 text-gold-300" />
          <span>Share This Tree</span>
        </button>
      </div>

      {/* 360° Interactive Pine Tree Stage */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{ perspective: '1100px' }}
        className={`relative mx-auto aspect-[4/5] w-full max-w-[390px] touch-pan-y select-none sm:max-w-[440px] ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {/* Soft backlight aura */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 bottom-12 top-8 rounded-full bg-pine-500/20 blur-3xl"
        />

        {/* Ground snow shadow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[4.5%] left-1/2 h-[6.5%] w-[68%] -translate-x-1/2 rounded-full bg-navy-950/60 blur-sm"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[5.8%] left-1/2 h-[3.2%] w-[24%] -translate-x-1/2 rounded-full bg-snow-100/75"
        />

        {/* 3D Intersecting Tree Assembly Rotating 360° */}
        <div
          aria-hidden="true"
          style={{
            transformStyle: 'preserve-3d',
            transform: `rotateY(${rotationDeg}deg)`,
          }}
          className="pointer-events-none relative z-10 h-full w-full"
        >
          <div
            style={{ transform: 'rotateY(0deg)' }}
            className="absolute inset-0"
          >
            <TreeFoliageSvg
              variant="front"
              prefersReducedMotion={prefersReducedMotion}
            />
          </div>
          <div
            style={{ transform: 'rotateY(60deg)' }}
            className="absolute inset-0"
          >
            <TreeFoliageSvg
              variant="sideA"
              prefersReducedMotion={prefersReducedMotion}
            />
          </div>
          <div
            style={{ transform: 'rotateY(120deg)' }}
            className="absolute inset-0"
          >
            <TreeFoliageSvg
              variant="sideB"
              prefersReducedMotion={prefersReducedMotion}
            />
          </div>
        </div>

        {/* 3D-Projected Interactive Ornaments Orbiting 360° */}
        <div className="pointer-events-none absolute inset-0">
          {visibleWishes.map((item, idx) => {
            const slot = TREE_SLOTS[idx % TREE_SLOTS.length];
            const angleRad = ((slot.baseAngle + rotationDeg) * Math.PI) / 180;
            const screenX = 50 + slot.radius * Math.sin(angleRad);
            const depth = Math.cos(angleRad); // +1 front, -1 back
            const isBehind = depth < -0.18;
            const depthScale = 0.72 + 0.34 * ((depth + 1) / 2);
            const depthOpacity = isBehind ? 0.25 : 0.72 + 0.28 * ((depth + 1) / 2);
            const zIndex = depth >= 0 ? 25 : 5;

            return (
              <div key={item.id} className={isBehind ? '' : 'pointer-events-auto'}>
                <Ornament
                  id={item.id}
                  name={item.name}
                  color={item.color}
                  shape={item.shape}
                  xPercent={Number(screenX.toFixed(2))}
                  yPercent={slot.y}
                  depthScale={depthScale}
                  depthOpacity={depthOpacity}
                  zIndex={zIndex}
                  isBehind={isBehind}
                  isSelected={selectedWishId === item.id}
                  isNew={latestPostedId === item.id}
                  onSelect={() =>
                    setSelectedWishId((prev) =>
                      prev === item.id ? null : item.id
                    )
                  }
                />
              </div>
            );
          })}
        </div>

        {/* Selected Ornament Wish Popover */}
        <AnimatePresence>
          {selectedWish && (
            <motion.div
              key={selectedWish.id}
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 12, scale: 0.96 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 8, scale: 0.96 }
              }
              role="region"
              aria-label={`Wish by ${selectedWish.name}`}
              className="absolute inset-x-3 bottom-3 z-40 rounded-2xl festive-glass gold-ring p-4 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{
                      backgroundColor:
                        ORNAMENT_COLORS[selectedWish.color]?.fill ?? '#f4c453',
                    }}
                  />
                  <span className="font-display text-base font-bold text-gold-200">
                    {selectedWish.name}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedWishId(null)}
                  aria-label="Close wish card"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-snow-200/80 transition hover:bg-navy-700 hover:text-white focus:outline-none focus:ring-2 focus:ring-gold-300"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-2 text-sm leading-relaxed text-snow-50">
                “{selectedWish.wish}”
              </p>

              <div className="mt-3 flex items-center justify-between text-xs text-snow-200/70">
                <span>
                  {new Date(selectedWish.createdAt).toLocaleDateString(
                    undefined,
                    { month: 'short', day: 'numeric' }
                  )}
                </span>

                {isAdmin && (
                  <button
                    type="button"
                    disabled={deletingId === selectedWish.id}
                    onClick={() => handleDelete(selectedWish.id)}
                    className="flex min-h-[36px] items-center gap-1.5 rounded-lg border border-crimson-400/50 bg-crimson-700/40 px-2.5 py-1 text-xs font-semibold text-snow-50 transition hover:bg-crimson-600 focus:outline-none focus:ring-2 focus:ring-gold-300 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>
                      {deletingId === selectedWish.id
                        ? 'Removing...'
                        : 'Delete Wish'}
                    </span>
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 360° Rotation Controls */}
      <div className="mt-2 flex w-full max-w-[390px] flex-wrap items-center justify-center gap-2 rounded-2xl border border-gold-400/20 bg-navy-900/70 px-3 py-2 backdrop-blur-md">
        <button
          type="button"
          onClick={() => setAutoRotate((a) => !a)}
          aria-pressed={autoRotate}
          className="flex min-h-[38px] items-center gap-1.5 rounded-xl border border-gold-400/25 bg-navy-800/85 px-3 py-1 text-xs font-semibold text-gold-100 transition hover:border-gold-300 focus:outline-none focus:ring-2 focus:ring-gold-300"
        >
          {autoRotate ? (
            <>
              <Pause className="h-3.5 w-3.5 text-gold-300" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 text-gold-300" />
              <span>Auto 360°</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={triggerFullSpin}
          className="flex min-h-[38px] items-center gap-1.5 rounded-xl border border-gold-400/25 bg-navy-800/85 px-3 py-1 text-xs font-semibold text-gold-100 transition hover:border-gold-300 focus:outline-none focus:ring-2 focus:ring-gold-300"
        >
          <RotateCw className="h-3.5 w-3.5 text-gold-300" />
          <span>Spin 360°</span>
        </button>

        <label className="flex min-w-[130px] flex-1 items-center gap-2 text-xs text-snow-200/85">
          <span className="sr-only">Rotate tree 360 degrees</span>
          <input
            type="range"
            min={0}
            max={360}
            value={displayAngle}
            onChange={(e) => {
              setAutoRotate(false);
              setRotationDeg(Number(e.target.value));
            }}
            aria-label="Tree rotation angle"
            className="h-2 w-full cursor-pointer accent-gold-400"
          />
          <span className="w-9 text-right font-mono text-[11px] tabular-nums text-gold-200">
            {displayAngle}°
          </span>
        </label>
      </div>

      {/* Helper caption + Tree browsing controls */}
      <p className="mt-2 text-center text-xs text-snow-200/80">
        Drag the tree to spin 360° or tap any glowing ornament to read a wish.
      </p>

      <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
        {wishes.length > 8 && (
          <button
            type="button"
            onClick={() => setShuffleSeed((s) => (s + 1) % 100)}
            className="flex min-h-[40px] items-center gap-1.5 rounded-xl border border-gold-400/20 bg-navy-900/75 px-3 py-1.5 text-xs font-medium text-snow-100 transition hover:border-gold-400/50 hover:bg-navy-800 focus:outline-none focus:ring-2 focus:ring-gold-300"
          >
            <Shuffle className="h-3.5 w-3.5 text-gold-300" />
            <span>
              {totalCount > TREE_VISIBLE_ORNAMENT_LIMIT
                ? `Show Different ${TREE_VISIBLE_ORNAMENT_LIMIT} Wishes`
                : 'Shuffle Ornaments'}
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={onOpenAllWishes}
          className="flex min-h-[40px] items-center gap-1.5 rounded-xl border border-gold-400/20 bg-navy-900/75 px-3 py-1.5 text-xs font-medium text-snow-100 transition hover:border-gold-400/50 hover:bg-navy-800 focus:outline-none focus:ring-2 focus:ring-gold-300"
        >
          <ListFilter className="h-3.5 w-3.5 text-gold-300" />
          <span>Browse All Wishes ({totalCount})</span>
        </button>
      </div>
    </section>
  );
};
