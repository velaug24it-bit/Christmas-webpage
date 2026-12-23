import { apiRequest, getBackendHealth } from '../lib/api';
import { GreetingCardData } from '../types/village';
import { decodeCardFromToken, encodeCardToToken } from '../utils/cardToken';

const DEMO_CARDS_STORAGE_KEY = 'christmas_village_demo_cards_v1';

function generateShortId(length = 8): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let out = '';
  for (let i = 0; i < length; i++) {
    out += chars[bytes[i] % chars.length];
  }
  return out;
}

function getBaseShareOrigin(): string {
  const configured = (import.meta.env.VITE_PUBLIC_APP_URL as string | undefined)?.trim();
  if (configured && /^https?:\/\//i.test(configured)) {
    return configured.replace(/\/+$/, '');
  }
  return window.location.origin;
}

export function buildCardShareUrl(paramName: 'c' | 'card', value: string): string {
  const base = getBaseShareOrigin();
  const pathname = window.location.pathname || '/';
  const url = new URL(pathname, base);
  url.searchParams.set(paramName, value);
  return url.toString();
}

export async function saveShareableCard(
  data: GreetingCardData
): Promise<{ url: string; id: string; storedInDb: boolean }> {
  const cleanCard: GreetingCardData = {
    to: data.to.trim().slice(0, 30) || 'Friend',
    from: data.from.trim().slice(0, 30) || 'Warm Wishes',
    message: data.message.trim().slice(0, 200) || 'Merry Christmas!',
    theme: data.theme,
    stamp: data.stamp,
  };

  const health = await getBackendHealth();
  if (!health.configured) {
    const id = generateShortId(8);
    try {
      const raw = localStorage.getItem(DEMO_CARDS_STORAGE_KEY);
      const map = raw ? (JSON.parse(raw) as Record<string, GreetingCardData>) : {};
      map[id] = cleanCard;
      localStorage.setItem(DEMO_CARDS_STORAGE_KEY, JSON.stringify(map));
    } catch {
      // ignore storage errors
    }
    const token = encodeCardToToken(cleanCard);
    return {
      url: buildCardShareUrl('card', token),
      id,
      storedInDb: false,
    };
  }

  const res = await apiRequest<{ cardId: string }>('/api/cards', {
    method: 'POST',
    body: JSON.stringify(cleanCard),
  });

  return {
    url: buildCardShareUrl('c', res.cardId),
    id: res.cardId,
    storedInDb: true,
  };
}

export async function fetchSharedCard(
  params: URLSearchParams
): Promise<GreetingCardData | null> {
  const cardId = params.get('c')?.trim();
  const legacyToken = params.get('card')?.trim();

  if (cardId) {
    const health = await getBackendHealth();
    if (health.configured) {
      const res = await apiRequest<{ card: GreetingCardData }>(
        `/api/cards/${encodeURIComponent(cardId)}`
      );
      return res.card;
    }

    try {
      const raw = localStorage.getItem(DEMO_CARDS_STORAGE_KEY);
      const map = raw ? (JSON.parse(raw) as Record<string, GreetingCardData>) : {};
      if (map[cardId]) return map[cardId];
    } catch {
      // ignore
    }
  }

  if (legacyToken) {
    return decodeCardFromToken(legacyToken);
  }

  return null;
}
