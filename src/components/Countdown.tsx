import React, { useEffect, useState } from 'react';
import { Sparkles, CalendarHeart } from 'lucide-react';
import { AUDIENCE_INFO } from '../config/villageConfig';

interface CountdownState {
  isChristmasDay: boolean;
  targetYear: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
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

  return {
    isChristmasDay: false,
    targetYear,
    days,
    hours,
    minutes,
    seconds,
  };
}

export const Countdown: React.FC = () => {
  const [state, setState] = useState<CountdownState>(() =>
    getChristmasState(new Date())
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setState(getChristmasState(new Date()));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  if (state.isChristmasDay) {
    return (
      <div className="space-y-5 text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-gold-300/60 bg-gradient-to-br from-crimson-500/40 to-gold-400/20 shadow-glow-strong">
          <Sparkles className="h-10 w-10 text-gold-200" />
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-300">
            December 25, {state.targetYear}
          </p>
          <h3 className="mt-1 font-display text-3xl font-extrabold text-gold-100">
            Merry Christmas!
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-snow-100">
            Today is the day! May your home be filled with warmth, joy, laughter, and bright memories shared together.
          </p>
        </div>

        <div className="rounded-xl border border-gold-400/25 bg-pine-800/50 p-4 text-xs text-gold-100">
          {AUDIENCE_INFO.greetingFooter}
        </div>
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

      <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
        {units.map((unit) => (
          <div
            key={unit.label}
            className="flex flex-col items-center rounded-2xl border border-gold-400/30 bg-navy-800/80 px-2 py-4 shadow-inner"
          >
            <span className="font-display text-2xl font-extrabold tabular-nums text-gold-200 sm:text-4xl">
              {String(unit.value).padStart(2, '0')}
            </span>
            <span className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-snow-200/75">
              {unit.label}
            </span>
          </div>
        ))}
      </div>

      <p className="rounded-xl border border-gold-400/20 bg-pine-800/40 p-3.5 text-center text-sm leading-relaxed text-snow-100">
        The sleigh bells are almost here! Hang a wish on the tree or send a festive card while we count down together.
      </p>
    </div>
  );
};
