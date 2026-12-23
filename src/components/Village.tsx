import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Clock3,
  Gamepad2,
  MailOpen,
  ShieldCheck,
  Snowflake,
  Sparkles,
} from 'lucide-react';
import { AUDIENCE_INFO, VILLAGE_TITLE } from '../config/villageConfig';
import { ActiveModal, Wish } from '../types/village';
import { House } from './House';
import { MusicToggle } from './MusicToggle';
import { SantaSurprise } from './SantaSurprise';
import { WishTree } from './WishTree';

interface VillageProps {
  wishes: Wish[];
  totalCount: number;
  isAdmin: boolean;
  latestPostedId: string | null;
  onOpenModal: (modal: ActiveModal) => void;
  onShareTree: () => void;
  onDeleteWish: (wishId: string) => Promise<void>;
}

export const Village: React.FC<VillageProps> = ({
  wishes,
  totalCount,
  isAdmin,
  latestPostedId,
  onOpenModal,
  onShareTree,
  onDeleteWish,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [santaRunKey, setSantaRunKey] = useState(0);
  const [showSantaShow, setShowSantaShow] = useState(false);

  // Deterministic twinkling stars across the night sky
  const stars = useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => ({
        id: i,
        left: `${((i * 37 + 11) % 96) + 2}%`,
        top: `${((i * 23 + 7) % 44) + 3}%`,
        size: (i % 3) + 1.5,
        delay: `${(i % 7) * 0.45}s`,
      })),
    []
  );

  const handleSantaTap = () => {
    setSantaRunKey((k) => k + 1);
    setShowSantaShow(true);
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-navy-950 via-navy-900 to-navy-800">
      {/* Starry Sky Layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[60vh] overflow-hidden"
      >
        {stars.map((s) => (
          <span
            key={s.id}
            style={{
              left: s.left,
              top: s.top,
              width: `${s.size}px`,
              height: `${s.size}px`,
              animationDelay: s.delay,
            }}
            className={`absolute rounded-full bg-gold-100 ${
              prefersReducedMotion ? 'opacity-70' : 'animate-twinkle'
            }`}
          />
        ))}

        {/* Glowing Moon */}
        <div className="absolute right-6 top-16 h-16 w-16 rounded-full bg-gradient-to-br from-gold-100 to-gold-300 opacity-90 shadow-[0_0_50px_rgba(255,217,125,0.55)] sm:right-14 sm:top-20 sm:h-20 sm:w-20" />
      </div>

      {/* Top Navigation / Controls */}
      <header className="relative z-30 mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 pt-4 sm:px-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-gold-400/25 bg-navy-900/80 px-3.5 py-1.5 text-xs font-semibold text-gold-200 backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5 text-gold-300" />
          <span>{AUDIENCE_INFO.label}</span>
        </div>

        <div className="flex items-center gap-2">
          <MusicToggle />
          <button
            type="button"
            onClick={() => onOpenModal('admin')}
            aria-label={isAdmin ? 'Admin panel (signed in)' : 'Admin sign in'}
            className={`flex min-h-[44px] items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-gold-300 ${
              isAdmin
                ? 'border-pine-400 bg-pine-700/80 text-gold-100'
                : 'border-gold-400/25 bg-navy-900/80 text-snow-200 hover:border-gold-400/50 hover:text-white'
            }`}
          >
            <ShieldCheck className="h-4 w-4 text-gold-300" />
            <span className="hidden sm:inline">
              {isAdmin ? 'Admin' : 'Host'}
            </span>
          </button>
        </div>
      </header>

      {/* Main Village Content */}
      <main className="relative z-30 mx-auto max-w-6xl px-4 pb-20 pt-4 sm:px-6">
        {/* Hero Title + Interactive Santa */}
        <div className="relative mx-auto max-w-2xl text-center">
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-gold-100 drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)] sm:text-5xl">
            {VILLAGE_TITLE}
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-snow-200/90 sm:text-base">
            {AUDIENCE_INFO.subtitle}
          </p>

          {/* Clickable Flying Santa Surprise */}
          <div className="mt-4 flex flex-col items-center">
            <motion.button
              type="button"
              onClick={handleSantaTap}
              aria-label="Tap Santa for a holiday surprise"
              animate={
                prefersReducedMotion
                  ? undefined
                  : { y: [0, -6, 0], rotate: [0, 1.5, -1.5, 0] }
              }
              transition={
                prefersReducedMotion
                  ? undefined
                  : { duration: 4.5, repeat: Infinity, ease: 'easeInOut' }
              }
              whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
              className="group inline-flex min-h-[48px] items-center gap-2.5 rounded-full border border-crimson-400/45 bg-gradient-to-r from-crimson-700/75 via-navy-800/90 to-crimson-700/75 px-4 py-2 text-xs font-bold text-gold-100 shadow-glow transition hover:border-gold-300 focus:outline-none focus:ring-2 focus:ring-gold-300"
            >
              {/* Crisp Santa Icon SVG */}
              <svg
                width="30"
                height="30"
                viewBox="0 0 36 36"
                fill="none"
                aria-hidden="true"
                className="shrink-0"
              >
                <circle cx="18" cy="20" r="9" fill="#ffd8be" />
                {/* Beard */}
                <path
                  d="M9 21 C9 29, 27 29, 27 21 C24 23, 21 22, 18 23 C15 22, 12 23, 9 21 Z"
                  fill="#ffffff"
                />
                {/* Hat */}
                <path d="M8 17 L18 5 L28 17 Z" fill="#d62839" />
                <rect x="7" y="15.5" width="22" height="4" rx="2" fill="#ffffff" />
                <circle cx="18" cy="5" r="2.6" fill="#ffffff" />
                {/* Eyes & Nose */}
                <circle cx="14.5" cy="19.5" r="1.2" fill="#081024" />
                <circle cx="21.5" cy="19.5" r="1.2" fill="#081024" />
                <circle cx="18" cy="21" r="1.6" fill="#ef5350" />
              </svg>
              <span>
                {santaRunKey === 0
                  ? 'Tap Santa for a Surprise!'
                  : 'Ho Ho Ho! Fly Santa Again'}
              </span>
            </motion.button>
          </div>
        </div>

        {/* Desktop 3-Column Village Layout / Mobile Stacked Village */}
        <div className="mt-6 grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          {/* Left Pair of Houses (Desktop) */}
          <div className="order-2 grid grid-cols-2 gap-3.5 lg:order-1 lg:col-span-3 lg:grid-cols-1 lg:gap-5">
            <House
              title="Christmas Countdown"
              subtitle="Days until Dec 25"
              badge="Clock Tower"
              accent="gold"
              icon={<Clock3 className="h-3.5 w-3.5" />}
              onClick={() => onOpenModal('countdown')}
            />
            <House
              title="Magic Snow Globe"
              subtitle="Shake for fortunes & trivia"
              badge="Wonder Cabin"
              accent="pine"
              icon={<Snowflake className="h-3.5 w-3.5" />}
              onClick={() => onOpenModal('wonder')}
            />
          </div>

          {/* Centerpiece Wish Tree */}
          <div className="order-1 lg:order-2 lg:col-span-6">
            <WishTree
              wishes={wishes}
              totalCount={totalCount}
              isAdmin={isAdmin}
              latestPostedId={latestPostedId}
              onOpenWishForm={() => onOpenModal('wish-form')}
              onOpenAllWishes={() => onOpenModal('all-wishes')}
              onShareTree={onShareTree}
              onDeleteWish={onDeleteWish}
            />
          </div>

          {/* Right Pair of Houses (Desktop) */}
          <div className="order-3 grid grid-cols-2 gap-3.5 lg:order-3 lg:col-span-3 lg:grid-cols-1 lg:gap-5">
            <House
              title="Catch the Gifts"
              subtitle="Play the mini-game"
              badge="Toy Workshop"
              accent="red"
              icon={<Gamepad2 className="h-3.5 w-3.5" />}
              onClick={() => onOpenModal('game')}
            />
            <House
              title="Card Maker"
              subtitle="Create & share a card"
              badge="Post Office"
              accent="ice"
              icon={<MailOpen className="h-3.5 w-3.5" />}
              onClick={() => onOpenModal('card')}
            />
          </div>
        </div>
      </main>

      {/* Snowy Horizon Hills */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-10 h-28 overflow-hidden"
      >
        <svg
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <path
            d="M0 95 Q360 25 720 85 T1440 70 L1440 160 L0 160 Z"
            fill="#0d1838"
          />
          <path
            d="M0 120 Q320 65 700 118 T1440 96 L1440 160 L0 160 Z"
            fill="rgba(238, 244, 252, 0.14)"
          />
        </svg>
      </div>

      <SantaSurprise
        isOpen={showSantaShow}
        runKey={santaRunKey}
        onReplay={() => setSantaRunKey((k) => k + 1)}
        onClose={() => setShowSantaShow(false)}
      />
    </div>
  );
};
