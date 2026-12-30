'use client';

import { CalendarPlus, CheckCircle2, Loader2, Save } from 'lucide-react';
import Link from 'next/link';
import { useState, type FormEvent, type ReactNode } from 'react';
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from '@/components/events/EventPageShell';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { ApiClientError, apiFetch } from '@/lib/api';
import { utcToZonedTime, zonedTimeToUtc } from '@/lib/calendar';
import type { OwnEvent } from '@/lib/sprintApi';

const EVENT_CATEGORIES = [
  'Franchise Expo',
  'Business Expo',
  'City Networking Expo',
  'Strategic Networking',
  'Workshop',
];

const TIMEZONES = [
  { value: 'Asia/Kolkata', label: 'India (IST)' },
  { value: 'Asia/Dubai', label: 'Dubai (GST)' },
  { value: 'Asia/Singapore', label: 'Singapore (SGT)' },
  { value: 'Europe/London', label: 'London (GMT/BST)' },
  { value: 'America/New_York', label: 'New York (ET)' },
  { value: 'UTC', label: 'UTC' },
];

const INITIAL_FORM = {
  title: '',
  category: EVENT_CATEGORIES[0],
  summary: '',
  description: '',
  format: 'in_person',
  ticketingType: 'free_rsvp',
  externalRegistrationUrl: '',
  startAt: '',
  endAt: '',
  timezone: TIMEZONES[0].value,
  country: 'India',
  city: '',
  venueName: '',
  virtualJoinUrl: '',
  capacity: '100',
};

type EventForm = typeof INITIAL_FORM;
type FormErrors = Partial<Record<keyof EventForm, string>>;

const INPUT_CLASS =
  'mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 focus:border-electric-500 focus:outline-none focus:ring-2 focus:ring-electric-500/30';

function withCurrent(options: string[], current: string): string[] {
  return options.includes(current) ? options : [...options, current];
}

function toIso(localValue: string, timezone: string): string {
  return zonedTimeToUtc(localValue, timezone).toISOString();
}

const WEB_ADDRESS = /^https?:\/\/\S+\.\S+/;

function toForm(event: OwnEvent): EventForm {
  const isVirtual = event.format === 'virtual';
  return {
    title: event.title,
    category: event.category,
    summary: event.summary,
    description: event.description,
    format: event.format,
    ticketingType: event.ticketingType,
    externalRegistrationUrl: event.externalRegistrationUrl ?? '',
    startAt: utcToZonedTime(event.startAt, event.timezone),
    endAt: utcToZonedTime(event.endAt, event.timezone),
    timezone: event.timezone,
    // Online events are saved with the placeholder place "Virtual, Global".
    country: isVirtual ? INITIAL_FORM.country : event.country,
    city: isVirtual ? '' : event.city,
    venueName: event.venueName ?? '',
    virtualJoinUrl: event.virtualJoinUrl ?? '',
    capacity: String(event.capacity ?? INITIAL_FORM.capacity),
  };
}

