'use client';

import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Globe,
  Loader2,
  Lock,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent, type ReactNode } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { ApiClientError, apiFetch } from '@/lib/api';
import {
  formatSprintApiError,
  updateOpportunity,
  type OpportunityPayload,
} from '@/lib/sprintApi';

export type OpportunityTypeOption =
  | 'franchise'
  | 'business_for_sale'
  | 'joint_venture'
  | 'strategic_partnership'
  | 'investment';

export interface EditableOpportunity {
  _id: string;
  slug: string;
  organizationId?: string | { _id: string };
  opportunityType: string;
  sector: string;
  title: string;
  summary: string;
  description: string;
  country: string;
  city?: string;
  targetRegions?: string[];
  currency: string;
  financialMinMinor: number;
  financialMaxMinor: number;
  confidentialMode?: boolean;
  details?: Record<string, unknown>;
  highlights?: string[];
  status: string;
  moderationReason?: string | null;
}

const OPPORTUNITY_CATEGORIES: Array<{
  id: OpportunityTypeOption;
  label: string;
  subtitle: string;
}> = [
  { id: 'franchise', label: 'Franchise Opportunity', subtitle: 'Unit or master franchise expansion' },
  {
    id: 'business_for_sale',
    label: 'Business for Sale',
    subtitle: 'Operating business exit or majority stake',
  },
  { id: 'joint_venture', label: 'Joint Venture', subtitle: 'Co-owned SPV, factory, or market entry' },
  {
    id: 'strategic_partnership',
    label: 'Strategic Partnership',
    subtitle: 'Distribution, OEM, or commercial alliance',
  },
  {
    id: 'investment',
    label: 'Investment Opportunity',
    subtitle: 'Subject to jurisdiction compliance allowlist',
  },
];

const CURRENCY_OPTIONS = ['INR', 'USD', 'EUR', 'GBP', 'AED', 'SGD', 'CAD', 'AUD'];

/** The server stores amounts in paise or cents and refuses larger numbers. */
const MAX_AMOUNT = Number.MAX_SAFE_INTEGER / 100;

/** Keys that buildDetails writes. */
const FORM_DETAIL_KEYS = new Set([
  'franchiseFeeMinor',
  'royaltyBps',
  'supportModel',
  'annualRevenueMinor',
  'ebitdaMinor',
  'reasonForSale',
  'proposedStructure',
  'partnerContribution',
  'partnershipScope',
  'exclusivityAvailable',
  'instrumentType',
  'regulatoryDisclosureAccepted',
]);

const INPUT_CLASS =
  'mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 placeholder:text-slate-500 focus:border-electric-500 focus:outline-none focus:ring-2 focus:ring-electric-500/30';

const PRIMARY_BUTTON =
  'inline-flex items-center justify-center gap-2 rounded-full bg-royal-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-navy-900 disabled:opacity-60';
const SECONDARY_BUTTON =
  'inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-6 py-2.5 text-sm font-semibold text-navy-900 hover:border-electric-400';

function minorToMajorString(value: unknown): string {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return '';
  return String(value / 100);
}

function bpsToPercentString(value: unknown): string {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) return '';
  return String(value / 100);
}

function stringDetail(details: Record<string, unknown> | undefined, key: string): string {
  const val = details?.[key];
  return typeof val === 'string' ? val : '';
}

function toMinorUnits(raw: string): number {
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed <= 0) return 0;
  return Math.round(parsed * 100);
}

interface FormState {
  opportunityType: OpportunityTypeOption;
  organizationId: string;
  title: string;
  sector: string;
  country: string;
  city: string;
  targetRegionsInput: string;
  summary: string;
  description: string;
  currency: string;
  financialMinMajor: string;
  financialMaxMajor: string;
  highlightsInput: string;
  confidentialMode: boolean;
  // Category-specific visible fields
  franchiseFeeMajor: string;
  royaltyPercent: string;
  supportModel: string;
  annualRevenueMajor: string;
  ebitdaMajor: string;
  reasonForSale: string;
  jvStructure: string;
  partnerContribution: string;
  partnershipScope: string;
  exclusivityAvailable: boolean;
  instrumentType: string;
  regulatoryDisclosureAccepted: boolean;
}

