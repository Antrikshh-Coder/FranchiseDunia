'use client';

import {
  ArrowRight,
  Building2,
  Calendar,
  ChevronDown,
  Globe,
  Handshake,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  Store,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useRef, useState, type FormEvent, type KeyboardEvent, type PointerEvent } from 'react';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { useAuth } from '@/context/AuthContext';
import { useSignOut } from '@/lib/useSignOut';

const OPPORTUNITY_LINKS = [
  { label: 'All Opportunities', href: '/explore', icon: Globe },
  { label: 'Franchise Opportunities', href: '/explore?category=franchise', icon: Store },
  { label: 'Businesses for Sale', href: '/explore?category=business_for_sale', icon: Building2 },
  { label: 'Investment Opportunities', href: '/explore?category=investment', icon: TrendingUp },
];

const NETWORK_LINKS = [
  { label: 'Joint Ventures', href: '/explore?category=joint_venture', icon: Handshake },
  { label: 'Strategic Partnerships', href: '/explore?category=strategic_partnership', icon: Users },
  { label: 'Business Events', href: '/events', icon: Calendar },
];

type Dropdown = 'opportunities' | 'network';

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuth();
  const signOut = useSignOut();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');
  const [openDropdown, setOpenDropdown] = useState<Dropdown | null>(null);
  const openedByHover = useRef(false);

  // A mouse opens the menu by pointing at it, so the click that follows must not close it again.
  const dropdownArea = (name: Dropdown) => ({
    onPointerEnter: (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      openedByHover.current = true;
      setOpenDropdown(name);
    },
    onPointerLeave: (e: PointerEvent) => {
      if (e.pointerType === 'mouse') setOpenDropdown(null);
    },
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenDropdown(null);
    },
  });
  const handleDropdownClick = (name: Dropdown) => {
    const keepOpen = openedByHover.current;
    openedByHover.current = false;
    setOpenDropdown((prev) => (prev === name && !keepOpen ? null : name));
  };

  const handleQuickSearch = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = quickQuery.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    router.push(trimmed ? `/explore?q=${encodeURIComponent(trimmed)}` : '/explore');
  };

  const isHomeHero = pathname === '/';

  return (
    <header
      className={`${
        isHomeHero
          ? 'absolute inset-x-0 top-0'
          : 'sticky top-0 border-b border-slate-200/70 bg-ice-50/95 pb-3 backdrop-blur-md'
      } z-50 w-full px-4 pt-4 sm:px-6 lg:px-8`}
    >
      <div className="mx-auto flex max-w-[1340px] items-center justify-between gap-4">
        <BrandLogo />

        {/* Center Glass Navigation Pill (Desktop) */}
        <nav
          aria-label="Primary Navigation"
          className="glass-nav hidden items-center gap-1 rounded-full px-2 py-1.5 shadow-[0_8px_28px_rgba(11,31,68,0.1)] xl:flex"
        >
          <Link
            href="/"
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
              pathname === '/'
                ? 'bg-[#DDE9FE] text-[#1450C8]'
                : 'text-slate-700 hover:bg-white/70 hover:text-navy-900'
            }`}
          >
            <Home className="h-3.5 w-3.5" aria-hidden="true" />
            Home
          </Link>

          {/* Opportunities Dropdown */}
          <div
            className="relative"
            {...dropdownArea('opportunities')}
          >
            <button
              type="button"
              onClick={() => handleDropdownClick('opportunities')}
              aria-expanded={openDropdown === 'opportunities'}
              className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                pathname.startsWith('/explore')
                  ? 'bg-electric-500/15 text-royal-600'
                  : 'text-slate-700 hover:bg-white/70 hover:text-navy-900'
              }`}
            >
              Opportunities
              <ChevronDown className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
            </button>
            {openDropdown === 'opportunities' && (
              <div className="absolute left-0 top-full pt-2 w-64">
                <div className="rounded-2xl border border-slate-200/80 bg-white/95 p-2 shadow-glass backdrop-blur-xl">
                  {OPPORTUNITY_LINKS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpenDropdown(null)}
                        className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-navy-900 transition-colors hover:bg-ice-100 hover:text-royal-600"
                      >
                        <Icon className="h-4 w-4 text-electric-500" aria-hidden="true" />
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <Link
            href="/events"
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
              pathname.startsWith('/events')
                ? 'bg-electric-500/15 text-royal-600'
                : 'text-slate-700 hover:bg-white/70 hover:text-navy-900'
            }`}
          >
            Events
          </Link>

          {/* Network Dropdown */}
          <div
            className="relative"
            {...dropdownArea('network')}
          >
            <button
              type="button"
              onClick={() => handleDropdownClick('network')}
              aria-expanded={openDropdown === 'network'}
              className="inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-white/70 hover:text-navy-900"
            >
              Network
              <ChevronDown className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
            </button>
            {openDropdown === 'network' && (
              <div className="absolute left-0 top-full pt-2 w-60">
                <div className="rounded-2xl border border-slate-200/80 bg-white/95 p-2 shadow-glass backdrop-blur-xl">
                  {NETWORK_LINKS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpenDropdown(null)}
                        className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-navy-900 transition-colors hover:bg-ice-100 hover:text-royal-600"
                      >
                        <Icon className="h-4 w-4 text-electric-500" aria-hidden="true" />
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <Link
            href="/about"
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
              pathname === '/about'
                ? 'bg-electric-500/15 text-royal-600'
                : 'text-slate-700 hover:bg-white/70 hover:text-navy-900'
            }`}
          >
            About
          </Link>

          <Link
            href="/pricing"
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
              pathname === '/pricing'
                ? 'bg-electric-500/15 text-royal-600'
                : 'text-slate-700 hover:bg-white/70 hover:text-navy-900'
            }`}
          >
            Pricing
          </Link>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label="Open quick search"
            className={`flex h-10 w-10 items-center justify-center rounded-full shadow-sm transition-all hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-electric-500 ${
              isHomeHero
                ? 'border border-white/40 bg-[#1B3A73]/45 text-white backdrop-blur-md hover:bg-[#1B3A73]/70'
                : 'glass-nav text-navy-900 hover:border-electric-400'
            }`}
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </button>

          {user ? (
            <div className="hidden items-center gap-2 sm:flex">
              {user.roles.includes('admin') && (
                <Link
                  href="/admin"
                  className="glass-nav inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-emerald-800 shadow-sm transition hover:bg-white"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  Admin
                </Link>
              )}
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#2563EB] to-[#0F4EC7] px-4 py-2 text-sm font-semibold text-white shadow-md shadow-royal-600/25 transition hover:brightness-110"
              >
                <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
                Dashboard
              </Link>
              <button
                type="button"
                onClick={() => void signOut()}
                aria-label="Logout"
                className={`flex h-10 w-10 items-center justify-center rounded-full shadow-sm transition ${
                  isHomeHero
                    ? 'border border-white/40 bg-[#1B3A73]/45 text-white backdrop-blur-md hover:bg-[#1B3A73]/70'
                    : 'glass-nav text-navy-900 hover:bg-white'
                }`}
                title={`Signed in as ${user.fullName}`}
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className={`hidden rounded-full px-5 py-2 text-sm font-semibold shadow-sm transition-all sm:inline-flex ${
                  isHomeHero
                    ? 'border border-white/40 bg-[#1B3A73]/45 text-white backdrop-blur-md hover:bg-[#1B3A73]/70'
                    : 'glass-nav text-navy-900 hover:bg-white'
                }`}
              >
                Login
              </Link>

              <Link
                href="/register"
                className="hidden items-center gap-1.5 rounded-full bg-gradient-to-r from-[#2563EB] via-[#1D5AE0] to-[#0F4EC7] px-5 py-2 text-sm font-semibold text-white shadow-[0_6px_20px_rgba(29,122,252,0.4)] transition-all hover:brightness-110 sm:inline-flex"
              >
                Get Started
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="glass-nav flex h-10 w-10 items-center justify-center rounded-full text-navy-900 xl:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Quick Search Overlay Bar (Keyword + Category + Country) */}
      {searchOpen && (
        <div className="mx-auto mt-2 max-w-3xl rounded-2xl border border-slate-200/90 bg-white/95 p-3 shadow-glass backdrop-blur-xl">
          <form onSubmit={handleQuickSearch} className="grid gap-2 sm:grid-cols-12 sm:items-center">
            <div className="relative flex items-center sm:col-span-6">
              <Search className="ml-2 h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
              <input
                type="search"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Search keyword, franchise brand, sector..."
                aria-label="Search opportunities"
                className="w-full bg-transparent px-2.5 py-2 text-sm text-navy-900 placeholder:text-slate-500 focus:outline-none"
                autoFocus
              />
            </div>
            <Link
              href="/explore"
              onClick={() => setSearchOpen(false)}
              className="text-center text-xs font-semibold text-royal-600 hover:underline sm:col-span-3"
            >
              Advanced Filters →
            </Link>
            <button
              type="submit"
              className="rounded-xl bg-royal-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-navy-900 sm:col-span-3"
            >
              Search Opportunities
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="mx-auto mt-3 max-w-7xl rounded-2xl border border-white/90 bg-white/95 p-4 shadow-glass backdrop-blur-xl xl:hidden">
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-semibold text-navy-900 hover:bg-ice-100"
            >
              Home
            </Link>
            <Link
              href="/explore"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-semibold text-navy-900 hover:bg-ice-100"
            >
              Explore Opportunities
            </Link>
            <Link
              href="/events"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-semibold text-navy-900 hover:bg-ice-100"
            >
              Events & Exhibitions
            </Link>
            <Link
              href="/about"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-semibold text-navy-900 hover:bg-ice-100"
            >
              About FranchiseDunia
            </Link>
            <Link
              href="/pricing"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-semibold text-navy-900 hover:bg-ice-100"
            >
              Pricing
            </Link>
            {user?.roles.includes('admin') && (
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold text-emerald-800 hover:bg-ice-100"
              >
                Admin
              </Link>
            )}
            <div className="mt-3 flex gap-2 border-t border-slate-200 pt-3">
              {user ? (
                <>
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 rounded-xl bg-gradient-to-r from-royal-600 to-navy-900 px-4 py-2.5 text-center text-sm font-semibold text-white"
                  >
                    Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      void signOut();
                    }}
                    className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-center text-sm font-semibold text-navy-900"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-center text-sm font-semibold text-navy-900"
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 rounded-xl bg-gradient-to-r from-royal-600 to-navy-900 px-4 py-2.5 text-center text-sm font-semibold text-white"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
