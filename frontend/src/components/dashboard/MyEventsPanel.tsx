'use client';

import { AlertTriangle, Calendar, MapPin, Pencil, Plus, Users, Video } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { DemoBadge } from '@/components/ui/DemoBadge';
import { FilterPills } from '@/components/ui/FilterPills';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { PUBLICATION_STATUS, displayTitle, isDemoRecord } from '@/lib/listings';
import type { OwnEvent } from '@/lib/sprintApi';

function formatStart(event: OwnEvent): string {
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: event.timezone,
  }).format(new Date(event.startAt));
}

export function MyEventsPanel({ events }: { events: OwnEvent[] }) {
  const [filter, setFilter] = useState('all');
  const visible = filter === 'all' ? events : events.filter((event) => event.status === filter);
  const filterOptions = [
    { value: 'all', label: 'All', count: events.length },
    ...Object.entries(PUBLICATION_STATUS)
      .map(([value, { label }]) => ({
        value,
        label,
        count: events.filter((event) => event.status === value).length,
      }))
      .filter((option) => option.count > 0),
  ];

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#0f2650]">My Events</h2>
          <p className="text-sm text-slate-500">
            Events you organise. Only events marked Live appear on the Events page.
          </p>
        </div>
        <Link
          href="/dashboard/events/new"
          className="inline-flex min-h-[40px] items-center gap-2 self-start rounded-full bg-[#1c59df] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1447b8]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Submit an Event
        </Link>
      </div>

      {events.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-600">
          You have not submitted any events yet.
        </p>
      ) : (
        <div className="space-y-5">
          <FilterPills
            label="Filter events by status"
            options={filterOptions}
            value={filter}
            onChange={setFilter}
          />
          {visible.length === 0 && (
            <p className="text-sm text-slate-500">No events have this status.</p>
          )}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {visible.map((event) => {
              const canEdit = event.status !== 'cancelled' && event.status !== 'completed';
              const isVirtual = event.format === 'virtual';
              return (
                <article
                  key={event._id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 p-5 transition hover:border-blue-300"
                >
                  <div>
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#1c59df]">
                        {event.category}
                      </span>
                      <StatusBadge status={event.status} />
                    </div>
                    {isDemoRecord(event) && (
                      <div className="mb-2">
                        <DemoBadge />
                      </div>
                    )}
                    <h3 className="text-lg font-bold text-[#0f2650]">{displayTitle(event.title)}</h3>
                    <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
                      <li className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                        {formatStart(event)}
                      </li>
                      <li className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                        {isVirtual
                          ? 'Online'
                          : [event.venueName, event.city, event.country].filter(Boolean).join(', ')}
                      </li>
                      {event.ticketingType === 'free_rsvp' && (
                        <li className="flex items-center gap-2">
                          <Users className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                          {event.registeredCount ?? 0}
                          {event.capacity ? ` of ${event.capacity} seats` : ''} registered
                        </li>
                      )}
                      {event.format !== 'in_person' && (
                        <li className="flex items-center gap-2">
                          <Video className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                          {event.virtualJoinUrl ? 'Online join link added' : 'No online join link yet'}
                        </li>
                      )}
                    </ul>
                    {event.moderationReason && (
                      <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                        <AlertTriangle
                          className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                          aria-hidden="true"
                        />
                        <div>
                          <p className="font-semibold">Moderation note</p>
                          <p className="mt-0.5">{event.moderationReason}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3">
                    {canEdit && (
                      <Link
                        href={`/dashboard/events/${event._id}/edit`}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-navy-900 transition hover:border-slate-400"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        {event.moderationReason ? 'Edit and resubmit' : 'Edit'}
                      </Link>
                    )}
                    {event.status === 'published' && (
                      <Link
                        href={`/events?event=${encodeURIComponent(event.slug)}`}
                        className="inline-flex min-h-[40px] items-center text-xs font-semibold text-[#1c59df] hover:underline"
                      >
                        View event
                      </Link>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
