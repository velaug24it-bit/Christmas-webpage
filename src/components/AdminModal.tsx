import React, { useEffect, useState } from 'react';
import { ShieldCheck, LogOut, Lock, AlertCircle, Info } from 'lucide-react';
import { getBackendHealth } from '../lib/api';
import { signInAdmin, signOutAdmin } from '../services/wishesService';

interface AdminModalProps {
  isAdmin: boolean;
  adminEmail: string | null;
  onClose: () => void;
}

export const AdminModal: React.FC<AdminModalProps> = ({
  isAdmin,
  adminEmail,
  onClose,
}) => {
  const [mongoConfigured, setMongoConfigured] = useState<boolean | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void getBackendHealth().then((h) => setMongoConfigured(h.configured));
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await signInAdmin(email, password);
      setPassword('');
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Sign-in failed. Check your email and password.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    setLoading(true);
    try {
      await signOutAdmin();
      onClose();
    } finally {
      setLoading(false);
    }
  };

  if (mongoConfigured === false) {
    return (
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-xl border border-gold-400/35 bg-navy-800/80 p-4 text-sm text-snow-100">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-gold-300" />
          <div className="space-y-1.5">
            <p className="font-semibold text-gold-200">
              Local Preview Mode Active
            </p>
            <p className="text-xs leading-relaxed text-snow-200/85">
              <code>MONGODB_URI</code> is not configured in <code>.env</code> yet. Wishes and greeting cards are currently saved in your browser so you can preview the full experience. Follow <code>README.md</code> to connect MongoDB Atlas or local MongoDB.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (isAdmin) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3 rounded-xl border border-pine-400/40 bg-pine-800/50 p-4">
          <ShieldCheck className="h-6 w-6 shrink-0 text-gold-300" />
          <div>
            <p className="text-sm font-bold text-gold-100">
              Admin Mode Active
            </p>
            <p className="text-xs text-snow-200/80">
              Signed in as {adminEmail || 'Administrator'}. You can delete wishes directly from any ornament popover or the All Wishes list.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loading}
          className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-gold-400/30 bg-navy-800 px-4 py-2.5 text-sm font-semibold text-snow-50 transition hover:bg-navy-700 focus:outline-none focus:ring-2 focus:ring-gold-300"
        >
          <LogOut className="h-4 w-4 text-gold-300" />
          <span>Sign Out of Admin</span>
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleLogin} className="space-y-4">
      <p className="text-xs leading-relaxed text-snow-200/80">
        Sign in with the admin email and password configured in your server <code>.env</code> to moderate and remove inappropriate wishes from the tree.
      </p>

      <div>
        <label
          htmlFor="admin-email"
          className="mb-1.5 block text-sm font-semibold text-gold-100"
        >
          Admin Email
        </label>
        <input
          id="admin-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="admin@example.com"
          className="min-h-[44px] w-full rounded-xl border border-gold-400/25 bg-navy-900/90 px-4 py-2 text-sm text-snow-50 placeholder:text-snow-200/40 focus:border-gold-300 focus:outline-none focus:ring-2 focus:ring-gold-300/40"
        />
      </div>

      <div>
        <label
          htmlFor="admin-password"
          className="mb-1.5 block text-sm font-semibold text-gold-100"
        >
          Password
        </label>
        <input
          id="admin-password"
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          className="min-h-[44px] w-full rounded-xl border border-gold-400/25 bg-navy-900/90 px-4 py-2 text-sm text-snow-50 placeholder:text-snow-200/40 focus:border-gold-300 focus:outline-none focus:ring-2 focus:ring-gold-300/40"
        />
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

      <button
        type="submit"
        disabled={loading}
        className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-gold-500 to-gold-400 px-5 py-2.5 text-sm font-bold text-navy-950 shadow-lg transition hover:from-gold-400 hover:to-gold-300 focus:outline-none focus:ring-2 focus:ring-gold-200 disabled:opacity-60"
      >
        <Lock className="h-4 w-4" />
        <span>{loading ? 'Verifying...' : 'Sign In as Admin'}</span>
      </button>
    </form>
  );
};
