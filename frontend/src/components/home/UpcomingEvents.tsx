'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Calendar, MapPin, ExternalLink, ArrowUpRight, Building2, Sparkles } from 'lucide-react';
import { api } from '../../services/api';

export const UpcomingEvents: React.FC = () => {
  const [events, setEvents] = useState<any[]>([]);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await api.getEvents({ limit: 3 });
        if (res?.success && res.data) {
          setEvents(res.data);
        }
      } catch (err) {
        // Fallback handled
      }
    };
    fetchEvents();
  }, []);

  return (
    <section className="py-24 sm:py-28 relative bg-[#F8FAF7] border-b border-slate-200">
      <div className="max-w-[1360px] mx-auto px-6 sm:px-8 lg:px-12">
        {/* Section Header (38-48px scale) */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E5FCC2] text-[#062329] text-xs sm:text-sm font-bold uppercase tracking-wider mb-3.5 font-heading">
              <Sparkles className="w-4 h-4 text-[#062329]" />
              <span>INDUSTRY EXPOS & SUMMITS</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[46px] font-extrabold text-[#102E32] font-heading tracking-tight leading-tight">
              Meet. Connect. Discover.
            </h2>
            <p className="text-base sm:text-lg text-[#526268] mt-4 font-sans leading-relaxed">
              Discover flagship commercial summits, franchise exhibitions, and investor symposiums to meet
              founders, master operators, and peers face-to-face.
            </p>
          </div>

          <Link
            href="/events"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#092C32] text-white hover:bg-[#16464A] font-bold text-sm sm:text-[15px] transition-all shadow-md group shrink-0"
          >
            <span>View All Events</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform text-[#C8F36A]" />
          </Link>
        </div>

        {/* Events Grid (3 Columns) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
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
                className="group flex flex-col rounded-[32px] overflow-hidden border border-slate-200/90 hover:border-[#16464A] transition-all duration-300 shadow-sm hover:shadow-2xl hover:-translate-y-2 bg-white"
              >
                {/* Banner Media */}
                <div className="relative h-56 w-full overflow-hidden bg-[#092C32]">
                  <img
                    src={evt.bannerImage || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1000'}
                    alt={evt.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

                  {/* Date Badge */}
                  <div className="absolute top-4 left-4 px-3.5 py-1.5 rounded-xl bg-white/95 backdrop-blur-md text-[#102E32] text-xs sm:text-sm font-bold flex items-center gap-2 shadow-sm">
                    <Calendar className="w-4 h-4 text-[#9ECB4A]" />
                    <span>{dateStr}</span>
                  </div>

                  {/* Ticket Badge */}
                  <div className="absolute top-4 right-4 px-3.5 py-1.5 rounded-full bg-[#C8F36A] text-[#062329] text-xs font-extrabold uppercase tracking-wider shadow-sm">
                    {evt.ticketPrice?.isFree ? 'Free Pass' : `₹${evt.ticketPrice?.amount}`}
                  </div>
                </div>

                {/* Content (p-7 internal padding) */}
                <div className="p-7 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between text-xs sm:text-sm mb-3">
                      <span className="font-extrabold text-[#092C32] uppercase tracking-wider">
                        {evt.eventType || 'Summit'}
                      </span>
                      {evt.organizerName && (
                        <span className="text-[#526268] text-xs sm:text-sm flex items-center gap-1.5 font-medium">
                          <Building2 className="w-3.5 h-3.5 text-slate-400" />
                          <span className="truncate max-w-[140px]">{evt.organizerName}</span>
                        </span>
                      )}
                    </div>

                    <Link href={`/events/${evt.slug || evt._id}`}>
                      <h3 className="text-xl sm:text-2xl font-bold text-[#102E32] group-hover:text-[#092C32] transition-colors line-clamp-2 font-heading leading-snug mb-3">
                        {evt.title}
                      </h3>
                    </Link>

                    <div className="flex items-center gap-2 text-sm text-[#526268] mb-4">
                      <MapPin className="w-4 h-4 text-[#9ECB4A] shrink-0" />
                      <span className="truncate">{evt.venue}, {evt.city}</span>
                    </div>

                    <p className="text-sm text-[#526268] line-clamp-2 leading-relaxed font-sans">
                      {evt.description}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-3 mt-7 pt-5 border-t border-slate-100">
                    <Link
                      href={`/events/${evt.slug || evt._id}`}
                      className="flex-1 py-3 px-4 rounded-full bg-slate-50 border border-slate-200 text-[#102E32] hover:bg-slate-100 text-center text-sm font-bold transition-colors"
                    >
                      View Agenda
                    </Link>
                    <a
                      href={evt.registrationUrl || `/events/${evt.slug || evt._id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-3 px-6 rounded-full bg-[#C8F36A] hover:bg-[#D9F995] text-[#062329] text-sm font-extrabold shadow-lime flex items-center gap-2 transition-all"
                    >
                      <span>Register</span>
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default UpcomingEvents;
