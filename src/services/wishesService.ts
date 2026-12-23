import {
  MAX_WISHES_PER_SESSION,
  POST_COOLDOWN_SECONDS,
} from '../config/villageConfig';
import { apiRequest, getBackendHealth } from '../lib/api';
import { CreateWishInput, Wish } from '../types/village';

const DEMO_STORAGE_KEY = 'christmas_village_demo_wishes_v1';
const COOLDOWN_STORAGE_KEY = 'christmas_village_last_post_ms';
const POST_COUNT_STORAGE_KEY = 'christmas_village_post_count';

const SEED_DEMO_WISHES: Wish[] = [
  {
    id: 'demo-1',
    name: 'Elena',
    wish: 'Peace, warm cocoa, and safe travels home for everyone this December!',
    color: 'gold',
    shape: 'star',
    uid: 'demo-seed',
    createdAt: Date.now() - 1000 * 60 * 180,
  },
  {
    id: 'demo-2',
    name: 'Marcus',
    wish: 'Wishing our whole family laughter around the dinner table.',
    color: 'red',
    shape: 'bauble',
    uid: 'demo-seed',
    createdAt: Date.now() - 1000 * 60 * 150,
  },
  {
    id: 'demo-3',
    name: 'Priya',
    wish: 'May the new year bring curiosity, courage, and good health.',
    color: 'ice',
    shape: 'snowflake',
    uid: 'demo-seed',
    createdAt: Date.now() - 1000 * 60 * 120,
  },
  {
    id: 'demo-4',
    name: 'Noah & Sam',
    wish: 'Grateful for another year of late-night board games and friendship!',
    color: 'pine',
    shape: 'bell',
    uid: 'demo-seed',
    createdAt: Date.now() - 1000 * 60 * 95,
  },
  {
    id: 'demo-5',
    name: 'Grandma Rose',
    wish: 'Sending big hugs to all the grandkids across the miles.',
    color: 'silver',
    shape: 'heart',
    uid: 'demo-seed',
    createdAt: Date.now() - 1000 * 60 * 70,
  },
  {
    id: 'demo-6',
    name: 'Lucas',
    wish: 'Hope it snows on Christmas morning!',
    color: 'gold',
    shape: 'snowflake',
    uid: 'demo-seed',
    createdAt: Date.now() - 1000 * 60 * 48,
  },
  {
    id: 'demo-7',
    name: 'Hannah',
    wish: 'Thankful for kind neighbors and bright winter stars.',
    color: 'red',
    shape: 'heart',
    uid: 'demo-seed',
    createdAt: Date.now() - 1000 * 60 * 32,
  },
  {
    id: 'demo-8',
    name: 'David',
    wish: 'Cheers to restful holidays and fresh beginnings in 2027!',
    color: 'pine',
    shape: 'star',
    uid: 'demo-seed',
    createdAt: Date.now() - 1000 * 60 * 14,
  },
];

type DemoListener = () => void;
const demoListeners = new Set<DemoListener>();
const mutationListeners = new Set<() => void>();

function notifyWishMutated() {
  mutationListeners.forEach((fn) => fn());
}

function loadDemoWishes(): Wish[] {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(SEED_DEMO_WISHES));
      return [...SEED_DEMO_WISHES];
    }
    const parsed = JSON.parse(raw) as Wish[];
    return Array.isArray(parsed) ? parsed : [...SEED_DEMO_WISHES];
  } catch {
    return [...SEED_DEMO_WISHES];
  }
}

function saveDemoWishes(wishes: Wish[]) {
  try {
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(wishes));
  } catch {
    // ignore storage quota errors
  }
  demoListeners.forEach((fn) => fn());
}

export function getLocalCooldownRemainingSeconds(): number {
  try {
    const lastMs = Number(localStorage.getItem(COOLDOWN_STORAGE_KEY) || '0');
    if (!lastMs) return 0;
    const elapsedSec = (Date.now() - lastMs) / 1000;
    return Math.max(0, Math.ceil(POST_COOLDOWN_SECONDS - elapsedSec));
  } catch {
    return 0;
  }
}

export function getLocalPostCount(): number {
  try {
    return Number(localStorage.getItem(POST_COUNT_STORAGE_KEY) || '0');
  } catch {
    return 0;
  }
}

function recordLocalPost(postCount?: number) {
  try {
    localStorage.setItem(COOLDOWN_STORAGE_KEY, String(Date.now()));
    const next = postCount ?? getLocalPostCount() + 1;
    localStorage.setItem(POST_COUNT_STORAGE_KEY, String(next));
  } catch {
    // ignore
  }
}

export interface AuthState {
  user: { id: string; email?: string | null } | null;
  isAdmin: boolean;
  authReady: boolean;
}

type AuthListener = (state: AuthState) => void;
const authListeners = new Set<AuthListener>();
let currentAuthState: AuthState = { user: null, isAdmin: false, authReady: false };

function notifyAuth(next: AuthState) {
  currentAuthState = next;
  authListeners.forEach((fn) => fn(next));
}

export async function refreshAuthSession(): Promise<AuthState> {
  const health = await getBackendHealth();
  if (!health.configured) {
    const demoState: AuthState = { user: null, isAdmin: false, authReady: true };
    notifyAuth(demoState);
    return demoState;
  }

  try {
    const session = await apiRequest<{
      visitorId: string;
      isAdmin: boolean;
      adminEmail: string | null;
    }>('/api/auth/session');

    const nextState: AuthState = {
      user: { id: session.visitorId, email: session.adminEmail },
      isAdmin: session.isAdmin,
      authReady: true,
    };
    notifyAuth(nextState);
    return nextState;
  } catch {
    const fallback: AuthState = { user: null, isAdmin: false, authReady: true };
    notifyAuth(fallback);
    return fallback;
  }
}

