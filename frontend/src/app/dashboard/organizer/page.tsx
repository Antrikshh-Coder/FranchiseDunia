'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../../../components/dashboard/DashboardLayout';
import { api } from '../../../services/api';
import { Calendar, PlusCircle, MapPin, ExternalLink, X, Eye, Users } from 'lucide-react';
import Link from 'next/link';

export default function OrganizerDashboard() {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [eventType, setEventType] = useState('Exhibition');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [venue, setVenue] = useState('Pragati Maidan, Hall 7');
  const [city, setCity] = useState('New Delhi');
  const [registrationUrl, setRegistrationUrl] = useState('https://franchisedunia.com/events/register');
  const [isFree, setIsFree] = useState(false);
  const [ticketAmount, setTicketAmount] = useState(499);
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await api.getEvents({ limit: 20 });
      if (res?.success && res.data) setEvents(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await api.createEvent({
        title,
        eventType,
        startDate: startDate || new Date(Date.now() + 15 * 86400000).toISOString(),
        endDate: endDate || new Date(Date.now() + 17 * 86400000).toISOString(),
        venue,
        city,
        state: 'Delhi',
        registrationUrl,
        ticketPrice: { isFree, amount: isFree ? 0 : Number(ticketAmount), currency: 'INR' },
        description: description || `${title} trade conclave.`,
      });
      if (res?.success) {
        setIsModalOpen(false);
        setTitle('');
        loadData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      title="Event Organizer Desk"
      subtitle="Manage your business trade expos, summits, attendee registrations, and brand exhibitor showcases."
      currentRole="event_organizer"
      actionButton={
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 rounded-xl bg-gold-gradient text-brand-deep text-xs font-bold shadow-gold flex items-center gap-1.5"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Publish Business Event</span>
        </button>
      }
    >
      <div className="space-y-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="p-6 rounded-3xl glass-panel border border-slate-800">
            <span className="text-xs text-slate-400 uppercase tracking-wider block font-semibold mb-1">
              Published Events
            </span>
            <div className="text-3xl font-extrabold text-white font-heading">
              {events.length}
            </div>
            <p className="text-xs text-slate-400 mt-2">Active business conclaves</p>
          </div>

          <div className="p-6 rounded-3xl glass-panel border border-slate-800">
            <span className="text-xs text-slate-400 uppercase tracking-wider block font-semibold mb-1">
              Total Marketplace Views
            </span>
            <div className="text-3xl font-extrabold text-gold-gradient font-heading">
              11,140
            </div>
            <p className="text-xs text-slate-400 mt-2">Across Delhi, Mumbai & BLR</p>
          </div>

          <div className="p-6 rounded-3xl glass-panel border border-slate-800">
            <span className="text-xs text-slate-400 uppercase tracking-wider block font-semibold mb-1">
              Organizer Standing
            </span>
            <div className="text-3xl font-extrabold text-emerald-400 font-heading">
              Verified
            </div>
            <p className="text-xs text-slate-400 mt-2">Exhibitions & Summits India</p>
          </div>
        </div>

        {/* Events Grid */}
        <div id="events" className="p-6 sm:p-8 rounded-3xl glass-panel border border-slate-800 space-y-4">
          <h2 className="text-lg font-bold text-white font-heading">My Scheduled Business Events</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {events.map((e) => (
              <div key={e._id} className="p-5 rounded-2xl bg-brand-surface/60 border border-slate-800 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-[11px] mb-2">
                    <span className="font-bold text-brand-gold uppercase">{e.eventType}</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-bold">
                      {e.ticketPrice?.isFree ? 'Free' : `₹${e.ticketPrice?.amount}`}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-white line-clamp-2 font-heading">{e.title}</h4>
                  <div className="mt-2 text-xs text-slate-400 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-brand-gold" />
                    <span>{e.venue}, {e.city}</span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-400">{e.viewsCount || 0} Views</span>
                  <Link href={`/events/${e.slug || e._id}`} className="text-brand-gold hover:underline font-semibold">
                    View Page
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-2xl rounded-3xl glass-panel p-6 sm:p-8 border border-brand-gold/30 bg-brand-deep max-h-[90vh] overflow-y-auto">
            <button onClick={() => setIsModalOpen(false)} className="absolute top-5 right-5 p-2 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-bold text-white font-heading mb-2">Publish Business Exhibition or Summit</h3>
            <p className="text-xs text-slate-400 mb-6">Listings will be visible to all verified investors and business founders.</p>

            <form onSubmit={handleCreate} className="space-y-4 text-xs sm:text-sm">
              <div>
                <label className="block text-slate-300 mb-1 font-medium">Event Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. National Retail & Franchise Summit 2026"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-white focus:outline-none focus:border-brand-gold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1 font-medium">Event Format</label>
                  <select
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-white focus:outline-none focus:border-brand-gold cursor-pointer [&>option]:bg-brand-deep"
                  >
                    <option value="Exhibition">Exhibition / Expo</option>
                    <option value="Summit">Summit / Conclave</option>
                    <option value="Conference">Conference</option>
                    <option value="Webinar">Virtual Webinar</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 mb-1 font-medium">Host City</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-white focus:outline-none focus:border-brand-gold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-medium">Venue Details</label>
                <input
                  type="text"
                  value={venue}
                  onChange={(e) => setVenue(e.target.value)}
                  placeholder="e.g. Pragati Maidan, Halls 7 & 8"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-white focus:outline-none focus:border-brand-gold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1 font-medium">Delegate Pass Pricing</label>
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-1.5 cursor-pointer text-xs">
                      <input
                        type="checkbox"
                        checked={isFree}
                        onChange={(e) => setIsFree(e.target.checked)}
                        className="rounded accent-brand-gold"
                      />
                      <span>Free Pass</span>
                    </label>
                    {!isFree && (
                      <input
                        type="number"
                        value={ticketAmount}
                        onChange={(e) => setTicketAmount(Number(e.target.value))}
                        placeholder="Price in ₹"
                        className="w-full px-3 py-1.5 rounded-xl bg-brand-surface border border-slate-700 text-white text-xs focus:outline-none focus:border-brand-gold"
                      />
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 mb-1 font-medium">Registration Link *</label>
                  <input
                    type="url"
                    required
                    value={registrationUrl}
                    onChange={(e) => setRegistrationUrl(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-white focus:outline-none focus:border-brand-gold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-medium">Event Description & Agenda</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-white focus:outline-none focus:border-brand-gold resize-none"
                  placeholder="List keynote speakers, participating brands, and agenda tracks."
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 rounded-xl bg-gold-gradient text-brand-deep font-bold text-sm shadow-gold hover:shadow-gold-lg disabled:opacity-50 transition-all flex items-center justify-center gap-2"
              >
                {isSubmitting ? <span>Publishing...</span> : <span>Publish Event to Marketplace</span>}
              </button>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

