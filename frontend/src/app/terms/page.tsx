'use client';

import React from 'react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { AlertTriangle, ShieldCheck, Scale } from 'lucide-react';

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-brand-deep text-slate-100 flex flex-col">
      <Navbar />

      <main className="flex-1 pt-32 pb-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center space-y-3">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white font-heading tracking-tight">
              Terms & Conditions of Platform Use
            </h1>
            <p className="text-xs text-slate-400">
              PRD v1.1 Operational Framework • Effective January 2026
            </p>
          </div>

          <div className="p-8 rounded-3xl glass-panel border border-slate-800 space-y-6 text-sm text-slate-300 leading-relaxed">
            <section className="space-y-2">
              <h2 className="text-lg font-bold text-white font-heading">1. Marketplace Intermediary Status</h2>
              <p>
                FranchiseDunia operates as an electronic marketplace platform facilitating the discovery of franchise expansion models, businesses for sale, and joint venture opportunities. FranchiseDunia is not an investment fund, licensed escrow custodian, broker-dealer, or financial advisor under Indian law.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-white font-heading">2. No Guaranteed Commercial Performance</h2>
              <p>
                All financial estimates, ROI projections, and earnings claims presented on franchise or business listings are supplied by their respective brand owners or sellers. FranchiseDunia does not guarantee the financial return, revenue, or viability of any listed business.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-white font-heading">3. Scope of Brand Verification Badges</h2>
              <p>
                A "Verified Brand" badge signifies that FranchiseDunia's administration has completed procedural document validation (e.g. cross-referencing MCA incorporation filings and trademark certificates). The badge does not imply or certify commercial profitability, audit compliance, or financial soundness.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-white font-heading">4. User Due Diligence Obligation</h2>
              <p>
                Every user agrees to perform thorough, independent commercial, tax, and legal due diligence before executing franchise agreements, transferring capital, or acquiring commercial assets.
              </p>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

