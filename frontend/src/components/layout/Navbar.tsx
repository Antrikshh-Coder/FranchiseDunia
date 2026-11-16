'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Menu,
  X,
  Search,
  ChevronDown,
  Building2,
  Store,
  Users2,
  Calendar,
  Sparkles,
  User as UserIcon,
  LogOut,
  ArrowRight,
} from 'lucide-react';
import { Logo } from '../brand/Logo';
import { useAuth } from '../../context/AuthContext';

export const Navbar: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [opportunitiesOpen, setOpportunitiesOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const pathname = usePathname();
  const { user, isAuthenticated, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setOpportunitiesOpen(false);
    setUserDropdownOpen(false);
  }, [pathname]);

  const navLinks = [
    { label: 'Home', href: '/' },
    {
      label: 'Opportunities',
      href: '/opportunities',
      dropdown: true,
      items: [
        { label: 'All Opportunities', href: '/opportunities', desc: 'Unified business opportunity marketplace', icon: Sparkles },
        { label: 'Franchise Brands', href: '/franchises', desc: 'FOCO & FOFO formats across India', icon: Building2 },
        { label: 'Businesses for Sale', href: '/business-for-sale', desc: 'Established running commercial assets', icon: Store },
        { label: 'Joint Ventures & JVs', href: '/partnerships', desc: 'Strategic co-founders & growth capital', icon: Users2 },
        { label: 'Business Events & Expos', href: '/events', desc: 'Trade exhibitions & B2B conclaves', icon: Calendar },
      ],
    },
    { label: 'Business for Sale', href: '/business-for-sale' },
    { label: 'Partnerships', href: '/partnerships' },
    { label: 'Events', href: '/events' },
    { label: 'About Us', href: '/about' },
  ];

  const getDashboardUrl = () => {
    if (!user) return '/login';
    if (user.roles.includes('admin')) return '/dashboard/admin';
    if (user.roles.includes('franchise_brand')) return '/dashboard/brand';
    if (user.roles.includes('business_seller')) return '/dashboard/seller';
    if (user.roles.includes('entrepreneur')) return '/dashboard/entrepreneur';
    if (user.roles.includes('event_organizer')) return '/dashboard/organizer';
    return '/dashboard/investor';
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-[#092C32]/95 backdrop-blur-xl border-b border-[#16464A]/80 shadow-xl py-3.5'
          : 'bg-transparent py-5 sm:py-7'
      }`}
    >
      <div className="max-w-[1360px] mx-auto px-6 sm:px-8 lg:px-12 flex items-center justify-between">
        {/* Left: Brand Logo */}
        <div className="flex items-center gap-6">
          <Logo size="md" />
        </div>

        {/* Center: Rounded Navigation Pill Container (Optibiz style, 15-17px font) */}
        <nav className="hidden lg:flex items-center gap-1.5 bg-[#16464A]/70 border border-[#16464A] backdrop-blur-md px-3.5 py-1.5 rounded-full shadow-inner relative z-50">
          {navLinks.map((link) => {
            if (link.dropdown) {
              const isOpportunityActive =
                pathname === '/opportunities' ||
                pathname.startsWith('/franchises') ||
                pathname.startsWith('/business-for-sale') ||
                pathname.startsWith('/partnerships');

              return (
                <div
                  key={link.label}
                  className="relative group"
                  onMouseEnter={() => setOpportunitiesOpen(true)}
                  onMouseLeave={() => setOpportunitiesOpen(false)}
                >
                  <Link
                    href={link.href}
                    onClick={() => setOpportunitiesOpen(false)}
                    className={`flex items-center gap-1.5 px-4 py-2 text-[15px] font-semibold rounded-full transition-all duration-200 font-data ${
                      isOpportunityActive
                        ? 'bg-[#092C32] text-[#C8F36A] shadow-sm'
                        : 'text-slate-100 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <span>{link.label}</span>
                    <ChevronDown className="w-4 h-4 transition-transform group-hover:rotate-180 text-[#C8F36A]" />
                  </Link>

                  {/* Mega Dropdown Menu with 100% Solid Deep Teal Opaque Background */}
                  {opportunitiesOpen && (
                    <div className="absolute top-full left-0 pt-2.5 w-[360px] z-[100]">
                      <div
                        className="p-3 rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.85)] border border-[#16464A] relative overflow-hidden"
                        style={{ backgroundColor: '#062329' }}
                      >
                        <div className="px-3 py-1.5 mb-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#C8F36A] border-b border-[#16464A]/80 font-heading">
                          Marketplace Directories
                        </div>
                        {link.items?.map((item) => {
                          const Icon = item.icon;
                          return (
                            <Link
                              key={item.label}
                              href={item.href}
                              onClick={() => setOpportunitiesOpen(false)}
                              className="flex items-start gap-3.5 p-2.5 rounded-xl hover:bg-[#16464A] transition-colors group/item"
                            >
                              <div className="p-2.5 rounded-xl bg-[#16464A] group-hover/item:bg-[#C8F36A] text-[#C8F36A] group-hover/item:text-[#092C32] transition-colors shrink-0 mt-0.5">
                                <Icon className="w-4 h-4" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="text-[14px] font-bold text-white group-hover/item:text-[#C8F36A] transition-colors">
                                  {item.label}
                                </div>
                                <div className="text-[12px] text-slate-300 mt-0.5 leading-snug">
                                  {item.desc}
                                </div>
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            }

            const isActive = pathname === link.href;
            return (
              <Link
                key={link.label}
                href={link.href}
                className={`px-4 py-2 text-[15px] font-semibold rounded-full transition-all duration-200 font-data ${
                  isActive
                    ? 'bg-[#092C32] text-[#C8F36A] shadow-sm'
                    : 'text-slate-100 hover:text-white hover:bg-white/10'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Auth / Action Controls (15-17px font) */}
        <div className="hidden lg:flex items-center gap-4">
          <Link
            href="/opportunities"
            className="p-2.5 rounded-full text-slate-200 hover:text-[#C8F36A] hover:bg-[#16464A]/50 transition-colors"
            title="Search marketplace"
            aria-label="Search marketplace"
          >
            <Search className="w-5 h-5" />
          </Link>

          {isAuthenticated && user ? (
            <div className="relative">
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-2.5 pl-3.5 pr-2.5 py-2 rounded-full bg-[#16464A]/70 border border-[#16464A] hover:border-[#C8F36A] text-sm font-semibold text-white transition-all font-data"
              >
                <div className="w-7 h-7 rounded-full bg-[#C8F36A] text-[#092C32] flex items-center justify-center font-bold text-xs">
                  {user.name.charAt(0)}
                </div>
                <span className="max-w-[130px] truncate">{user.name.split(' ')[0]}</span>
                <ChevronDown className="w-4 h-4 text-slate-300" />
              </button>

              {userDropdownOpen && (
                <div
                  className="absolute right-0 mt-3 w-64 p-3 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.85)] border border-[#16464A] z-[100]"
                  style={{ backgroundColor: '#062329' }}
                >
                  <div className="px-3.5 py-2.5 border-b border-[#16464A] mb-1.5">
                    <p className="text-xs text-slate-400">Signed in as</p>
                    <p className="text-sm font-bold text-white truncate">{user.email}</p>
                  </div>
                  <Link
                    href={getDashboardUrl()}
                    onClick={() => setUserDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-3.5 py-2.5 text-sm text-slate-200 hover:text-[#C8F36A] hover:bg-[#16464A] rounded-xl transition-colors font-semibold"
                  >
                    <UserIcon className="w-4 h-4 text-[#C8F36A]" />
                    <span>My Dashboard</span>
                  </Link>
                  <button
                    onClick={() => {
                      setUserDropdownOpen(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-sm text-red-400 hover:bg-red-500/10 rounded-xl transition-colors text-left font-semibold"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-3.5">
              <Link
                href="/login"
                className="px-4 py-2.5 text-[15px] font-semibold text-slate-100 hover:text-white transition-colors font-data"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="px-6 py-3 rounded-full bg-[#C8F36A] hover:bg-[#D9F995] text-[#062329] text-[15px] font-extrabold shadow-lime hover:scale-105 active:scale-95 transition-all duration-200 flex items-center gap-2 font-data"
              >
                <span>Get Started</span>
                <div className="w-5 h-5 rounded-full bg-[#062329] text-[#C8F36A] flex items-center justify-center">
                  <ArrowRight className="w-3 h-3" />
                </div>
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Hamburger */}
        <div className="flex lg:hidden items-center gap-3">
          <Link
            href="/opportunities"
            className="p-2 text-slate-200 hover:text-[#C8F36A]"
            aria-label="Search"
          >
            <Search className="w-5 h-5" />
          </Link>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-slate-200 hover:text-white"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-7 h-7" /> : <Menu className="w-7 h-7" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer (Accessible sizes 16-18px) */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden border-b border-[#16464A] px-6 pt-4 pb-8 shadow-2xl relative z-50"
          style={{ backgroundColor: '#062329' }}
        >
          <nav className="flex flex-col gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className={`px-4 py-3 rounded-xl text-base font-semibold ${
                  pathname === link.href ? 'text-[#C8F36A] bg-[#16464A]/70' : 'text-slate-100'
                }`}
              >
                {link.label}
              </Link>
            ))}

            <div className="pt-5 border-t border-[#16464A] mt-2 flex flex-col gap-3">
              {isAuthenticated && user ? (
                <>
                  <Link
                    href={getDashboardUrl()}
                    className="flex items-center justify-center gap-2 py-3.5 rounded-full bg-[#16464A] text-[#C8F36A] text-base font-bold"
                  >
                    <UserIcon className="w-5 h-5" />
                    <span>Go to Dashboard</span>
                  </Link>
                  <button
                    onClick={logout}
                    className="py-2 text-sm text-red-400 hover:underline text-center"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="text-center py-3 text-base font-semibold text-slate-100"
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    className="text-center py-3.5 rounded-full bg-[#C8F36A] text-[#062329] text-base font-bold shadow-lime"
                  >
                    Get Started Free
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Navbar;
