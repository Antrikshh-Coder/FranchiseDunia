import { Globe, Linkedin, Mail, Share2 } from 'lucide-react';
import Link from 'next/link';
import { BrandLogo } from '@/components/ui/BrandLogo';

export function Footer() {
  return (
    <footer className="relative bg-navy-950 text-slate-300">
      <div
        className="h-px w-full bg-gradient-to-r from-transparent via-cyan-300/50 to-transparent"
        aria-hidden="true"
      />
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <BrandLogo variant="dark" />
            <p className="text-sm leading-relaxed text-slate-300/90">
              A global business opportunity and networking ecosystem connecting brands,
              entrepreneurs, buyers, investors, and event organisers.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <Link
                href="/about"
                aria-label="FranchiseDunia Global Network"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-slate-300 transition hover:border-cyan-300 hover:text-white"
              >
                <Globe className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                aria-label="Contact FranchiseDunia"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-slate-300 transition hover:border-cyan-300 hover:text-white"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href="https://www.linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-slate-300 transition hover:border-cyan-300 hover:text-white"
              >
                <Linkedin className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link
                href="/explore"
                aria-label="Share Opportunities"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-slate-300 transition hover:border-cyan-300 hover:text-white"
              >
                <Share2 className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
              Opportunities
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/explore" className="hover:text-cyan-300 transition-colors">
                  Explore All Opportunities
                </Link>
              </li>
              <li>
                <Link
                  href="/explore?category=franchise"
                  className="hover:text-cyan-300 transition-colors"
                >
                  Franchise Opportunities
                </Link>
              </li>
              <li>
                <Link
                  href="/explore?category=business_for_sale"
                  className="hover:text-cyan-300 transition-colors"
                >
                  Businesses for Sale
                </Link>
              </li>
              <li>
                <Link
                  href="/explore?category=joint_venture"
                  className="hover:text-cyan-300 transition-colors"
                >
                  Joint Ventures
                </Link>
              </li>
              <li>
                <Link
                  href="/explore?category=strategic_partnership"
                  className="hover:text-cyan-300 transition-colors"
                >
                  Strategic Partnerships
                </Link>
              </li>
              <li>
                <Link
                  href="/explore?category=investment"
                  className="hover:text-cyan-300 transition-colors"
                >
                  Investment Opportunities
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
              Platform
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/about" className="hover:text-cyan-300 transition-colors">
                  About FranchiseDunia
                </Link>
              </li>
              <li>
                <Link href="/events" className="hover:text-cyan-300 transition-colors">
                  Events & Exhibitions
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-cyan-300 transition-colors">
                  Pricing & Plans
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-cyan-300 transition-colors">
                  List Your Business
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-cyan-300 transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
              Trust & Legal
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/privacy" className="hover:text-cyan-300 transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-cyan-300 transition-colors">
                  Terms and Conditions
                </Link>
              </li>
              <li>
                <Link href="/about#verification" className="hover:text-cyan-300 transition-colors">
                  Verification Policy
                </Link>
              </li>
            </ul>
            <p className="mt-4 rounded-xl border border-white/10 bg-white/5 p-3 text-sm leading-relaxed text-slate-300/90">
              Disclaimer: FranchiseDunia is an informational discovery platform, not a registered
              broker-dealer or financial advisor. Independent legal and financial due diligence is
              required before entering any business transaction.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} FranchiseDunia. All rights reserved.</p>
          <p className="tracking-wide text-cyan-300/80">Connect • Collaborate • Grow</p>
        </div>
      </div>
    </footer>
  );
}
