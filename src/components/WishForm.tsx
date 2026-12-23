import React, { useEffect, useState } from 'react';
import { Sparkles, Check, AlertCircle, Clock } from 'lucide-react';
import {
  MAX_NAME_LENGTH,
  MAX_WISH_LENGTH,
  POST_COOLDOWN_SECONDS,
} from '../config/villageConfig';
import {
  getLocalCooldownRemainingSeconds,
  postWish,
} from '../services/wishesService';
import { OrnamentColor, OrnamentShape, Wish } from '../types/village';
import { validateWishInput } from '../utils/moderation';
import {
  ORNAMENT_COLORS,
  ORNAMENT_SHAPES,
  OrnamentGraphic,
} from './Ornament';

interface WishFormProps {
  onSuccess: (wish: Wish) => void;
  onCancel?: () => void;
}

const COLOR_KEYS = Object.keys(ORNAMENT_COLORS) as OrnamentColor[];
const SHAPE_KEYS = Object.keys(ORNAMENT_SHAPES) as OrnamentShape[];

export const WishForm: React.FC<WishFormProps> = ({ onSuccess, onCancel }) => {
  const [name, setName] = useState('');
  const [wish, setWish] = useState('');
  const [color, setColor] = useState<OrnamentColor>('gold');
  const [shape, setShape] = useState<OrnamentShape>('bauble');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [cooldown, setCooldown] = useState(() =>
    getLocalCooldownRemainingSeconds()
  );

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown(getLocalCooldownRemainingSeconds());
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const validation = validateWishInput(name, wish);
    if (!validation.valid) {
      setError(validation.error || 'Please check your wish details.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await postWish({
        name: validation.cleanName,
        wish: validation.cleanWish,
        color,
        shape,
      });
      setCooldown(POST_COOLDOWN_SECONDS);
      onSuccess(created);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Could not hang your wish right now. Please try again.';
      setError(message);
      setCooldown(getLocalCooldownRemainingSeconds());
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {/* Ornament Live Preview */}
      <div className="flex items-center gap-4 rounded-xl border border-gold-400/20 bg-navy-800/60 p-3.5">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-pine-800/80 ring-1 ring-gold-400/30">
          <OrnamentGraphic color={color} shape={shape} size={40} />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-gold-300">
            Ornament Preview
          </p>
          <p className="truncate text-sm font-medium text-snow-50">
            {name.trim() || 'Your Name'} — {ORNAMENT_COLORS[color].label}{' '}
            {ORNAMENT_SHAPES[shape].label}
          </p>
        </div>
      </div>

      {/* Name Input */}
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label
            htmlFor="wish-name"
            className="text-sm font-semibold text-gold-100"
          >
            Your Name
          </label>
          <span className="text-xs text-snow-200/70">
            {name.length}/{MAX_NAME_LENGTH}
          </span>
        </div>
        <input
          id="wish-name"
          type="text"
          value={name}
          maxLength={MAX_NAME_LENGTH}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Maya or Uncle Leo"
          required
          className="min-h-[44px] w-full rounded-xl border border-gold-400/25 bg-navy-900/90 px-4 py-2.5 text-sm text-snow-50 placeholder:text-snow-200/40 focus:border-gold-300 focus:outline-none focus:ring-2 focus:ring-gold-300/40"
        />
      </div>

      {/* Wish Input */}
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label
            htmlFor="wish-text"
            className="text-sm font-semibold text-gold-100"
          >
            Your Christmas Wish
          </label>
          <span className="text-xs text-snow-200/70">
            {wish.length}/{MAX_WISH_LENGTH}
          </span>
        </div>
        <textarea
          id="wish-text"
          rows={3}
          value={wish}
          maxLength={MAX_WISH_LENGTH}
          onChange={(e) => setWish(e.target.value)}
          placeholder="Share a warm wish, gratitude, or holiday hope..."
          required
          className="w-full resize-none rounded-xl border border-gold-400/25 bg-navy-900/90 px-4 py-2.5 text-sm text-snow-50 placeholder:text-snow-200/40 focus:border-gold-300 focus:outline-none focus:ring-2 focus:ring-gold-300/40"
        />
      </div>

      {/* Color Picker */}
      <div>
        <span className="mb-2 block text-sm font-semibold text-gold-100">
          Ornament Colour
        </span>
        <div className="flex flex-wrap gap-2.5">
          {COLOR_KEYS.map((key) => {
            const opt = ORNAMENT_COLORS[key];
            const selected = color === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setColor(key)}
                aria-label={`Select ${opt.label} color`}
                aria-pressed={selected}
                className={`flex h-11 min-w-[44px] items-center gap-2 rounded-xl border px-3 transition focus:outline-none focus:ring-2 focus:ring-gold-300 ${
                  selected
                    ? 'border-gold-300 bg-navy-700/90 text-white shadow-glow'
                    : 'border-gold-400/20 bg-navy-900/70 text-snow-200 hover:border-gold-400/50'
                }`}
              >
                <span
                  className="flex h-5 w-5 items-center justify-center rounded-full border border-white/40"
                  style={{ backgroundColor: opt.fill }}
                >
                  {selected && <Check className="h-3.5 w-3.5 text-navy-950" />}
                </span>
                <span className="text-xs font-medium">{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Shape Picker */}
      <div>
        <span className="mb-2 block text-sm font-semibold text-gold-100">
          Ornament Shape
        </span>
        <div className="grid grid-cols-5 gap-2">
          {SHAPE_KEYS.map((key) => {
            const selected = shape === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setShape(key)}
                aria-label={`Select ${ORNAMENT_SHAPES[key].label} shape`}
                aria-pressed={selected}
                className={`flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-xl border p-1.5 transition focus:outline-none focus:ring-2 focus:ring-gold-300 ${
                  selected
                    ? 'border-gold-300 bg-navy-700/90 text-gold-200 shadow-glow'
                    : 'border-gold-400/20 bg-navy-900/70 text-snow-200/80 hover:border-gold-400/50'
                }`}
              >
                <OrnamentGraphic color={color} shape={key} size={26} />
                <span className="text-[11px] font-medium">
                  {ORNAMENT_SHAPES[key].label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-crimson-400/50 bg-crimson-700/30 p-3 text-sm text-snow-50"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-crimson-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row sm:justify-end">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] rounded-xl border border-gold-400/25 bg-navy-800/80 px-4 py-2.5 text-sm font-semibold text-snow-100 transition hover:bg-navy-700 focus:outline-none focus:ring-2 focus:ring-gold-300"
          >
            Cancel
          </button>
        )}

        <button
          type="submit"
          disabled={submitting || cooldown > 0}
          className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-crimson-500 to-crimson-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg transition hover:from-crimson-400 hover:to-crimson-500 focus:outline-none focus:ring-2 focus:ring-gold-300 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {cooldown > 0 ? (
            <>
              <Clock className="h-4 w-4" />
              <span>Wait {cooldown}s to post again</span>
            </>
          ) : submitting ? (
            <span>Hanging ornament...</span>
          ) : (
            <>
              <Sparkles className="h-4 w-4 text-gold-200" />
              <span>Hang Wish on the Tree</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};
