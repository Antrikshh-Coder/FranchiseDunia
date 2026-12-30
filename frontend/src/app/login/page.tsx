'use client';

import { ArrowRight, KeyRound, Lock, Mail, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState, type FormEvent } from 'react';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/navigation/Navbar';
import { useAuth } from '@/context/AuthContext';
import { ApiClientError } from '@/lib/api';
import { isFeatureEnabled } from '@/lib/features';

function getSafeRedirect(raw: string | null): string {
  if (!raw) return '/dashboard';
  // Resolve like the browser does, so "//host", "/\host" and "/<tab>/host" cannot leave the site.
  try {
    const base = 'http://internal.invalid';
    const url = new URL(raw, base);
    if (!raw.startsWith('/') || url.origin !== base || url.pathname.startsWith('//')) {
      return '/dashboard';
    }
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return '/dashboard';
  }
}

const LOCAL_HOST = /^(localhost|127\.0\.0\.1|10\.[\d.]+|192\.168\.[\d.]+|172\.(1[6-9]|2\d|3[01])\.[\d.]+)$/;

/**
 * The demo accounts only exist on a developer's computer, so the buttons show when the site is
 * opened there or over the same Wi-Fi. NEXT_PUBLIC_SHOW_DEMO_LOGIN=true or false overrides this.
 */
function useShowDemoLogin(): boolean {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const setting = process.env.NEXT_PUBLIC_SHOW_DEMO_LOGIN;
    setShow(setting ? setting === 'true' : LOCAL_HOST.test(window.location.hostname));
  }, []);
  return show;
}

function LoginFormContent() {
  const showDemoLogin = useShowDemoLogin();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = getSafeRedirect(searchParams.get('redirect'));
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email, password);
      router.push(redirectPath);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.message);
      } else {
        setError('Sign-in service is temporarily unavailable. Please try again shortly.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoAccount = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('DemoPass123!');
    setError(null);
  };

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-5">
        <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-card sm:p-8">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-ice-100 text-royal-600">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-display text-2xl font-bold text-navy-900">Sign In</h1>
              <p className="text-xs text-slate-500">
                Access your FranchiseDunia workspace & messages
              </p>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-xs font-semibold text-navy-900">
                Email Address
              </label>
              <div className="relative mt-1.5">
                <Mail
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                  aria-hidden="true"
                />
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full rounded-xl border border-slate-200 bg-ice-50/50 py-2.5 pl-10 pr-3 text-sm text-navy-900 focus:border-electric-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="login-password" className="block text-xs font-semibold text-navy-900">
                  Password
                </label>
                {isFeatureEnabled('passwordReset') && (
                  <Link
                    href="/forgot-password"
                    className="-my-2 inline-flex min-h-[40px] items-center text-xs font-semibold text-royal-600 hover:underline"
                  >
                    Forgot password?
                  </Link>
                )}
              </div>
              <div className="relative mt-1.5">
                <KeyRound
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                  aria-hidden="true"
                />
                <input
                  id="login-password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-200 bg-ice-50/50 py-2.5 pl-10 pr-3 text-sm text-navy-900 focus:border-electric-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-royal-600 to-navy-900 px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:brightness-110 disabled:opacity-60"
            >
              {submitting ? 'Signing In...' : 'Login to FranchiseDunia'}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-slate-600">
            New to FranchiseDunia?{' '}
            <Link href="/register" className="font-semibold text-royal-600 hover:underline">
              Create an account
            </Link>
          </p>
        </div>

        {/* One-Click Demo Accounts for Investor Pitch & Evaluation */}
        {showDemoLogin && (
          <div className="rounded-2xl border border-slate-200/90 bg-white/90 p-4 shadow-sm">
            <p className="flex items-center gap-1.5 text-xs font-bold text-navy-900">
              <Sparkles className="h-3.5 w-3.5 text-electric-500" aria-hidden="true" />
              Quick Evaluation Accounts (Interactive Demo)
            </p>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => fillDemoAccount('investor@demo.franchisedunia.local')}
                className="rounded-xl border border-slate-200 bg-ice-50 px-2.5 py-2 text-xs font-semibold text-navy-900 hover:border-electric-400"
              >
                Demo Investor
              </button>
              <button
                type="button"
                onClick={() => fillDemoAccount('brand@demo.franchisedunia.local')}
                className="rounded-xl border border-slate-200 bg-ice-50 px-2.5 py-2 text-xs font-semibold text-navy-900 hover:border-electric-400"
              >
                Demo Brand
              </button>
              <button
                type="button"
                onClick={() => fillDemoAccount('admin@demo.franchisedunia.local')}
                className="rounded-xl border border-slate-200 bg-ice-50 px-2.5 py-2 text-xs font-semibold text-emerald-800 hover:border-emerald-400"
              >
                Demo Admin
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col bg-ice-50">
      <div className="bg-gradient-to-b from-[#EDF4FD] to-ice-50">
        <Navbar />
      </div>
      <Suspense fallback={<div className="flex-1 py-16 text-center text-sm">Loading...</div>}>
        <LoginFormContent />
      </Suspense>
      <Footer />
    </div>
  );
}
