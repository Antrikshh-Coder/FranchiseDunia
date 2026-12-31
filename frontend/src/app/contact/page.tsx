'use client';

import { ArrowRight, Building2, CheckCircle2, Globe, Loader2, Mail, ShieldCheck } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/navigation/Navbar';
import { useAuth } from '@/context/AuthContext';
import { ApiClientError, apiFetch } from '@/lib/api';

const INQUIRY_TYPES = [
  { value: 'partnership', label: 'Strategic Partnership' },
  { value: 'brand_onboarding', label: 'Franchise Brand Onboarding' },
  { value: 'investor_relations', label: 'Investor & Ecosystem Inquiry' },
  { value: 'event_organiser', label: 'Exhibition & Event Listing' },
  { value: 'general', label: 'General Business Support' },
];

export default function ContactPage() {
  const { user, token } = useAuth();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [organizationName, setOrganizationName] = useState('');
  const [country, setCountry] = useState(user?.country || '');
  const [inquiryType, setInquiryType] = useState('partnership');
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  // The account loads after the page does. Fill only what the visitor has not typed yet.
  useEffect(() => {
    if (!user) return;
    setFullName((prev) => prev || user.fullName);
    setEmail((prev) => prev || user.email);
    setCountry((prev) => prev || user.country || '');
  }, [user]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await apiFetch<{
        inquiry: { referenceCode: string; status: string };
      }>('/inquiries', {
        method: 'POST',
        token,
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          organizationName: organizationName.trim(),
          country: country.trim(),
          inquiryType,
          message: message.trim(),
        }),
      });
      setSubmittedRef(res.data.inquiry.referenceCode);
      setMessage('');
    } catch (err) {
      if (err instanceof ApiClientError) {
        setErrorMsg(err.message);
      } else {
        setErrorMsg(
          'Unable to submit your enquiry right now because the enquiry service is temporarily unreachable.'
        );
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

      <main className="flex-1 py-12 sm:py-16">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-6 lg:col-span-5">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-ice-100 text-royal-600">
              <Mail className="h-5 w-5" aria-hidden="true" />
            </span>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
              Connect With Our Team
            </h1>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              Reach out for franchise brand onboarding, strategic partnerships, exhibition listings,
              or commercial discussions with FranchiseDunia.
            </p>

            <div className="space-y-3 rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
              <div className="flex items-start gap-3">
                <Building2 className="mt-0.5 h-5 w-5 shrink-0 text-royal-600" aria-hidden="true" />
                <div>
                  <p className="font-display text-sm font-bold text-navy-900">
                    Franchise & Corporate Onboarding
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Guidance on multi-unit territory showcases and verified business profiles.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Globe className="mt-0.5 h-5 w-5 shrink-0 text-royal-600" aria-hidden="true" />
                <div>
                  <p className="font-display text-sm font-bold text-navy-900">
                    International Summits & Expos
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Feature regional trade shows and networking events on the global calendar.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-royal-600" aria-hidden="true" />
                <div>
                  <p className="font-display text-sm font-bold text-navy-900">
                    Transparent Review & Governance
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Every submitted enquiry generates a tracked reference code for follow-up.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card sm:p-8">
              {submittedRef ? (
                <div className="space-y-4 py-6 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                    <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
                  </div>
                  <h2 className="font-display text-2xl font-bold text-navy-900">
                    Enquiry Received
                  </h2>
                  <p className="mx-auto max-w-md text-sm text-slate-600">
                    Thank you for contacting FranchiseDunia. Your enquiry has been recorded under
                    reference code:
                  </p>
                  <p className="inline-block rounded-xl bg-navy-950 px-4 py-2 font-mono text-sm font-bold text-cyan-300">
                    {submittedRef}
                  </p>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => setSubmittedRef(null)}
                      className="rounded-full border border-slate-300 px-5 py-2 text-xs font-semibold text-navy-900 hover:bg-slate-50"
                    >
                      Send Another Enquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <h2 className="font-display text-xl font-bold text-navy-900">
                    Business Enquiry Form
                  </h2>

                  {errorMsg && (
                    <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
                      {errorMsg}
                    </div>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="text-xs font-semibold text-navy-900">Full Name *</span>
                      <input
                        type="text"
                        required
                        minLength={2}
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Alex Morgan"
                        className="mt-1.5 w-full rounded-xl border border-slate-200 bg-ice-50/50 px-3.5 py-2.5 text-sm text-navy-900 focus:border-electric-500 focus:bg-white focus:outline-none"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-semibold text-navy-900">Business Email *</span>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="alex@company.com"
                        className="mt-1.5 w-full rounded-xl border border-slate-200 bg-ice-50/50 px-3.5 py-2.5 text-sm text-navy-900 focus:border-electric-500 focus:bg-white focus:outline-none"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-semibold text-navy-900">Organisation Name</span>
                      <input
                        type="text"
                        value={organizationName}
                        onChange={(e) => setOrganizationName(e.target.value)}
                        placeholder="Company or Investment Group"
                        className="mt-1.5 w-full rounded-xl border border-slate-200 bg-ice-50/50 px-3.5 py-2.5 text-sm text-navy-900 focus:border-electric-500 focus:bg-white focus:outline-none"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-semibold text-navy-900">Country / Market *</span>
                      <input
                        type="text"
                        required
                        minLength={2}
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        placeholder="United Kingdom, UAE, Singapore..."
                        className="mt-1.5 w-full rounded-xl border border-slate-200 bg-ice-50/50 px-3.5 py-2.5 text-sm text-navy-900 focus:border-electric-500 focus:bg-white focus:outline-none"
                      />
                    </label>
                  </div>

                  <label className="block">
                    <span className="text-xs font-semibold text-navy-900">Enquiry Category</span>
                    <select
                      value={inquiryType}
                      onChange={(e) => setInquiryType(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-navy-900 focus:border-electric-500 focus:outline-none"
                    >
                      {INQUIRY_TYPES.map((t) => (
                        <option key={t.value} value={t.value}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block">
                    <span className="text-xs font-semibold text-navy-900">
                      How can we collaborate? *
                    </span>
                    <textarea
                      required
                      minLength={15}
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Share your brand expansion goals, partnership focus, or event details..."
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-ice-50/50 px-3.5 py-2.5 text-sm text-navy-900 focus:border-electric-500 focus:bg-white focus:outline-none"
                    />
                  </label>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#0E43B3] to-[#082257] px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:brightness-110 disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        Submitting Enquiry...
                      </>
                    ) : (
                      <>
                        Submit Business Enquiry
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