type FormErrors = Partial<Record<keyof FormState, string>>;

function buildInitialState(initialData?: EditableOpportunity, defaultOrgId = ''): FormState {
  const d = initialData?.details;
  const orgId =
    typeof initialData?.organizationId === 'string'
      ? initialData.organizationId
      : initialData?.organizationId?._id ?? defaultOrgId;
  const validType = OPPORTUNITY_CATEGORIES.some((c) => c.id === initialData?.opportunityType)
    ? (initialData?.opportunityType as OpportunityTypeOption)
    : 'franchise';

  return {
    opportunityType: validType,
    organizationId: orgId,
    title: initialData?.title ?? '',
    sector: initialData?.sector ?? '',
    country: initialData?.country ?? 'India',
    city: initialData?.city ?? '',
    targetRegionsInput: initialData?.targetRegions?.join(', ') ?? '',
    summary: initialData?.summary ?? '',
    description: initialData?.description ?? '',
    currency: initialData?.currency ?? 'INR',
    financialMinMajor: initialData ? minorToMajorString(initialData.financialMinMinor) : '',
    financialMaxMajor: initialData ? minorToMajorString(initialData.financialMaxMinor) : '',
    highlightsInput: initialData?.highlights?.join('\n') ?? '',
    confidentialMode: Boolean(initialData?.confidentialMode),
    franchiseFeeMajor: minorToMajorString(d?.franchiseFeeMinor),
    royaltyPercent: bpsToPercentString(d?.royaltyBps),
    supportModel: stringDetail(d, 'supportModel'),
    annualRevenueMajor: minorToMajorString(d?.annualRevenueMinor),
    ebitdaMajor: minorToMajorString(d?.ebitdaMinor),
    reasonForSale: stringDetail(d, 'reasonForSale'),
    jvStructure: stringDetail(d, 'proposedStructure'),
    partnerContribution: stringDetail(d, 'partnerContribution'),
    partnershipScope: stringDetail(d, 'partnershipScope'),
    exclusivityAvailable: Boolean(d?.exclusivityAvailable),
    instrumentType: stringDetail(d, 'instrumentType'),
    regulatoryDisclosureAccepted: Boolean(d?.regulatoryDisclosureAccepted),
  };
}

function validateForm(form: FormState): FormErrors {
  const errors: FormErrors = {};
  if (form.title.trim().length < 6) errors.title = 'Use at least 6 characters.';
  if (form.sector.trim().length < 2) errors.sector = 'Enter an industry sector.';
  if (form.country.trim().length < 2) errors.country = 'Enter a country.';
  if (form.city.trim().length < 2) errors.city = 'Enter a city.';
  if (form.summary.trim().length < 10) errors.summary = 'Use at least 10 characters.';
  if (form.description.trim().length < 15) errors.description = 'Use at least 15 characters.';

  const hasMin = form.financialMinMajor.trim() !== '';
  const hasMax = form.financialMaxMajor.trim() !== '';
  const minVal = hasMin ? Number(form.financialMinMajor) : 0;
  const maxVal = hasMax ? Number(form.financialMaxMajor) : 0;

  if (hasMin && (!Number.isFinite(minVal) || minVal < 0 || minVal > MAX_AMOUNT)) {
    errors.financialMinMajor = 'Enter a valid amount.';
  }
  if (hasMax && (!Number.isFinite(maxVal) || maxVal < 0 || maxVal > MAX_AMOUNT)) {
    errors.financialMaxMajor = 'Enter a valid amount.';
  }
  if (!errors.financialMinMajor && !errors.financialMaxMajor && hasMax && maxVal > 0 && maxVal < minVal) {
    errors.financialMaxMajor = 'Maximum must be greater than or equal to minimum.';
  }

  const highlights = form.highlightsInput.split('\n');
  if (highlights.length > 20 || highlights.some((line) => line.trim().length > 200)) {
    errors.highlightsInput = 'Use at most 20 points of up to 200 characters each.';
  }
  const regions = form.targetRegionsInput.split(',');
  if (regions.length > 50 || regions.some((region) => region.trim().length > 80)) {
    errors.targetRegionsInput = 'Use at most 50 regions of up to 80 characters each.';
  }

  if (form.opportunityType === 'investment' && !form.regulatoryDisclosureAccepted) {
    errors.regulatoryDisclosureAccepted = 'Confirm the regulatory disclosure before submitting.';
  }

  return errors;
}

