import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  CalendarHeart,
  Eye,
  Gamepad2,
  Gift,
  MailOpen,
  RotateCcw,
  Sparkles,
  TreePine,
} from 'lucide-react';
import { AUDIENCE_INFO } from '../config/villageConfig';
import { ActiveModal, Wish } from '../types/village';
import { OrnamentGraphic } from './Ornament';

interface CountdownState {
  isChristmasDay: boolean;
  targetYear: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  decemberProgressPct: number;
}

function getChristmasState(now: Date): CountdownState {
  const year = now.getFullYear();
  const month = now.getMonth(); // 0-indexed, December = 11
  const date = now.getDate();

  if (month === 11 && date === 25) {
    return {
      isChristmasDay: true,
      targetYear: year,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      decemberProgressPct: 100,
    };
  }

  let targetYear = year;
  if (month === 11 && date > 25) {
    targetYear = year + 1;
  }

  const target = new Date(targetYear, 11, 25, 0, 0, 0, 0);
  const diffMs = Math.max(0, target.getTime() - now.getTime());

  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diffMs / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diffMs / (1000 * 60)) % 60);
  const seconds = Math.floor((diffMs / 1000) % 60);

  // Progress from Dec 1 toward Dec 25 (or seasonal progress across the year)
  const seasonStart = new Date(targetYear, 11, 1, 0, 0, 0, 0);
  const totalSeasonMs = target.getTime() - seasonStart.getTime();
  const elapsedMs = now.getTime() - seasonStart.getTime();
  const decemberProgressPct =
    elapsedMs <= 0
      ? Math.max(4, Math.round((1 - Math.min(365, days) / 365) * 100))
      : Math.min(99, Math.max(5, Math.round((elapsedMs / totalSeasonMs) * 100)));

  return {
    isChristmasDay: false,
    targetYear,
    days,
    hours,
    minutes,
    seconds,
    decemberProgressPct,
  };
}

interface CountdownProps {
  wishes?: Wish[];
  onTriggerSanta?: () => void;
  onOpenModal?: (modal: ActiveModal) => void;
}

