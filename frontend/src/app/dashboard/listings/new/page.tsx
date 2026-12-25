'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  Globe,
  Loader2,
  Lock,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { Navbar } from '@/components/navigation/Navbar';
import { Footer } from '@/components/layout/Footer';
import { useAuth } from '@/context/AuthContext';
import { ApiClientError, apiFetch } from '@/lib/api';

type OpportunityTypeOption =
  | 'franchise'
  | 'business_for_sale'
  | 'joint_venture'
  | 'strategic_partnership'
  | 'investment';

const OPPORTUNITY_CATEGORIES: Array<{
  id: OpportunityTypeOption;
  label: string;
  subtitle: string;
}> = [
  { id: 'franchise', label: 'Franchise Opportunity', subtitle: 'Unit or master franchise expansion' },
  { id: 'business_for_sale', label: 'Business for Sale', subtitle: 'Operating business exit or majority stake' },
  { id: 'joint_venture', label: 'Joint Venture', subtitle: 'Co-owned SPV, factory, or market entry' },
  { id: 'strategic_partnership', label: 'Strategic Partnership', subtitle: 'Distribution, OEM, or commercial alliance' },
  { id: 'investment', label: 'Investment Opportunity', subtitle: 'Subject to jurisdiction compliance allowlist' },
];

const CURRENCY_OPTIONS = ['USD', 'EUR', 'GBP', 'AED', 'SGD', 'INR', 'CAD', 'AUD'];

