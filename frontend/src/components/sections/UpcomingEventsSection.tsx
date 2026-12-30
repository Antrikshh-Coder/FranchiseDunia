'use client';

import { ArrowRight, Calendar, MapPin } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { DemoBadge } from '@/components/ui/DemoBadge';
import { ScrollRevealGroup } from '@/components/ui/ScrollReveal';
import { DEMO_EVENTS } from '@/data/demoMarketplace';
import { apiFetch } from '@/lib/api';
import { displayTitle, isDemoRecord } from '@/lib/listings';

interface LiveEventItem {
  _id: string;
  slug: string;
  title: string;
  category?: string;
  format: string;
  city: string;
  country: string;
  startAt: string;
  summary?: string;
  description: string;
  ticketingType: string;
  isSampleSeed?: boolean;
}

export function UpcomingEventsSection() {
  const [liveEvents, setLiveEvents] = useState<LiveEventItem[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    apiFetch<{ items: LiveEventItem[] }>('/events?limit=3')
      .then((res) => {
        if (!cancelled && Array.isArray(res.data.items) && res.data.items.length > 0) {
          setLiveEvents(res.data.items.slice(0, 3));
        }
      })
      .catch(() => {
        // Keep static preview cards if backend offline
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const events =
    liveEvents && liveEvents.length > 0
      ? liveEvents.map((evt) => ({
          id: evt._id,
          slug: evt.slug,
          title: displayTitle(evt.title),
          isDemo: isDemoRecord(evt),
          category: evt.category || 'Business Summit',
          format: evt.format.replace(/_/g, ' '),
          dateLabel: new Date(evt.startAt).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          }),
          city: evt.city,
          country: evt.country,
          shortDescription: evt.summary || evt.description,
          ticketingLabel: evt.ticketingType === 'free_rsvp' ? 'Free Native RSVP' : 'External Registration',
        }))
      : DEMO_EVENTS.map((evt) => ({
          id: evt.id,
          slug: evt.slug,
          title: evt.title,
          isDemo: true,
          category: evt.category,
          format: evt.format,
          dateLabel: evt.dateLabel,
          city: evt.city,
          country: evt.country,
          shortDescription: evt.shortDescription,
          ticketingLabel: evt.ticketingType === 'free_rsvp' ? 'Free RSVP (Preview)' : 'External Registration',
        }));

  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex rounded-full bg-ice-100 px-3 py-1 text-xs font-semibold text-royal-600">
              {liveEvents ? 'Live Global Events Calendar' : 'Sample Events Preview'}
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">
              Upcoming Business Events
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
              Discover franchise expos, cross-border partnership forums, and regional growth summits around the world.
            </p>
          </div>

          <Link
            href="/events"
            className="group inline-flex shrink-0 items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-navy-900 shadow-sm transition-all hover:-translate-y-0.5 hover:border-electric-400 hover:text-royal-600 hover:shadow-md"
          >
            View All Events
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>

        <ScrollRevealGroup selector=".event-preview-card" stagger={0.1} className="mt-10 grid gap-6 md:grid-cols-3">
          {events.map((evt) => (
            <article
              key={evt.id}
              className="event-preview-card group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-2 hover:border-electric-400/70 hover:shadow-[0_20px_42px_rgba(15,78,199,0.14)]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-ice-100 px-3 py-1 text-xs font-semibold text-royal-600 transition-colors group-hover:bg-royal-600 group-hover:text-white">
                  {evt.category}
                </span>
                <span className="flex items-center gap-1.5">
                  {evt.isDemo && <DemoBadge />}
                  <span className="rounded-full border border-slate-200 px-2.5 py-0.5 text-xs font-medium capitalize text-slate-600">
                    {evt.format}
                  </span>
                </span>
              </div>

              <h3 className="mt-4 font-display text-lg font-bold leading-snug text-navy-900 transition-colors group-hover:text-royal-600">
                {evt.title}
              </h3>

              <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                <p className="flex items-center gap-2">
                  <Calendar className="h-3.5 w-3.5 text-electric-500" aria-hidden="true" />
                  <span>{evt.dateLabel}</span>
                </p>
                <p className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-electric-500" aria-hidden="true" />
                  <span>
                    {evt.city}, {evt.country}
                  </span>
                </p>
              </div>

              <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600 line-clamp-3">
                {evt.shortDescription}
              </p>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                <span className="text-xs font-medium text-slate-500">{evt.ticketingLabel}</span>
                <Link
                  href={`/events?event=${encodeURIComponent(evt.slug)}`}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-ice-100 px-3.5 py-1.5 text-xs font-semibold text-royal-600 transition-all group-hover:bg-royal-600 group-hover:text-white"
                >
                  RSVP / View
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
              </div>
              <span
                className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-[#4DA3FF] to-[#0F4EC7] transition-transform duration-300 group-hover:scale-x-100"
                aria-hidden="true"
              />
            </article>
          ))}
        </ScrollRevealGroup>
      </div>
    </section>
  );
}
