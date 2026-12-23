import React, { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Check,
  CheckCircle2,
  Copy,
  HelpCircle,
  RotateCcw,
  Snowflake,
  Sparkles,
  XCircle,
} from 'lucide-react';

interface FestiveFortune {
  title: string;
  fortune: string;
  challenge: string;
}

const FORTUNES: FestiveFortune[] = [
  {
    title: 'The Golden Starlight',
    fortune: 'An unexpected warm message from someone you appreciate will brighten your week.',
    challenge: 'Send a quick "thinking of you" note to one friend today.',
  },
  {
    title: 'Cinnamon & Hearthfire',
    fortune: 'A cozy pause is on its way—slow down and savor the small moments this season.',
    challenge: 'Make a warm drink and enjoy five screen-free minutes.',
  },
  {
    title: 'The Reindeer Express',
    fortune: 'A wish you’ve been quietly carrying is closer to blooming than you think.',
    challenge: 'Hang an encouraging wish for others on our Wish Tree.',
  },
  {
    title: 'Evergreen Joy',
    fortune: 'Laughter around good food and favorite stories awaits you very soon.',
    challenge: 'Share your favorite December memory with someone nearby.',
  },
  {
    title: 'Silver Bells',
    fortune: 'Your kindness this year has rippled farther than you ever realized.',
    challenge: 'Leave a thoughtful compliment for a teammate, classmate, or relative.',
  },
  {
    title: 'Northern Lights',
    fortune: 'A bright creative spark will light up your plans for the new year ahead.',
    challenge: 'Create a custom Christmas Card and send it to surprise someone.',
  },
  {
    title: 'Peppermint Twist',
    fortune: 'Playfulness brings good luck tonight—don’t take the small stuff too seriously.',
    challenge: 'Try to beat your personal best in the Catch the Gifts game!',
  },
  {
    title: 'Lantern Glow',
    fortune: 'Peace and clarity will guide an important decision coming your way.',
    challenge: 'Write down three things you are grateful for from this year.',
  },
];

interface TriviaQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  fact: string;
}

const TRIVIA_QUESTIONS: TriviaQuestion[] = [
  {
    question: 'Which plant is famously known as the "Christmas Star" for its bright red leaves?',
    options: ['Holly', 'Poinsettia', 'Mistletoe', 'Cedar'],
    correctIndex: 1,
    fact: 'Poinsettias are native to Mexico and get their star-like shape from colorful bracts.',
  },
  {
    question: 'In the song "The Twelve Days of Christmas," how many total gifts are given across all 12 days?',
    options: ['78', '144', '364', '120'],
    correctIndex: 2,
    fact: 'Counting every repeated verse adds up to 364 gifts—almost one for every day of the year!',
  },
  {
    question: 'Which country started the tradition of decorating evergreen Christmas trees indoors?',
    options: ['Germany', 'Norway', 'France', 'Austria'],
    correctIndex: 0,
    fact: 'Renaissance-era guilds and families in 16th-century Germany popularized decorated indoor fir trees.',
  },
  {
    question: 'What were the very first candy canes shaped like before the hook was added?',
    options: ['Stars', 'Straight white sugar sticks', 'Bells', 'Ribbons'],
    correctIndex: 1,
    fact: 'Early 17th-century candy sticks were plain white before red stripes and the shepherd’s hook appeared.',
  },
  {
    question: 'Which reindeer is NOT mentioned in the classic poem "A Visit from St. Nicholas"?',
    options: ['Comet', 'Vixen', 'Rudolph', 'Blitzen'],
    correctIndex: 2,
    fact: 'Rudolph joined Santa’s team later in 1939 in a storybook written by Robert L. May!',
  },
];