export const Countdown: React.FC<CountdownProps> = ({
  wishes = [],
  onTriggerSanta,
  onOpenModal,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [state, setState] = useState<CountdownState>(() =>
    getChristmasState(new Date())
  );
  const [previewZero, setPreviewZero] = useState(false);
  const [giftUnwrapped, setGiftUnwrapped] = useState(false);
  const [featuredWishIdx, setFeaturedWishIdx] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setState(getChristmasState(new Date()));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const showCelebration = state.isChristmasDay || previewZero;

  const celebrationSparkles = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        id: i,
        left: `${6 + ((i * 23) % 88)}%`,
        top: `${8 + ((i * 19) % 78)}%`,
        color:
          i % 3 === 0 ? '#ffd97d' : i % 3 === 1 ? '#ff6b6b' : '#7ee0ac',
        delay: (i % 5) * 0.25,
      })),
    []
  );

  const featuredWish =
    wishes.length > 0 ? wishes[featuredWishIdx % wishes.length] : null;

  const handleUnwrapGift = () => {
    setGiftUnwrapped(true);
    if (wishes.length > 1) {
      setFeaturedWishIdx((prev) => (prev + 1) % wishes.length);
    }
  };

  if (showCelebration) {
    return (
      <div className="relative space-y-5 overflow-hidden text-center">
        {/* Animated Sparkle Confetti Burst */}
        {!prefersReducedMotion && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            {celebrationSparkles.map((sp) => (
              <motion.span
                key={sp.id}
                style={{
                  left: sp.left,
                  top: sp.top,
                  backgroundColor: sp.color,
                }}
                initial={{ opacity: 0, scale: 0 }}
                animate={{
                  opacity: [0, 1, 0],
                  scale: [0.4, 1.35, 0.4],
                  y: [0, -14, 4],
                }}
                transition={{
                  duration: 2.4,
                  repeat: Infinity,
                  delay: sp.delay,
                  ease: 'easeInOut',
                }}
                className="absolute h-2 w-2 rounded-full"
              />
            ))}
          </div>
        )}

        {/* 00:00 Midnight Arrival Crest */}
        <motion.div
          initial={prefersReducedMotion ? { opacity: 0 } : { scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          className="relative z-10 space-y-3"
        >
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-gold-300/60 bg-crimson-600/35 px-4 py-1 text-xs font-bold tracking-[0.2em] text-gold-200 shadow-glow">
            <Sparkles className="h-3.5 w-3.5 text-gold-300" />
            <span>00 : 00 • DECEMBER 25, {state.targetYear}</span>
          </div>

          <h3 className="bg-gradient-to-r from-gold-100 via-gold-300 to-gold-100 bg-clip-text font-display text-3xl font-extrabold text-transparent sm:text-4xl">
            Merry Christmas!
          </h3>

          <p className="text-sm leading-relaxed text-snow-100">
            The countdown has reached <strong>00:00</strong>! Unwrap a Christmas Day Wish Gift below or launch the village celebrations.
          </p>
        </motion.div>

        {/* Special 00:00 Feature 1: Unwrap a Village Gift (Community Wish Blessing) */}
        <div className="relative z-10 rounded-2xl border border-gold-300/40 bg-gradient-to-br from-navy-800/95 to-pine-800/55 p-4 shadow-glow">
          <AnimatePresence mode="wait">
            {!giftUnwrapped ? (
              <motion.div
                key="wrapped-gift"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                className="flex flex-col items-center gap-3 py-1"
              >
                <motion.button
                  type="button"
                  onClick={handleUnwrapGift}
                  animate={
                    prefersReducedMotion
                      ? undefined
                      : { rotate: [-2, 2, -2], y: [0, -4, 0] }
                  }
                  transition={
                    prefersReducedMotion
                      ? undefined
                      : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
                  }
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
                  className="flex h-16 w-16 items-center justify-center rounded-2xl border border-gold-300/60 bg-gradient-to-br from-crimson-500 to-crimson-700 text-gold-200 shadow-glow-strong focus:outline-none focus:ring-2 focus:ring-gold-300"
                  aria-label="Unwrap Christmas Day gift surprise"
                >
                  <Gift className="h-8 w-8" />
                </motion.button>
                <div>
                  <p className="font-display text-base font-bold text-gold-100">
                    Christmas Day Gift Surprise
                  </p>
                  <p className="mt-0.5 text-xs text-snow-200/80">
                    Tap the gift box to unwrap a special wish from our Wish Tree!
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleUnwrapGift}
                  className="min-h-[42px] rounded-xl bg-gradient-to-r from-gold-500 to-gold-400 px-5 py-2 text-xs font-bold text-navy-950 shadow transition hover:from-gold-400 hover:to-gold-300 focus:outline-none focus:ring-2 focus:ring-gold-200"
                >
                  Unwrap Gift Box
                </button>
              </motion.div>
            ) : (
              <motion.div
                key={`unwrapped-${featuredWish?.id ?? 'blessing'}`}
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.9, y: 10 }
                }
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="space-y-3 text-left"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-gold-300">
                    Unwrapped Tree Blessing
                  </span>
                  {wishes.length > 1 && (
                    <button
                      type="button"
                      onClick={handleUnwrapGift}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-gold-400/30 bg-navy-900/75 px-2.5 py-1 text-[11px] font-semibold text-gold-200 hover:border-gold-300"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Another Wish</span>
                    </button>
                  )}
                </div>

                {featuredWish ? (
                  <div className="flex items-start gap-3 rounded-xl border border-gold-400/20 bg-navy-950/50 p-3">
                    <OrnamentGraphic
                      color={featuredWish.color}
                      shape={featuredWish.shape}
                      size={32}
                    />
                    <div className="min-w-0">
                      <p className="font-display text-sm font-bold text-gold-200">
                        From {featuredWish.name}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-snow-50">
                        “{featuredWish.wish}”
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="rounded-xl border border-gold-400/20 bg-navy-950/50 p-3 text-sm text-snow-50">
                    “May your Christmas sparkle with peace, kindness, and bright moments shared together!”
                  </p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Special 00:00 Feature 2: Connected Village Finale Actions */}
        <div className="relative z-10 grid grid-cols-2 gap-2.5">
          {onTriggerSanta && (
            <button
              type="button"
              onClick={onTriggerSanta}
              className="col-span-2 flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-crimson-500 to-crimson-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg transition hover:from-crimson-400 hover:to-crimson-500 focus:outline-none focus:ring-2 focus:ring-gold-300"
            >
              <Sparkles className="h-4 w-4 text-gold-200" />
              <span>Launch Santa Sleigh &amp; Fireworks</span>
            </button>
          )}

          {onOpenModal && (
            <>
              <button
                type="button"
                onClick={() => onOpenModal('wish-form')}
                className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-gold-400/30 bg-navy-800/85 px-3 py-2 text-xs font-semibold text-gold-100 transition hover:border-gold-300 hover:bg-navy-700"
              >
                <TreePine className="h-4 w-4 text-pine-400" />
                <span>Hang a Wish</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenModal('card')}
                className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-gold-400/30 bg-navy-800/85 px-3 py-2 text-xs font-semibold text-gold-100 transition hover:border-gold-300 hover:bg-navy-700"
              >
                <MailOpen className="h-4 w-4 text-gold-300" />
                <span>Send a Card</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenModal('game')}
                className="col-span-2 flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-gold-400/20 bg-navy-900/80 px-3 py-2 text-xs font-semibold text-snow-100 transition hover:border-gold-300 hover:bg-navy-800"
              >
                <Gamepad2 className="h-4 w-4 text-crimson-400" />
                <span>Play Christmas Gift Catcher</span>
              </button>
            </>
          )}
        </div>

        <div className="relative z-10 rounded-xl border border-gold-400/20 bg-pine-800/40 p-3 text-xs text-gold-100">
          {AUDIENCE_INFO.greetingFooter}
        </div>

        {!state.isChristmasDay && previewZero && (
          <button
            type="button"
            onClick={() => {
              setPreviewZero(false);
              setGiftUnwrapped(false);
            }}
            className="relative z-10 inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-gold-400/25 bg-navy-900/80 px-4 py-1.5 text-xs font-semibold text-snow-200 transition hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Back to Live Countdown</span>
          </button>
        )}
      </div>
    );
  }

  const units = [
    { label: 'Days', value: state.days },
    { label: 'Hours', value: state.hours },
    { label: 'Minutes', value: state.minutes },
    { label: 'Seconds', value: state.seconds },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-widest text-gold-300">
        <CalendarHeart className="h-4 w-4" />
        <span>Counting Down to December 25, {state.targetYear}</span>
      </div>

      {/* Animated Countdown Tiles */}
      <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
        {units.map((unit) => {
          const formatted = String(unit.value).padStart(2, '0');
          return (
            <div
              key={unit.label}
              className="relative flex flex-col items-center overflow-hidden rounded-2xl border border-gold-400/35 bg-gradient-to-b from-navy-800/90 to-navy-900/95 px-2 py-4 shadow-inner"
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={formatted}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { y: -10, opacity: 0, scale: 0.9 }
                  }
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { y: 10, opacity: 0, scale: 0.9 }
                  }
                  transition={{ duration: prefersReducedMotion ? 0.01 : 0.22 }}
                  className="font-display text-2xl font-extrabold tabular-nums text-gold-200 sm:text-4xl"
                >
                  {formatted}
                </motion.span>
              </AnimatePresence>
              <span className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-snow-200/75">
                {unit.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Festive Season Progress Bar */}
      <div className="space-y-1.5 rounded-2xl border border-gold-400/20 bg-navy-900/75 p-3.5">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="text-gold-200">Christmas Eve Magic Meter</span>
          <span className="font-mono text-gold-300">
            {state.decemberProgressPct}%
          </span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-navy-950">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${state.decemberProgressPct}%` }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.8 }}
            className="h-full rounded-full bg-gradient-to-r from-crimson-500 via-gold-400 to-gold-200 shadow-glow"
          />
        </div>
        <p className="text-[11px] text-snow-200/75">
          At <strong>00:00</strong>, the Christmas Gift Surprise, Fireworks &amp; Village Finale unlock automatically!
        </p>
      </div>

      {/* Preview 00:00 Celebration + Village Shortcuts */}
      <div className="flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={() => {
            setGiftUnwrapped(false);
            setPreviewZero(true);
          }}
          className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-gold-300/45 bg-gradient-to-r from-crimson-600/80 to-crimson-500/80 px-4 py-2 text-xs font-bold text-gold-100 shadow transition hover:from-crimson-500 hover:to-crimson-400 focus:outline-none focus:ring-2 focus:ring-gold-300 sm:text-sm"
        >
          <Eye className="h-4 w-4 text-gold-200" />
          <span>Preview 00:00 Celebration</span>
        </button>

        {onOpenModal && (
          <button
            type="button"
            onClick={() => onOpenModal('wish-form')}
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-gold-400/30 bg-navy-800/85 px-4 py-2 text-xs font-semibold text-gold-100 transition hover:border-gold-300 hover:bg-navy-700 sm:text-sm"
          >
            <TreePine className="h-4 w-4 text-pine-400" />
            <span>Hang a Wish</span>
          </button>
        )}
      </div>
    </div>
  );
};
