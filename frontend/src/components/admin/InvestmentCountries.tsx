'use client';

import { AlertTriangle, Globe, Loader2 } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useToast } from '@/context/ToastContext';
import { ApiClientError, apiFetch } from '@/lib/api';

interface InvestmentCountry {
  countryCode: string;
  countryName: string;
  isPublishingEnabled: boolean;
  legalApprovalRef?: string | null;
  approvedByLegalCounsel?: string | null;
}

interface InvestmentCountriesProps {
  token?: string | null;
  onChange: () => Promise<void> | void;
}

const INPUT_CLASS =
  'mt-1 min-h-[40px] w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-navy-900';

function errorText(err: unknown, fallback: string): string {
  return err instanceof ApiClientError ? err.message : fallback;
}

/** Lets an admin open or close a country for investment listings, and records who approved it. */
export function InvestmentCountries({ token, onChange }: InvestmentCountriesProps) {
  const toast = useToast();
  const [countries, setCountries] = useState<InvestmentCountry[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [openCode, setOpenCode] = useState<string | null>(null);
  const [approver, setApprover] = useState('');
  const [reference, setReference] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await apiFetch<{ jurisdictions: InvestmentCountry[] }>(
        '/admin/investment-jurisdictions',
        { token }
      );
      setCountries(res.data.jurisdictions);
      setLoadError(null);
    } catch (err) {
      setLoadError(errorText(err, 'Could not load the countries. Refresh the page to try again.'));
    }
  }, [token]);

  useEffect(() => {
    void load();
  }, [load]);

  const save = async (country: InvestmentCountry, enabled: boolean) => {
    setBusy(true);
    try {
      await apiFetch(`/admin/investment-jurisdictions/${country.countryCode}`, {
        method: 'PUT',
        token,
        body: JSON.stringify(
          enabled
            ? {
                enabled,
                approvedByLegalCounsel: approver.trim(),
                legalApprovalRef: reference.trim(),
              }
            : { enabled }
        ),
      });
      toast.success(
        `Investment listings are now ${enabled ? 'allowed' : 'closed'} in ${country.countryName}.`
      );
      setOpenCode(null);
      await Promise.all([load(), onChange()]);
    } catch (err) {
      toast.error(errorText(err, 'Could not save. Check your connection and try again.'));
    } finally {
      setBusy(false);
    }
  };

  const openForm = (code: string) => {
    setApprover('');
    setReference('');
    setOpenCode(code);
  };

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="mb-1 flex items-center gap-2 text-lg font-bold text-[#0f2650]">
        <Globe className="h-5 w-5 text-[#1c59df]" aria-hidden="true" />
        Investment Listings by Country
      </h2>
      <p className="mb-4 text-sm text-slate-600">
        Investment listings are refused until a country is allowed here. Allow a country only after
        legal approval. Closing it stops new listings; ones that are already live stay live until you
        reject them.
      </p>

      {loadError ? (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{loadError}</span>
        </div>
      ) : !countries ? (
        <Loader2 className="h-5 w-5 animate-spin text-[#1c59df]" aria-label="Loading countries" />
      ) : (
        <ul className="space-y-2.5">
          {countries.map((country) => {
            const { countryCode: code, countryName: name, isPublishingEnabled: enabled } = country;
            return (
              <li key={code} className="rounded-2xl border border-slate-200 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-[#0f2650]">
                      {name}
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs ${
                          enabled
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : 'border-slate-200 bg-slate-100 text-slate-700'
                        }`}
                      >
                        {enabled ? 'Allowed' : 'Closed'}
                      </span>
                    </div>
                    {enabled && (
                      <p className="mt-1 text-xs text-slate-600">
                        Approved by {country.approvedByLegalCounsel || 'not recorded'}, reference{' '}
                        {country.legalApprovalRef || 'not recorded'}
                      </p>
                    )}
                  </div>
                  {enabled ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void save(country, false)}
                      className="min-h-[40px] rounded-full border border-rose-300 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                    >
                      Close {name}
                    </button>
                  ) : (
                    openCode !== code && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => openForm(code)}
                        className="min-h-[40px] rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                      >
                        Allow {name}
                      </button>
                    )
                  )}
                </div>

                {openCode === code && !enabled && (
                  <form
                    onSubmit={(e: FormEvent) => {
                      e.preventDefault();
                      void save(country, true);
                    }}
                    className="mt-3 grid gap-3 border-t border-slate-100 pt-3 sm:grid-cols-2"
                  >
                    <label className="text-xs font-semibold text-slate-700">
                      Approved by
                      <input
                        type="text"
                        required
                        minLength={3}
                        maxLength={120}
                        value={approver}
                        onChange={(e) => setApprover(e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </label>
                    <label className="text-xs font-semibold text-slate-700">
                      Approval reference
                      <input
                        type="text"
                        required
                        minLength={3}
                        maxLength={200}
                        value={reference}
                        onChange={(e) => setReference(e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </label>
                    <div className="flex gap-2 sm:col-span-2">
                      <button
                        type="submit"
                        disabled={busy}
                        className="min-h-[40px] rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                      >
                        {busy ? 'Saving...' : 'Save approval'}
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => setOpenCode(null)}
                        className="min-h-[40px] rounded-full border border-slate-300 px-4 py-2 text-xs font-semibold text-navy-900 disabled:opacity-50"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
