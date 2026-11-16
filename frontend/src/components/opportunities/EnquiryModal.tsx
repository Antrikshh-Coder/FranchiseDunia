'use client';

import React, { useState } from 'react';
import { X, Send, ShieldCheck, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import confetti from 'canvas-confetti';

interface EnquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  listingId: string;
  listingTitle: string;
  listingType: 'FranchiseListing' | 'BusinessListing' | 'PartnershipListing';
  brandName?: string;
}

export const EnquiryModal: React.FC<EnquiryModalProps> = ({
  isOpen,
  onClose,
  listingId,
  listingTitle,
  listingType,
  brandName,
}) => {
  const { user, isAuthenticated } = useAuth();

  const [formData, setFormData] = useState({
    senderName: user?.name || '',
    senderEmail: user?.email || '',
    senderPhone: user?.phone || '',
    budget: user?.profile?.investorBudgetMax || 2500000,
    preferredLocation: user?.profile?.city || 'Pune',
    message: `Hello, I am interested in ${listingTitle}. Please share the franchise/business disclosure package, unit economics, and next steps for discussion.`,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      setError('Please sign in or create an account to submit business enquiries.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const res = await api.createEnquiry({
        listingId,
        listingType,
        listingTitle,
        senderName: formData.senderName,
        senderEmail: formData.senderEmail,
        senderPhone: formData.senderPhone,
        budget: Number(formData.budget),
        preferredLocation: formData.preferredLocation,
        message: formData.message,
      });

      if (res?.success) {
        setSuccess(true);
        // Trigger celebratory confetti
        confetti({
          particleCount: 60,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#D9A441', '#F3C969', '#FFFFFF', '#0B1D3A'],
        });
      } else {
        setError(res?.message || 'Failed to submit enquiry.');
      }
    } catch (err: any) {
      setError(err?.message || 'Error communicating with server.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg rounded-3xl glass-panel p-6 sm:p-8 border border-brand-gold/30 shadow-gold-lg bg-brand-deep">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {success ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-bold text-white font-heading">
              Enquiry Transmitted Securely
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed max-w-sm mx-auto">
              Your confidential inquiry for <span className="text-brand-gold font-semibold">"{listingTitle}"</span> has been logged and forwarded to the verified brand/owner.
            </p>
            <div className="p-3 rounded-2xl bg-brand-surface border border-slate-800 text-xs text-slate-400">
              You can track real-time response updates in your Investor/Buyer Dashboard.
            </div>
            <button
              onClick={() => {
                setSuccess(false);
                onClose();
              }}
              className="px-6 py-2.5 rounded-full bg-gold-gradient text-brand-deep font-bold text-sm shadow-gold"
            >
              Back to Opportunities
            </button>
          </div>
        ) : (
          <div>
            <div className="mb-6">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-gold/10 text-brand-gold text-xs font-semibold uppercase tracking-wider mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Direct Owner Inquiry</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white font-heading">
                Express Interest in {brandName || 'Listing'}
              </h2>
              <p className="text-xs text-slate-400 mt-1 line-clamp-1">
                Target: {listingTitle}
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1 font-medium">Your Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.senderName}
                    onChange={(e) => setFormData({ ...formData, senderName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-white focus:outline-none focus:border-brand-gold"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 mb-1 font-medium">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={formData.senderPhone}
                    onChange={(e) => setFormData({ ...formData, senderPhone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-white focus:outline-none focus:border-brand-gold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-medium">Email Address *</label>
                <input
                  type="email"
                  required
                  value={formData.senderEmail}
                  onChange={(e) => setFormData({ ...formData, senderEmail: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-white focus:outline-none focus:border-brand-gold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1 font-medium">Available Capital (₹)</label>
                  <input
                    type="number"
                    value={formData.budget}
                    onChange={(e) => setFormData({ ...formData, budget: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-white focus:outline-none focus:border-brand-gold"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 mb-1 font-medium">Target City / State</label>
                  <input
                    type="text"
                    value={formData.preferredLocation}
                    onChange={(e) => setFormData({ ...formData, preferredLocation: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-white focus:outline-none focus:border-brand-gold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-medium">Detailed Message</label>
                <textarea
                  rows={3}
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-white focus:outline-none focus:border-brand-gold resize-none"
                />
              </div>

              <div className="flex items-center gap-2 text-[11px] text-slate-400 pt-1">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Your contact info is shared only with this verified opportunity owner.</span>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-xl bg-gold-gradient text-brand-deep font-bold text-sm shadow-gold hover:shadow-gold-lg disabled:opacity-50 transition-all flex items-center justify-center gap-2 mt-2"
              >
                {isSubmitting ? (
                  <span>Transmitting...</span>
                ) : (
                  <>
                    <span>Submit Official Enquiry</span>
                    <Send className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default EnquiryModal;

