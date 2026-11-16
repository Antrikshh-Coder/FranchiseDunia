'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Navbar } from '../../../components/layout/Navbar';
import { Footer } from '../../../components/layout/Footer';
import { OpportunityCard } from '../../../components/opportunities/OpportunityCard';
import { api } from '../../../services/api';
import {
  Building2,
  MapPin,
  ShieldCheck,
  Globe,
  Mail,
  Phone,
  Store,
  Calendar,
  FileText,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';

export default function BrandDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.id as string;

  const [brand, setBrand] = useState<any | null>(null);
  const [franchises, setFranchises] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBrand = async () => {
      setLoading(true);
      try {
        const res = await api.getBrandBySlug(slug);
        if (res?.success && res.data) {
          setBrand(res.data);
          // fetch its franchises
          const frRes = await api.getFranchises({ limit: 6 });
          if (frRes?.success && frRes.data) {
            setFranchises(frRes.data.filter((f: any) => f.brand?._id === res.data._id || f.brand === res.data._id));
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (slug) fetchBrand();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-brand-deep flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="w-12 h-12 border-2 border-brand-gold border-t-transparent rounded-full animate-spin" />
        </div>
        <Footer />
      </div>
    );
  }

  if (!brand) {
    return (
      <div className="min-h-screen bg-brand-deep flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <h2 className="text-2xl font-bold text-white mb-2">Brand Profile Not Found</h2>
          <Link href="/brands" className="px-6 py-2.5 rounded-full bg-gold-gradient text-brand-deep font-bold text-sm">
            Browse All Brands
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-deep text-slate-100 flex flex-col">
      <Navbar />

      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <button
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-brand-gold transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Brands</span>
          </button>

          {/* Profile Header Card */}
          <div className="p-6 sm:p-10 rounded-3xl glass-panel border border-slate-800 mb-10 bg-brand-surface/40">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="flex items-center gap-6">
                <div className="w-24 h-24 rounded-3xl bg-brand-deep p-2 border border-brand-gold/40 shadow-card shrink-0">
                  <img src={brand.logo} alt={brand.name} className="w-full h-full object-cover rounded-2xl" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold text-brand-gold uppercase tracking-wider">{brand.industry}</span>
                    <span className="w-1 h-1 rounded-full bg-slate-600" />
                    <span className="flex items-center gap-1 text-emerald-400 text-xs font-bold">
                      <ShieldCheck className="w-4 h-4" />
                      <span>Verified Entity (CIN: {brand.cinOrGst || 'Registered'})</span>
                    </span>
                  </div>

                  <h1 className="text-3xl sm:text-4xl font-extrabold text-white font-heading">{brand.name}</h1>
                  <p className="text-sm text-brand-goldLight italic mt-0.5">"{brand.tagline}"</p>
                  <p className="text-xs text-slate-400 mt-1">
                    Corporate Legal: {brand.registeredCompanyName} • Established {brand.establishedYear}
                  </p>
                </div>
              </div>

              <div className="text-left md:text-right space-y-1 text-xs text-slate-300">
                <div className="flex items-center md:justify-end gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-brand-gold" />
                  <span>{brand.headquarters}</span>
                </div>
                {brand.website && (
                  <div className="flex items-center md:justify-end gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-brand-gold" />
                    <a href={brand.website} target="_blank" rel="noopener noreferrer" className="hover:text-brand-gold">
                      {brand.website.replace('https://', '')}
                    </a>
                  </div>
                )}
                <div className="flex items-center md:justify-end gap-1.5">
                  <Store className="w-3.5 h-3.5 text-brand-gold" />
                  <span>{brand.totalOutlets}+ Active Operating Outlets</span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left: About & Verification Docs */}
            <div className="lg:col-span-8 space-y-8">
              <div className="p-6 sm:p-8 rounded-3xl glass-panel border border-slate-800 space-y-3">
                <h2 className="text-xl font-bold text-white font-heading">About {brand.name}</h2>
                <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                  {brand.description}
                </p>
              </div>

              {/* Franchise Formats Offered by this Brand */}
              <div>
                <h2 className="text-2xl font-bold text-white font-heading mb-4">
                  Active Franchise Offerings
                </h2>
                {franchises.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {franchises.map((f) => (
                      <OpportunityCard
                        key={f._id}
                        id={f._id}
                        type="franchise"
                        title={f.title}
                        slug={f.slug}
                        industry={f.industry}
                        location={f.availableLocations?.slice(0, 2).join(', ') || 'Pan India'}
                        investmentAmount={`₹${(f.investmentRange?.min / 100000).toFixed(0)}L – ₹${(f.investmentRange?.max / 100000).toFixed(0)}L`}
                        businessModel={f.businessModel}
                        image={f.images?.[0]}
                        verified={true}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="p-8 rounded-2xl glass-panel text-center text-slate-400 text-sm">
                    No active expansion listings currently published by this brand.
                  </div>
                )}
              </div>
            </div>

            {/* Right: Verification Dossier */}
            <div className="lg:col-span-4 space-y-6">
              <div className="p-6 rounded-3xl glass-card-gold shadow-gold border border-brand-gold/30 space-y-4">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-6 h-6 text-emerald-400" />
                  <h3 className="text-base font-bold text-white font-heading">Verification Dossier</h3>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  FranchiseDunia administrative team has performed primary source validation for this brand's public record credentials.
                </p>

                <div className="space-y-2.5 pt-2 border-t border-slate-700/60 text-xs">
                  <div className="flex items-center justify-between text-slate-300">
                    <span>Corporate Entity (MCA)</span>
                    <span className="text-emerald-400 font-bold">Verified</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-300">
                    <span>Trademark Authorization</span>
                    <span className="text-emerald-400 font-bold">Verified</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-300">
                    <span>GST Registrations</span>
                    <span className="text-emerald-400 font-bold">Active</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-300">
                    <span>Operational Footprint</span>
                    <span className="text-emerald-400 font-bold">{brand.totalOutlets}+ Outlets</span>
                  </div>
                </div>

                <div className="pt-2 text-[11px] text-slate-400 leading-tight">
                  Status: <span className="text-brand-gold font-semibold uppercase">Verified Brand Partner</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

