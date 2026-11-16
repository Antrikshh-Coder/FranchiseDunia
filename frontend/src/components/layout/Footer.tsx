'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Mail, Phone, MapPin, Award, ArrowUpRight } from 'lucide-react';
import { Logo } from '../brand/Logo';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#092C32] border-t border-[#16464A] text-slate-300 relative overflow-hidden">
      {/* Subtle background glow */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#16464A]/30 rounded-full blur-[140px] pointer-events-none" />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-14 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 mb-14">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-5">
            <Logo size="lg" showTagline={true} />
            <p className="text-[15px] sm:text-base text-slate-300 leading-relaxed max-w-sm font-sans mt-3">
              India’s premier business opportunity marketplace connecting serious investors, franchise brands,
              business sellers, and joint venture partners.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#16464A]/60 border border-[#C8F36A]/30 text-xs sm:text-sm text-[#C8F36A] font-semibold">
                <ShieldCheck className="w-4 h-4" />
                <span>Verified Brand Registry</span>
              </div>
              <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#16464A]/60 border border-slate-700 text-xs sm:text-sm text-slate-300 font-medium">
                <Award className="w-4 h-4 text-[#D9F995]" />
                <span>India-First Platform</span>
              </div>
            </div>

            <div className="pt-2 text-sm text-slate-300 space-y-2 font-sans">
              <div className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-[#C8F36A] shrink-0" />
                <span>Bandra Kurla Complex (BKC), Mumbai & CyberCity, Gurugram</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#C8F36A] shrink-0" />
                <span>partner@franchisedunia.com</span>
              </div>
            </div>
          </div>

          {/* Marketplaces */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-5 font-heading">
              Marketplaces
            </h3>
            <ul className="space-y-3 text-[15px] font-sans">
              <li>
                <Link href="/franchises" className="hover:text-[#C8F36A] transition-colors">
                  Franchise Directory
                </Link>
              </li>
              <li>
                <Link href="/business-for-sale" className="hover:text-[#C8F36A] transition-colors">
                  Businesses for Sale
                </Link>
              </li>
              <li>
                <Link href="/partnerships" className="hover:text-[#C8F36A] transition-colors">
                  Joint Ventures & JVs
                </Link>
              </li>
              <li>
                <Link href="/events" className="hover:text-[#C8F36A] transition-colors">
                  Expos & Summits 2026
                </Link>
              </li>
              <li>
                <Link href="/brands" className="hover:text-[#C8F36A] transition-colors">
                  Featured Brands
                </Link>
              </li>
            </ul>
          </div>

          {/* Business Portals */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-5 font-heading">
              Role Portals
            </h3>
            <ul className="space-y-3 text-[15px] font-sans">
              <li>
                <Link href="/dashboard/investor" className="hover:text-[#C8F36A] transition-colors">
                  Investor Portfolio
                </Link>
              </li>
              <li>
                <Link href="/dashboard/brand" className="hover:text-[#C8F36A] transition-colors">
                  Franchise Brand Desk
                </Link>
              </li>
              <li>
                <Link href="/dashboard/seller" className="hover:text-[#C8F36A] transition-colors">
                  Business Seller Portal
                </Link>
              </li>
              <li>
                <Link href="/dashboard/entrepreneur" className="hover:text-[#C8F36A] transition-colors">
                  JV / Entrepreneur Hub
                </Link>
              </li>
              <li>
                <Link href="/dashboard/organizer" className="hover:text-[#C8F36A] transition-colors">
                  Event Organizer Console
                </Link>
              </li>
            </ul>
          </div>

          {/* Platform & Trust */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-5 font-heading">
              Platform & Trust
            </h3>
            <ul className="space-y-3 text-[15px] font-sans">
              <li>
                <Link href="/about" className="hover:text-[#C8F36A] transition-colors">
                  About FranchiseDunia
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-[#C8F36A] transition-colors">
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-[#C8F36A] transition-colors">
                  Privacy Policy & Data Security
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#C8F36A] transition-colors">
                  Terms of Platform Use
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#C8F36A] transition-colors">
                  Contact Support
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Legal Disclaimer */}
        <div className="pt-8 pb-6 border-t border-[#16464A]/80 text-sm text-slate-300 leading-relaxed space-y-2 font-sans">
          <p className="font-bold text-slate-100">
            Regulatory Notice & Operational Scope:
          </p>
          <p>
            FranchiseDunia operates as a business opportunity discovery and connection platform. The platform does not
            guarantee business profitability, commercial outcomes, or investment returns. Badges confirm procedural checks
            and do not constitute financial audit, endorsement, or valuation certificates.
          </p>
        </div>

        {/* Bottom Credits */}
        <div className="pt-6 border-t border-[#16464A]/50 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-400 font-sans">
          <p>© {new Date().getFullYear()} FranchiseDunia Technologies Pvt Ltd. All rights reserved.</p>
          <p className="text-slate-300 font-medium">
            Where The Right Opportunity Creates Your Next Success.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
