'use client';

import { ArrowRight, Globe, KeyRound, Mail, User, UserPlus } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/navigation/Navbar';
import { useAuth } from '@/context/AuthContext';
import { ApiClientError } from '@/lib/api';

const ROLE_OPTIONS = [
  { id: 'investor', label: 'Investor / Buyer' },
  { id: 'entrepreneur', label: 'Entrepreneur' },
  { id: 'franchise_brand', label: 'Franchise Brand' },
  { id: 'business_owner', label: 'Business Owner / Seller' },
  { id: 'event_organiser', label: 'Event Organiser' },
];

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [country, setCountry] = useState('India');
  const [selectedRoles, setSelectedRoles] = useState<string[]>(['investor']);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleRole = (roleId: string) => {
    setSelectedRoles((prev) =>
      prev.includes(roleId)
        ? prev.length > 1
          ? prev.filter((r) => r !== roleId)
          : prev
        : [...prev, roleId]
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!acceptedTerms) {
      setError('Please accept the Terms & Conditions to create your account.');
      return;
    }
    setSubmitting(true);
    try {
      await register({
        fullName,
        email,
        password,
        country,
        businessRoles: selectedRoles,
        acceptedTerms: true,
      });
      router.push('/dashboard');
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.message);
      } else {
        setError('Registration service is temporarily unavailable. Please try again shortly.');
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
        <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-7 shadow-card sm:p-8">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-ice-100 text-royal-600">
              <UserPlus className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-display text-2xl font-bold text-navy-900">
                Join FranchiseDunia
              </h1>
              <p className="text-xs text-slate-500">
                Create your multi-role account to connect, list, and RSVP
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
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="register-name" className="block text-xs font-semibold text-navy-900">
                  Full Name
                </label>
                <div className="relative mt-1.5">
                  <User
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                    aria-hidden="true"
                  />
                  <input
                    id="register-name"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    required
                    minLength={2}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Alex Morgan"
                    className="w-full rounded-xl border border-slate-200 bg-ice-50/50 py-2.5 pl-10 pr-3 text-sm text-navy-900 placeholder:text-slate-500 focus:border-electric-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="register-country"
                  className="block text-xs font-semibold text-navy-900"
                >
                  Country
                </label>
                <div className="relative mt-1.5">
                  <Globe
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                    aria-hidden="true"
                  />
                  <input
                    id="register-country"
                    name="country"
                    type="text"
                    autoComplete="country-name"
                    required
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder="India, United Kingdom..."
                    className="w-full rounded-xl border border-slate-200 bg-ice-50/50 py-2.5 pl-10 pr-3 text-sm text-navy-900 placeholder:text-slate-500 focus:border-electric-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="register-email" className="block text-xs font-semibold text-navy-900">
                Email Address
              </label>
              <div className="relative mt-1.5">
                <Mail
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                  aria-hidden="true"
                />
                <input
                  id="register-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full rounded-xl border border-slate-200 bg-ice-50/50 py-2.5 pl-10 pr-3 text-sm text-navy-900 placeholder:text-slate-500 focus:border-electric-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="register-password"
                className="block text-xs font-semibold text-navy-900"
              >
                Password (min 8 chars)
              </label>
              <div className="relative mt-1.5">
                <KeyRound
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                  aria-hidden="true"
                />
                <input
                  id="register-password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
                  className="w-full rounded-xl border border-slate-200 bg-ice-50/50 py-2.5 pl-10 pr-3 text-sm text-navy-900 placeholder:text-slate-500 focus:border-electric-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-navy-900">
                Select Your Business Roles (Multi-select)
              </span>
              <div className="mt-2 flex flex-wrap gap-2">
                {ROLE_OPTIONS.map((role) => {
                  const active = selectedRoles.includes(role.id);
                  return (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => toggleRole(role.id)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                        active
                          ? 'bg-royal-600 text-white shadow-sm'
                          : 'border border-slate-200 bg-ice-50 text-slate-700 hover:border-electric-400'
                      }`}
                    >
                      {role.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <label htmlFor="register-terms" className="flex items-start gap-2.5 pt-1 text-xs text-slate-600">
              <input
                id="register-terms"
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-royal-600 focus:ring-electric-500"
              />
              <span>
                I accept the{' '}
                <Link href="/terms" className="font-semibold text-royal-600 underline">
                  Terms & Conditions
                </Link>{' '}
                and{' '}
                <Link href="/privacy" className="font-semibold text-royal-600 underline">
                  Privacy Policy
                </Link>
                .
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-royal-600 to-navy-900 px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:brightness-110 disabled:opacity-60"
            >
              {submitting ? 'Creating Account...' : 'Create Free Account'}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-slate-600">
            Already have an account?{' '}
            <Link href="/login" className="font-semibold text-royal-600 hover:underline">
              Sign in here
            </Link>
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
