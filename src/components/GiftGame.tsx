import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Play, RotateCcw, Trophy } from 'lucide-react';

interface FallingItem {
  x: number;
  y: number;
  speed: number;
  type: 'gift' | 'star' | 'coal';
  size: number;
}

const HIGH_SCORE_KEY = 'christmas_village_gift_highscore';
const ROUND_SECONDS = 30;
const CANVAS_WIDTH = 360;
const CANVAS_HEIGHT = 380;
const SLEIGH_WIDTH = 72;
const SLEIGH_HEIGHT = 26;

export const GiftGame: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sleighXRef = useRef(CANVAS_WIDTH / 2 - SLEIGH_WIDTH / 2);
  const keysRef = useRef<{ left: boolean; right: boolean }>({
    left: false,
    right: false,
  });

  const [phase, setPhase] = useState<'ready' | 'playing' | 'ended'>('ready');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [highScore, setHighScore] = useState<number>(() => {
    try {
      return Number(localStorage.getItem(HIGH_SCORE_KEY) || '0');
    } catch {
      return 0;
    }
  });

  const scoreRef = useRef(0);

  const startGame = () => {
    scoreRef.current = 0;
    sleighXRef.current = CANVAS_WIDTH / 2 - SLEIGH_WIDTH / 2;
    setScore(0);
    setTimeLeft(ROUND_SECONDS);
    setPhase('playing');
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keysRef.current.left = true;
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keysRef.current.right = true;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keysRef.current.left = false;
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keysRef.current.right = false;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useEffect(() => {
    if (phase !== 'playing') return;

    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setPhase('ended');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'ended') return;
    if (score > highScore) {
      setHighScore(score);
      try {
        localStorage.setItem(HIGH_SCORE_KEY, String(score));
      } catch {
        // ignore
      }
    }
  }, [phase, score, highScore]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let lastSpawn = 0;
    const items: FallingItem[] = [];

    const drawScene = (now: number) => {
      ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // Night backdrop
      const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
      grad.addColorStop(0, '#050a18');
      grad.addColorStop(1, '#102047');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // Snow floor
      ctx.fillStyle = '#e8f1fc';
      ctx.fillRect(0, CANVAS_HEIGHT - 16, CANVAS_WIDTH, 16);

      if (phase === 'playing') {
        if (keysRef.current.left) sleighXRef.current -= 5.2;
        if (keysRef.current.right) sleighXRef.current += 5.2;
        sleighXRef.current = Math.max(
          8,
          Math.min(CANVAS_WIDTH - SLEIGH_WIDTH - 8, sleighXRef.current)
        );

        if (now - lastSpawn > 540) {
          lastSpawn = now;
          const roll = Math.random();
          const type: FallingItem['type'] =
            roll < 0.16 ? 'star' : roll < 0.34 ? 'coal' : 'gift';
          items.push({
            x: 20 + Math.random() * (CANVAS_WIDTH - 40),
            y: -20,
            speed: type === 'star' ? 3.2 : 2.3 + Math.random() * 1.5,
            type,
            size: 22,
          });
        }

        const sleighY = CANVAS_HEIGHT - 44;

        for (let i = items.length - 1; i >= 0; i--) {
          const item = items[i];
          item.y += item.speed;

          // Collision check with sleigh basket
          const hitX =
            item.x > sleighXRef.current - 6 &&
            item.x < sleighXRef.current + SLEIGH_WIDTH + 6;
          const hitY =
            item.y + item.size / 2 >= sleighY &&
            item.y - item.size / 2 <= sleighY + SLEIGH_HEIGHT;

          if (hitX && hitY) {
            const delta =
              item.type === 'star' ? 25 : item.type === 'gift' ? 10 : -10;
            scoreRef.current = Math.max(0, scoreRef.current + delta);
            setScore(scoreRef.current);
            items.splice(i, 1);
            continue;
          }

          if (item.y > CANVAS_HEIGHT + 24) {
            items.splice(i, 1);
            continue;
          }

          // Draw item
          if (item.type === 'gift') {
            ctx.fillStyle = '#d62839';
            ctx.fillRect(item.x - 11, item.y - 11, 22, 22);
            ctx.fillStyle = '#f4c453';
            ctx.fillRect(item.x - 2.5, item.y - 11, 5, 22);
            ctx.fillRect(item.x - 11, item.y - 2.5, 22, 5);
          } else if (item.type === 'star') {
            ctx.fillStyle = '#ffd97d';
            ctx.beginPath();
            for (let p = 0; p < 5; p++) {
              const outerAngle = (p * 2 * Math.PI) / 5 - Math.PI / 2;
              const innerAngle = outerAngle + Math.PI / 5;
              const ox = item.x + Math.cos(outerAngle) * 12;
              const oy = item.y + Math.sin(outerAngle) * 12;
              const ix = item.x + Math.cos(innerAngle) * 5;
              const iy = item.y + Math.sin(innerAngle) * 5;
              if (p === 0) ctx.moveTo(ox, oy);
              else ctx.lineTo(ox, oy);
              ctx.lineTo(ix, iy);
            }
            ctx.closePath();
            ctx.fill();
          } else {
            ctx.fillStyle = '#475569';
            ctx.beginPath();
            ctx.arc(item.x, item.y, 10, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#94a3b8';
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }
        }
      }

      // Draw Sleigh / Basket
      const sx = sleighXRef.current;
      const sy = CANVAS_HEIGHT - 44;
      ctx.fillStyle = '#b21e2b';
      ctx.beginPath();
      ctx.roundRect(sx, sy, SLEIGH_WIDTH, SLEIGH_HEIGHT, 8);
      ctx.fill();
      ctx.strokeStyle = '#f4c453';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      // Runners
      ctx.beginPath();
      ctx.moveTo(sx - 4, sy + SLEIGH_HEIGHT + 4);
      ctx.lineTo(sx + SLEIGH_WIDTH + 6, sy + SLEIGH_HEIGHT + 4);
      ctx.strokeStyle = '#ffd97d';
      ctx.lineWidth = 3;
      ctx.stroke();

      if (phase === 'playing') {
        animId = window.requestAnimationFrame(drawScene);
      }
    };

    animId = window.requestAnimationFrame(drawScene);
    return () => window.cancelAnimationFrame(animId);
  }, [phase]);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phase !== 'playing') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * CANVAS_WIDTH;
    sleighXRef.current = Math.max(
      8,
      Math.min(CANVAS_WIDTH - SLEIGH_WIDTH - 8, relX - SLEIGH_WIDTH / 2)
    );
  };

  return (
    <div className="space-y-4">
      {/* Scoreboard */}
      <div className="flex items-center justify-between gap-2 rounded-xl border border-gold-400/25 bg-navy-800/80 px-4 py-2.5 text-sm">
        <div>
          <span className="text-xs text-snow-200/75">Score: </span>
          <span className="font-display text-lg font-bold text-gold-200">
            {score}
          </span>
        </div>
        <div>
          <span className="text-xs text-snow-200/75">Time: </span>
          <span className="font-display text-lg font-bold tabular-nums text-snow-50">
            {timeLeft}s
          </span>
        </div>
        <div className="flex items-center gap-1 text-xs font-semibold text-gold-300">
          <Trophy className="h-4 w-4" />
          <span>Best: {highScore}</span>
        </div>
      </div>

      {/* Canvas Playfield */}
      <div className="relative mx-auto w-full max-w-[360px] overflow-hidden rounded-2xl border border-gold-400/35 shadow-xl">
        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerMove}
          className="block h-auto w-full touch-none select-none"
        />

        {phase !== 'playing' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-navy-950/75 p-5 text-center backdrop-blur-sm">
            {phase === 'ready' ? (
              <>
                <h3 className="font-display text-2xl font-bold text-gold-200">
                  Catch the Falling Gifts!
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-snow-100">
                  Drag or tap to slide the sleigh. Catch red gifts (+10) and golden stars (+25), and dodge grey coal (-10)!
                </p>
                <button
                  type="button"
                  onClick={startGame}
                  className="mt-5 flex min-h-[46px] items-center gap-2 rounded-xl bg-gradient-to-r from-crimson-500 to-crimson-600 px-6 py-2.5 text-sm font-bold text-white shadow-lg transition hover:from-crimson-400 hover:to-crimson-500 focus:outline-none focus:ring-2 focus:ring-gold-300"
                >
                  <Play className="h-4 w-4" />
                  <span>Start 30s Round</span>
                </button>
              </>
            ) : (
              <>
                <p className="text-xs font-semibold uppercase tracking-widest text-gold-300">
                  Time’s Up!
                </p>
                <h3 className="mt-1 font-display text-3xl font-extrabold text-gold-100">
                  {score} Points
                </h3>
                <p className="mt-1.5 text-xs text-snow-200">
                  {score >= 180
                    ? 'Master Sleigh Pilot! Santa is impressed!'
                    : score >= 80
                      ? 'Great catch! Ready for another round?'
                      : 'Warm up your mittens and try again!'}
                </p>
                <button
                  type="button"
                  onClick={startGame}
                  className="mt-5 flex min-h-[46px] items-center gap-2 rounded-xl bg-gradient-to-r from-gold-500 to-gold-400 px-6 py-2.5 text-sm font-bold text-navy-950 shadow-lg transition hover:from-gold-400 hover:to-gold-300 focus:outline-none focus:ring-2 focus:ring-gold-200"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Play Again</span>
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Mobile Touch Steering Buttons */}
      <div className="mx-auto flex max-w-[360px] items-center justify-between gap-3">
        <button
          type="button"
          onPointerDown={() => {
            keysRef.current.left = true;
          }}
          onPointerUp={() => {
            keysRef.current.left = false;
          }}
          onPointerLeave={() => {
            keysRef.current.left = false;
          }}
          aria-label="Move sleigh left"
          className="flex min-h-[46px] flex-1 items-center justify-center gap-1 rounded-xl border border-gold-400/25 bg-navy-800/80 text-sm font-semibold text-gold-100 active:bg-navy-700"
        >
          <ChevronLeft className="h-5 w-5" />
          <span>Left</span>
        </button>

        <button
          type="button"
          onPointerDown={() => {
            keysRef.current.right = true;
          }}
          onPointerUp={() => {
            keysRef.current.right = false;
          }}
          onPointerLeave={() => {
            keysRef.current.right = false;
          }}
          aria-label="Move sleigh right"
          className="flex min-h-[46px] flex-1 items-center justify-center gap-1 rounded-xl border border-gold-400/25 bg-navy-800/80 text-sm font-semibold text-gold-100 active:bg-navy-700"
        >
          <span>Right</span>
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
};

export default GiftGame;
