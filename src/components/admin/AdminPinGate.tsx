import React, { useEffect, useState } from 'react';
import {
  Lock,
  ArrowLeft,
  ShieldCheck,
  KeyRound,
  Loader2,
} from 'lucide-react';
import {
  CloudStatus,
  DEFAULT_CLOUD_STATUS,
  claimAdminCloudPin,
  fetchCloudStatus,
  loginAdminCloud,
} from '../../utils/cloudflare-admin';

export const ADMIN_SESSION_KEY = 'colorworld_admin_unlocked_v1';

export function getConfiguredAdminPin(): string {
  const envPin = (import.meta.env.VITE_ADMIN_PIN as string | undefined)?.trim();
  return envPin && envPin.length > 0 ? envPin : '123456';
}

export function isAdminSessionUnlocked(): boolean {
  try {
    return sessionStorage.getItem(ADMIN_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function lockAdminSession(): void {
  try {
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
  } catch {
    // ignore
  }
}

interface AdminPinGateProps {
  initialStatus?: CloudStatus;
  onUnlock: (result: { token: string | null; status: CloudStatus }) => void;
  onExit: () => void;
}

export const AdminPinGate: React.FC<AdminPinGateProps> = ({
  initialStatus,
  onUnlock,
  onExit,
}) => {
  const [status, setStatus] = useState<CloudStatus>(
    initialStatus || { ...DEFAULT_CLOUD_STATUS }
  );
  const [checkingStatus, setCheckingStatus] = useState<boolean>(!initialStatus);
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchCloudStatus()
      .then((next) => {
        if (active) setStatus(next);
      })
      .finally(() => {
        if (active) setCheckingStatus(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const serverAuthEnabled = status.serverAuthEnabled;
  const isFirstRunSetup = serverAuthEnabled && status.needsFirstRunClaim;
  const expectedPreviewPin = getConfiguredAdminPin();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmed = pin.trim();

    if (!trimmed) {
      setError('Please enter your Admin PIN.');
      return;
    }

    // Server-verified auth (Bearer token kept strictly in JS memory)
    if (serverAuthEnabled) {
      if (isFirstRunSetup) {
        if (trimmed.length < 6) {
          setError('Choose a PIN of at least 6 characters.');
          return;
        }
        if (trimmed !== confirmPin.trim()) {
          setError('PIN confirmation does not match.');
          return;
        }
        setSubmitting(true);
        const claimed = await claimAdminCloudPin(trimmed);
        setSubmitting(false);
        if (!claimed.ok) {
          setError(claimed.error);
          return;
        }
        onUnlock({
          token: claimed.token,
          status: {
            serverAuthEnabled: true,
            d1Bound: claimed.d1Bound,
            r2Bound: claimed.r2Bound,
            needsFirstRunClaim: false,
          },
        });
        return;
      }

      setSubmitting(true);
      const res = await loginAdminCloud(trimmed);
      setSubmitting(false);
      if (!res.ok) {
        if (res.needsClaim) {
          setStatus((prev) => ({ ...prev, needsFirstRunClaim: true }));
        }
        setError(res.error);
        setPin('');
        return;
      }
      onUnlock({
        token: res.token,
        status: {
          serverAuthEnabled: true,
          d1Bound: res.d1Bound,
          r2Bound: res.r2Bound,
          needsFirstRunClaim: false,
        },
      });
      return;
    }

    // Local preview fallback when running offline without server auth
    if (trimmed === expectedPreviewPin) {
      try {
        sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
      } catch {
        // ignore storage errors
      }
      onUnlock({ token: null, status });
    } else {
      setError('Incorrect PIN. Please check your passcode and try again.');
      setPin('');
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] dark:bg-[#0B1320] text-[#1E293B] dark:text-slate-100 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#111C2D] border border-[#E2E8F0] dark:border-slate-800 shadow-xl p-6 sm:p-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-xl bg-[#0F1E36] text-[#FFB703] flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-lg font-extrabold text-[#0F1E36] dark:text-white leading-tight">
                {isFirstRunSetup ? 'Set Up Admin PIN' : 'Admin Catalog Manager'}
              </h1>
              <p className="text-xs text-[#64748B] dark:text-slate-400">
                Authorized access only
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onExit}
            className="text-xs font-bold text-[#64748B] hover:text-[#0F1E36] dark:text-slate-400 dark:hover:text-white inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Storefront</span>
          </button>
        </div>

        {checkingStatus ? (
          <div className="py-10 flex items-center justify-center gap-2 text-xs font-bold text-[#64748B]">
            <Loader2 className="w-4 h-4 animate-spin text-[#2A9D8F]" />
            <span>Loading sign-in...</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {isFirstRunSetup && (
              <p className="text-xs text-[#475569] dark:text-slate-300 leading-relaxed">
                Choose a private Admin PIN (at least 6 characters) to protect catalog management. This one-time setup locks automatically once saved.
              </p>
            )}

            <div>
              <label
                htmlFor="admin-pin-input"
                className="block text-xs font-bold text-[#475569] dark:text-slate-300 mb-1.5"
              >
                {isFirstRunSetup ? 'Create Admin PIN (min 6 characters)' : 'Enter Admin PIN'}
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="admin-pin-input"
                  type="password"
                  autoComplete={isFirstRunSetup ? 'new-password' : 'one-time-code'}
                  autoFocus
                  value={pin}
                  onChange={(e) => {
                    setPin(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder={isFirstRunSetup ? 'At least 6 characters' : 'Enter Admin PIN'}
                  className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#FAF8F5] dark:bg-slate-900 border border-[#CBD5E1] dark:border-slate-700 focus:border-[#0F1E36] dark:focus:border-[#FFB703] text-base font-mono tracking-[0.2em] text-[#0F1E36] dark:text-white focus:outline-none"
                />
              </div>
            </div>

            {isFirstRunSetup && (
              <div>
                <label
                  htmlFor="admin-pin-confirm"
                  className="block text-xs font-bold text-[#475569] dark:text-slate-300 mb-1.5"
                >
                  Confirm Admin PIN
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="admin-pin-confirm"
                    type="password"
                    autoComplete="new-password"
                    value={confirmPin}
                    onChange={(e) => {
                      setConfirmPin(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="Re-enter Admin PIN"
                    className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#FAF8F5] dark:bg-slate-900 border border-[#CBD5E1] dark:border-slate-700 focus:border-[#0F1E36] dark:focus:border-[#FFB703] text-base font-mono tracking-[0.2em] text-[#0F1E36] dark:text-white focus:outline-none"
                  />
                </div>
              </div>
            )}

            {error && (
              <p role="alert" className="text-xs font-semibold text-[#DC2626]">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 rounded-xl bg-[#0F1E36] hover:bg-[#192D4E] disabled:opacity-65 text-white text-sm font-extrabold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#FFB703]" />
                  <span>{isFirstRunSetup ? 'Securing Admin PIN...' : 'Verifying...'}</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4 text-[#FFB703]" />
                  <span>
                    {isFirstRunSetup ? 'Save PIN & Open Admin' : 'Unlock Admin Catalog'}
                  </span>
                </>
              )}
            </button>
          </form>
        )}

        <div className="mt-5 pt-4 border-t border-[#E2E8F0] dark:border-slate-800 text-xs text-[#64748B] dark:text-slate-400">
          <p>Admin sessions stay in memory only and clear automatically when locked or refreshed.</p>
        </div>
      </div>
    </div>
  );
};
