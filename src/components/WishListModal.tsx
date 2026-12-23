import React, { useEffect, useState } from 'react';
import { Search, Trash2, Loader2 } from 'lucide-react';
import { fetchWishPage } from '../services/wishesService';
import { Wish } from '../types/village';
import { OrnamentGraphic } from './Ornament';

interface WishListModalProps {
  liveWishes: Wish[];
  totalCount: number;
  isAdmin: boolean;
  onDeleteWish: (wishId: string) => Promise<void>;
}

export const WishListModal: React.FC<WishListModalProps> = ({
  liveWishes,
  totalCount,
  isAdmin,
  onDeleteWish,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [extraWishes, setExtraWishes] = useState<Wish[]>([]);
  const [hasMore, setHasMore] = useState(totalCount > liveWishes.length);
  const [loadingMore, setLoadingMore] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    setHasMore(totalCount > liveWishes.length + extraWishes.length);
  }, [totalCount, liveWishes.length, extraWishes.length]);

  const combinedWishes = React.useMemo(() => {
    const map = new Map<string, Wish>();
    for (const w of liveWishes) map.set(w.id, w);
    for (const w of extraWishes) {
      if (!map.has(w.id)) map.set(w.id, w);
    }
    return Array.from(map.values()).sort((a, b) => b.createdAt - a.createdAt);
  }, [liveWishes, extraWishes]);

  const filtered = React.useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return combinedWishes;
    return combinedWishes.filter(
      (w) =>
        w.name.toLowerCase().includes(q) || w.wish.toLowerCase().includes(q)
    );
  }, [combinedWishes, searchTerm]);

  const handleLoadMore = async () => {
    const last = combinedWishes[combinedWishes.length - 1];
    if (!last || loadingMore) return;
    setLoadingMore(true);
    try {
      const page = await fetchWishPage(50, last.createdAt);
      setExtraWishes((prev) => [...prev, ...page.wishes]);
      setHasMore(page.hasMore);
    } finally {
      setLoadingMore(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await onDeleteWish(id);
      setExtraWishes((prev) => prev.filter((w) => w.id !== id));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-300"
          aria-hidden="true"
        />
        <input
          type="search"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search wishes by name or keyword..."
          aria-label="Search wishes"
          className="min-h-[44px] w-full rounded-xl border border-gold-400/25 bg-navy-900/90 pl-10 pr-4 text-sm text-snow-50 placeholder:text-snow-200/40 focus:border-gold-300 focus:outline-none focus:ring-2 focus:ring-gold-300/40"
        />
      </div>

      <p className="text-xs text-snow-200/75">
        Showing {filtered.length} of {totalCount.toLocaleString()} total wishes
      </p>

      <div className="max-h-[50dvh] space-y-2.5 overflow-y-auto pr-1">
        {filtered.length === 0 ? (
          <p className="rounded-xl border border-gold-400/15 bg-navy-900/60 p-6 text-center text-sm text-snow-200/80">
            No wishes match your search yet.
          </p>
        ) : (
          filtered.map((item) => (
            <article
              key={item.id}
              className="flex items-start gap-3 rounded-xl border border-gold-400/20 bg-navy-900/75 p-3.5"
            >
              <div className="shrink-0 pt-0.5">
                <OrnamentGraphic
                  color={item.color}
                  shape={item.shape}
                  size={30}
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="truncate font-display text-sm font-bold text-gold-200">
                    {item.name}
                  </h3>
                  <span className="shrink-0 text-[11px] text-snow-200/60">
                    {new Date(item.createdAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </div>
                <p className="mt-1 break-words text-sm leading-relaxed text-snow-100">
                  “{item.wish}”
                </p>
              </div>
              {isAdmin && (
                <button
                  type="button"
                  disabled={deletingId === item.id}
                  onClick={() => handleDelete(item.id)}
                  aria-label={`Delete wish by ${item.name}`}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-crimson-400/40 bg-crimson-700/30 text-crimson-400 transition hover:bg-crimson-600 hover:text-white focus:outline-none focus:ring-2 focus:ring-gold-300 disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </article>
          ))
        )}
      </div>

      {hasMore && !searchTerm && (
        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={handleLoadMore}
            disabled={loadingMore}
            className="flex min-h-[44px] items-center gap-2 rounded-xl border border-gold-400/30 bg-navy-800 px-5 py-2 text-sm font-semibold text-gold-200 transition hover:bg-navy-700 focus:outline-none focus:ring-2 focus:ring-gold-300 disabled:opacity-60"
          >
            {loadingMore && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{loadingMore ? 'Loading more...' : 'Load Older Wishes'}</span>
          </button>
        </div>
      )}
    </div>
  );
};
