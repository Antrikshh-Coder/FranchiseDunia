'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Logo } from '../brand/Logo';
import { useAuth, UserRole } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Building2,
  Store,
  Users2,
  Calendar,
  ShieldCheck,
  Bookmark,
  MessageSquare,
  UserCheck,
  Settings,
  LogOut,
  Bell,
  Menu,
  X,
  ExternalLink,
  PlusCircle,
} from 'lucide-react';

interface DashboardLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  currentRole: UserRole;
  actionButton?: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  children,
  title,
  subtitle,
  currentRole,
  actionButton,
}) => {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, isAuthenticated } = useAuth();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const roleNavItems: Record<UserRole, Array<{ label: string; href: string; icon: any }>> = {
    investor: [
      { label: 'Portfolio Overview', href: '/dashboard/investor', icon: LayoutDashboard },
      { label: 'Saved Opportunities', href: '/dashboard/investor#saved', icon: Bookmark },
      { label: 'My Enquiries', href: '/dashboard/investor#enquiries', icon: MessageSquare },
      { label: 'Browse Franchises', href: '/franchises', icon: Building2 },
    ],
    franchise_brand: [
      { label: 'Brand Dashboard', href: '/dashboard/brand', icon: LayoutDashboard },
      { label: 'My Franchise Listings', href: '/dashboard/brand#listings', icon: Building2 },
      { label: 'Investor Enquiries', href: '/dashboard/brand#enquiries', icon: MessageSquare },
      { label: 'Marketplace Directory', href: '/franchises', icon: ExternalLink },
    ],
    business_seller: [
      { label: 'Seller Dashboard', href: '/dashboard/seller', icon: LayoutDashboard },
      { label: 'My Business Listings', href: '/dashboard/seller#listings', icon: Store },
      { label: 'Buyer Inquiries', href: '/dashboard/seller#enquiries', icon: MessageSquare },
      { label: 'All Businesses for Sale', href: '/business-for-sale', icon: ExternalLink },
    ],
    entrepreneur: [
      { label: 'JV Dashboard', href: '/dashboard/entrepreneur', icon: LayoutDashboard },
      { label: 'My Partnerships', href: '/dashboard/entrepreneur#proposals', icon: Users2 },
      { label: 'Received Enquiries', href: '/dashboard/entrepreneur#enquiries', icon: MessageSquare },
      { label: 'Partnership Directory', href: '/partnerships', icon: ExternalLink },
    ],
    event_organizer: [
      { label: 'Organizer Console', href: '/dashboard/organizer', icon: LayoutDashboard },
      { label: 'My Published Events', href: '/dashboard/organizer#events', icon: Calendar },
      { label: 'All Events Directory', href: '/events', icon: ExternalLink },
    ],
    admin: [
      { label: 'Admin Governance', href: '/dashboard/admin', icon: ShieldCheck },
      { label: 'Moderation Queue', href: '/dashboard/admin#pending', icon: Building2 },
      { label: 'Brand Verification', href: '/dashboard/admin#verification', icon: UserCheck },
      { label: 'User Management', href: '/dashboard/admin#users', icon: Users2 },
      { label: 'Audit Logs', href: '/dashboard/admin#audit', icon: Settings },
    ],
  };

  const navItems = roleNavItems[currentRole] || roleNavItems['investor'];

  return (
    <div className="min-h-screen bg-brand-deep text-slate-100 flex flex-col md:flex-row">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col w-64 border-r border-slate-800 bg-brand-surface/40 backdrop-blur-xl shrink-0 p-5 justify-between">
        <div className="space-y-6">
          <Logo size="md" />

          {/* Current Role Badge */}
          <div className="p-3 rounded-2xl glass-panel border border-brand-gold/30">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-medium">Active Workspace</span>
            <span className="text-sm font-bold text-brand-gold capitalize font-heading">
              {currentRole.replace('_', ' ')} Desk
            </span>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-gold-gradient text-brand-deep shadow-gold'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User profile info & logout */}
        <div className="pt-6 border-t border-slate-800/80 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-brand-gold/20 text-brand-gold flex items-center justify-center font-bold text-sm">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div className="overflow-hidden">
              <span className="text-xs font-bold text-white block truncate">{user?.name || 'Authorized User'}</span>
              <span className="text-[10px] text-slate-400 block truncate">{user?.email || 'user@franchisedunia.com'}</span>
            </div>
          </div>

          <button
            onClick={() => {
              logout();
              router.push('/login');
            }}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-red-400 hover:bg-red-500/10 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-y-auto">
        {/* Top bar */}
        <header className="h-16 border-b border-slate-800 bg-brand-deep/80 backdrop-blur-xl px-4 sm:px-8 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
              className="md:hidden p-2 rounded-lg text-slate-300 hover:text-white"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div className="md:hidden">
              <Logo size="sm" />
            </div>
            <div className="hidden md:block">
              <h1 className="text-lg font-bold text-white font-heading">{title}</h1>
              {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-xs font-semibold text-slate-300 hover:text-brand-gold px-3 py-1.5 rounded-lg border border-slate-800 hover:border-brand-gold/40 transition-colors"
            >
              Public Site
            </Link>
            {actionButton}
          </div>
        </header>

        {/* Content body */}
        <main className="p-4 sm:p-8 flex-1">{children}</main>
      </div>

      {/* Mobile Drawer */}
      {mobileSidebarOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex flex-col justify-between p-6">
          <div>
            <div className="flex items-center justify-between mb-8">
              <Logo size="md" />
              <button onClick={() => setMobileSidebarOpen(false)} className="p-2 text-slate-400">
                <X className="w-6 h-6" />
              </button>
            </div>
            <nav className="space-y-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setMobileSidebarOpen(false)}
                    className="flex items-center gap-3 p-3 rounded-xl bg-brand-surface text-white font-semibold text-sm"
                  >
                    <Icon className="w-5 h-5 text-brand-gold" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <button
            onClick={() => {
              logout();
              router.push('/login');
            }}
            className="w-full py-3 rounded-xl bg-red-500/10 text-red-400 font-semibold text-sm"
          >
            Sign Out
          </button>
        </div>
      )}
    </div>
  );
};

export default DashboardLayout;

