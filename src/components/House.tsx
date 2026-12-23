import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export type HouseAccent = 'gold' | 'red' | 'pine' | 'ice';

interface HouseProps {
  title: string;
  subtitle: string;
  badge: string;
  accent: HouseAccent;
  icon: React.ReactNode;
  onClick: () => void;
}

const ACCENT_STYLES: Record<
  HouseAccent,
  { roof: string; wall: string; door: string; ring: string; badgeBg: string }
> = {
  gold: {
    roof: '#8a1420',
    wall: '#1a2d5a',
    door: '#b88318',
    ring: 'hover:border-gold-300/80 focus:ring-gold-300',
    badgeBg: 'bg-gold-400/20 text-gold-200 border-gold-400/35',
  },
  red: {
    roof: '#b21e2b',
    wall: '#213463',
    door: '#7d101b',
    ring: 'hover:border-crimson-400/80 focus:ring-gold-300',
    badgeBg: 'bg-crimson-500/25 text-gold-100 border-crimson-400/40',
  },
  pine: {
    roof: '#14452f',
    wall: '#16284f',
    door: '#8a1420',
    ring: 'hover:border-pine-400/80 focus:ring-gold-300',
    badgeBg: 'bg-pine-500/30 text-gold-100 border-pine-400/45',
  },
  ice: {
    roof: '#21366e',
    wall: '#192a54',
    door: '#b21e2b',
    ring: 'hover:border-gold-300/80 focus:ring-gold-300',
    badgeBg: 'bg-navy-700/80 text-gold-200 border-gold-300/35',
  },
};

export const House: React.FC<HouseProps> = ({
  title,
  subtitle,
  badge,
  accent,
  icon,
  onClick,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const styles = ACCENT_STYLES[accent];

  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={prefersReducedMotion ? undefined : { y: -4, scale: 1.02 }}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
      className={`group relative flex min-h-[124px] w-full flex-col items-center rounded-2xl border border-gold-400/25 bg-navy-900/80 p-3.5 text-center backdrop-blur-md transition-colors focus:outline-none focus:ring-2 ${styles.ring}`}
    >
      {/* Badge */}
      <span
        className={`mb-2 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${styles.badgeBg}`}
      >
        {icon}
        <span>{badge}</span>
      </span>

      {/* Cottage SVG with Snow-Dusted Roof & Glowing Windows */}
      <svg
        viewBox="0 0 120 92"
        className="h-20 w-28 drop-shadow-[0_8px_16px_rgba(0,0,0,0.55)]"
        aria-hidden="true"
      >
        {/* Chimney */}
        <rect x="82" y="16" width="13" height="24" rx="2" fill="#5e3226" />
        <rect x="80" y="14" width="17" height="5" rx="2" fill="#eef4fc" />
        {/* Smoke puff */}
        <circle
          cx="88"
          cy="7"
          r="3.5"
          fill="#dbe7f7"
          opacity="0.45"
          className={prefersReducedMotion ? '' : 'animate-float'}
        />

        {/* Cottage Walls */}
        <rect
          x="22"
          y="44"
          width="76"
          height="42"
          rx="4"
          fill={styles.wall}
          stroke="rgba(244,196,83,0.3)"
          strokeWidth="1.2"
        />

        {/* Roof */}
        <path d="M12 48 L60 12 L108 48 Z" fill={styles.roof} />
        {/* Snow Cap on Roof */}
        <path
          d="M10 48 Q22 41 34 47 Q48 39 60 12 Q72 39 86 47 Q98 41 110 48 L104 39 L60 7 L16 39 Z"
          fill="#f8fbff"
        />

        {/* Warm Glowing Windows */}
        <g>
          <rect
            x="30"
            y="54"
            width="16"
            height="16"
            rx="2.5"
            fill="#ffd97d"
            className={prefersReducedMotion ? '' : 'animate-warm-pulse'}
          />
          <line x1="38" y1="54" x2="38" y2="70" stroke="#7a4c12" strokeWidth="1.5" />
          <line x1="30" y1="62" x2="46" y2="62" stroke="#7a4c12" strokeWidth="1.5" />

          <rect
            x="74"
            y="54"
            width="16"
            height="16"
            rx="2.5"
            fill="#ffd97d"
            className={prefersReducedMotion ? '' : 'animate-warm-pulse'}
          />
          <line x1="82" y1="54" x2="82" y2="70" stroke="#7a4c12" strokeWidth="1.5" />
          <line x1="74" y1="62" x2="90" y2="62" stroke="#7a4c12" strokeWidth="1.5" />
        </g>

        {/* Door & Wreath */}
        <rect
          x="52"
          y="58"
          width="16"
          height="28"
          rx="8"
          fill={styles.door}
          stroke="#f4c453"
          strokeWidth="1.1"
        />
        <circle
          cx="60"
          cy="68"
          r="4.2"
          fill="none"
          stroke="#2d8a5b"
          strokeWidth="2.4"
        />
        <circle cx="60" cy="72" r="1.2" fill="#e63946" />

        {/* Snowbank at base */}
        <ellipse cx="60" cy="87" rx="46" ry="5" fill="#eef4fc" opacity="0.85" />
      </svg>

      <h3 className="mt-1 font-display text-base font-bold text-gold-100 group-hover:text-gold-300">
        {title}
      </h3>
      <p className="mt-0.5 text-xs text-snow-200/80">{subtitle}</p>
    </motion.button>
  );
};