/** `savedStart` is the start of an event being edited. It may be in the past if it is not changed. */
function validate(form: EventForm, savedStart?: string): FormErrors {
  const errors: FormErrors = {};
  if (form.title.trim().length < 5) errors.title = 'Use at least 5 characters.';
  if (form.summary.trim().length < 10) errors.summary = 'Use at least 10 characters.';
  if (form.description.trim().length < 15) errors.description = 'Use at least 15 characters.';
  if (!form.startAt) errors.startAt = 'Choose a start date and time.';
  if (!form.endAt) errors.endAt = 'Choose an end date and time.';
  if (
    form.startAt &&
    toIso(form.startAt, form.timezone) !== savedStart &&
    zonedTimeToUtc(form.startAt, form.timezone) <= new Date()
  ) {
    errors.startAt = 'The start must be in the future.';
  }
  if (form.startAt && form.endAt && form.endAt <= form.startAt) {
    errors.endAt = 'The end must be after the start.';
  }
  if (form.format !== 'virtual') {
    if (form.country.trim().length < 2) errors.country = 'Enter a country.';
    if (form.city.trim().length < 2) errors.city = 'Enter a city.';
    if (!form.venueName.trim()) errors.venueName = 'Enter the venue name.';
  }
  if (form.ticketingType === 'external_paid' && !WEB_ADDRESS.test(form.externalRegistrationUrl.trim())) {
    errors.externalRegistrationUrl = 'Enter the full ticket link, starting with https://';
  }
  if (form.format !== 'in_person' && form.virtualJoinUrl.trim() && !WEB_ADDRESS.test(form.virtualJoinUrl.trim())) {
    errors.virtualJoinUrl = 'Enter the full link, starting with https://';
  }
  const capacity = Number(form.capacity);
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 10000) {
    errors.capacity = 'Enter a number from 1 to 10,000.';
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

/** Creates an event, or edits `event` when it is given. */
export function EventForm({ event }: { event?: OwnEvent }) {
  const { token } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState<EventForm>(() => (event ? toForm(event) : INITIAL_FORM));
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState<{ slug: string; status: string } | null>(null);

  const isVirtual = form.format === 'virtual';
  // The server may hold a value that is not in our lists. Keep it instead of changing it silently.
  const categories = withCurrent(EVENT_CATEGORIES, form.category);
  const timezones = TIMEZONES.some((zone) => zone.value === form.timezone)
    ? TIMEZONES
    : [...TIMEZONES, { value: form.timezone, label: form.timezone }];

  /** Shared props that connect an input to its state, label and error message. */
  const bind = (name: keyof EventForm) => ({
    id: name,
    name,
    value: form[name],
    onChange: (
      e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    ) => {
      const { value } = e.target;
      setForm((prev) => ({ ...prev, [name]: value }));
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    },
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `${name}-note` : undefined,
    className: INPUT_CLASS,
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const nextErrors = validate(form, event && toIso(toForm(event).startAt, event.timezone));
    setErrors(nextErrors);
    const firstInvalid = Object.keys(nextErrors)[0];
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<{ event: { slug: string; status: string } }>(
        event ? `/events/${encodeURIComponent(event._id)}` : '/events',
        {
          method: event ? 'PATCH' : 'POST',
          token,
          body: JSON.stringify({
            title: form.title.trim(),
            category: form.category,
            summary: form.summary.trim(),
            description: form.description.trim(),
            format: form.format,
            ticketingType: form.ticketingType,
            externalRegistrationUrl:
              form.ticketingType === 'external_paid' ? form.externalRegistrationUrl.trim() : null,
            startAt: toIso(form.startAt, form.timezone),
            endAt: toIso(form.endAt, form.timezone),
            timezone: form.timezone,
            country: isVirtual ? 'Global' : form.country.trim(),
            city: isVirtual ? 'Virtual' : form.city.trim(),
            venueName: isVirtual ? '' : form.venueName.trim(),
            virtualJoinUrl:
              form.format === 'in_person' ? null : form.virtualJoinUrl.trim() || null,
            capacity: Number(form.capacity),
          }),
        }
      );
      setSaved(res.data.event);
      window.scrollTo({ top: 0 });
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : 'Could not save the event. Check your connection and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (saved) {
    const isLive = saved.status === 'published';
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-card">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" aria-hidden="true" />
        <h1 className="mt-4 font-display text-2xl font-bold text-navy-900">
          {isLive ? 'Your event is live' : event ? 'Changes submitted for review' : 'Event submitted for review'}
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
          {isLive
            ? 'It now appears on the Events page and members can register.'
            : event
              ? 'The event is hidden from the Events page until our team approves the changes.'
              : 'Our team will check the details. The event appears publicly once it is approved.'}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {isLive && (
            <Link
              href={`/events?event=${encodeURIComponent(saved.slug)}`}
              className={PRIMARY_BUTTON}
            >
              View event
            </Link>
          )}
          {!event && (
            <button
              type="button"
              onClick={() => {
                setForm(INITIAL_FORM);
                setSaved(null);
              }}
              className={SECONDARY_BUTTON}
            >
              Submit another
            </button>
          )}
          <Link href="/dashboard" className={SECONDARY_BUTTON}>
            Back to dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card sm:p-8">
      <h1 className="font-display text-2xl font-extrabold text-navy-900 sm:text-3xl">
        {event ? 'Edit event' : 'Submit an event'}
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        {event
          ? 'Saving sends the event back for approval. It is hidden from the Events page until then.'
          : 'Share a franchise expo, business summit or networking session with FranchiseDunia members.'}
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-6">
        <Field id="title" label="Event title" error={errors.title}>
          <input type="text" maxLength={140} {...bind('title')} />
        </Field>

        <div className="grid gap-6 sm:grid-cols-2">
          <Field id="category" label="Category">
            <select {...bind('category')}>
              {categories.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </Field>
          <Field id="format" label="Format">
            <select {...bind('format')}>
              <option value="in_person">In person</option>
              <option value="virtual">Virtual</option>
              <option value="hybrid">Hybrid</option>
            </select>
          </Field>
        </div>

        <Field
          id="summary"
          label="Short summary"
          error={errors.summary}
          hint="One or two sentences, shown on the event card."
        >
          <textarea rows={2} maxLength={400} {...bind('summary')} />
        </Field>

        <Field id="description" label="Full description" error={errors.description}>
          <textarea rows={5} maxLength={5000} {...bind('description')} />
        </Field>

        <div className="grid gap-6 sm:grid-cols-3">
          <Field id="startAt" label="Starts" error={errors.startAt}>
            <input type="datetime-local" {...bind('startAt')} />
          </Field>
          <Field id="endAt" label="Ends" error={errors.endAt}>
            <input type="datetime-local" min={form.startAt || undefined} {...bind('endAt')} />
          </Field>
          <Field id="timezone" label="Time zone">
            <select {...bind('timezone')}>
              {timezones.map((zone) => (
                <option key={zone.value} value={zone.value}>
                  {zone.label}
                </option>
              ))}
            </select>
          </Field>
        </div>

        {!isVirtual && (
          <div className="grid gap-6 sm:grid-cols-3">
            <Field id="venueName" label="Venue" error={errors.venueName}>
              <input type="text" maxLength={120} {...bind('venueName')} />
            </Field>
            <Field id="city" label="City" error={errors.city}>
              <input type="text" maxLength={80} {...bind('city')} />
            </Field>
            <Field id="country" label="Country" error={errors.country}>
              <input type="text" maxLength={80} {...bind('country')} />
            </Field>
          </div>
        )}

        {form.format !== 'in_person' && (
          <Field
            id="virtualJoinUrl"
            label="Online join link (optional)"
            error={errors.virtualJoinUrl}
            hint="Only you, our admins and people who registered can see this link. You can add it later."
          >
            <input type="url" placeholder="https://" {...bind('virtualJoinUrl')} />
          </Field>
        )}

        <div className="grid gap-6 sm:grid-cols-2">
          <Field id="ticketingType" label="Registration">
            <select {...bind('ticketingType')}>
              <option value="free_rsvp">Free, on FranchiseDunia</option>
              <option value="external_paid">Paid, on my own website</option>
            </select>
          </Field>
          <Field id="capacity" label="Seats available" error={errors.capacity}>
            <input type="number" min={1} max={10000} {...bind('capacity')} />
          </Field>
        </div>

        {form.ticketingType === 'external_paid' && (
          <Field
            id="externalRegistrationUrl"
            label="Ticket link"
            error={errors.externalRegistrationUrl}
          >
            <input type="url" placeholder="https://" {...bind('externalRegistrationUrl')} />
          </Field>
        )}

        <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-6">
          <Link href="/dashboard" className={SECONDARY_BUTTON}>
            Cancel
          </Link>
          <button type="submit" disabled={submitting} className={PRIMARY_BUTTON}>
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : event ? (
              <Save className="h-4 w-4" aria-hidden="true" />
            ) : (
              <CalendarPlus className="h-4 w-4" aria-hidden="true" />
            )}
            {submitting ? 'Saving...' : event ? 'Save and submit' : 'Submit event'}
          </button>
        </div>
      </form>
    </div>
  );
}
