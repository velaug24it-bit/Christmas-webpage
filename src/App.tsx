import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';
import { TREE_VISIBLE_ORNAMENT_LIMIT, VILLAGE_TITLE } from './config/villageConfig';
import {
  deleteWishAsAdmin,
  subscribeAuthAndAdmin,
  subscribeToTreeWishes,
} from './services/wishesService';
import { ActiveModal, GreetingCardData, Wish } from './types/village';
import { Modal } from './components/Modal';
import { Snowfall } from './components/Snowfall';
import { Village } from './components/Village';
import { SantaSurprise } from './components/SantaSurprise';
import { Countdown } from './components/Countdown';
import { WishForm } from './components/WishForm';
import { WishListModal } from './components/WishListModal';
import { AdminModal } from './components/AdminModal';
import { fetchSharedCard } from './services/cardsService';

const LazyGiftGame = lazy(() => import('./components/GiftGame'));
const LazyCardMaker = lazy(() => import('./components/CardMaker'));
const LazyMagicSnowGlobe = lazy(() => import('./components/MagicSnowGlobe'));

const LazyFallback: React.FC = () => (
  <div className="flex min-h-[240px] flex-col items-center justify-center gap-3 text-sm text-gold-200">
    <Loader2 className="h-7 w-7 animate-spin text-gold-300" />
    <span>Unwrapping festive activity...</span>
  </div>
);