export function subscribeAuthAndAdmin(onUpdate: AuthListener): () => void {
  authListeners.add(onUpdate);
  if (currentAuthState.authReady) {
    onUpdate(currentAuthState);
  } else {
    void refreshAuthSession();
  }
  return () => {
    authListeners.delete(onUpdate);
  };
}

export async function signInAdmin(
  email: string,
  password: string
): Promise<boolean> {
  const health = await getBackendHealth();
  if (!health.configured) {
    throw new Error('MongoDB is not configured. Add MONGODB_URI to .env first.');
  }

  await apiRequest<{ isAdmin: boolean; adminEmail: string }>(
    '/api/auth/admin/login',
    {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }
  );
  await refreshAuthSession();
  return true;
}

export async function signOutAdmin(): Promise<void> {
  const health = await getBackendHealth();
  if (!health.configured) return;

  await apiRequest('/api/auth/admin/logout', { method: 'POST' });
  await refreshAuthSession();
}

export function subscribeToTreeWishes(
  treeLimit: number,
  onData: (wishes: Wish[], totalCount: number) => void,
  onError: (err: Error) => void
): () => void {
  let active = true;
  let eventSource: EventSource | null = null;
  let pollTimer: number | null = null;
  let demoUnsub: (() => void) | null = null;

  void getBackendHealth().then((health) => {
    if (!active) return;

    if (!health.configured) {
      const emit = () => {
        const all = loadDemoWishes().sort((a, b) => b.createdAt - a.createdAt);
        onData(all.slice(0, treeLimit), all.length);
      };
      emit();
      demoListeners.add(emit);
      demoUnsub = () => demoListeners.delete(emit);
      return;
    }

    const fetchLatest = async () => {
      try {
        const res = await apiRequest<{
          wishes: Wish[];
          totalCount: number;
        }>(`/api/wishes?limit=${treeLimit}`);
        if (active) {
          onData(res.wishes, res.totalCount);
        }
      } catch (err) {
        if (active) {
          onError(
            err instanceof Error ? err : new Error('Failed to load wishes.')
          );
        }
      }
    };

    void fetchLatest();
    const onMutate = () => {
      void fetchLatest();
    };
    mutationListeners.add(onMutate);

    if (health.serverless) {
      // On serverless hosts (e.g. Vercel), poll every 6s for live updates
      pollTimer = window.setInterval(() => {
        void fetchLatest();
      }, 6000);
      demoUnsub = () => mutationListeners.delete(onMutate);
      return;
    }

    eventSource = new EventSource('/api/wishes/stream');
    eventSource.onmessage = (evt) => {
      try {
        const msg = JSON.parse(evt.data) as { type?: string };
        if (msg.type === 'serverless') {
          eventSource?.close();
          eventSource = null;
          if (!pollTimer) {
            pollTimer = window.setInterval(() => {
              void fetchLatest();
            }, 6000);
          }
          return;
        }
        if (msg.type === 'created' || msg.type === 'deleted') {
          void fetchLatest();
        }
      } catch {
        // ignore malformed heartbeat/event
      }
    };
    demoUnsub = () => mutationListeners.delete(onMutate);
  });

  return () => {
    active = false;
    if (eventSource) eventSource.close();
    if (pollTimer !== null) window.clearInterval(pollTimer);
    if (demoUnsub) demoUnsub();
  };
}

export async function fetchWishPage(
  pageSize: number,
  afterCreatedAtMs?: number
): Promise<{ wishes: Wish[]; hasMore: boolean }> {
  const health = await getBackendHealth();
  if (!health.configured) {
    const all = loadDemoWishes().sort((a, b) => b.createdAt - a.createdAt);
    const filtered =
      afterCreatedAtMs !== undefined
        ? all.filter((w) => w.createdAt < afterCreatedAtMs)
        : all;
    return {
      wishes: filtered.slice(0, pageSize),
      hasMore: filtered.length > pageSize,
    };
  }

  const queryStr =
    afterCreatedAtMs !== undefined
      ? `/api/wishes?limit=${pageSize}&before=${afterCreatedAtMs}`
      : `/api/wishes?limit=${pageSize}`;
  return apiRequest<{ wishes: Wish[]; hasMore: boolean }>(queryStr);
}

export async function postWish(input: CreateWishInput): Promise<Wish> {
  const localCooldown = getLocalCooldownRemainingSeconds();
  if (localCooldown > 0) {
    throw new Error(
      `Please wait ${localCooldown}s before hanging another wish.`
    );
  }

  if (getLocalPostCount() >= MAX_WISHES_PER_SESSION) {
    throw new Error(
      `You have reached the limit of ${MAX_WISHES_PER_SESSION} wishes per visitor.`
    );
  }

  const health = await getBackendHealth();
  if (!health.configured) {
    const created: Wish = {
      id: `demo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: input.name,
      wish: input.wish,
      color: input.color,
      shape: input.shape,
      uid: 'demo-visitor',
      createdAt: Date.now(),
    };
    const existing = loadDemoWishes();
    saveDemoWishes([created, ...existing]);
    recordLocalPost();
    return created;
  }

  const res = await apiRequest<{ wish: Wish }>('/api/wishes', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  recordLocalPost();
  notifyWishMutated();
  return res.wish;
}

export async function deleteWishAsAdmin(wishId: string): Promise<void> {
  const health = await getBackendHealth();
  if (!health.configured) {
    const existing = loadDemoWishes().filter((w) => w.id !== wishId);
    saveDemoWishes(existing);
    return;
  }

  await apiRequest(`/api/wishes/${encodeURIComponent(wishId)}`, {
    method: 'DELETE',
  });
  notifyWishMutated();
}