export default function NewOpportunityPage() {
  const router = useRouter();
  const { user, organizations, token, loading: authLoading } = useAuth();

  const [opportunityType, setOpportunityType] = useState<OpportunityTypeOption>('franchise');
  const [organizationId, setOrganizationId] = useState<string>('');
  const [sector, setSector] = useState('Food & Beverage');
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [description, setDescription] = useState('');
  const [country, setCountry] = useState('United Arab Emirates');
  const [city, setCity] = useState('Dubai');
  const [targetRegionsInput, setTargetRegionsInput] = useState('United Arab Emirates, Saudi Arabia, United Kingdom');
  const [currency, setCurrency] = useState('USD');
  const [financialMinMajor, setFinancialMinMajor] = useState('75000');
  const [financialMaxMajor, setFinancialMaxMajor] = useState('220000');
  const [confidentialMode, setConfidentialMode] = useState(false);
  const [highlightsInput, setHighlightsInput] = useState(
    'Proven unit economics\nTurnkey launch & site selection support\nMulti-unit regional exclusivity available',
  );

  // Category-specific structured details
  const [franchiseFeeMajor, setFranchiseFeeMajor] = useState('35000');
  const [royaltyPercent, setRoyaltyPercent] = useState('6');
  const [annualRevenueMajor, setAnnualRevenueMajor] = useState('1200000');
  const [ebitdaMajor, setEbitdaMajor] = useState('260000');
  const [jvStructure, setJvStructure] = useState('50/50 Equity SPV');
  const [partnershipScope, setPartnershipScope] = useState('Regional distribution & co-marketing');
  const [instrumentType, setInstrumentType] = useState('Qualified Private Equity / Syndication');

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [created, setCreated] = useState<{ slug: string; status: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMessage(null);
    setErrorCode(null);

    const minMinor = Math.max(0, Math.round((Number(financialMinMajor) || 0) * 100));
    const maxMinor = Math.max(0, Math.round((Number(financialMaxMajor) || 0) * 100));

    const targetRegions = targetRegionsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const highlights = highlightsInput
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    let details: Record<string, unknown> = {};
    if (opportunityType === 'franchise') {
      details = {
        franchiseFeeMinor: Math.max(0, Math.round((Number(franchiseFeeMajor) || 0) * 100)),
        royaltyBps: Math.max(0, Math.round((Number(royaltyPercent) || 0) * 100)),
        supportModel: 'Training, Playbooks & Site Advisory',
      };
    } else if (opportunityType === 'business_for_sale') {
      details = {
        annualRevenueMinor: Math.max(0, Math.round((Number(annualRevenueMajor) || 0) * 100)),
        ebitdaMinor: Math.max(0, Math.round((Number(ebitdaMajor) || 0) * 100)),
        reasonForSale: 'Founder succession & growth scale-up',
      };
    } else if (opportunityType === 'joint_venture') {
      details = {
        proposedStructure: jvStructure,
        partnerContribution: 'Local regulatory licensing, land/ops & working capital',
      };
    } else if (opportunityType === 'strategic_partnership') {
      details = {
        partnershipScope,
        exclusivityAvailable: true,
      };
    } else {
      details = {
        instrumentType,
        regulatoryDisclosureAccepted: true,
      };
    }

    try {
      const res = await apiFetch<{ opportunity: { _id: string; slug: string; title: string; status: string } }>(
        '/opportunities',
        {
          method: 'POST',
          token,
          body: JSON.stringify({
            organizationId: organizationId || organizations[0]?._id || undefined,
            opportunityType,
            sector: sector.trim(),
            title: title.trim(),
            summary: summary.trim(),
            description: description.trim(),
            country: country.trim(),
            city: city.trim(),
            targetRegions,
            currency,
            financialMinMinor: minMinor,
            financialMaxMinor: maxMinor,
            confidentialMode,
            details,
            highlights,
          }),
        },
      );

      setCreated(res.data.opportunity);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setErrorCode(err.code);
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Could not create listing. Please check your connection and inputs.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#f4f7fb] flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center pt-24">
          <Loader2 className="w-6 h-6 animate-spin text-[#1c59df]" />
        </main>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#f4f7fb] flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center px-4 pt-28 pb-16">
          <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 p-8 text-center shadow-lg">
            <ShieldAlert className="w-10 h-10 text-[#1c59df] mx-auto mb-3" />
            <h1 className="text-xl font-bold text-[#0f2650]">Sign in required</h1>
            <p className="mt-2 text-sm text-slate-600">
              You need an authenticated FranchiseDunia account before publishing opportunities.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link href="/login" className="px-5 py-2.5 rounded-full bg-[#1c59df] text-white text-sm font-semibold">
                Log in
              </Link>
              <Link href="/register" className="px-5 py-2.5 rounded-full border border-slate-300 text-slate-700 text-sm font-semibold">
                Register
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f7fb] flex flex-col">
      <Navbar />

      <main className="flex-1 pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-6">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-[#0f2650]"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Dashboard
            </Link>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
            <div className="bg-gradient-to-r from-[#091c43] via-[#0d275a] to-[#153f8f] px-6 sm:px-8 py-6 text-white">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-200 mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                Opportunity Publisher
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold">Publish a Global Opportunity</h1>
              <p className="mt-1 text-sm text-sky-100/80">
                Listings start as Unverified until legal registration documents pass FranchiseDunia admin review.
              </p>
            </div>

            {created ? (
              <div className="p-8 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h2 className="text-2xl font-bold text-[#0f2650]">
                  {created.status === 'published' ? 'Opportunity Published' : 'Submitted for Review'}
                </h2>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  {created.status === 'published'
                    ? 'Your opportunity is now live in the marketplace. You can submit verification credentials from your Workspace.'
                    : 'Our team will review your listing before it appears in the marketplace. You can follow its status in your Workspace.'}
                </p>
                <div className="pt-2 flex flex-wrap justify-center gap-3">
                  {created.status === 'published' && (
                    <Link
                      href={`/opportunities/${created.slug}`}
                      className="px-6 py-2.5 rounded-full bg-[#1c59df] text-white text-sm font-semibold hover:bg-[#1447b8]"
                    >
                      View Live Listing →
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => router.push('/dashboard')}
                    className="px-6 py-2.5 rounded-full border border-slate-300 text-slate-700 text-sm font-semibold hover:bg-slate-50"
                  >
                    Return to Workspace
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-7">
                {errorMessage && (
                  <div
                    className={`rounded-2xl border p-4 text-sm flex items-start gap-3 ${
                      errorCode === 'JURISDICTION_NOT_ENABLED'
                        ? 'border-amber-300 bg-amber-50 text-amber-900'
                        : 'border-rose-200 bg-rose-50 text-rose-800'
                    }`}
                  >
                    <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold">
                        {errorCode === 'JURISDICTION_NOT_ENABLED'
                          ? 'Investment Jurisdiction Compliance Gate (403)'
                          : 'Unable to publish listing'}
                      </div>
                      <p className="mt-0.5">{errorMessage}</p>
                    </div>
                  </div>
                )}

                {/* Category Selection */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                    1. Select Opportunity Category
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {OPPORTUNITY_CATEGORIES.map((cat) => {
                      const active = opportunityType === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setOpportunityType(cat.id)}
                          className={`text-left rounded-2xl border p-4 transition ${
                            active
                              ? 'border-[#1c59df] bg-blue-50/70 ring-2 ring-[#1c59df]/20'
                              : 'border-slate-200 hover:border-slate-300 bg-white'
                          }`}
                        >
                          <div className="font-bold text-sm text-[#0f2650]">{cat.label}</div>
                          <div className="text-xs text-slate-500 mt-1">{cat.subtitle}</div>
                        </button>
                      );
                    })}
                  </div>
                  {opportunityType === 'investment' && (
                    <div className="mt-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-3.5 text-xs text-amber-900 flex items-start gap-2.5">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                      <span>
                        <strong>Compliance Notice:</strong> Securities and investment offerings are disabled by default across all jurisdictions unless legal sign-off has been granted by FranchiseDunia compliance administrators.
                      </span>
                    </div>
                  )}
                </div>

                {/* Organization & Core Metadata */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {organizations.length > 0 && (
                    <label className="block sm:col-span-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5" />
                        Publishing Organization
                      </span>
                      <select
                        value={organizationId || organizations[0]._id}
                        onChange={(e) => setOrganizationId(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white"
                      >
                        {organizations.map((org) => (
                          <option key={org._id} value={org._id}>
                            {org.name} ({org.entityType.replace(/_/g, ' ')})
                          </option>
                        ))}
                      </select>
                    </label>
                  )}

                  <label className="block sm:col-span-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Opportunity Title *
                    </span>
                    <input
                      type="text"
                      required
                      minLength={6}
                      maxLength={140}
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g., NordRoast Specialty Coffee — GCC Master Franchise"
                      className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </label>

                  <label className="block">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Industry Sector *
                    </span>
                    <input
                      type="text"
                      required
                      value={sector}
                      onChange={(e) => setSector(e.target.value)}
                      placeholder="Food & Beverage, Healthcare, SaaS, Retail..."
                      className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </label>

                  <label className="block">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5" />
                      Primary Country *
                    </span>
                    <input
                      type="text"
                      required
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      placeholder="e.g., United Arab Emirates"
                      className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </label>

                  <label className="block">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Primary City *</span>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g., Dubai"
                      className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </label>

                  <label className="block">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Target Expansion Regions (comma-separated)
                    </span>
                    <input
                      type="text"
                      value={targetRegionsInput}
                      onChange={(e) => setTargetRegionsInput(e.target.value)}
                      placeholder="United Arab Emirates, Saudi Arabia, Singapore"
                      className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </label>
                </div>

                {/* Narrative */}
                <div className="space-y-4">
                  <label className="block">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Executive Summary (Public Teaser) *
                    </span>
                    <textarea
                      required
                      minLength={10}
                      maxLength={400}
                      rows={2}
                      value={summary}
                      onChange={(e) => setSummary(e.target.value)}
                      placeholder="Concise 1-2 sentence overview visible in Explore search cards and comparison tables..."
                      className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </label>

                  <label className="block">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Full Opportunity Memo *
                    </span>
                    <textarea
                      required
                      minLength={15}
                      maxLength={8000}
                      rows={5}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe business model, unit traction, territory rights, operational support, and ideal partner profile..."
                      className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </label>
                </div>

                {/* Financials */}
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-4">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    2. Financial Requirements (Stored as Exact Integer Minor Units in Native Currency)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <label className="block">
                      <span className="text-xs font-semibold text-slate-600">Currency (ISO 4217)</span>
                      <select
                        value={currency}
                        onChange={(e) => setCurrency(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                      >
                        {CURRENCY_OPTIONS.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block">
                      <span className="text-xs font-semibold text-slate-600">Minimum Investment ({currency})</span>
                      <input
                        type="number"
                        min={0}
                        value={financialMinMajor}
                        onChange={(e) => setFinancialMinMajor(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                      />
                    </label>

                    <label className="block">
                      <span className="text-xs font-semibold text-slate-600">Maximum Investment ({currency})</span>
                      <input
                        type="number"
                        min={0}
                        value={financialMaxMajor}
                        onChange={(e) => setFinancialMaxMajor(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                      />
                    </label>
                  </div>

                  {/* Category-specific fields */}
                  {opportunityType === 'franchise' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200">
                      <label className="block">
                        <span className="text-xs font-semibold text-slate-600">Franchise Fee ({currency})</span>
                        <input
                          type="number"
                          min={0}
                          value={franchiseFeeMajor}
                          onChange={(e) => setFranchiseFeeMajor(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                        />
                      </label>
                      <label className="block">
                        <span className="text-xs font-semibold text-slate-600">Ongoing Royalty (%)</span>
                        <input
                          type="number"
                          min={0}
                          max={50}
                          step="0.5"
                          value={royaltyPercent}
                          onChange={(e) => setRoyaltyPercent(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                        />
                      </label>
                    </div>
                  )}

                  {opportunityType === 'business_for_sale' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200">
                      <label className="block">
                        <span className="text-xs font-semibold text-slate-600">Annual Revenue ({currency})</span>
                        <input
                          type="number"
                          min={0}
                          value={annualRevenueMajor}
                          onChange={(e) => setAnnualRevenueMajor(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                        />
                      </label>
                      <label className="block">
                        <span className="text-xs font-semibold text-slate-600">Annual EBITDA ({currency})</span>
                        <input
                          type="number"
                          min={0}
                          value={ebitdaMajor}
                          onChange={(e) => setEbitdaMajor(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                        />
                      </label>
                    </div>
                  )}

                  {opportunityType === 'joint_venture' && (
                    <div className="pt-2 border-t border-slate-200">
                      <label className="block">
                        <span className="text-xs font-semibold text-slate-600">Proposed JV Equity Structure</span>
                        <input
                          type="text"
                          value={jvStructure}
                          onChange={(e) => setJvStructure(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                        />
                      </label>
                    </div>
                  )}

                  {opportunityType === 'strategic_partnership' && (
                    <div className="pt-2 border-t border-slate-200">
                      <label className="block">
                        <span className="text-xs font-semibold text-slate-600">Partnership Scope</span>
                        <input
                          type="text"
                          value={partnershipScope}
                          onChange={(e) => setPartnershipScope(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                        />
                      </label>
                    </div>
                  )}

                  {opportunityType === 'investment' && (
                    <div className="pt-2 border-t border-slate-200">
                      <label className="block">
                        <span className="text-xs font-semibold text-slate-600">Offering Structure</span>
                        <input
                          type="text"
                          value={instrumentType}
                          onChange={(e) => setInstrumentType(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                        />
                      </label>
                    </div>
                  )}
                </div>

                {/* Highlights & Confidentiality */}
                <div className="space-y-4">
                  <label className="block">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Key Highlights (One per line)
                    </span>
                    <textarea
                      rows={3}
                      value={highlightsInput}
                      onChange={(e) => setHighlightsInput(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </label>

                  <label className="flex items-start gap-3 rounded-2xl border border-slate-200 p-4 cursor-pointer hover:bg-slate-50">
                    <input
                      type="checkbox"
                      checked={confidentialMode}
                      onChange={(e) => setConfidentialMode(e.target.checked)}
                      className="mt-1 h-4 w-4 rounded border-slate-300 text-[#1c59df]"
                    />
                    <div>
                      <div className="text-sm font-bold text-[#0f2650] flex items-center gap-1.5">
                        <Lock className="w-4 h-4 text-[#1c59df]" />
                        Enable Confidential Teaser Mode
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Masks sensitive identity and financials publicly until you approve an incoming connection request.
                      </p>
                    </div>
                  </label>
                </div>

                <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-200">
                  <Link
                    href="/dashboard"
                    className="px-5 py-2.5 rounded-full border border-slate-300 text-slate-700 text-sm font-semibold hover:bg-slate-50"
                  >
                    Cancel
                  </Link>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-[#1c59df] to-[#0d3b9e] text-white text-sm font-semibold shadow-md hover:opacity-95 disabled:opacity-50"
                  >
                    {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    {submitting ? 'Publishing Opportunity...' : 'Publish Opportunity'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
