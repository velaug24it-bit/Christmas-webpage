import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  ExternalLink,
  Info,
  Link2,
  Loader2,
  Share2,
  Sparkles,
} from 'lucide-react';
import { AUDIENCE_INFO } from '../config/villageConfig';
import { saveShareableCard } from '../services/cardsService';
import { GreetingCardData } from '../types/village';
import { containsOffensiveLanguage, containsUrlOrSpam } from '../utils/moderation';

const THEMES: Record<
  GreetingCardData['theme'],
  { label: string; bg: string; border: string; accent: string }
> = {
  starlight: {
    label: 'Starlight Navy',
    bg: 'from-navy-900 via-navy-800 to-navy-950',
    border: 'border-gold-300/60',
    accent: 'text-gold-200',
  },
  crimson: {
    label: 'Velvet Crimson',
    bg: 'from-crimson-700 via-crimson-600 to-navy-950',
    border: 'border-gold-300/70',
    accent: 'text-gold-100',
  },
  pine: {
    label: 'Winter Pine',
    bg: 'from-pine-700 via-pine-600 to-navy-950',
    border: 'border-gold-300/60',
    accent: 'text-gold-200',
  },
};

const STAMPS: Record<GreetingCardData['stamp'], { label: string; emoji: string }> = {
  tree: { label: 'Pine Tree', emoji: '🎄' },
  santa: { label: 'Santa', emoji: '🎅' },
  star: { label: 'Gold Star', emoji: '🌟' },
  gift: { label: 'Gift Box', emoji: '🎁' },
};

interface CardMakerProps {
  initialCard?: GreetingCardData | null;
  sharedError?: string | null;
  onClearShared?: () => void;
}

