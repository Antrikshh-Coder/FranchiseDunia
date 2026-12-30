'use client';

import { AlertTriangle, CheckCircle2, Eye, EyeOff, KeyRound, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useState, type FormEvent } from 'react';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/navigation/Navbar';
import { ComingSoonPanel } from '@/components/ui/ComingSoonPanel';
import { ApiClientError } from '@/lib/api';
import { isFeatureEnabled } from '@/lib/features';
import { resetPassword } from '@/lib/sprintApi';

type ResetState = 'form' | 'success' | 'unavailable' | 'invalid';

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const resetToken = searchParams.get('token')?.trim() || '';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ password?: string; confirmPassword?: string }>(
    {}
  );
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [state, setState] = useState<ResetState>(resetToken ? 'form' : 'invalid');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);

    const nextErrors: { password?: string; confirmPassword?: string } = {};
    if (password.length < 8) {
      nextErrors.password = 'Use at least 8 characters.';
    }
    if (confirmPassword !== password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }
    setFieldErrors(nextErrors);

    if (nextErrors.password) {
      document.getElementById('new-password')?.focus();
      return;
    }
    if (nextErrors.confirmPassword) {
      document.getElementById('confirm-password')?.focus();
      return;
    }

    setSubmitting(true);
    try {
      await resetPassword(resetToken, password);
      setState('success');
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 404) {
        setState('unavailable');
      } else if (
        err instanceof ApiClientError &&
        (err.status === 400 || err.status === 401 || err.status === 410)
      ) {
        setServerError(err.message || 'This reset link is invalid or has expired.');
        setState('invalid');
      } else if (err instanceof ApiClientError) {
        setServerError(err.message);
      } else {
        setServerError('Could not reach the server. Check your connection and try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-card sm:p-8">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-ice-100 text-royal-600">
            <KeyRound className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-bold text-navy-900">Reset password</h1>
            <p className="text-xs text-slate-600">Choose a new password for your account</p>
          </div>
        </div>

        {state === 'success' && (
          <div className="mt-6 space-y-5">
            <div
              role="status"
              className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"
            >
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
              <p>Your password has been updated. You can now sign in with your new password.</p>
            </div>
            <Link
              href="/login"
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-royal-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-navy-900"
            >
              Go to sign in
            </Link>
          </div>
        )}

        {state === 'unavailable' && (
          <div className="mt-6 space-y-5">
            <div
              role="alert"
              className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900"
            >
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-700" aria-hidden="true" />
              <div>
                <p className="font-bold">Not available yet</p>
                <p className="mt-1">
                  The password reset endpoint is not live on the server yet (HTTP 404). Your link has not been marked as expired.
                </p>
              </div>
            </div>
            <Link
              href="/login"
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full border border-slate-300 bg-white px-6 py-2.5 text-sm font-semibold text-navy-900 hover:bg-slate-50"
            >
              Back to sign in
            </Link>
          </div>
        )}

        {state === 'invalid' && (
          <div className="mt-6 space-y-5">
            <div
              role="alert"
              className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
            >
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
              <div>
                <p className="font-bold">Reset link unavailable</p>
                <p className="mt-1">
                  {serverError ||
                    'This reset link is missing, invalid, or has expired. Request a new one to continue.'}
                </p>
              </div>
            </div>
            <Link
              href="/forgot-password"
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-royal-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-navy-900"
            >
              Request a new link
            </Link>
          </div>
        )}

        {state === 'form' && (
          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            {serverError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{serverError}</span>
              </div>
            )}

            <div>
              <label htmlFor="new-password" className="block text-sm font-semibold text-navy-900">
                New password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="new-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, password: undefined }));
                  }}
                  placeholder="At least 8 characters"
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={fieldErrors.password ? 'new-password-error' : undefined}
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-3.5 pr-12 text-sm text-navy-900 placeholder:text-slate-500 focus:border-electric-500 focus:outline-none focus:ring-2 focus:ring-electric-500/30"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-navy-900"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {fieldErrors.password && (
                <p id="new-password-error" className="mt-1.5 text-sm text-rose-700">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="confirm-password"
                className="block text-sm font-semibold text-navy-900"
              >
                Confirm new password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="confirm-password"
                  name="confirmPassword"
                  type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                  }}
                  placeholder="Re-enter your new password"
                  aria-invalid={Boolean(fieldErrors.confirmPassword)}
                  aria-describedby={
                    fieldErrors.confirmPassword ? 'confirm-password-error' : undefined
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-3.5 pr-12 text-sm text-navy-900 placeholder:text-slate-500 focus:border-electric-500 focus:outline-none focus:ring-2 focus:ring-electric-500/30"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((prev) => !prev)}
                  aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                  aria-pressed={showConfirm}
                  className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-navy-900"
                >
                  {showConfirm ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {fieldErrors.confirmPassword && (
                <p id="confirm-password-error" className="mt-1.5 text-sm text-rose-700">
                  {fieldErrors.confirmPassword}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-royal-600 to-navy-900 px-6 py-2.5 text-sm font-semibold text-white shadow-md transition hover:brightness-110 disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {submitting ? 'Updating password...' : 'Update password'}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="flex min-h-screen flex-col bg-ice-50">
      <div className="bg-gradient-to-b from-[#EDF4FD] to-ice-50">
        <Navbar />
      </div>
      {isFeatureEnabled('passwordReset') ? (
        <Suspense fallback={<div className="flex-1 py-16 text-center text-sm">Loading...</div>}>
          <ResetPasswordContent />
        </Suspense>
      ) : (
        <main className="flex flex-1 items-center justify-center px-4 py-12">
          <ComingSoonPanel
            title="Password reset is coming soon"
            message="You cannot reset a password online yet. Contact us and we will help you with your account."
            primary={{ href: '/contact', label: 'Contact us' }}
            secondary={{ href: '/login', label: 'Back to sign in' }}
          />
        </main>
      )}
      <Footer />
    </div>
  );
}