function Field({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-navy-900">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-note`} className="mt-1.5 text-sm text-rose-700">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-note`} className="mt-1.5 text-sm text-slate-500">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

interface ListingFormProps {
  mode: 'create' | 'edit';
  initialData?: EditableOpportunity;
}

export function ListingForm({ mode, initialData }: ListingFormProps) {
  const router = useRouter();
  const { organizations, token } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState<FormState>(() =>
    buildInitialState(initialData, organizations[0]?._id ?? '')
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<{ code: string | null; message: string } | null>(
    null
  );
  const [savedListing, setSavedListing] = useState<{ slug: string; status: string } | null>(null);

  const updateField = <K extends keyof FormState>(name: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const bindText = (name: Exclude<keyof FormState, 'confidentialMode' | 'exclusivityAvailable' | 'regulatoryDisclosureAccepted' | 'opportunityType'>) => ({
    id: name,
    name,
    value: form[name],
    onChange: (
      e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    ) => updateField(name, e.target.value),
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `${name}-note` : undefined,
    className: INPUT_CLASS,
  });

  const buildDetails = (): Record<string, unknown> => {
    if (form.opportunityType === 'franchise') {
      const details: Record<string, unknown> = {};
      if (form.franchiseFeeMajor.trim() !== '') {
        details.franchiseFeeMinor = toMinorUnits(form.franchiseFeeMajor);
      }
      if (form.royaltyPercent.trim() !== '') {
        const pct = Number(form.royaltyPercent);
        if (Number.isFinite(pct) && pct >= 0) details.royaltyBps = Math.round(pct * 100);
      }
      if (form.supportModel.trim()) details.supportModel = form.supportModel.trim();
      return details;
    }

    if (form.opportunityType === 'business_for_sale') {
      const details: Record<string, unknown> = {};
      if (form.annualRevenueMajor.trim() !== '') {
        details.annualRevenueMinor = toMinorUnits(form.annualRevenueMajor);
      }
      if (form.ebitdaMajor.trim() !== '') {
        details.ebitdaMinor = toMinorUnits(form.ebitdaMajor);
      }
      if (form.reasonForSale.trim()) details.reasonForSale = form.reasonForSale.trim();
      return details;
    }

    if (form.opportunityType === 'joint_venture') {
      const details: Record<string, unknown> = {};
      if (form.jvStructure.trim()) details.proposedStructure = form.jvStructure.trim();
      if (form.partnerContribution.trim()) {
        details.partnerContribution = form.partnerContribution.trim();
      }
      return details;
    }

    if (form.opportunityType === 'strategic_partnership') {
      const details: Record<string, unknown> = {};
      if (form.partnershipScope.trim()) details.partnershipScope = form.partnershipScope.trim();
      if (form.exclusivityAvailable) details.exclusivityAvailable = true;
      return details;
    }

    const details: Record<string, unknown> = {};
    if (form.instrumentType.trim()) details.instrumentType = form.instrumentType.trim();
    if (form.regulatoryDisclosureAccepted) details.regulatoryDisclosureAccepted = true;
    return details;
  };

  /** Saved details that this form has no field for, so that an edit does not delete them. */
  const keptDetails = (): Record<string, unknown> =>
    initialData?.opportunityType === form.opportunityType
      ? Object.fromEntries(
          Object.entries(initialData.details ?? {}).filter(([key]) => !FORM_DETAIL_KEYS.has(key))
        )
      : {};

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);

    const nextErrors = validateForm(form);
    setErrors(nextErrors);
    const firstInvalid = Object.keys(nextErrors)[0];
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus();
      return;
    }

    const targetRegions = form.targetRegionsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const highlights = form.highlightsInput
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload: OpportunityPayload = {
      organizationId: form.organizationId || organizations[0]?._id || undefined,
      opportunityType: form.opportunityType,
      sector: form.sector.trim(),
      title: form.title.trim(),
      summary: form.summary.trim(),
      description: form.description.trim(),
      country: form.country.trim(),
      city: form.city.trim(),
      targetRegions,
      currency: form.currency,
      financialMinMinor: toMinorUnits(form.financialMinMajor),
      financialMaxMinor: toMinorUnits(form.financialMaxMajor),
      confidentialMode: form.confidentialMode,
      details: { ...keptDetails(), ...buildDetails() },
      highlights,
    };

    setSubmitting(true);
    try {
      if (mode === 'edit' && initialData) {
        const res = await updateOpportunity(initialData._id, payload, token);
        toast.success('Listing changes saved.');
        setSavedListing(res.data.opportunity);
      } else {
        const res = await apiFetch<{
          opportunity: { _id: string; slug: string; title: string; status: string };
        }>('/opportunities', {
          method: 'POST',
          token,
          body: JSON.stringify(payload),
        });
        toast.success(
          res.data.opportunity.status === 'published'
            ? 'Opportunity published.'
            : 'Opportunity submitted for review.'
        );
        setSavedListing(res.data.opportunity);
      }
      window.scrollTo({ top: 0 });
    } catch (err) {
      const message =
        mode === 'edit'
          ? formatSprintApiError(err, 'Could not save listing changes. Please try again.')
          : err instanceof ApiClientError
            ? err.message
            : 'Could not create listing. Check your connection and try again.';
      setServerError({
        code: err instanceof ApiClientError ? err.code : null,
        message,
      });
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (savedListing) {
    const isLive = savedListing.status === 'published';
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-card">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" aria-hidden="true" />
        <h2 className="mt-4 font-display text-2xl font-bold text-navy-900">
          {mode === 'edit'
            ? 'Listing updated'
            : isLive
              ? 'Opportunity published'
              : 'Submitted for review'}
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
          {mode === 'edit'
            ? isLive
                ? 'Your changes are live on the marketplace.'
                : 'Our team will review your changes. The listing is hidden from the marketplace until they are approved.'
            : isLive
              ? 'Your listing is live on the marketplace. You can submit verification documents from your dashboard.'
              : 'Our team will review your listing before it appears on the marketplace.'}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {isLive && (
            <Link href={`/opportunities/${savedListing.slug}`} className={PRIMARY_BUTTON}>
              View live listing
            </Link>
          )}
          <button
            type="button"
            onClick={() => router.push('/dashboard')}
            className={SECONDARY_BUTTON}
          >
            Back to dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card">
      <div className="bg-gradient-to-r from-[#091c43] via-[#0d275a] to-[#153f8f] px-6 py-6 text-white sm:px-8">
        <div className="mb-2 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-200">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          {mode === 'edit' ? 'Edit Opportunity' : 'Opportunity Publisher'}
        </div>
        <h1 className="font-display text-2xl font-bold sm:text-3xl">
          {mode === 'edit' ? 'Edit listing details' : 'Create an opportunity listing'}
        </h1>
        <p className="mt-1 text-sm text-sky-100/85">
          {mode === 'edit'
            ? 'Update the details below. If changes were requested, address the reviewer note before saving.'
            : 'Listings start as unverified until legal registration documents pass admin review.'}
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-7 p-6 sm:p-8">
        {initialData?.moderationReason && (
          <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
            <div>
              <p className="font-bold">Reviewer note</p>
              <p className="mt-0.5">{initialData.moderationReason}</p>
            </div>
          </div>
        )}

        {serverError && (
          <div
            role="alert"
            className={`flex items-start gap-3 rounded-2xl border p-4 text-sm ${
              serverError.code === 'JURISDICTION_NOT_ENABLED'
                ? 'border-amber-300 bg-amber-50 text-amber-900'
                : 'border-rose-200 bg-rose-50 text-rose-800'
            }`}
          >
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-bold">
                {serverError.code === 'JURISDICTION_NOT_ENABLED'
                  ? 'Investment jurisdiction not enabled'
                  : mode === 'edit'
                    ? 'Could not save changes'
                    : 'Could not publish listing'}
              </p>
              <p className="mt-0.5">{serverError.message}</p>
            </div>
          </div>
        )}

        {/* Category Selection */}
        <fieldset>
          <legend className="mb-3 text-sm font-semibold text-navy-900">Category</legend>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {OPPORTUNITY_CATEGORIES.map((cat) => {
              const active = form.opportunityType === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => updateField('opportunityType', cat.id)}
                  className={`rounded-2xl border p-4 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-electric-500 ${
                    active
                      ? 'border-royal-600 bg-blue-50/70 ring-2 ring-royal-600/20'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="text-sm font-bold text-navy-900">{cat.label}</div>
                  <div className="mt-1 text-xs text-slate-600">{cat.subtitle}</div>
                </button>
              );
            })}
          </div>
          {form.opportunityType === 'investment' && (
            <div className="mt-3 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
              <span>
                Investment offerings are disabled by default unless the jurisdiction is approved by compliance admins.
              </span>
            </div>
          )}
        </fieldset>

        {/* Organization & Core Metadata */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {organizations.length > 0 && (
            <div className="sm:col-span-2">
              <Field id="organizationId" label="Organization">
                <div className="relative">
                  <Building2
                    className="pointer-events-none absolute left-3.5 top-1/2 mt-0.5 h-4 w-4 -translate-y-1/2 text-slate-500"
                    aria-hidden="true"
                  />
                  <select
                    {...bindText('organizationId')}
                    className={`${INPUT_CLASS} pl-10`}
                  >
                    {organizations.map((org) => (
                      <option key={org._id} value={org._id}>
                        {org.name} ({org.entityType.replace(/_/g, ' ')})
                      </option>
                    ))}
                  </select>
                </div>
              </Field>
            </div>
          )}

          <div className="sm:col-span-2">
            <Field id="title" label="Listing title" error={errors.title}>
              <input
                type="text"
                maxLength={140}
                placeholder="e.g., Specialty Coffee Brand — West India Franchise"
                {...bindText('title')}
              />
            </Field>
          </div>

          <Field id="sector" label="Sector" error={errors.sector}>
            <input
              type="text"
              placeholder="e.g., Food & Beverage, Retail, Healthcare"
              maxLength={80}
              {...bindText('sector')}
            />
          </Field>

          <Field id="country" label="Country" error={errors.country}>
            <div className="relative">
              <Globe
                className="pointer-events-none absolute left-3.5 top-1/2 mt-0.5 h-4 w-4 -translate-y-1/2 text-slate-500"
                aria-hidden="true"
              />
              <input
                type="text"
                placeholder="e.g., India"
                maxLength={80}
                {...bindText('country')}
                className={`${INPUT_CLASS} pl-10`}
              />
            </div>
          </Field>

          <Field id="city" label="City" error={errors.city}>
            <input type="text" placeholder="e.g., Mumbai" maxLength={80} {...bindText('city')} />
          </Field>

          <Field
            id="targetRegionsInput"
            error={errors.targetRegionsInput}
            label="Target regions (optional)"
            hint="Comma-separated countries or regions."
          >
            <input
              type="text"
              placeholder="e.g., India, UAE, Singapore"
              {...bindText('targetRegionsInput')}
            />
          </Field>
        </div>

        {/* Narrative */}
        <div className="space-y-5">
          <Field
            id="summary"
            label="Short summary"
            error={errors.summary}
            hint="One or two sentences shown on listing cards."
          >
            <textarea
              rows={2}
              maxLength={400}
              placeholder="Briefly describe the opportunity and who it fits."
              {...bindText('summary')}
            />
          </Field>

          <Field id="description" label="Full description" error={errors.description}>
            <textarea
              rows={5}
              maxLength={8000}
              placeholder="Describe the business model, traction, territory terms, support, and ideal partner profile."
              {...bindText('description')}
            />
          </Field>
        </div>

        {/* Financials & Category Details */}
        <div className="space-y-5 rounded-2xl border border-slate-200 bg-slate-50 p-5">
          <h2 className="text-sm font-bold text-navy-900">Financial range & details</h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Field id="currency" label="Currency">
              <select {...bindText('currency')}>
                {CURRENCY_OPTIONS.map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
            </Field>

            <Field
              id="financialMinMajor"
              label={`Minimum amount (${form.currency})`}
              error={errors.financialMinMajor}
            >
              <input
                type="number"
                min={0}
                placeholder="e.g., 1500000"
                {...bindText('financialMinMajor')}
              />
            </Field>

            <Field
              id="financialMaxMajor"
              label={`Maximum amount (${form.currency})`}
              error={errors.financialMaxMajor}
            >
              <input
                type="number"
                min={0}
                placeholder="e.g., 3500000"
                {...bindText('financialMaxMajor')}
              />
            </Field>
          </div>

          {form.opportunityType === 'franchise' && (
            <div className="grid grid-cols-1 gap-4 border-t border-slate-200 pt-4 sm:grid-cols-2">
              <Field id="franchiseFeeMajor" label={`Franchise fee (${form.currency})`}>
                <input
                  type="number"
                  min={0}
                  placeholder="Optional"
                  {...bindText('franchiseFeeMajor')}
                />
              </Field>
              <Field id="royaltyPercent" label="Ongoing royalty (%)">
                <input
                  type="number"
                  min={0}
                  max={50}
                  step="0.5"
                  placeholder="Optional"
                  {...bindText('royaltyPercent')}
                />
              </Field>
              <div className="sm:col-span-2">
                <Field id="supportModel" label="Support provided (optional)">
                  <input
                    type="text"
                    placeholder="e.g., Training, site selection, and launch playbooks"
                    maxLength={1000}
                    {...bindText('supportModel')}
                  />
                </Field>
              </div>
            </div>
          )}

          {form.opportunityType === 'business_for_sale' && (
            <div className="grid grid-cols-1 gap-4 border-t border-slate-200 pt-4 sm:grid-cols-2">
              <Field id="annualRevenueMajor" label={`Annual revenue (${form.currency})`}>
                <input
                  type="number"
                  min={0}
                  placeholder="Optional"
                  {...bindText('annualRevenueMajor')}
                />
              </Field>
              <Field id="ebitdaMajor" label={`Annual EBITDA (${form.currency})`}>
                <input
                  type="number"
                  min={0}
                  placeholder="Optional"
                  {...bindText('ebitdaMajor')}
                />
              </Field>
              <div className="sm:col-span-2">
                <Field id="reasonForSale" label="Reason for sale (optional)">
                  <input
                    type="text"
                    placeholder="e.g., Founder retirement or expansion capital"
                    maxLength={1000}
                    {...bindText('reasonForSale')}
                  />
                </Field>
              </div>
            </div>
          )}

          {form.opportunityType === 'joint_venture' && (
            <div className="grid grid-cols-1 gap-4 border-t border-slate-200 pt-4 sm:grid-cols-2">
              <Field id="jvStructure" label="Proposed JV structure (optional)">
                <input
                  type="text"
                  placeholder="e.g., 50/50 equity SPV"
                  maxLength={1000}
                  {...bindText('jvStructure')}
                />
              </Field>
              <Field id="partnerContribution" label="Expected partner contribution (optional)">
                <input
                  type="text"
                  placeholder="e.g., Local licensing, space, or working capital"
                  maxLength={1000}
                  {...bindText('partnerContribution')}
                />
              </Field>
            </div>
          )}

          {form.opportunityType === 'strategic_partnership' && (
            <div className="space-y-4 border-t border-slate-200 pt-4">
              <Field id="partnershipScope" label="Partnership scope (optional)">
                <input
                  type="text"
                  placeholder="e.g., Regional distribution and co-marketing"
                  maxLength={1000}
                  {...bindText('partnershipScope')}
                />
              </Field>
              <label
                htmlFor="exclusivityAvailable"
                className="flex cursor-pointer items-center gap-3 text-sm font-medium text-navy-900"
              >
                <input
                  id="exclusivityAvailable"
                  type="checkbox"
                  checked={form.exclusivityAvailable}
                  onChange={(e) => updateField('exclusivityAvailable', e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-royal-600 focus:ring-electric-500"
                />
                Regional exclusivity is available
              </label>
            </div>
          )}

          {form.opportunityType === 'investment' && (
            <div className="space-y-4 border-t border-slate-200 pt-4">
              <Field id="instrumentType" label="Offering structure (optional)">
                <input
                  type="text"
                  placeholder="e.g., Private equity or convertible note"
                  maxLength={1000}
                  {...bindText('instrumentType')}
                />
              </Field>
              <div>
                <label
                  htmlFor="regulatoryDisclosureAccepted"
                  className="flex cursor-pointer items-start gap-3 text-sm text-navy-900"
                >
                  <input
                    id="regulatoryDisclosureAccepted"
                    type="checkbox"
                    checked={form.regulatoryDisclosureAccepted}
                    onChange={(e) =>
                      updateField('regulatoryDisclosureAccepted', e.target.checked)
                    }
                    aria-invalid={Boolean(errors.regulatoryDisclosureAccepted)}
                    aria-describedby={
                      errors.regulatoryDisclosureAccepted
                        ? 'regulatoryDisclosureAccepted-note'
                        : undefined
                    }
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-royal-600 focus:ring-electric-500"
                  />
                  <span>
                    I confirm this offering complies with applicable local laws and will only be marketed in approved jurisdictions.
                  </span>
                </label>
                {errors.regulatoryDisclosureAccepted && (
                  <p id="regulatoryDisclosureAccepted-note" className="mt-1.5 text-sm text-rose-700">
                    {errors.regulatoryDisclosureAccepted}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Highlights & Confidentiality */}
        <div className="space-y-5">
          <Field
            id="highlightsInput"
            error={errors.highlightsInput}
            label="Key highlights (optional)"
            hint="One point per line."
          >
            <textarea
              rows={3}
              placeholder="e.g., Turnkey launch support&#10;Territory rights available"
              {...bindText('highlightsInput')}
            />
          </Field>

          <label
            htmlFor="confidentialMode"
            className="flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-200 p-4 hover:bg-slate-50"
          >
            <input
              id="confidentialMode"
              type="checkbox"
              checked={form.confidentialMode}
              onChange={(e) => updateField('confidentialMode', e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-slate-300 text-royal-600 focus:ring-electric-500"
            />
            <div>
              <span className="flex items-center gap-1.5 text-sm font-bold text-navy-900">
                <Lock className="h-4 w-4 text-royal-600" aria-hidden="true" />
                Confidential teaser mode
              </span>
              <span className="mt-0.5 block text-sm text-slate-600">
                Hides sensitive entity and address details until you choose to share them on an accepted connection.
              </span>
            </div>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 pt-6">
          <Link href="/dashboard" className={SECONDARY_BUTTON}>
            Cancel
          </Link>
          <button type="submit" disabled={submitting} className={PRIMARY_BUTTON}>
            {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {submitting
              ? mode === 'edit'
                ? 'Saving...'
                : 'Publishing...'
              : mode === 'edit'
                ? 'Save changes'
                : 'Publish listing'}
          </button>
        </div>
      </form>
    </div>
  );
}
