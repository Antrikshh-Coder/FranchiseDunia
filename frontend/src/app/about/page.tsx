'use client';

import React from 'react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { ShieldCheck, Target, Users, TrendingUp, Sparkles, Building2 } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-brand-deep text-slate-100 flex flex-col">
      <Navbar />

      <main className="flex-1 pt-32 pb-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Header */}
          <div className="text-center space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-gold/10 text-brand-gold text-xs font-semibold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>OUR VISION & MISSION</span>
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-white font-heading tracking-tight">
              About FranchiseDunia
            </h1>
            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl mx-auto">
              We are building India’s definitive business opportunity marketplace — connecting ambitious entrepreneurs and investors with verified franchise brands and operational business acquisitions.
            </p>
          </div>

          {/* The Problem & Solution */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-8 rounded-3xl glass-panel border border-slate-800 space-y-3">
              <h3 className="text-xl font-bold text-white font-heading">The Fragmented Market</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Historically, franchise discovery in India has been plagued by opacity, biased middlemen consultants, disconnected WhatsApp groups, and unverified return claims. Serious investors struggled to compare unit economics on an apples-to-apples basis.
              </p>
            </div>

            <div className="p-8 rounded-3xl glass-card-gold border border-brand-gold/30 space-y-3">
              <h3 className="text-xl font-bold text-white font-heading">The FranchiseDunia Solution</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                We bring standardization, document-level verification, and transparent enquiry management. Whether you have ₹15 Lakhs for a QSR kiosk or ₹5 Crores for an omnichannel eyewear boutique, we provide direct franchisor connection without broker interference.
              </p>
            </div>
          </div>

          {/* Core Values */}
          <div className="space-y-6 pt-6">
            <h2 className="text-2xl font-bold text-white font-heading text-center">Our Core Operating Pillars</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="p-6 rounded-2xl glass-panel text-center space-y-2">
                <ShieldCheck className="w-8 h-8 text-emerald-400 mx-auto" />
                <h4 className="font-bold text-white text-base">Procedural Integrity</h4>
                <p className="text-xs text-slate-300 leading-relaxed">Rigorous corporate identity and trademark review before publishing.</p>
              </div>

              <div className="p-6 rounded-2xl glass-panel text-center space-y-2">
                <Target className="w-8 h-8 text-brand-gold mx-auto" />
                <h4 className="font-bold text-white text-base">Direct Connection</h4>
                <p className="text-xs text-slate-300 leading-relaxed">Direct lead routing to authorized brand heads and verified sellers.</p>
              </div>

              <div className="p-6 rounded-2xl glass-panel text-center space-y-2">
                <TrendingUp className="w-8 h-8 text-brand-goldLight mx-auto" />
                <h4 className="font-bold text-white text-base">Balanced Transparency</h4>
                <p className="text-xs text-slate-300 leading-relaxed">Transparent unit capex, royalties, and explicit regulatory disclaimers.</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