export const CardMaker: React.FC<CardMakerProps> = ({
  initialCard,
  sharedError,
  onClearShared,
}) => {
  const [viewingShared, setViewingShared] = useState(Boolean(initialCard));
  const [to, setTo] = useState(initialCard?.to ?? '');
  const [from, setFrom] = useState(initialCard?.from ?? '');
  const [message, setMessage] = useState(
    initialCard?.message ??
      'Wishing you a season filled with warm lights, sweet memories, and joy!'
  );
  const [theme, setTheme] = useState<GreetingCardData['theme']>(
    initialCard?.theme ?? 'starlight'
  );
  const [stamp, setStamp] = useState<GreetingCardData['stamp']>(
    initialCard?.stamp ?? 'tree'
  );

  const [createdUrl, setCreatedUrl] = useState<string | null>(null);
  const [storedInDb, setStoredInDb] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (initialCard) {
      setViewingShared(true);
      setTo(initialCard.to);
      setFrom(initialCard.from);
      setMessage(initialCard.message);
      setTheme(initialCard.theme);
      setStamp(initialCard.stamp);
    }
  }, [initialCard]);

  // Clear generated link if card content is edited so user gets a fresh link
  const markDirty = () => {
    if (createdUrl) setCreatedUrl(null);
    if (error) setError(null);
  };

  const ensureGeneratedLink = async (): Promise<string | null> => {
    if (createdUrl) return createdUrl;
    setError(null);

    const cleanTo = to.trim() || 'Dear Friend';
    const cleanFrom = from.trim() || 'Warm Wishes';
    const cleanMsg = message.trim();

    if (!cleanMsg) {
      setError('Please write a message for your Christmas card.');
      return null;
    }
    if (
      containsOffensiveLanguage(cleanTo) ||
      containsOffensiveLanguage(cleanFrom) ||
      containsOffensiveLanguage(cleanMsg)
    ) {
      setError('Please keep card names and messages family-friendly.');
      return null;
    }
    if (
      containsUrlOrSpam(cleanTo) ||
      containsUrlOrSpam(cleanFrom) ||
      containsUrlOrSpam(cleanMsg)
    ) {
      setError('Links are not allowed inside the card message.');
      return null;
    }

    setSaving(true);
    try {
      const res = await saveShareableCard({
        to: cleanTo,
        from: cleanFrom,
        message: cleanMsg,
        theme,
        stamp,
      });
      setCreatedUrl(res.url);
      setStoredInDb(res.storedInDb);
      return res.url;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not create card link. Please try again.'
      );
      return null;
    } finally {
      setSaving(false);
    }
  };

  const handleCopy = async () => {
    const url = await ensureGeneratedLink();
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // Link is still visible in the input box for manual copy
    }
  };

  const handleNativeShare = async () => {
    const url = await ensureGeneratedLink();
    if (!url) return;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'A Christmas Card for You',
          text: `${from.trim() || 'Someone'} sent you a festive Christmas card!`,
          url,
        });
        return;
      } catch {
        // User cancelled or native share unsupported -> fallback to copy
      }
    }
    await handleCopy();
  };

  const activeTheme = THEMES[theme];
  const activeStamp = STAMPS[stamp];
  const isLocalhostUrl =
    createdUrl !== null &&
    /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(createdUrl);

  if (sharedError && !initialCard) {
    return (
      <div className="space-y-4 text-center">
        <div className="flex items-start gap-2.5 rounded-2xl border border-crimson-400/50 bg-crimson-700/30 p-4 text-left text-sm text-snow-50">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-crimson-400" />
          <div>
            <p className="font-bold text-gold-100">Could not open this card</p>
            <p className="mt-1 text-xs leading-relaxed text-snow-200/90">
              {sharedError}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            onClearShared?.();
            setViewingShared(false);
          }}
          className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-crimson-500 to-crimson-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg transition hover:from-crimson-400 hover:to-crimson-500 focus:outline-none focus:ring-2 focus:ring-gold-300"
        >
          <Sparkles className="h-4 w-4 text-gold-200" />
          <span>Create a New Card Instead</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {viewingShared && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-gold-300/35 bg-navy-800/80 px-3.5 py-2 text-xs text-gold-100">
          <span>
            Sent by <strong className="text-gold-300">{from.trim() || 'Someone Special'}</strong>
          </span>
          <span className="text-snow-200/75">
            For <strong className="text-snow-50">{to.trim() || 'You'}</strong>
          </span>
        </div>
      )}

      {/* Live Card Preview */}
      <div
        className={`relative overflow-hidden rounded-2xl border ${activeTheme.border} bg-gradient-to-br ${activeTheme.bg} p-5 shadow-xl`}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold-300">
              Season’s Greetings
            </p>
            <h3 className={`mt-1 font-display text-xl font-bold ${activeTheme.accent}`}>
              Dear {to.trim() || 'Friend'},
            </h3>
          </div>
          <span
            className="flex h-12 w-12 items-center justify-center rounded-2xl border border-gold-300/35 bg-navy-950/35 text-2xl"
            aria-hidden="true"
          >
            {activeStamp.emoji}
          </span>
        </div>

        <p className="mt-4 min-h-[56px] whitespace-pre-line break-words text-sm leading-relaxed text-snow-50 sm:text-base">
          {message.trim() || 'Write your holiday message below...'}
        </p>

        <div className="mt-5 flex items-end justify-between border-t border-gold-300/20 pt-3">
          <span className="text-[11px] text-snow-200/75">
            {AUDIENCE_INFO.label}
          </span>
          <span className="font-display text-sm font-bold italic text-gold-200">
            From: {from.trim() || 'With Love'}
          </span>
        </div>
      </div>

      {viewingShared ? (
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={() => {
              onClearShared?.();
              setViewingShared(false);
              setCreatedUrl(null);
              setTo('');
              setFrom('');
              setMessage(
                'Wishing you peace, warmth, and bright moments this Christmas!'
              );
              const url = new URL(window.location.href);
              url.searchParams.delete('card');
              url.searchParams.delete('c');
              window.history.replaceState({}, '', url.toString());
            }}
            className="flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-crimson-500 to-crimson-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg transition hover:from-crimson-400 hover:to-crimson-500 focus:outline-none focus:ring-2 focus:ring-gold-300"
          >
            <Sparkles className="h-4 w-4 text-gold-200" />
            <span>Create Your Own Card</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="card-to"
                className="mb-1 block text-xs font-semibold text-gold-100"
              >
                To
              </label>
              <input
                id="card-to"
                type="text"
                maxLength={30}
                value={to}
                onChange={(e) => {
                  setTo(e.target.value);
                  markDirty();
                }}
                placeholder="Recipient name"
                className="min-h-[44px] w-full rounded-xl border border-gold-400/25 bg-navy-900/90 px-3.5 py-2 text-sm text-snow-50 placeholder:text-snow-200/40 focus:border-gold-300 focus:outline-none focus:ring-2 focus:ring-gold-300/40"
              />
            </div>

            <div>
              <label
                htmlFor="card-from"
                className="mb-1 block text-xs font-semibold text-gold-100"
              >
                From
              </label>
              <input
                id="card-from"
                type="text"
                maxLength={30}
                value={from}
                onChange={(e) => {
                  setFrom(e.target.value);
                  markDirty();
                }}
                placeholder="Your name"
                className="min-h-[44px] w-full rounded-xl border border-gold-400/25 bg-navy-900/90 px-3.5 py-2 text-sm text-snow-50 placeholder:text-snow-200/40 focus:border-gold-300 focus:outline-none focus:ring-2 focus:ring-gold-300/40"
              />
            </div>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label
                htmlFor="card-message"
                className="text-xs font-semibold text-gold-100"
              >
                Card Message
              </label>
              <span className="text-xs text-snow-200/65">
                {message.length}/200
              </span>
            </div>
            <textarea
              id="card-message"
              rows={3}
              maxLength={200}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                markDirty();
              }}
              className="w-full resize-none rounded-xl border border-gold-400/25 bg-navy-900/90 px-3.5 py-2 text-sm text-snow-50 placeholder:text-snow-200/40 focus:border-gold-300 focus:outline-none focus:ring-2 focus:ring-gold-300/40"
            />
          </div>

          {/* Theme & Stamp */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <span className="mb-1.5 block text-xs font-semibold text-gold-100">
                Card Style
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(THEMES) as GreetingCardData['theme'][]).map(
                  (key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setTheme(key);
                        markDirty();
                      }}
                      aria-pressed={theme === key}
                      className={`min-h-[40px] rounded-lg border px-2.5 text-xs font-semibold transition ${
                        theme === key
                          ? 'border-gold-300 bg-navy-700 text-gold-200'
                          : 'border-gold-400/20 bg-navy-900/70 text-snow-200'
                      }`}
                    >
                      {THEMES[key].label}
                    </button>
                  )
                )}
              </div>
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-semibold text-gold-100">
                Festive Stamp
              </span>
              <div className="flex gap-1.5">
                {(Object.keys(STAMPS) as GreetingCardData['stamp'][]).map(
                  (key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setStamp(key);
                        markDirty();
                      }}
                      aria-label={STAMPS[key].label}
                      aria-pressed={stamp === key}
                      className={`flex h-10 w-11 items-center justify-center rounded-lg border text-lg transition ${
                        stamp === key
                          ? 'border-gold-300 bg-navy-700 shadow-glow'
                          : 'border-gold-400/20 bg-navy-900/70'
                      }`}
                    >
                      {STAMPS[key].emoji}
                    </button>
                  )
                )}
              </div>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-crimson-400/50 bg-crimson-700/30 p-3 text-xs text-snow-50"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-crimson-400" />
              <span>{error}</span>
            </div>
          )}

          {/* Share / Generate Actions */}
          <div className="flex flex-col gap-2.5 pt-1 sm:flex-row">
            <button
              type="button"
              disabled={saving}
              onClick={handleNativeShare}
              className="flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-gold-500 to-gold-400 px-4 py-2.5 text-sm font-bold text-navy-950 shadow-lg transition hover:from-gold-400 hover:to-gold-300 focus:outline-none focus:ring-2 focus:ring-gold-200 disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Share2 className="h-4 w-4" />
              )}
              <span>{createdUrl ? 'Share Card Link' : 'Create & Share Link'}</span>
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={handleCopy}
              className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-gold-400/30 bg-navy-800 px-4 py-2.5 text-sm font-semibold text-gold-100 transition hover:bg-navy-700 focus:outline-none focus:ring-2 focus:ring-gold-300 disabled:opacity-60"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-pine-400" />
                  <span>Link Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-gold-300" />
                  <span>Copy Link</span>
                </>
              )}
            </button>
          </div>

          {/* Visible Generated Link Box */}
          {createdUrl && (
            <div className="space-y-2.5 rounded-2xl border border-gold-300/40 bg-navy-900/90 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-200">
                  <Link2 className="h-3.5 w-3.5 text-gold-300" />
                  {storedInDb
                    ? 'Short Card Link Saved to Database'
                    : 'Shareable Card Link Ready'}
                </span>
                <a
                  href={createdUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-gold-300 underline-offset-2 hover:underline"
                >
                  <span>Open Card</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>

              <input
                type="text"
                readOnly
                value={createdUrl}
                onFocus={(e) => e.currentTarget.select()}
                aria-label="Shareable Christmas card URL"
                className="w-full rounded-xl border border-gold-400/20 bg-navy-950/90 px-3 py-2 font-mono text-xs text-snow-100 focus:border-gold-300 focus:outline-none"
              />

              {isLocalhostUrl && (
                <div className="flex items-start gap-2 rounded-xl border border-gold-400/25 bg-gold-400/10 p-2.5 text-[11px] leading-relaxed text-gold-100">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-300" />
                  <span>
                    You are previewing on <code>localhost</code>. Apps like WhatsApp only turn public <code>https://</code> URLs into clickable links (and others can’t reach <code>localhost</code> on your PC). Deploy the app (or set <code>VITE_PUBLIC_APP_URL</code>), or click <strong>Open Card</strong> above to test it here!
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CardMaker;
