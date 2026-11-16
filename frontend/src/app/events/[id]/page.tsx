'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Navbar } from '../../../components/layout/Navbar';
import { Footer } from '../../../components/layout/Footer';
import { api } from '../../../services/api';
import {
  Calendar,
  MapPin,
  Tag,
  ExternalLink,
  Users,
  CheckCircle2,
  Clock,
  ArrowLeft,
  Building2,
  Share2,
} from 'lucide-react';

export default function EventDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [event, setEvent] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetail = async () => {
      setLoading(true);
      try {
        const res = await api.getEventById(id);
        if (res?.success && res.data) {
          setEvent(res.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchDetail();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-brand-deep flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="w-12 h-12 border-2 border-brand-gold border-t-transparent rounded-full animate-spin" />
        </div>
        <Footer />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-brand-deep flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <h2 className="text-2xl font-bold text-white mb-2">Event Not Found</h2>
          <Link href="/events" className="px-6 py-2.5 rounded-full bg-gold-gradient text-brand-deep font-bold text-sm">
            Browse All Events
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const startDate = new Date(event.startDate);
  const endDate = new Date(event.endDate);
  const dateFormatted = `${startDate.toLocaleDateString('en-IN', {
    month: 'short',
    day: 'numeric',
  })} – ${endDate.toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}`;

  return (
    <div className="min-h-screen bg-brand-deep text-slate-100 flex flex-col">
      <Navbar />

      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <button
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-brand-gold transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Events</span>
          </button>

          {/* Banner Hero */}
          <div className="relative rounded-3xl overflow-hidden glass-panel border border-slate-800 mb-8 h-80 sm:h-96">
            <img
              src={event.bannerImage || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200'}
              alt={event.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-brand-deep via-brand-deep/50 to-transparent" />

            <div className="absolute bottom-6 left-6 right-6">
              <span className="px-3 py-1 rounded-full bg-brand-gold text-brand-deep text-xs font-bold uppercase tracking-wider inline-block mb-2">
                {event.eventType}
              </span>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-white font-heading">
                {event.title}
              </h1>
              <p className="text-sm text-slate-300 mt-2">
                Organized by {event.organizerName}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-8">
              {/* Event Description */}
              <div className="p-6 sm:p-8 rounded-3xl glass-panel border border-slate-800 space-y-3">
                <h2 className="text-xl font-bold text-white font-heading">Event Overview & Agenda</h2>
                <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                  {event.description}
                </p>
              </div>

              {/* Participating Brands / Exhibitors */}
              {event.participatingBrands?.length > 0 && (
                <div className="p-6 sm:p-8 rounded-3xl glass-panel border border-slate-800">
                  <h2 className="text-xl font-bold text-white font-heading mb-4">
                    Featured Participating Brands & Exhibitors
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {event.participatingBrands.map((brand: string, i: number) => (
                      <span
                        key={i}
                        className="px-4 py-2 rounded-2xl bg-brand-deep border border-slate-700 text-xs sm:text-sm font-semibold text-slate-200 flex items-center gap-2"
                      >
                        <Building2 className="w-4 h-4 text-brand-gold" />
                        <span>{brand}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sticky Pass Card */}
            <div className="lg:col-span-4 space-y-6">
              <div className="sticky top-28 p-6 rounded-3xl glass-card-gold shadow-gold-lg border border-brand-gold/30 space-y-6">
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Delegate Pass / Entry
                  </span>
                  <div className="text-3xl font-extrabold text-gold-gradient font-heading">
                    {event.ticketPrice?.isFree ? 'Complimentary' : `₹${event.ticketPrice?.amount}`}
                  </div>
                </div>

                <div className="space-y-3 pt-4 border-t border-slate-700/60 text-xs">
                  <div className="flex items-start gap-2.5">
                    <Calendar className="w-4 h-4 text-brand-gold shrink-0 mt-0.5" />
                    <div>
                      <span className="text-slate-400 block font-medium">Dates:</span>
                      <span className="font-semibold text-white">{dateFormatted}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-brand-gold shrink-0 mt-0.5" />
                    <div>
                      <span className="text-slate-400 block font-medium">Venue:</span>
                      <span className="font-semibold text-white">{event.venue}, {event.city}, {event.state}</span>
                    </div>
                  </div>
                </div>

                <a
                  href={event.registrationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 rounded-2xl bg-gold-gradient text-brand-deep font-bold text-sm shadow-gold hover:shadow-gold-lg hover:brightness-105 active:scale-95 transition-all text-center flex items-center justify-center gap-2"
                >
                  <span>Register & Secure Seat</span>
                  <ExternalLink className="w-4 h-4" />
                </a>

                <p className="text-[11px] text-slate-400 text-center">
                  Registration handles entry badges and delegate kit confirmation directly with the organizer.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

