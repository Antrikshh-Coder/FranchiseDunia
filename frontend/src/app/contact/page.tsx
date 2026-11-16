'use client';

import React, { useState } from 'react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { Mail, Phone, MapPin, Send, CheckCircle2, MessageSquare, Sparkles } from 'lucide-react';

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: 'Brand Listing & Partnership',
    message: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-brand-deep text-slate-100 flex flex-col">
      <Navbar />

      <main className="flex-1 pt-32 pb-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-gold/10 text-brand-gold text-xs font-semibold uppercase tracking-wider mb-2">
              <MessageSquare className="w-3.5 h-3.5" />
              <span>GET IN TOUCH</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-white font-heading tracking-tight">
              Contact FranchiseDunia
            </h1>
            <p className="text-slate-400 text-sm sm:text-base mt-2">
              Have questions about listing your brand, listing verification, or finding a suitable investment? Our team is here to assist.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Info Cards */}
            <div className="lg:col-span-5 space-y-4">
              <div className="p-6 rounded-3xl glass-panel border border-slate-800 space-y-3">
                <div className="w-10 h-10 rounded-xl bg-brand-gold/10 text-brand-gold flex items-center justify-center">
                  <MapPin className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-white font-heading">Corporate Headquarters</h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Level 14, Platina Tower, Bandra Kurla Complex (BKC), Mumbai, Maharashtra 400051
                </p>
                <p className="text-xs text-slate-400">
                  Regional Operations: CyberCity, DLF Phase 2, Gurugram, Haryana 122002
                </p>
              </div>

              <div className="p-6 rounded-3xl glass-panel border border-slate-800 space-y-3">
                <div className="w-10 h-10 rounded-xl bg-brand-gold/10 text-brand-gold flex items-center justify-center">
                  <Mail className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-white font-heading">Direct Email Contacts</h3>
                <div className="text-xs text-slate-300 space-y-1">
                  <p>Brand Partnerships: <span className="text-brand-gold">partner@franchisedunia.com</span></p>
                  <p>Investor Inquiries: <span className="text-brand-gold">investors@franchisedunia.com</span></p>
                  <p>Verification Desk: <span className="text-brand-gold">compliance@franchisedunia.com</span></p>
                </div>
              </div>
            </div>

            {/* Form */}
            <div className="lg:col-span-7">
              <div className="p-8 rounded-3xl glass-card-gold border border-brand-gold/30">
                {submitted ? (
                  <div className="text-center py-12 space-y-4">
                    <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <h3 className="text-2xl font-bold text-white font-heading">Message Received</h3>
                    <p className="text-sm text-slate-300 max-w-sm mx-auto">
                      Thank you for contacting FranchiseDunia. An alliance manager will respond to your email within 1 business day.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-slate-300 mb-1 font-medium">Your Full Name</label>
                        <input
                          type="text"
                          required
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-brand-deep border border-slate-700 text-white focus:outline-none focus:border-brand-gold"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-300 mb-1 font-medium">Email Address</label>
                        <input
                          type="email"
                          required
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-brand-deep border border-slate-700 text-white focus:outline-none focus:border-brand-gold"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-slate-300 mb-1 font-medium">Topic / Department</label>
                      <select
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-brand-deep border border-slate-700 text-white focus:outline-none focus:border-brand-gold cursor-pointer [&>option]:bg-brand-deep"
                      >
                        <option value="Brand Listing & Partnership">Brand Listing & Onboarding</option>
                        <option value="Business Seller Consultation">Listing a Business For Sale</option>
                        <option value="Investor Guidance">Investor Budget & Strategy</option>
                        <option value="Verification Question">Listing Verification & Compliance</option>
                        <option value="Event Promotion">Event / Conclave Collaboration</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-300 mb-1 font-medium">Your Message</label>
                      <textarea
                        rows={4}
                        required
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-brand-deep border border-slate-700 text-white focus:outline-none focus:border-brand-gold resize-none"
                        placeholder="Please tell us about your brand, requirements, or inquiry..."
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3.5 rounded-xl bg-gold-gradient text-brand-deep font-bold text-sm shadow-gold hover:shadow-gold-lg transition-all flex items-center justify-center gap-2"
                    >
                      <span>Send Direct Message</span>
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

