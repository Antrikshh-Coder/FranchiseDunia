'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Logo } from '../../components/brand/Logo';
import { useAuth } from '../../context/AuthContext';
import { Mail, Lock, ArrowRight, AlertCircle, ShieldCheck, UserCheck, KeyRound } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const res = await login(email, password);
    setIsSubmitting(false);

    if (res.success) {
      router.push('/dashboard');
    } else {
      setError(res.message || 'Invalid email or password.');
    }
  };

  const handleQuickLogin = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="min-h-screen bg-navy-radial flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-brand-gold/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center z-10 px-4">
        <Logo size="lg" showTagline={true} />
        <h2 className="mt-6 text-2xl sm:text-3xl font-extrabold text-white font-heading">
          Sign In to Your Workspace
        </h2>
        <p className="mt-2 text-xs sm:text-sm text-slate-400">
          Or{' '}
          <Link href="/register" className="font-semibold text-brand-gold hover:text-brand-goldLight transition-colors">
            create a new account with your role
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md z-10 px-4">
        <div className="p-6 sm:p-8 rounded-3xl glass-card-gold shadow-gold-lg border border-brand-gold/30 bg-brand-deep/90">
          {error && (
            <div className="mb-5 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-sm text-white focus:outline-none focus:border-brand-gold"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-slate-300">Password</label>
                <span className="text-[11px] text-slate-400">Demo: Demo@123 / Admin@123</span>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-sm text-white focus:outline-none focus:border-brand-gold"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl bg-gold-gradient text-brand-deep font-bold text-sm shadow-gold hover:shadow-gold-lg disabled:opacity-50 transition-all flex items-center justify-center gap-2 mt-2"
            >
              {isSubmitting ? (
                <span>Authenticating...</span>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Accounts Helper */}
          <div className="mt-6 pt-5 border-t border-slate-800">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2 text-center">
              One-Click Demo Roles
            </span>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => handleQuickLogin('investor@franchisedunia.com', 'Demo@123')}
                className="p-2 rounded-xl bg-brand-surface hover:bg-brand-gold/10 border border-slate-800 hover:border-brand-gold/40 text-left transition-all"
              >
                <span className="font-bold text-white block">Investor</span>
                <span className="text-[10px] text-slate-400 truncate block">investor@...</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('brand@franchisedunia.com', 'Demo@123')}
                className="p-2 rounded-xl bg-brand-surface hover:bg-brand-gold/10 border border-slate-800 hover:border-brand-gold/40 text-left transition-all"
              >
                <span className="font-bold text-white block">Franchise Brand</span>
                <span className="text-[10px] text-slate-400 truncate block">brand@...</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('seller@franchisedunia.com', 'Demo@123')}
                className="p-2 rounded-xl bg-brand-surface hover:bg-brand-gold/10 border border-slate-800 hover:border-brand-gold/40 text-left transition-all"
              >
                <span className="font-bold text-white block">Business Seller</span>
                <span className="text-[10px] text-slate-400 truncate block">seller@...</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('admin@franchisedunia.com', 'Admin@123')}
                className="p-2 rounded-xl bg-brand-gold/15 hover:bg-brand-gold/25 border border-brand-gold/40 text-left transition-all"
              >
                <span className="font-bold text-brand-gold block">Admin Director</span>
                <span className="text-[10px] text-brand-goldLight truncate block">admin@...</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

