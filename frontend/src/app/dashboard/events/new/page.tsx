'use client';

import Link from 'next/link';
import { EventForm } from '@/components/events/EventForm';
import {
  EventPageShell,
  Gate,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
} from '@/components/events/EventPageShell';
import { useAuth } from '@/context/AuthContext';
import { canSubmitEvents } from '@/lib/listings';

export default function NewEventPage() {
  const { user, loading } = useAuth();

  return (
    <EventPageShell>
      {loading ? (
        <div className="h-96 animate-pulse rounded-3xl border border-slate-200 bg-white" />
      ) : !user ? (
        <Gate title="Sign in required" text="Sign in to submit an event for listing.">
          <Link href="/login?redirect=/dashboard/events/new" className={PRIMARY_BUTTON}>
            Log in
          </Link>
          <Link href="/register" className={SECONDARY_BUTTON}>
            Register
          </Link>
        </Gate>
      ) : !canSubmitEvents(user.roles) ? (
        <Gate
          title="Organiser account needed"
          text="Events can be submitted by accounts with the Event Organiser or Franchise Brand role."
        >
          <Link href="/contact" className={PRIMARY_BUTTON}>
            Contact us
          </Link>
          <Link href="/events" className={SECONDARY_BUTTON}>
            Browse events
          </Link>
        </Gate>
      ) : (
        <EventForm />
      )}
    </EventPageShell>
  );
}