export function App() {
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [activeModal, setActiveModal] = useState<ActiveModal>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('c') || params.get('card') ? 'card' : null;
  });
  const [latestPostedId, setLatestPostedId] = useState<string | null>(null);
  const [sharedCard, setSharedCard] = useState<GreetingCardData | null>(null);
  const [cardLoading, setCardLoading] = useState<boolean>(() => {
    const params = new URLSearchParams(window.location.search);
    return Boolean(params.get('c') || params.get('card'));
  });
  const [cardError, setCardError] = useState<string | null>(null);
  const [santaRunKey, setSantaRunKey] = useState(0);
  const [showSantaShow, setShowSantaShow] = useState(false);

  const handleTriggerSanta = () => {
    setActiveModal(null);
    setSantaRunKey((k) => k + 1);
    setShowSantaShow(true);
  };
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const showToast = (type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    window.setTimeout(() => {
      setToast((curr) => (curr?.text === text ? null : curr));
    }, 3400);
  };

  // Anonymous visitor sign-in + admin role detection
  useEffect(() => {
    return subscribeAuthAndAdmin(({ user, isAdmin: admin, authReady: ready }) => {
      setIsAdmin(admin);
      setAdminEmail(user?.email ?? null);
      setAuthReady(ready);
    });
  }, []);

  // Load shared Christmas card link (?c=... from MongoDB or ?card=... token) immediately on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (!params.get('c') && !params.get('card')) return;

    let active = true;
    setCardLoading(true);
    setCardError(null);
    setActiveModal('card');

    fetchSharedCard(params)
      .then((card) => {
        if (!active) return;
        if (card) {
          setSharedCard(card);
        } else {
          setCardError('This greeting card link was not found or may have expired.');
        }
      })
      .catch((err) => {
        if (active) {
          setCardError(
            err instanceof Error
              ? err.message
              : 'Could not load the shared Christmas card from the database.'
          );
        }
      })
      .finally(() => {
        if (active) setCardLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Real-time Wish Tree subscription
  useEffect(() => {
    if (!authReady) return;
    return subscribeToTreeWishes(
      TREE_VISIBLE_ORNAMENT_LIMIT,
      (items, total) => {
        setWishes(items);
        setTotalCount(total);
      },
      () => {
        showToast('err', 'Unable to sync live wishes right now.');
      }
    );
  }, [authReady]);

  const handleShareTree = async () => {
    const url = new URL(window.location.href);
    url.searchParams.delete('card');
    url.searchParams.delete('c');
    const shareUrl = url.toString();

    if (navigator.share) {
      try {
        await navigator.share({
          title: VILLAGE_TITLE,
          text: `Come explore ${VILLAGE_TITLE} and hang your wish on our Christmas tree!`,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to clipboard if user cancels or share fails
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('ok', 'Tree link copied to clipboard! Share it with others.');
    } catch {
      showToast('err', 'Could not copy link automatically. Copy your browser URL!');
    }
  };

  const handleWishCreated = (created: Wish) => {
    setLatestPostedId(created.id);
    setActiveModal(null);
    showToast('ok', 'Your ornament is glowing on the Wish Tree!');
  };

  const handleDeleteWish = async (wishId: string) => {
    try {
      await deleteWishAsAdmin(wishId);
      showToast('ok', 'Wish removed from the tree.');
    } catch (err) {
      showToast(
        'err',
        err instanceof Error ? err.message : 'Only an admin can delete wishes.'
      );
    }
  };

  return (
    <>
      <Snowfall />

      <Village
        wishes={wishes}
        totalCount={totalCount}
        isAdmin={isAdmin}
        latestPostedId={latestPostedId}
        santaRunCount={santaRunKey}
        onTriggerSanta={handleTriggerSanta}
        onOpenModal={setActiveModal}
        onShareTree={handleShareTree}
        onDeleteWish={handleDeleteWish}
      />

      <SantaSurprise
        isOpen={showSantaShow}
        runKey={santaRunKey}
        onReplay={() => setSantaRunKey((k) => k + 1)}
        onClose={() => setShowSantaShow(false)}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-1/2 z-50 flex w-[92vw] max-w-md -translate-x-1/2 items-center gap-2.5 rounded-2xl border border-gold-300/45 bg-navy-900/95 px-4 py-3 text-sm font-medium text-snow-50 shadow-2xl backdrop-blur-md"
        >
          {toast.type === 'ok' ? (
            <CheckCircle2 className="h-5 w-5 shrink-0 text-gold-300" />
          ) : (
            <AlertTriangle className="h-5 w-5 shrink-0 text-crimson-400" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      {/* House 1: Countdown */}
      <Modal
        isOpen={activeModal === 'countdown'}
        onClose={() => setActiveModal(null)}
        title="Christmas Countdown"
        subtitle="Clock Tower • December 25"
      >
        <Countdown
          wishes={wishes}
          onTriggerSanta={handleTriggerSanta}
          onOpenModal={setActiveModal}
        />
      </Modal>

      {/* House 2: Magic Snow Globe & Festive Trivia (Lazy-Loaded) */}
      <Modal
        isOpen={activeModal === 'wonder'}
        onClose={() => setActiveModal(null)}
        title="Magic Snow Globe"
        subtitle="Wonder Cabin • Fortunes & Festive Trivia"
        maxWidthClass="max-w-lg"
      >
        <Suspense fallback={<LazyFallback />}>
          <LazyMagicSnowGlobe />
        </Suspense>
      </Modal>

      {/* House 3: Catch the Gifts Game (Lazy-Loaded) */}
      <Modal
        isOpen={activeModal === 'game'}
        onClose={() => setActiveModal(null)}
        title="Catch the Gifts"
        subtitle="Toy Workshop • Mini-Game"
      >
        <Suspense fallback={<LazyFallback />}>
          <LazyGiftGame />
        </Suspense>
      </Modal>

      {/* House 4: Christmas Card Maker (Lazy-Loaded) */}
      <Modal
        isOpen={activeModal === 'card'}
        onClose={() => {
          setActiveModal(null);
          setSharedCard(null);
          setCardLoading(false);
          setCardError(null);
        }}
        title={
          sharedCard
            ? `Christmas Card from ${sharedCard.from}`
            : cardError
              ? 'Greeting Card Unavailable'
              : 'Christmas Card Maker'
        }
        subtitle="Village Post Office • Shareable Greeting"
        maxWidthClass="max-w-xl"
      >
        {cardLoading ? (
          <LazyFallback />
        ) : (
          <Suspense fallback={<LazyFallback />}>
            <LazyCardMaker
              key={
                sharedCard
                  ? `shared-card-${sharedCard.from}-${sharedCard.to}`
                  : cardError
                    ? 'shared-error'
                    : 'create-card'
              }
              initialCard={sharedCard}
              sharedError={cardError}
              onClearShared={() => {
                setSharedCard(null);
                setCardError(null);
                const url = new URL(window.location.href);
                url.searchParams.delete('c');
                url.searchParams.delete('card');
                window.history.replaceState({}, '', url.toString());
              }}
            />
          </Suspense>
        )}
      </Modal>

      {/* Wish Tree Form */}
      <Modal
        isOpen={activeModal === 'wish-form'}
        onClose={() => setActiveModal(null)}
        title="Hang a Wish on the Tree"
        subtitle="Choose your ornament and add your holiday wish"
      >
        <WishForm
          onSuccess={handleWishCreated}
          onCancel={() => setActiveModal(null)}
        />
      </Modal>

      {/* Browse All Wishes */}
      <Modal
        isOpen={activeModal === 'all-wishes'}
        onClose={() => setActiveModal(null)}
        title="All Village Wishes"
        subtitle="Search and browse wishes hung on our tree"
        maxWidthClass="max-w-xl"
      >
        <WishListModal
          liveWishes={wishes}
          totalCount={totalCount}
          isAdmin={isAdmin}
          onDeleteWish={handleDeleteWish}
        />
      </Modal>

      {/* Admin Moderation Sign-In */}
      <Modal
        isOpen={activeModal === 'admin'}
        onClose={() => setActiveModal(null)}
        title="Host & Admin Panel"
        subtitle="Tree moderation & connection status"
      >
        <AdminModal
          isAdmin={isAdmin}
          adminEmail={adminEmail}
          onClose={() => setActiveModal(null)}
        />
      </Modal>
    </>
  );
}

export default App;
