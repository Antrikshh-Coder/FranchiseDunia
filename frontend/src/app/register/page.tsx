'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Logo } from '../../components/brand/Logo';
import { useAuth, UserRole } from '../../context/AuthContext';
import {
  Mail,
  Lock,
  User as UserIcon,
  Phone,
  Building2,
  Store,
  Users2,
  Calendar,
  Briefcase,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryRole = (searchParams.get('role') as UserRole) || 'investor';

  const { register } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [city, setCity] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>(queryRole);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const rolesList = [
    {
      id: 'investor' as UserRole,
      title: 'Investor / Franchisee',
      desc: 'Looking to buy, invest, or acquire a franchise license.',
      icon: Briefcase,
    },
    {
      id: 'franchise_brand' as UserRole,
      title: 'Franchise Brand Owner',
      desc: 'Expanding corporate brand outlets across India.',
      icon: Building2,
    },
    {
      id: 'business_seller' as UserRole,
      title: 'Business Seller',
      desc: 'Selling an existing profitable running business or SME.',
      icon: Store,
    },
    {
      id: 'entrepreneur' as UserRole,
      title: 'Entrepreneur / JV Seeker',
      desc: 'Seeking strategic partners, distributors or co-founders.',
      icon: Users2,
    },
    {
      id: 'event_organizer' as UserRole,
      title: 'Event Organizer',
      desc: 'Organizing B2B exhibitions, expos and business summits.',
      icon: Calendar,
    },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const payload = {
      name,
      email,
      password,
      phone,
      roles: [selectedRole],
      profile: {
        companyName,
        city,
      },
    };

    const res = await register(payload);
    setIsSubmitting(false);

    if (res.success) {
      router.push('/dashboard');
    } else {
      setError(res.message || 'Registration failed.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Step 1: Role Selector */}
      <div>
        <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
          Select Your Primary Platform Role *
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {rolesList.map((r) => {
            const Icon = r.icon;
            const isSelected = selectedRole === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => setSelectedRole(r.id)}
                className={`p-3 rounded-2xl border text-left transition-all flex items-start gap-3 ${
                  isSelected
                    ? 'bg-brand-gold/15 border-brand-gold text-white shadow-gold'
                    : 'bg-brand-surface/40 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <div className={`p-2 rounded-xl shrink-0 ${isSelected ? 'bg-brand-gold text-brand-deep' : 'bg-slate-800 text-slate-400'}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-bold block text-white">{r.title}</span>
                  <span className="text-[10px] text-slate-400 leading-tight block mt-0.5">{r.desc}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 2: Personal Details */}
      <div className="space-y-3 pt-2 border-t border-slate-800">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name *</label>
            <div className="relative">
              <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Rohan Deshmukh"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-sm text-white focus:outline-none focus:border-brand-gold"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Phone Number</label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98201 00000"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-sm text-white focus:outline-none focus:border-brand-gold"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address *</label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-sm text-white focus:outline-none focus:border-brand-gold"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Secure Password *</label>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-sm text-white focus:outline-none focus:border-brand-gold"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Company / Firm Name</label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Deshmukh Ventures LLP"
              className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-sm text-white focus:outline-none focus:border-brand-gold"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Base City</label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Pune / Mumbai / Bengaluru"
              className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-sm text-white focus:outline-none focus:border-brand-gold"
            />
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-3.5 rounded-xl bg-gold-gradient text-brand-deep font-bold text-sm shadow-gold hover:shadow-gold-lg disabled:opacity-50 transition-all flex items-center justify-center gap-2 mt-4"
      >
        {isSubmitting ? (
          <span>Registering Account...</span>
        ) : (
          <>
            <span>Create Account & Open Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </>
        )}
      </button>
    </form>
  );
}

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-navy-radial flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="sm:mx-auto sm:w-full sm:max-w-xl text-center z-10 px-4">
        <Logo size="lg" showTagline={true} />
        <h2 className="mt-6 text-2xl sm:text-3xl font-extrabold text-white font-heading">
          Join FranchiseDunia
        </h2>
        <p className="mt-2 text-xs sm:text-sm text-slate-400">
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-brand-gold hover:text-brand-goldLight transition-colors">
            Sign In
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-xl z-10 px-4">
        <div className="p-6 sm:p-10 rounded-3xl glass-card-gold shadow-gold-lg border border-brand-gold/30 bg-brand-deep/90">
          <Suspense
            fallback={
              <div className="py-12 text-center">
                <div className="w-8 h-8 border-2 border-brand-gold border-t-transparent rounded-full animate-spin mx-auto" />
              </div>
            }
          >
            <RegisterForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
