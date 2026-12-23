import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { OrnamentColor, OrnamentShape } from '../types/village';

export const ORNAMENT_COLORS: Record<
  OrnamentColor,
  { label: string; fill: string; highlight: string; stroke: string; glow: string }
> = {
  gold: {
    label: 'Warm Gold',
    fill: '#f4c453',
    highlight: '#fff3c4',
    stroke: '#b88318',
    glow: 'rgba(244, 196, 83, 0.7)',
  },
  red: {
    label: 'Crimson Red',
    fill: '#d62839',
    highlight: '#ff8a95',
    stroke: '#7d101b',
    glow: 'rgba(214, 40, 57, 0.7)',
  },
  pine: {
    label: 'Emerald Pine',
    fill: '#2d8a5b',
    highlight: '#7ee0ac',
    stroke: '#0f4027',
    glow: 'rgba(45, 138, 91, 0.7)',
  },
  silver: {
    label: 'Champagne Silver',
    fill: '#dbe7f7',
    highlight: '#ffffff',
    stroke: '#7b92b2',
    glow: 'rgba(219, 231, 247, 0.7)',
  },
  ice: {
    label: 'Starlight Blue',
    fill: '#4ea8de',
    highlight: '#bde6ff',
    stroke: '#1d5d8a',
    glow: 'rgba(78, 168, 222, 0.7)',
  },
};

export const ORNAMENT_SHAPES: Record<OrnamentShape, { label: string }> = {
  bauble: { label: 'Bauble' },
  star: { label: 'Star' },
  bell: { label: 'Bell' },
  heart: { label: 'Heart' },
  snowflake: { label: 'Snowflake' },
};

interface OrnamentGraphicProps {
  color: OrnamentColor;
  shape: OrnamentShape;
  size?: number;
}

export const OrnamentGraphic: React.FC<OrnamentGraphicProps> = ({
  color,
  shape,
  size = 30,
}) => {
  const palette = ORNAMENT_COLORS[color] ?? ORNAMENT_COLORS.gold;
  const gradId = `orn-${color}-${shape}-${size}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className="drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]"
    >
      <defs>
        <radialGradient id={gradId} cx="35%" cy="30%" r="68%">
          <stop offset="0%" stopColor={palette.highlight} />
          <stop offset="55%" stopColor={palette.fill} />
          <stop offset="100%" stopColor={palette.stroke} />
        </radialGradient>
      </defs>

      {/* Hanging cap & loop */}
      <circle cx="18" cy="3.5" r="2.2" stroke="#ffd97d" strokeWidth="1.4" />
      <rect x="15" y="5" width="6" height="3" rx="1" fill="#f4c453" />

      {shape === 'bauble' && (
        <>
          <circle
            cx="18"
            cy="20"
            r="11.5"
            fill={`url(#${gradId})`}
            stroke={palette.stroke}
            strokeWidth="1.2"
          />
          <ellipse
            cx="14"
            cy="15.5"
            rx="3.2"
            ry="1.8"
            transform="rotate(-25 14 15.5)"
            fill="rgba(255,255,255,0.55)"
          />
        </>
      )}

      {shape === 'star' && (
        <path
          d="M18 7.5L21.3 14.3L28.8 15.4L23.4 20.6L24.7 28L18 24.5L11.3 28L12.6 20.6L7.2 15.4L14.7 14.3L18 7.5Z"
          fill={`url(#${gradId})`}
          stroke={palette.stroke}
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
      )}

      {shape === 'bell' && (
        <>
          <path
            d="M18 8C13 8 10.5 11.8 10 17.5L8.2 25.5H27.8L26 17.5C25.5 11.8 23 8 18 8Z"
            fill={`url(#${gradId})`}
            stroke={palette.stroke}
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <circle cx="18" cy="27.5" r="2.6" fill="#ffd97d" stroke={palette.stroke} strokeWidth="1" />
        </>
      )}

      {shape === 'heart' && (
        <path
          d="M18 29.5C18 29.5 7.5 23 7.5 15.2C7.5 11.4 10.4 8.8 13.8 8.8C15.8 8.8 17.2 9.8 18 11.2C18.8 9.8 20.2 8.8 22.2 8.8C25.6 8.8 28.5 11.4 28.5 15.2C28.5 23 18 29.5 18 29.5Z"
          fill={`url(#${gradId})`}
          stroke={palette.stroke}
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
      )}

      {shape === 'snowflake' && (
        <g stroke={palette.highlight} strokeWidth="2.2" strokeLinecap="round">
          <circle cx="18" cy="20" r="9.5" fill={`url(#${gradId})`} stroke={palette.stroke} strokeWidth="1.2" />
          <line x1="18" y1="12.5" x2="18" y2="27.5" />
          <line x1="11.5" y1="16.2" x2="24.5" y2="23.8" />
          <line x1="24.5" y1="16.2" x2="11.5" y2="23.8" />
          <circle cx="18" cy="20" r="2.2" fill="#ffffff" stroke="none" />
        </g>
      )}
    </svg>
  );
};

interface OrnamentProps {
  id: string;
  name: string;
  color: OrnamentColor;
  shape: OrnamentShape;
  xPercent: number;
  yPercent: number;
  depthScale?: number;
  depthOpacity?: number;
  zIndex?: number;
  isBehind?: boolean;
  isSelected?: boolean;
  isNew?: boolean;
  onSelect: () => void;
}

export const Ornament: React.FC<OrnamentProps> = ({
  name,
  color,
  shape,
  xPercent,
  yPercent,
  depthScale = 1,
  depthOpacity = 1,
  zIndex = 20,
  isBehind = false,
  isSelected = false,
  isNew = false,
  onSelect,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const palette = ORNAMENT_COLORS[color] ?? ORNAMENT_COLORS.gold;

  return (
    <div
      style={{
        left: `${xPercent}%`,
        top: `${yPercent}%`,
        transform: 'translate(-50%, -50%)',
        zIndex: isSelected ? 35 : zIndex,
      }}
      className={`absolute ${isBehind ? 'pointer-events-none' : ''}`}
    >
      <motion.button
        type="button"
        onClick={onSelect}
        tabIndex={isBehind ? -1 : 0}
        aria-hidden={isBehind}
        aria-label={`Read wish from ${name}`}
        title={`Wish from ${name}`}
        initial={
          prefersReducedMotion
            ? { opacity: 0 }
            : {
                opacity: 0,
                y: isNew ? -36 : -10,
                scale: isNew ? 0.35 : 0.75,
              }
        }
        animate={{
          opacity: isSelected ? 1 : depthOpacity,
          y: 0,
          scale: isSelected ? 1.26 : depthScale,
        }}
        whileHover={
          prefersReducedMotion || isBehind ? undefined : { scale: depthScale * 1.18 }
        }
        whileTap={
          prefersReducedMotion || isBehind ? undefined : { scale: depthScale * 0.92 }
        }
        transition={
          prefersReducedMotion
            ? { duration: 0.01 }
            : { type: 'spring', stiffness: 320, damping: 20 }
        }
        className="group flex h-11 w-11 items-center justify-center rounded-full focus:outline-none focus:ring-2 focus:ring-gold-300"
      >
        <span
          className="pointer-events-none flex items-center justify-center rounded-full transition-shadow"
          style={{
            boxShadow: isSelected
              ? `0 0 18px ${palette.glow}, 0 0 0 2px #ffd97d`
              : undefined,
          }}
        >
          <OrnamentGraphic color={color} shape={shape} size={28} />
        </span>
      </motion.button>
    </div>
  );
};
