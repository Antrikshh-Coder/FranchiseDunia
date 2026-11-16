'use client';

import React, { useEffect, useState, useRef } from 'react';
import { api } from '../../services/api';

interface StatsData {
  businessOpportunities: number;
  registeredUsers: number;
  verifiedBrands: number;
  businessEvents: number;
  citiesCovered: number;
  totalCapitalConnectedCrores: number;
}

export const PlatformStats: React.FC = () => {
  const [stats, setStats] = useState<StatsData>({
    businessOpportunities: 10,
    registeredUsers: 6,
    verifiedBrands: 6,
    businessEvents: 3,
    citiesCovered: 45,
    totalCapitalConnectedCrores: 125,
  });

  const [hasAnimated, setHasAnimated] = useState(false);
  const [counts, setCounts] = useState({
    opportunities: 0,
    users: 0,
    brands: 0,
    events: 0,
  });

  const sectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.getPublicStats();
        if (res?.success && res.data) {
          setStats(res.data);
        }
      } catch (err) {
        // Fallback initialized
      }
    };
    fetchStats();
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !hasAnimated) {
          setHasAnimated(true);

          const duration = 1500;
          const startTime = performance.now();

          const animate = (currentTime: number) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const ease = 1 - Math.pow(1 - progress, 3);

            setCounts({
              opportunities: Math.floor(ease * (stats.businessOpportunities || 10)),
              users: Math.floor(ease * (stats.registeredUsers || 6)),
              brands: Math.floor(ease * (stats.verifiedBrands || 6)),
              events: Math.floor(ease * (stats.businessEvents || 3)),
            });

            if (progress < 1) {
              requestAnimationFrame(animate);
            }
          };

          requestAnimationFrame(animate);
        }
      },
      { threshold: 0.2 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, [hasAnimated, stats]);

  const items = [
    {
      value: counts.brands || stats.verifiedBrands,
      suffix: '+',
      title: 'Franchise Brands',
      subtitle: 'Verified commercial networks active across Indian territories.',
    },
    {
      value: counts.opportunities || stats.businessOpportunities,
      suffix: '+',
      title: 'Active Opportunities',
      subtitle: 'Operational franchise units, acquisitions, and JV deals.',
    },
    {
      value: counts.users || stats.registeredUsers,
      suffix: 'K+',
      title: 'Registered Users',
      subtitle: 'Accredited investors, business buyers, and franchisors.',
    },
    {
      value: counts.events || stats.businessEvents,
      suffix: '+',
      title: 'Upcoming Events',
      subtitle: 'Industry summits, expos, and investor conclaves.',
    },
  ];

  return (
    <section ref={sectionRef} className="py-24 sm:py-28 relative bg-[#F8FAF7] border-b border-slate-200">
      <div className="max-w-[1360px] mx-auto px-6 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {items.map((item, idx) => (
            <div
              key={item.title}
              className={`flex flex-col items-start ${
                idx !== 0 ? 'lg:pl-8 lg:border-l border-slate-200' : ''
              }`}
            >
              {/* Lime accent bar (42-52px font scale) */}
              <div className="w-12 h-1.5 bg-[#C8F36A] rounded-full mb-4 shadow-sm" />

              <div className="flex items-baseline text-4xl sm:text-5xl lg:text-[54px] font-black text-[#102E32] font-heading tracking-tight mb-2.5 leading-none">
                <span>{item.value}</span>
                <span className="text-[#9ECB4A] ml-1">{item.suffix}</span>
              </div>

              <h3 className="text-lg sm:text-xl font-bold text-[#102E32] font-heading mb-1.5">
                {item.title}
              </h3>

              <p className="text-sm sm:text-[15px] text-[#526268] leading-relaxed font-sans">
                {item.subtitle}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PlatformStats;