export const MagicSnowGlobe: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [tab, setTab] = useState<'globe' | 'trivia'>('globe');

  // Snow Globe State
  const [shakeCount, setShakeCount] = useState(0);
  const [isSwirling, setIsSwirling] = useState(false);
  const [fortuneIndex, setFortuneIndex] = useState<number>(() =>
    Math.floor(Math.random() * FORTUNES.length)
  );
  const [copiedFortune, setCopiedFortune] = useState(false);

  // Trivia State
  const [qIndex, setQIndex] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [triviaScore, setTriviaScore] = useState(0);
  const [triviaDone, setTriviaDone] = useState(false);

  const globeFlakes = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => ({
        id: i,
        cx: 44 + ((i * 29) % 132),
        cy: 38 + ((i * 19) % 108),
        r: (i % 3) + 1.2,
        gold: i % 5 === 0,
        dx: ((i % 2 === 0 ? 1 : -1) * (10 + (i % 14))),
        dy: -16 - (i % 18),
      })),
    []
  );

  const handleShake = () => {
    setShakeCount((c) => c + 1);
    setFortuneIndex((prev) => {
      let next = Math.floor(Math.random() * FORTUNES.length);
      if (next === prev) next = (prev + 1) % FORTUNES.length;
      return next;
    });
    if (!prefersReducedMotion) {
      setIsSwirling(true);
      window.setTimeout(() => setIsSwirling(false), 1200);
    }
  };

  const activeFortune = FORTUNES[fortuneIndex];

  const handleCopyFortune = async () => {
    const text = `❄️ ${activeFortune.title}: "${activeFortune.fortune}" — Challenge: ${activeFortune.challenge}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedFortune(true);
      window.setTimeout(() => setCopiedFortune(false), 2000);
    } catch {
      // ignore
    }
  };

  const currentQuestion = TRIVIA_QUESTIONS[qIndex];

  const handleSelectOption = (idx: number) => {
    if (selectedOpt !== null) return;
    setSelectedOpt(idx);
    if (idx === currentQuestion.correctIndex) {
      setTriviaScore((s) => s + 1);
    }
  };

  const handleNextQuestion = () => {
    if (qIndex + 1 >= TRIVIA_QUESTIONS.length) {
      setTriviaDone(true);
    } else {
      setQIndex((i) => i + 1);
      setSelectedOpt(null);
    }
  };

  const resetTrivia = () => {
    setQIndex(0);
    setSelectedOpt(null);
    setTriviaScore(0);
    setTriviaDone(false);
  };

  return (
    <div className="space-y-4">
      {/* Mode Switcher */}
      <div
        role="tablist"
        aria-label="Wonder Cabin activities"
        className="grid grid-cols-2 gap-2 rounded-2xl border border-gold-400/20 bg-navy-900/75 p-1.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'globe'}
          onClick={() => setTab('globe')}
          className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-3 text-xs font-bold transition sm:text-sm ${
            tab === 'globe'
              ? 'bg-gradient-to-r from-pine-600 to-pine-500 text-gold-100 shadow-glow'
              : 'text-snow-200/80 hover:text-white'
          }`}
        >
          <Snowflake className="h-4 w-4 text-gold-300" />
          <span>Snow Globe</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === 'trivia'}
          onClick={() => setTab('trivia')}
          className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-3 text-xs font-bold transition sm:text-sm ${
            tab === 'trivia'
              ? 'bg-gradient-to-r from-crimson-600 to-crimson-500 text-gold-100 shadow-glow'
              : 'text-snow-200/80 hover:text-white'
          }`}
        >
          <HelpCircle className="h-4 w-4 text-gold-200" />
          <span>Festive Trivia</span>
        </button>
      </div>

      {tab === 'globe' ? (
        <div className="space-y-4">
          {/* Interactive Glass Snow Globe */}
          <div className="flex flex-col items-center">
            <motion.button
              type="button"
              onClick={handleShake}
              aria-label="Shake the magic snow globe for a holiday fortune"
              animate={
                isSwirling && !prefersReducedMotion
                  ? {
                      rotate: [0, -7, 7, -5, 5, 0],
                      scale: [1, 1.04, 1],
                    }
                  : { rotate: 0, scale: 1 }
              }
              transition={{ duration: 0.65 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
              className="group relative cursor-pointer rounded-full focus:outline-none focus:ring-2 focus:ring-gold-300"
            >
              <svg
                viewBox="0 0 220 226"
                className="h-52 w-52 drop-shadow-[0_14px_26px_rgba(0,0,0,0.65)] sm:h-56 sm:w-56"
                aria-hidden="true"
              >
                <defs>
                  <radialGradient id="globeSky" cx="40%" cy="30%" r="70%">
                    <stop offset="0%" stopColor="#1e3a78" />
                    <stop offset="65%" stopColor="#0c193b" />
                    <stop offset="100%" stopColor="#050a18" />
                  </radialGradient>
                  <linearGradient id="globeBase" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#5a181e" />
                    <stop offset="50%" stopColor="#8a1420" />
                    <stop offset="100%" stopColor="#461016" />
                  </linearGradient>
                  <clipPath id="globeClip">
                    <circle cx="110" cy="98" r="82" />
                  </clipPath>
                </defs>

                {/* Outer Glass Glow */}
                <circle
                  cx="110"
                  cy="98"
                  r="86"
                  fill="rgba(244, 196, 83, 0.1)"
                />

                {/* Globe Interior */}
                <g clipPath="url(#globeClip)">
                  <circle cx="110" cy="98" r="82" fill="url(#globeSky)" />

                  {/* Crescent Moon */}
                  <circle cx="148" cy="54" r="11" fill="#ffd97d" opacity="0.9" />
                  <circle cx="153" cy="51" r="9.5" fill="#11224d" />

                  {/* Snow Hill */}
                  <path
                    d="M25 148 Q75 128 110 140 Q150 128 195 148 L195 190 L25 190 Z"
                    fill="#eef4fc"
                  />

                  {/* Miniature Pine Tree */}
                  <path d="M74 142 L90 96 L106 142 Z" fill="#14452f" />
                  <path d="M78 122 L90 86 L102 122 Z" fill="#1d6142" />
                  <circle cx="90" cy="84" r="3" fill="#ffd97d" />

                  {/* Cozy Cabin inside Globe */}
                  <rect x="114" y="114" width="38" height="26" rx="2" fill="#1a2d5a" />
                  <path d="M108 116 L133 96 L158 116 Z" fill="#b21e2b" />
                  <path d="M108 116 L133 96 L158 116 L153 111 L133 93 L113 111 Z" fill="#f8fbff" />
                  <rect x="122" y="122" width="10" height="10" rx="1.5" fill="#ffd97d" />
                  <rect x="137" y="124" width="8" height="16" rx="1" fill="#b88318" />

                  {/* Swirling Snowflakes */}
                  {globeFlakes.map((f) => (
                    <motion.circle
                      key={`${f.id}-${shakeCount}`}
                      cx={f.cx}
                      cy={f.cy}
                      r={f.r}
                      fill={f.gold ? '#ffd97d' : '#f8fbff'}
                      initial={
                        prefersReducedMotion
                          ? { opacity: 0.85 }
                          : {
                              x: 0,
                              y: 0,
                              opacity: isSwirling ? 1 : 0.75,
                            }
                      }
                      animate={
                        prefersReducedMotion
                          ? { opacity: 0.85 }
                          : isSwirling
                            ? {
                                x: [0, f.dx, -f.dx * 0.5, 0],
                                y: [0, f.dy, 24, 0],
                                opacity: [0.4, 1, 0.9, 0.6],
                              }
                            : {
                                y: [0, 8, 0],
                                opacity: [0.45, 0.95, 0.45],
                              }
                      }
                      transition={
                        prefersReducedMotion
                          ? undefined
                          : {
                              duration: isSwirling ? 1.15 : 3 + (f.id % 3),
                              repeat: isSwirling ? 0 : Infinity,
                              ease: 'easeInOut',
                            }
                      }
                    />
                  ))}
                </g>

                {/* Glass Rim & Highlight */}
                <circle
                  cx="110"
                  cy="98"
                  r="82"
                  fill="none"
                  stroke="rgba(255, 232, 163, 0.55)"
                  strokeWidth="2.5"
                />
                <path
                  d="M54 64 A66 66 0 0 1 92 34"
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.45)"
                  strokeWidth="4"
                  strokeLinecap="round"
                />

                {/* Wooden Base & Brass Plaque */}
                <path
                  d="M54 174 Q110 184 166 174 L176 210 Q110 220 44 210 Z"
                  fill="url(#globeBase)"
                  stroke="#f4c453"
                  strokeWidth="1.5"
                />
                <rect
                  x="76"
                  y="186"
                  width="68"
                  height="16"
                  rx="4"
                  fill="#f4c453"
                />
                <text
                  x="110"
                  y="197"
                  textAnchor="middle"
                  fill="#081024"
                  fontSize="8.5"
                  fontWeight="700"
                >
                  WONDER 2026
                </text>
              </svg>
            </motion.button>

            <button
              type="button"
              onClick={handleShake}
              className="mt-1 flex min-h-[44px] items-center gap-2 rounded-full bg-gradient-to-r from-gold-500 to-gold-400 px-5 py-2 text-sm font-bold text-navy-950 shadow-lg transition hover:from-gold-400 hover:to-gold-300 focus:outline-none focus:ring-2 focus:ring-gold-200"
            >
              <Sparkles className="h-4 w-4" />
              <span>Shake the Snow Globe</span>
            </button>
          </div>

          {/* Revealed Fortune Card */}
          <motion.div
            key={fortuneIndex}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 8, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="rounded-2xl border border-gold-300/35 bg-gradient-to-br from-navy-800/95 to-pine-800/45 p-4 shadow-glow"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-gold-300">
                  Holiday Fortune {shakeCount > 0 ? `#${shakeCount}` : ''}
                </p>
                <h3 className="mt-0.5 font-display text-lg font-bold text-gold-100">
                  {activeFortune.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={handleCopyFortune}
                aria-label="Copy fortune"
                className="flex min-h-[38px] items-center gap-1.5 rounded-xl border border-gold-400/25 bg-navy-900/80 px-3 py-1.5 text-xs font-semibold text-gold-100 transition hover:border-gold-300 focus:outline-none focus:ring-2 focus:ring-gold-300"
              >
                {copiedFortune ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-pine-400" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-gold-300" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            <p className="mt-2 text-sm leading-relaxed text-snow-50">
              “{activeFortune.fortune}”
            </p>

            <div className="mt-3 rounded-xl border border-gold-400/20 bg-navy-950/45 px-3.5 py-2.5 text-xs text-gold-100">
              <span className="font-bold text-gold-300">
                Mini Kindness Challenge:
              </span>{' '}
              {activeFortune.challenge}
            </div>
          </motion.div>
        </div>
      ) : triviaDone ? (
        <div className="space-y-4 rounded-2xl border border-gold-300/35 bg-navy-800/80 p-5 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-gold-300">
            Trivia Complete
          </p>
          <h3 className="font-display text-3xl font-extrabold text-gold-100">
            {triviaScore} / {TRIVIA_QUESTIONS.length}
          </h3>
          <p className="text-sm text-snow-100">
            {triviaScore === TRIVIA_QUESTIONS.length
              ? 'Grand North Pole Scholar! You know every holiday secret!'
              : triviaScore >= 3
                ? 'Honorary Head Elf! Great holiday knowledge!'
                : 'Cozy Cocoa Apprentice! Ready for another round?'}
          </p>
          <button
            type="button"
            onClick={resetTrivia}
            className="mx-auto flex min-h-[44px] items-center gap-2 rounded-xl bg-gradient-to-r from-gold-500 to-gold-400 px-5 py-2.5 text-sm font-bold text-navy-950 shadow-lg transition hover:from-gold-400 hover:to-gold-300 focus:outline-none focus:ring-2 focus:ring-gold-200"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Play Trivia Again</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs font-semibold text-gold-300">
            <span>
              Question {qIndex + 1} of {TRIVIA_QUESTIONS.length}
            </span>
            <span>Score: {triviaScore}</span>
          </div>

          <h3 className="font-display text-lg font-bold leading-snug text-snow-50">
            {currentQuestion.question}
          </h3>

          <div className="space-y-2">
            {currentQuestion.options.map((opt, idx) => {
              const isSelected = selectedOpt === idx;
              const isCorrect = idx === currentQuestion.correctIndex;
              const showResult = selectedOpt !== null;

              let btnStyle =
                'border-gold-400/25 bg-navy-900/80 text-snow-100 hover:border-gold-300/60 hover:bg-navy-800';
              if (showResult) {
                if (isCorrect) {
                  btnStyle =
                    'border-pine-400 bg-pine-700/65 text-gold-100';
                } else if (isSelected) {
                  btnStyle =
                    'border-crimson-400 bg-crimson-700/50 text-snow-50';
                } else {
                  btnStyle =
                    'border-gold-400/10 bg-navy-900/50 text-snow-200/55';
                }
              }

              return (
                <button
                  key={opt}
                  type="button"
                  disabled={showResult}
                  onClick={() => handleSelectOption(idx)}
                  className={`flex min-h-[46px] w-full items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-left text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-gold-300 ${btnStyle}`}
                >
                  <span>{opt}</span>
                  {showResult && isCorrect && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-gold-300" />
                  )}
                  {showResult && isSelected && !isCorrect && (
                    <XCircle className="h-4 w-4 shrink-0 text-crimson-400" />
                  )}
                </button>
              );
            })}
          </div>

          {selectedOpt !== null && (
            <div className="space-y-3 rounded-xl border border-gold-400/25 bg-navy-800/75 p-3.5 text-xs leading-relaxed text-snow-100">
              <p>
                <span className="font-bold text-gold-300">Did you know? </span>
                {currentQuestion.fact}
              </p>
              <button
                type="button"
                onClick={handleNextQuestion}
                className="flex min-h-[42px] w-full items-center justify-center rounded-xl bg-gradient-to-r from-crimson-500 to-crimson-600 px-4 py-2 text-sm font-bold text-white transition hover:from-crimson-400 hover:to-crimson-500 focus:outline-none focus:ring-2 focus:ring-gold-300"
              >
                {qIndex + 1 >= TRIVIA_QUESTIONS.length
                  ? 'See My Festive Rank'
                  : 'Next Question'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MagicSnowGlobe;
