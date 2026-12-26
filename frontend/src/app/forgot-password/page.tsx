'use client';

import { AlertTriangle, ArrowLeft, CheckCircle2, Loader2, Mail } from 'lucide-react';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/navigation/Navbar';
import { ComingSoonPanel } from '@/components/ui/ComingSoonPanel';
import { ApiClientError } from '@/lib/api';
import { isFeatureEnabled } from '@/lib/features';
import { forgotPassword } from '@/lib/sprintApi';

function ForgotPasswordUnavailable() {
  return (
    <div className="flex min-h-screen flex-col bg-ice-50">
      <div className="bg-gradient-to-b from-[#EDF4FD] to-ice-50">
        <Navbar />
      </div>
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <ComingSoonPanel
          title="Password reset is coming soon"
          message="You cannot reset a password online yet. Contact us and we will help you with your account."
          primary={{ href: '/contact', label: 'Contact us' }}
          secondary={{ href: '/login', label: 'Back to sign in' }}
        />
      </main>
      <Footer />
    </div>
  );
}

export default function ForgotPasswordPage() {
  return isFeatureEnabled('passwordReset') ? <ForgotPasswordForm /> : <ForgotPasswordUnavailable />;
}

function ForgotPasswordForm() {
  const [email, setEmail] = useState('');
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);

    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setFieldError('Enter a valid email address.');
      document.getElementById('forgot-email')?.focus();
      return;
    }

    setFieldError(null);
    setSubmitting(true);
    try {
      await forgotPassword(trimmed);
      setSubmitted(true);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 404) {
        setServerError('Password reset is not available yet (HTTP 404). Please try again later.');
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
    <div className="flex min-h-screen flex-col bg-ice-50">
      <div className="bg-gradient-to-b from-[#EDF4FD] to-ice-50">
        <Navbar />
      </div>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-card sm:p-8">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-ice-100 text-royal-600">
              <Mail className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-display text-2xl font-bold text-navy-900">Forgot password</h1>
              <p className="text-xs text-slate-600">We will send you a link to set a new one</p>
            </div>
          </div>

          {submitted ? (
            <div className="mt-6 space-y-5">
              <div
                role="status"
                className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"
              >
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
                <p>If an account exists for this email, we have sent a reset link.</p>
              </div>
              <Link
                href="/login"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-navy-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-royal-600"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to sign in
              </Link>
            </div>
          ) : (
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
                <label htmlFor="forgot-email" className="block text-sm font-semibold text-navy-900">
                  Email address
                </label>
                <input
                  id="forgot-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldError) setFieldError(null);
                  }}
                  placeholder="you@company.com"
                  aria-invalid={Boolean(fieldError)}
                  aria-describedby={fieldError ? 'forgot-email-error' : undefined}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 placeholder:text-slate-500 focus:border-electric-500 focus:outline-none focus:ring-2 focus:ring-electric-500/30"
                />
                {fieldError && (
                  <p id="forgot-email-error" className="mt-1.5 text-sm text-rose-700">
                    {fieldError}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-royal-600 to-navy-900 px-6 py-2.5 text-sm font-semibold text-white shadow-md transition hover:brightness-110 disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                {submitting ? 'Sending link...' : 'Send reset link'}
              </button>

              <p className="pt-2 text-center text-sm text-slate-600">
                <Link
                  href="/login"
                  className="inline-flex min-h-[40px] items-center gap-1.5 font-semibold text-royal-600 hover:underline"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Back to sign in
                </Link>
              </p>
            </form>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
