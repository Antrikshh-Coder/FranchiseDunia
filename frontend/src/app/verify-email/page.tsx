'use client';

import { AlertTriangle, CheckCircle2, Loader2, MailCheck } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef, useState } from 'react';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/navigation/Navbar';
import { ComingSoonPanel } from '@/components/ui/ComingSoonPanel';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { ApiClientError } from '@/lib/api';
import { isFeatureEnabled } from '@/lib/features';
import { formatSprintApiError, resendVerificationEmail, verifyEmail } from '@/lib/sprintApi';

type VerifyState = 'verifying' | 'success' | 'expired' | 'unavailable' | 'missing' | 'error';

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const verificationToken = searchParams.get('token')?.trim() || '';
  const { user, token, refreshUser } = useAuth();
  const toast = useToast();

  // Guard so React Strict Mode double-mount in dev calls the API once only.
  const hasCalledVerify = useRef(false);
  const [state, setState] = useState<VerifyState>(verificationToken ? 'verifying' : 'missing');
  const [message, setMessage] = useState<string>('');
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (!verificationToken || hasCalledVerify.current) return;
    hasCalledVerify.current = true;

    const run = async () => {
      try {
        await verifyEmail(verificationToken);
        setState('success');
        await refreshUser();
      } catch (err) {
        if (err instanceof ApiClientError && err.status === 404) {
          setState('unavailable');
          setMessage(
            'Email verification is not available on the server yet (HTTP 404). Your link has not been marked as expired.'
          );
        } else if (
          err instanceof ApiClientError &&
          (err.status === 400 || err.status === 401 || err.status === 410)
        ) {
          setState('expired');
          setMessage(err.message || 'This verification link is invalid or has expired.');
        } else if (err instanceof ApiClientError) {
          setState('error');
          setMessage(err.message);
        } else {
          setState('error');
          setMessage('Could not reach the server. Check your connection and try again.');
        }
      }
    };

    void run();
  }, [verificationToken, user, refreshUser]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const handleResend = async () => {
    setResending(true);
    try {
      await resendVerificationEmail(token);
      toast.success('Verification email sent. Check your inbox.');
      setCooldown(60);
    } catch (err) {
      toast.error(formatSprintApiError(err, 'Could not resend verification email.'));
    } finally {
      setResending(false);
    }
  };

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 text-center shadow-card sm:p-8">
        {state === 'verifying' && (
          <div className="space-y-4">
            <Loader2 className="mx-auto h-10 w-10 animate-spin text-royal-600" aria-hidden="true" />
            <h1 className="font-display text-2xl font-bold text-navy-900">Verifying your email</h1>
            <p className="text-sm text-slate-600">Please wait a moment while we confirm your link.</p>
          </div>
        )}

        {state === 'success' && (
          <div className="space-y-4">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" aria-hidden="true" />
            <h1 className="font-display text-2xl font-bold text-navy-900">Email verified</h1>
            <p className="text-sm text-slate-600">
              Your email address is confirmed. You can continue to your account.
            </p>
            <div className="pt-2">
              <Link
                href={user ? '/dashboard' : '/login'}
                className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-royal-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-navy-900"
              >
                {user ? 'Go to dashboard' : 'Sign in'}
              </Link>
            </div>
          </div>
        )}

        {state === 'unavailable' && (
          <div className="space-y-4">
            <AlertTriangle className="mx-auto h-11 w-11 text-rose-600" aria-hidden="true" />
            <h1 className="font-display text-2xl font-bold text-navy-900">Not available yet</h1>
            <p className="text-sm text-slate-600">{message}</p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                href={user ? '/dashboard' : '/login'}
                className="inline-flex min-h-[40px] items-center justify-center rounded-full bg-navy-900 px-5 py-2 text-sm font-semibold text-white hover:bg-royal-600"
              >
                {user ? 'Back to dashboard' : 'Back to sign in'}
              </Link>
            </div>
          </div>
        )}

        {(state === 'expired' || state === 'missing' || state === 'error') && (
          <div className="space-y-4">
            <MailCheck className="mx-auto h-11 w-11 text-amber-600" aria-hidden="true" />
            <h1 className="font-display text-2xl font-bold text-navy-900">
              {state === 'missing'
                ? 'Verification link missing'
                : state === 'expired'
                  ? 'Link expired or invalid'
                  : 'Could not verify email'}
            </h1>
            <p className="text-sm text-slate-600">
              {state === 'missing'
                ? 'Open the verification link from your email, or request a new one below.'
                : message}
            </p>
            <div className="flex flex-col items-center gap-3 pt-2">
              {user ? (
                <button
                  type="button"
                  disabled={resending || cooldown > 0}
                  onClick={() => void handleResend()}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-royal-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-navy-900 disabled:opacity-60"
                >
                  {resending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend verification email'}
                </button>
              ) : (
                <Link
                  href="/login?redirect=/dashboard"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-royal-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-navy-900"
                >
                  Sign in to resend
                </Link>
              )}
              <Link href="/" className="text-sm font-semibold text-slate-600 hover:text-navy-900">
                Back to home
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="flex min-h-screen flex-col bg-ice-50">
      <div className="bg-gradient-to-b from-[#EDF4FD] to-ice-50">
        <Navbar />
      </div>
      {isFeatureEnabled('emailVerification') ? (
        <Suspense fallback={<div className="flex-1 py-16 text-center text-sm">Loading...</div>}>
          <VerifyEmailContent />
        </Suspense>
      ) : (
        <main className="flex flex-1 items-center justify-center px-4 py-12">
          <ComingSoonPanel
            title="Email verification is coming soon"
            message="You do not need to verify your email yet. You can sign in and use your account now."
            primary={{ href: '/login', label: 'Sign in' }}
            secondary={{ href: '/explore', label: 'Explore opportunities' }}
          />
        </main>
      )}
      <Footer />
    </div>
  );
}
