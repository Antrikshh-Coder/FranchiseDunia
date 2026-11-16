'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { api } from '../../services/api';
import { Calendar, MapPin, Search, ExternalLink, Sparkles, Tag, Users } from 'lucide-react';

export default function EventsPage() {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [cityFilter, setCityFilter] = useState('All');

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const res = await api.getEvents({ city: cityFilter !== 'All' ? cityFilter : undefined });
      if (res?.success && res.data) {
        setEvents(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [cityFilter]);

  return (
    <div className="min-h-screen bg-brand-deep text-slate-100 flex flex-col">
      <Navbar />

      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-gold/10 text-brand-gold text-xs font-semibold uppercase tracking-wider mb-2">
              <Calendar className="w-3.5 h-3.5" />
              <span>BUSINESS CONCLAVES & TRADE EXPOS</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-white font-heading tracking-tight">
              Business Events & Exhibitions
            </h1>
            <p className="text-slate-400 text-sm sm:text-base mt-2 max-w-2xl">
              Discover flagship Indian franchise exhibitions, SME dealmaker summits, and angel investor demo days across major metro convention centers.
            </p>
          </div>

          {/* City filter tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 no-scrollbar">
            {['All', 'New Delhi', 'Mumbai', 'Bengaluru'].map((c) => (
              <button
                key={c}
                onClick={() => setCityFilter(c)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  cityFilter === c
                    ? 'bg-gold-gradient text-brand-deep shadow-gold'
                    : 'glass-panel text-slate-300 hover:text-white'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          {/* Events Grid */}
          {loading ? (
            <div className="py-20 text-center">
              <div className="w-10 h-10 border-2 border-brand-gold border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {events.map((evt) => {
                const startDate = new Date(evt.startDate);
                const dateStr = startDate.toLocaleDateString('en-IN', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                });

                return (
                  <div
                    key={evt._id}
                    className="group flex flex-col rounded-3xl glass-panel overflow-hidden border border-slate-800 hover:border-brand-gold/40 transition-all duration-300 hover:shadow-card hover:-translate-y-1 bg-brand-surface/40"
                  >
                    <div className="relative h-48 w-full overflow-hidden bg-brand-navy">
                      <img
                        src={evt.bannerImage || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1000'}
                        alt={evt.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-brand-deep via-brand-deep/30 to-transparent" />

                      <div className="absolute top-3 left-3 px-3 py-1.5 rounded-xl glass-panel border border-brand-gold/30 text-white text-xs font-bold flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-brand-gold" />
                        <span>{dateStr}</span>
                      </div>

                      <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-brand-gold text-brand-deep text-[11px] font-bold uppercase tracking-wider">
                        {evt.ticketPrice?.isFree ? 'Free Pass' : `₹${evt.ticketPrice?.amount}`}
                      </div>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <span className="text-[11px] font-bold text-brand-goldLight uppercase tracking-wider block mb-1">
                          {evt.eventType}
                        </span>
                        <Link href={`/events/${evt.slug || evt._id}`}>
                          <h3 className="text-base font-bold text-white group-hover:text-brand-gold transition-colors line-clamp-2 font-heading leading-snug">
                            {evt.title}
                          </h3>
                        </Link>

                        <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-2.5">
                          <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                          <span className="truncate">{evt.venue}, {evt.city}</span>
                        </div>

                        <p className="text-xs text-slate-300 line-clamp-2 mt-3 leading-relaxed">
                          {evt.description}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 mt-5 pt-4 border-t border-slate-800">
                        <Link
                          href={`/events/${evt.slug || evt._id}`}
                          className="flex-1 py-2 px-3 rounded-xl glass-panel border border-brand-gold/30 hover:border-brand-gold text-center text-xs font-semibold text-white transition-colors"
                        >
                          View Details
                        </Link>
                        <a
                          href={evt.registrationUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="py-2 px-4 rounded-xl bg-gold-gradient text-brand-deep text-xs font-bold shadow-gold flex items-center gap-1.5 hover:shadow-gold-lg transition-all"
                        >
                          <span>Register</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

