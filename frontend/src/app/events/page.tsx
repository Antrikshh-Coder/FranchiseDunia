'use client';

import {
  Bookmark,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  ExternalLink,
  Globe,
  MapPin,
  Plus,
  Search,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/navigation/Navbar';
import { DemoBadge } from '@/components/ui/DemoBadge';
import { Dialog } from '@/components/ui/Dialog';
import { WhatsAppShareButton } from '@/components/ui/WhatsAppShareButton';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { DEMO_EVENTS } from '@/data/demoMarketplace';
import { ApiClientError, apiFetch } from '@/lib/api';
import { downloadIcs } from '@/lib/calendar';
import { displayTitle, isDemoRecord } from '@/lib/listings';

interface LiveEvent {
  _id: string;
  slug: string;
  title: string;
  category: string;
  summary: string;
  format: 'in_person' | 'virtual' | 'hybrid';
  ticketingType: 'free_rsvp' | 'external_paid';
  externalRegistrationUrl?: string | null;
  startAt: string;
  endAt?: string;
  timezone: string;
  country: string;
  city: string;
  venueName?: string;
  capacity?: number | null;
  registeredCount: number;
  isSampleSeed?: boolean;
}

export default function EventsPage() {
  const router = useRouter();
  const { user, token } = useAuth();
  const toast = useToast();

  const [query, setQuery] = useState('');
  const [city, setCity] = useState('');
  const [format, setFormat] = useState<'all' | 'in_person' | 'virtual' | 'hybrid'>('all');
  const [events, setEvents] = useState<LiveEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);

  const [rsvpEvent, setRsvpEvent] = useState<LiveEvent | null>(null);
  const [shareProfile, setShareProfile] = useState(true);
  const [notes, setNotes] = useState('');
  const [rsvpError, setRsvpError] = useState<string | null>(null);
  const [linkedSlug, setLinkedSlug] = useState<string | null>(null);
  const [passCodes, setPassCodes] = useState<Record<string, string>>({});
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [registering, setRegistering] = useState(false);
  const latestRequest = useRef(0);

  const fetchEvents = useCallback(async () => {
    const requestId = ++latestRequest.current;
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set('q', query.trim());
      if (city.trim()) params.set('city', city.trim());
      if (format !== 'all') params.set('format', format);

      const res = await apiFetch<{ items: LiveEvent[] }>(`/events?${params.toString()}`);
      // A slow reply to an older search must not replace newer results.
      if (requestId !== latestRequest.current) return;
      setEvents(res.data.items);
      setUsingFallback(false);
    } catch {
      if (requestId !== latestRequest.current) return;
      const fallback = DEMO_EVENTS.map((e) => ({
        _id: e.id,
        slug: e.slug,
        title: e.title,
        category: e.category,
        summary: e.shortDescription,
        format: (e.format === 'In-Person'
          ? 'in_person'
          : e.format === 'Virtual'
            ? 'virtual'
            : 'hybrid') as 'in_person' | 'virtual' | 'hybrid',
        ticketingType: e.ticketingType,
        startAt: new Date(Date.now() + 86400000 * 30).toISOString(),
        timezone: 'UTC',
        country: e.country,
        city: e.city,
        registeredCount: 0,
        capacity: 200,
        isSampleSeed: true,
      }));
      setEvents(fallback);
      setUsingFallback(true);
    } finally {
      if (requestId === latestRequest.current) setLoading(false);
    }
  }, [query, city, format]);

  // Wait until the visitor stops typing. The first load starts at once.
  const firstLoad = useRef(true);
  useEffect(() => {
    const timer = window.setTimeout(() => void fetchEvents(), firstLoad.current ? 0 : 300);
    firstLoad.current = false;
    return () => window.clearTimeout(timer);
  }, [fetchEvents]);

  useEffect(() => {
    if (!user) {
      setSavedIds(new Set());
      return;
    }
    apiFetch<{ events: Array<{ _id: string }> }>('/saved', { token })
      .then((res) => setSavedIds(new Set(res.data.events.map((evt) => evt._id))))
      .catch(() => {});
  }, [user, token]);

  // Show the pass on events this member has already joined.
  useEffect(() => {
    if (!user) {
      setPassCodes({});
      return;
    }
    apiFetch<{
      registrations: Array<{ passCode: string; eventId?: { _id: string } | null }>;
    }>('/events/registrations/mine', { token })
      .then((res) => {
        const mine = res.data.registrations.flatMap((reg) =>
          reg.eventId ? [[reg.eventId._id, reg.passCode]] : []
        );
        setPassCodes((prev) => ({ ...prev, ...Object.fromEntries(mine) }));
      })
      .catch(() => {});
  }, [user, token]);

  // Homepage cards, calendar files and WhatsApp messages link to /events?event=<slug>
  useEffect(() => {
    setLinkedSlug(new URLSearchParams(window.location.search).get('event'));
  }, []);

  useEffect(() => {
    if (linkedSlug && !loading) {
      document.getElementById(`event-${linkedSlug}`)?.scrollIntoView({ block: 'center' });
    }
  }, [linkedSlug, loading]);

  const openLogin = (evt: LiveEvent) =>
    router.push(`/login?redirect=${encodeURIComponent(`/events?event=${evt.slug}`)}`);

  const toggleSave = async (evt: LiveEvent) => {
    if (!user) {
      openLogin(evt);
      return;
    }
    const isSaved = savedIds.has(evt._id);
    try {
      if (isSaved) {
        await apiFetch(`/saved/event/${evt._id}`, { method: 'DELETE', token });
      } else {
        await apiFetch('/saved', {
          method: 'POST',
          token,
          body: JSON.stringify({ targetType: 'event', targetId: evt._id }),
        });
      }
      setSavedIds((prev) => {
        const next = new Set(prev);
        if (isSaved) next.delete(evt._id);
        else next.add(evt._id);
        return next;
      });
    } catch (err) {
      toast.error(
        err instanceof ApiClientError ? err.message : 'Could not save this. Please try again.'
      );
    }
  };

  const handleOpenRsvp = (evt: LiveEvent) => {
    if (!user) {
      openLogin(evt);
      return;
    }
    setRsvpError(null);
    setNotes('');
    setRsvpEvent(evt);
  };

  const handleConfirmRsvp = async (e: FormEvent) => {
    e.preventDefault();
    if (!rsvpEvent || registering) return;
    setRsvpError(null);
    setRegistering(true);
    try {
      const res = await apiFetch<{ registration: { passCode: string } }>(
        `/events/${rsvpEvent._id}/register`,
        {
          method: 'POST',
          token,
          body: JSON.stringify({
            shareProfileWithOrganiser: shareProfile,
            attendeeNotes: notes,
          }),
        }
      );
      setPassCodes((prev) => ({ ...prev, [rsvpEvent._id]: res.data.registration.passCode }));
      setRsvpEvent(null);
      toast.success(`You are registered. Pass code: ${res.data.registration.passCode}`);
      void fetchEvents();
    } catch (err) {
      if (err instanceof ApiClientError) {
        setRsvpError(err.message);
      } else {
        setRsvpError('Registration failed. Check your connection and try again.');
      }
    } finally {
      setRegistering(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-ice-50">
      <div className="bg-gradient-to-b from-[#EDF4FD] to-ice-50">
        <Navbar />
      </div>

      <main className="flex-1 py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
              usingFallback
                ? 'bg-amber-100 text-amber-800'
                : 'bg-emerald-100 text-emerald-800'
            }`}
          >
            {usingFallback ? 'Illustrative Events Preview' : 'Global Exhibitions & Business Summits'}
          </span>
          <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
            Franchise Exhibitions & Business Events
          </h1>
          <div className="mt-2 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <p className="max-w-2xl text-sm text-slate-600 sm:text-base">
              Discover upcoming franchise expos, business summits, and networking events in your
              city and worldwide. Register for free native RSVPs directly or follow external paid
              links.
            </p>
            <Link
              href="/dashboard/events/new"
              className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-royal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-900 md:self-auto"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Submit an event
            </Link>
          </div>

          <div className="mt-8 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-card md:grid-cols-12">
            <label htmlFor="events-search" className="relative md:col-span-5">
              <span className="sr-only">Search events</span>
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                aria-hidden="true"
              />
              <input
                id="events-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search event title or category..."
                className="w-full rounded-xl border border-slate-200 bg-ice-50/50 py-2.5 pl-10 pr-3 text-sm text-navy-900 placeholder:text-slate-500 focus:border-electric-500 focus:bg-white focus:outline-none"
              />
            </label>

            <label htmlFor="events-city" className="relative md:col-span-4">
              <span className="sr-only">Filter by city</span>
              <MapPin
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                aria-hidden="true"
              />
              <input
                id="events-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City (e.g. Mumbai, London, Singapore)"
                className="w-full rounded-xl border border-slate-200 bg-ice-50/50 py-2.5 pl-10 pr-3 text-sm text-navy-900 placeholder:text-slate-500 focus:border-electric-500 focus:bg-white focus:outline-none"
              />
            </label>

            <label htmlFor="events-format" className="relative md:col-span-3">
              <span className="sr-only">Filter by format</span>
              <Globe
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                aria-hidden="true"
              />
              <select
                id="events-format"
                value={format}
                onChange={(e) =>
                  setFormat(e.target.value as 'all' | 'in_person' | 'virtual' | 'hybrid')
                }
                className="w-full appearance-none rounded-xl border border-slate-200 bg-ice-50/50 py-2.5 pl-10 pr-4 text-sm text-navy-900 focus:border-electric-500 focus:bg-white focus:outline-none"
              >
                <option value="all">All Formats</option>
                <option value="in_person">In-Person</option>
                <option value="virtual">Virtual</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </label>
          </div>

          {loading ? (
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-64 animate-pulse rounded-2xl bg-white" />
              ))}
            </div>
          ) : events.length === 0 ? (
            <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center shadow-card">
              <Calendar className="mx-auto h-10 w-10 text-slate-500" aria-hidden="true" />
              <h2 className="mt-4 font-display text-xl font-bold text-navy-900">
                No events match your search
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
                Try another city or format, or clear the filters to see every upcoming event.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setCity('');
                  setFormat('all');
                }}
                className="mt-6 rounded-full bg-royal-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-navy-900"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {events.map((evt) => {
                const confirmedPass = passCodes[evt._id];
                const formattedDate = new Date(evt.startAt).toLocaleString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                  hour: 'numeric',
                  minute: '2-digit',
                  timeZone: evt.timezone,
                });

                return (
                  <article
                    key={evt._id}
                    id={`event-${evt.slug}`}
                    className={`flex flex-col rounded-2xl border bg-white p-6 shadow-card ${
                      evt.slug === linkedSlug
                        ? 'border-electric-500 ring-2 ring-electric-500/40'
                        : 'border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-ice-100 px-3 py-1 text-xs font-semibold text-royal-600">
                        {evt.category}
                      </span>
                      <span className="flex items-center gap-1.5">
                        {isDemoRecord(evt) && <DemoBadge />}
                        <span className="rounded-full border border-slate-200 px-2.5 py-0.5 text-xs font-medium uppercase text-slate-600">
                          {evt.format.replace('_', ' ')}
                        </span>
                      </span>
                    </div>

                    <h2 className="mt-4 font-display text-lg font-bold text-navy-900">
                      {displayTitle(evt.title)}
                    </h2>

                    <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                      <p className="flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5 text-electric-500" aria-hidden="true" />
                        {formattedDate} ({evt.timezone})
                      </p>
                      <p className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 text-electric-500" aria-hidden="true" />
                        {evt.city}, {evt.country}
                        {evt.venueName ? ` — ${displayTitle(evt.venueName)}` : ''}
                      </p>
                      <p className="flex items-center gap-2">
                        <Users className="h-3.5 w-3.5 text-electric-500" aria-hidden="true" />
                        {evt.registeredCount} registered
                        {evt.capacity ? ` / ${evt.capacity} seats` : ''}
                      </p>
                    </div>

                    <p className="mt-3 flex-1 text-sm text-slate-600">{evt.summary}</p>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                      {confirmedPass ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Pass: {confirmedPass}
                        </span>
                      ) : evt.ticketingType === 'external_paid' && evt.externalRegistrationUrl ? (
                        <a
                          href={evt.externalRegistrationUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-navy-900 hover:border-electric-400"
                        >
                          External Paid Registration
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleOpenRsvp(evt)}
                          disabled={usingFallback}
                          className="min-h-[40px] rounded-full bg-royal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-900 disabled:opacity-50"
                        >
                          Register / Free RSVP
                        </button>
                      )}
                      {!usingFallback && (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => void toggleSave(evt)}
                            aria-pressed={savedIds.has(evt._id)}
                            aria-label={`Save ${displayTitle(evt.title)}`}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-slate-200 px-3 py-2 text-xs font-semibold text-navy-900 hover:border-electric-400"
                          >
                            <Bookmark
                              className={`h-3.5 w-3.5 ${savedIds.has(evt._id) ? 'fill-current text-royal-600' : ''}`}
                              aria-hidden="true"
                            />
                            {savedIds.has(evt._id) ? 'Saved' : 'Save'}
                          </button>
                          <button
                            type="button"
                            onClick={() => downloadIcs({ ...evt, title: displayTitle(evt.title) })}
                            aria-label={`Add ${displayTitle(evt.title)} to calendar`}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-slate-200 px-3 py-2 text-xs font-semibold text-navy-900 hover:border-electric-400"
                          >
                            <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />
                            Calendar
                          </button>
                          <WhatsAppShareButton
                            title={displayTitle(evt.title)}
                            path={`/events?event=${encodeURIComponent(evt.slug)}`}
                            className="min-h-[40px] !px-3 !py-2"
                          />
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Free RSVP Modal */}
      <Dialog
        open={Boolean(rsvpEvent)}
        onClose={() => setRsvpEvent(null)}
        title="Confirm Free RSVP"
        description={rsvpEvent ? displayTitle(rsvpEvent.title) : undefined}
        maxWidthClassName="max-w-md"
        busy={registering}
      >
        {rsvpError && (
          <div role="alert" className="mb-3 rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {rsvpError}
          </div>
        )}

        <form onSubmit={handleConfirmRsvp} className="space-y-4">
          <label htmlFor="rsvp-share-profile" className="flex items-start gap-2 text-xs text-slate-700">
            <input
              id="rsvp-share-profile"
              type="checkbox"
              checked={shareProfile}
              onChange={(e) => setShareProfile(e.target.checked)}
              className="mt-0.5 rounded border-slate-300 text-royal-600"
            />
            <span>
              Consent to share my member profile with the event organiser for attendee networking.
            </span>
          </label>

          <div>
            <label htmlFor="rsvp-notes" className="block text-xs font-semibold text-navy-900">
              Optional Attendee Note
            </label>
            <input
              id="rsvp-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Topics or brands you are interested in meeting..."
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm placeholder:text-slate-500"
            />
          </div>

          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              disabled={registering}
              onClick={() => setRsvpEvent(null)}
              className="min-h-[40px] rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-navy-900 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={registering}
              className="min-h-[40px] rounded-full bg-royal-600 px-5 py-2 text-xs font-semibold text-white hover:bg-navy-900 disabled:opacity-50"
            >
              {registering ? 'Registering...' : 'Confirm RSVP'}
            </button>
          </div>
        </form>
      </Dialog>

      <Footer />
    </div>
  );
}
