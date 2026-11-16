'use client';

import React from 'react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { ShieldCheck, Lock, Eye, FileText } from 'lucide-react';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-brand-deep text-slate-100 flex flex-col">
      <Navbar />

      <main className="flex-1 pt-32 pb-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center space-y-3">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white font-heading tracking-tight">
              Privacy Policy & Data Security
            </h1>
            <p className="text-xs text-slate-400">
              Last updated: January 2026 • In compliance with the Digital Personal Data Protection Act (DPDP)
            </p>
          </div>

          <div className="p-8 rounded-3xl glass-panel border border-slate-800 space-y-6 text-sm text-slate-300 leading-relaxed">
            <section className="space-y-2">
              <h2 className="text-lg font-bold text-white font-heading">1. Introduction & Scope</h2>
              <p>
                FranchiseDunia Technologies Pvt Ltd ("FranchiseDunia", "we", "us") values your privacy. This policy outlines how we collect, process, and safeguard personal information collected when you register, browse listings, or submit business enquiries.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-white font-heading">2. Data We Collect</h2>
              <p>
                We collect personal information necessary to connect prospective buyers with business opportunities:
              </p>
              <ul className="list-disc pl-5 space-y-1 text-slate-300">
                <li>Account details: Name, email address, phone number, and encrypted password hash.</li>
                <li>Investor profile details: Investment budget ranges, preferred industries, and target cities.</li>
                <li>Brand & Business documents: CIN/MCA filings, GST certificates, and trademarks submitted for verification.</li>
                <li>Enquiry records: Messages, requested callback timings, and status updates between buyers and listing owners.</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-white font-heading">3. Consent-Based Lead Sharing</h2>
              <p>
                When you click "Submit Enquiry", you explicitly consent to FranchiseDunia sharing your submitted contact parameters (Name, Email, Phone, Budget) strictly with the specific verified brand or business owner whose opportunity you enquired about. We never sell your personal information to third-party marketing brokers or advertisers.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-white font-heading">4. Data Storage & Security Controls</h2>
              <p>
                All data in transit is encrypted using modern TLS cryptographic protocols. Sensitive documents submitted for corporate verification are stored in access-controlled environments and accessible only to authorized platform compliance administrators.
              </p>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

