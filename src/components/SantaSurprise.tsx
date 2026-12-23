import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { RotateCcw, Sparkles, X } from 'lucide-react';

const MERRY_QUOTES = [
  'May your days be merry and bright, your home filled with laughter, and your heart warm with love.',
  'Wishing you peace, wonder, and golden moments to treasure all year through.',
  'May the magic of Christmas light up every corner of your world tonight and always.',
  'Sending warm cocoa, starlight wishes, and endless joy to you and everyone you hold dear.',
];

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  color: string;
  size: number;
}

interface Rocket {
  x: number;
  y: number;
  targetY: number;
  vy: number;
  color: string;
}

const FIREWORK_COLORS = [
  '#ffd97d', // warm gold
  '#ff6b6b', // festive crimson
  '#4ade80', // pine emerald
  '#7dd3fc', // winter ice
  '#f8fbff', // snow silver
  '#f4c453', // deep gold
];

interface SantaSurpriseProps {
  isOpen: boolean;
  runKey: number;
  onReplay: () => void;
  onClose: () => void;
}

export const SantaSurprise: React.FC<SantaSurpriseProps> = ({
  isOpen,
  runKey,
  onReplay,
  onClose,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [showQuote, setShowQuote] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setShowQuote(false);
      return;
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);

    if (prefersReducedMotion) {
      setShowQuote(true);
      return () => window.removeEventListener('keydown', onKey);
    }

    setShowQuote(false);
    const timer = window.setTimeout(() => {
      setShowQuote(true);
    }, 5000);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, runKey, prefersReducedMotion, onClose]);

  // HTML5 Canvas Animated Fireworks (starts when quote appears after 5s Santa arrival)
  useEffect(() => {
    if (!isOpen || !showQuote) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let animId = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    if (prefersReducedMotion) {
      // Draw static celebratory starbursts for reduced-motion users
      ctx.clearRect(0, 0, width, height);
      const bursts = [
        [width * 0.2, height * 0.25, '#ffd97d'],
        [width * 0.8, height * 0.22, '#ff6b6b'],
        [width * 0.5, height * 0.16, '#7dd3fc'],
      ] as const;
      for (const [bx, by, col] of bursts) {
        for (let i = 0; i < 18; i++) {
          const ang = (i / 18) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.lineTo(bx + Math.cos(ang) * 42, by + Math.sin(ang) * 42);
          ctx.strokeStyle = col;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }
      window.addEventListener('resize', resize);
      return () => window.removeEventListener('resize', resize);
    }

    const particles: Particle[] = [];
    const rockets: Rocket[] = [];

    const spawnBurst = (bx: number, by: number, color: string) => {
      const count = 46;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
        const speed = 1.6 + Math.random() * 4.4;
        particles.push({
          x: bx,
          y: by,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.012 + Math.random() * 0.012,
          color,
          size: 1.8 + Math.random() * 2.2,
        });
      }
    };

    const launchRocket = () => {
      const color =
        FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
      rockets.push({
        x: width * (0.14 + Math.random() * 0.72),
        y: height + 10,
        targetY: height * (0.14 + Math.random() * 0.34),
        vy: -(7.2 + Math.random() * 3.2),
        color,
      });
    };

    let lastLaunch = 0;
    // Opening salvo as soon as the 5s Santa flyover finishes
    launchRocket();
    launchRocket();
    launchRocket();

    const loop = (now: number) => {
      ctx.fillStyle = 'rgba(5, 10, 24, 0.22)';
      ctx.fillRect(0, 0, width, height);

      if (now - lastLaunch > 520) {
        lastLaunch = now;
        launchRocket();
        if (Math.random() > 0.45) {
          launchRocket();
        }
      }

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.y += r.vy;

        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.6, 0, Math.PI * 2);
        ctx.fillStyle = r.color;
        ctx.fill();

        if (r.y <= r.targetY) {
          spawnBurst(r.x, r.y, r.color);
          rockets.splice(i, 1);
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.055; // gentle gravity
        p.vx *= 0.985;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
        ctx.restore();
      }

      animId = window.requestAnimationFrame(loop);
    };

    animId = window.requestAnimationFrame(loop);
    window.addEventListener('resize', resize);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [isOpen, showQuote, runKey, prefersReducedMotion]);

  const quote = MERRY_QUOTES[(Math.max(1, runKey) - 1) % MERRY_QUOTES.length];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="santa-surprise-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-label="Santa's sleigh flyover and Merry Christmas fireworks"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-navy-950/88 p-4 backdrop-blur-sm"
        >
          {/* Animated Fireworks Canvas */}
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
          />

          {/* Top-right Close Button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Santa surprise"
            className="fixed right-4 top-4 z-30 flex h-11 w-11 items-center justify-center rounded-xl border border-gold-400/35 bg-navy-900/85 text-gold-100 transition hover:border-gold-300 hover:bg-navy-800 focus:outline-none focus:ring-2 focus:ring-gold-300"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Santa Riding in Reindeer Sleigh Flying Toward the Screen for 5s */}
          {!showQuote && (
            <motion.div
              key={`sleigh-${runKey}`}
              aria-hidden="true"
              initial={
                prefersReducedMotion
                  ? { x: 0, y: '-22vh', scale: 1, opacity: 1 }
                  : { x: '-16vw', y: '-24vh', scale: 0.18, rotate: -6, opacity: 0.35 }
              }
              animate={
                prefersReducedMotion
                  ? { x: 0, y: '-22vh', scale: 1, opacity: 1 }
                  : {
                      x: ['-16vw', '0vw', '2vw', '-1vw', '36vw'],
                      y: ['-24vh', '-2vh', '-6vh', '-3vh', '-36vh'],
                      scale: [0.18, 1.15, 1.28, 1.2, 0.72],
                      rotate: [-6, 1, -2, 1, -5],
                      opacity: [0.35, 1, 1, 1, 0],
                    }
              }
              transition={
                prefersReducedMotion
                  ? { duration: 0.01 }
                  : {
                      duration: 5.2,
                      times: [0, 0.28, 0.56, 0.86, 1],
                      ease: 'easeInOut',
                    }
              }
              className="pointer-events-none absolute z-20 flex flex-col items-center"
            >
              <div className="flex items-center">
                {/* Stardust Trail */}
                {!prefersReducedMotion && (
                  <div className="mr-1 h-2 w-16 rounded-full bg-gradient-to-r from-transparent via-gold-300/60 to-gold-200 blur-[2px] sm:w-28" />
                )}

                {/* Sleigh + Reindeer Team SVG */}
                <svg
                  viewBox="0 0 360 120"
                  className="h-28 w-72 drop-shadow-[0_14px_30px_rgba(244,196,83,0.5)] sm:h-36 sm:w-[400px]"
                  fill="none"
                >
              {/* Golden Reins */}
              <path
                d="M116 64 Q180 72 246 58 M116 64 Q210 66 296 54"
                stroke="#ffd97d"
                strokeWidth="1.8"
                strokeDasharray="3 3"
              />

              {/* Gift Sack in Sleigh */}
              <ellipse cx="62" cy="56" rx="18" ry="15" fill="#1d6142" />
              <rect x="46" y="42" width="12" height="10" rx="2" fill="#ffd97d" />
              <rect x="64" y="39" width="11" height="11" rx="2" fill="#4ea8de" />

              {/* Santa in Sleigh */}
              <circle cx="92" cy="48" r="10" fill="#b21e2b" />
              <circle cx="94" cy="34" r="8" fill="#ffd8be" />
              {/* Santa Beard */}
              <path
                d="M86 35 C86 43, 102 43, 102 35 C99 37, 94 37, 86 35 Z"
                fill="#ffffff"
              />
              {/* Santa Hat */}
              <path d="M84 31 L94 19 L104 31 Z" fill="#d62839" />
              <rect x="84" y="29.5" width="19" height="3.5" rx="1.7" fill="#ffffff" />
              <circle cx="94" cy="19" r="2.2" fill="#ffffff" />
              {/* Waving Arm */}
              <path
                d="M99 45 L112 33"
                stroke="#d62839"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <circle cx="113" cy="32" r="2.8" fill="#ffffff" />

              {/* Crimson & Gold Sleigh Body */}
              <path
                d="M36 52 C42 74, 58 84, 110 84 L124 62 C110 62, 100 58, 92 52 Z"
                fill="#c82838"
                stroke="#ffd97d"
                strokeWidth="2.2"
              />
              {/* Sleigh Runners */}
              <path
                d="M28 92 L126 92 C136 92, 140 84, 134 78"
                stroke="#f4c453"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <line x1="56" y1="84" x2="52" y2="92" stroke="#f4c453" strokeWidth="2.5" />
              <line x1="98" y1="84" x2="98" y2="92" stroke="#f4c453" strokeWidth="2.5" />

              {/* Back Reindeer (Dasher) */}
              <g transform="translate(192, 22)">
                <ellipse cx="32" cy="40" rx="18" ry="9" fill="#8b5a2b" />
                <path d="M44 35 L52 22 L58 24 L50 38 Z" fill="#8b5a2b" />
                <ellipse cx="56" cy="22" rx="7" ry="5" fill="#9c6836" />
                {/* Antlers */}
                <path
                  d="M52 17 L48 7 M52 12 L56 8 M57 17 L61 8"
                  stroke="#e7c38a"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                {/* Galloping Legs */}
                <path
                  d="M20 46 L10 58 M26 47 L20 60 M40 46 L48 58 M45 45 L56 54"
                  stroke="#744920"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
              </g>

              {/* Lead Reindeer (Rudolph with Glowing Red Nose!) */}
              <g transform="translate(262, 16)">
                <ellipse cx="32" cy="42" rx="19" ry="9.5" fill="#9c6836" />
                <path d="M45 37 L53 23 L60 25 L51 40 Z" fill="#9c6836" />
                <ellipse cx="58" cy="23" rx="7.5" ry="5.5" fill="#ad7742" />
                {/* Antlers */}
                <path
                  d="M53 18 L49 7 M53 12 L57 8 M58 18 L63 8"
                  stroke="#f4c453"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                />
                {/* Rudolph's Glowing Red Nose */}
                <circle cx="67" cy="23" r="5" fill="rgba(239, 68, 68, 0.4)" />
                <circle cx="67" cy="23" r="2.8" fill="#ef4444" />
                {/* Galloping Legs */}
                  <path
                    d="M20 48 L8 60 M27 49 L21 62 M41 48 L51 59 M46 47 L60 54"
                    stroke="#7c4e24"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </g>
              </svg>
              </div>
              <span className="mt-2 rounded-full border border-gold-300/45 bg-navy-900/80 px-4 py-1 text-xs font-bold tracking-wide text-gold-200 shadow-glow">
                Ho Ho Ho! Santa is arriving...
              </span>
            </motion.div>
          )}

          {/* Animated Happy & Merry Christmas Quote Card */}
          <AnimatePresence>
            {showQuote && (
              <motion.div
                key={`quote-${runKey}`}
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.85, y: 20 }
                }
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{
                  type: 'spring',
                  stiffness: 260,
                  damping: 22,
                  duration: prefersReducedMotion ? 0.01 : undefined,
                }}
                className="relative z-20 mx-auto w-full max-w-md rounded-3xl festive-glass gold-ring p-6 text-center shadow-2xl sm:p-8"
              >
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-gold-300/50 bg-crimson-600/35 shadow-glow">
                  <Sparkles className="h-6 w-6 text-gold-200" />
                </div>

                <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold-300">
                  Santa’s Sky Greeting
                </p>

                <h2 className="mt-2 bg-gradient-to-r from-gold-100 via-gold-300 to-gold-100 bg-clip-text font-display text-3xl font-extrabold text-transparent sm:text-4xl">
                  Happy &amp; Merry Christmas!
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-snow-100 sm:text-base">
                  “{quote}”
                </p>

                <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
                  <button
                    type="button"
                    onClick={onReplay}
                    className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-gold-400/35 bg-navy-800/90 px-4 py-2 text-sm font-semibold text-gold-100 transition hover:border-gold-300 hover:bg-navy-700 focus:outline-none focus:ring-2 focus:ring-gold-300"
                  >
                    <RotateCcw className="h-4 w-4 text-gold-300" />
                    <span>Replay Sleigh &amp; Fireworks</span>
                  </button>

                  <button
                    type="button"
                    onClick={onClose}
                    className="flex min-h-[44px] items-center justify-center rounded-xl bg-gradient-to-r from-crimson-500 to-crimson-600 px-5 py-2 text-sm font-bold text-white shadow-lg transition hover:from-crimson-400 hover:to-crimson-500 focus:outline-none focus:ring-2 focus:ring-gold-300"
                  >
                    Back to Village
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
