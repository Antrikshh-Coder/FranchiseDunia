'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { EventForm } from '@/components/events/EventForm';
import {
  EventPageShell,
  Gate,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
} from '@/components/events/EventPageShell';
import { useAuth } from '@/context/AuthContext';
import { ApiClientError } from '@/lib/api';
import { listMyEvents, type OwnEvent } from '@/lib/sprintApi';

export default function EditEventPage() {
  const { id } = useParams<{ id: string }>();
  const { user, token, loading } = useAuth();
  const [event, setEvent] = useState<OwnEvent | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadEvent = useCallback(async () => {
    setErrorMessage(null);
    try {
      const res = await listMyEvents(token);
      const match = res.data.items.find((item) => item._id === id);
      if (match) setEvent(match);
      else setErrorMessage('This event is not in your account.');
    } catch (err) {
      setErrorMessage(
        err instanceof ApiClientError
          ? err.message
          : 'Could not load this event. Check your connection and try again.'
      );
    }
  }, [id, token]);

  useEffect(() => {
    if (user) void loadEvent();
  }, [user, loadEvent]);

  return (
    <EventPageShell>
      {!loading && !user ? (
        <Gate title="Sign in required" text="Sign in to edit your event.">
          <Link
            href={`/login?redirect=${encodeURIComponent(`/dashboard/events/${id}/edit`)}`}
            className={PRIMARY_BUTTON}
          >
            Log in
          </Link>
        </Gate>
      ) : errorMessage ? (
        <Gate title="Could not open event" text={errorMessage}>
          <button type="button" onClick={() => void loadEvent()} className={PRIMARY_BUTTON}>
            Try again
          </button>
          <Link href="/dashboard" className={SECONDARY_BUTTON}>
            Back to dashboard
          </Link>
        </Gate>
      ) : !event ? (
        <div className="h-96 animate-pulse rounded-3xl border border-slate-200 bg-white" />
      ) : event.status === 'cancelled' || event.status === 'completed' ? (
        <Gate title={`Event is ${event.status}`} text="It can no longer be edited.">
          <Link href="/dashboard" className={PRIMARY_BUTTON}>
            Back to dashboard
          </Link>
        </Gate>
      ) : (
        <EventForm event={event} />
      )}
    </EventPageShell>
  );
}
