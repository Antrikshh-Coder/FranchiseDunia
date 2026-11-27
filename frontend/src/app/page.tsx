'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { IntroAnimation } from '../components/intro/IntroAnimation';
import { HeroSection } from '../components/home/HeroSection';
import { QuickCategoryPanel } from '../components/home/QuickCategoryPanel';
import { AboutSection } from '../components/home/AboutSection';
import { PlatformStats } from '../components/home/PlatformStats';
import { FeaturedFranchises } from '../components/home/FeaturedFranchises';
import { CategoriesSection } from '../components/home/CategoriesSection';
import { FeaturedBusinessSales } from '../components/home/FeaturedBusinessSales';
import { PartnershipsSection } from '../components/home/PartnershipsSection';
import { WhyFranchiseDunia } from '../components/home/WhyFranchiseDunia';
import { UpcomingEvents } from '../components/home/UpcomingEvents';
import { HowItWorks } from '../components/home/HowItWorks';
import { TrustVerification } from '../components/home/TrustVerification';
import { CtaBanner } from '../components/home/CtaBanner';

const INTRO_STORAGE_KEY = 'franchisedunia_intro_completed';

export default function HomePage() {
  const [showIntro, setShowIntro] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const forcePlay = urlParams.get('intro') === '1' || urlParams.get('resetIntro') === '1';

      if (forcePlay) {
        sessionStorage.removeItem(INTRO_STORAGE_KEY);
        localStorage.removeItem(INTRO_STORAGE_KEY);
      }

      // Clear old permanent localStorage block if present
      localStorage.removeItem(INTRO_STORAGE_KEY);

      (window as any).__resetIntro = () => {
        sessionStorage.removeItem(INTRO_STORAGE_KEY);
        localStorage.removeItem(INTRO_STORAGE_KEY);
        window.location.reload();
      };

      (window as any).__playIntro = () => {
        setShowIntro(true);
      };

      // Check session storage so fresh browser sessions/tabs get the intro reveal
      const hasCompletedThisSession = sessionStorage.getItem(INTRO_STORAGE_KEY) === 'true';

      if (!hasCompletedThisSession || forcePlay) {
        setShowIntro(true);
      }
    }
  }, []);

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
    if (typeof window !== 'undefined') {
      sessionStorage.setItem(INTRO_STORAGE_KEY, 'true');
    }
  }, []);

  const handlePlayIntro = useCallback(() => {
    setShowIntro(true);
  }, []);

  return (
    <div className="min-h-screen bg-[#F8FAF7] text-[#102E32] flex flex-col overflow-x-hidden selection:bg-[#C8F36A] selection:text-[#062329]">
      {/* Golden/Lime Reveal Brand Intro */}
      {mounted && showIntro && (
        <IntroAnimation onComplete={handleIntroComplete} forcePlay={true} />
      )}

      {/* Header & Navigation */}
      <Navbar />

      <main className="flex-1">
        {/* 1. Hero Section with Interactive Brand Intro Play Button */}
        <HeroSection onPlayIntro={handlePlayIntro} />

        {/* 2. Quick Opportunity Category Panel (Directly Below Hero) */}
        <QuickCategoryPanel />

        {/* 3. About FranchiseDunia Section */}
        <AboutSection />

        {/* 4. Statistics Section (Clean Horizontal Metrics) */}
        <PlatformStats />

        {/* 5. Opportunity Marketplace ("Explore Opportunities That Move You Forward") */}
        <FeaturedFranchises />

        {/* 6. Business Services / Opportunity Categories Across Industries */}
        <CategoriesSection />

        {/* 7. Businesses for Sale ("Explore Businesses Ready for Their Next Chapter") */}
        <FeaturedBusinessSales />

        {/* 8. Strategic Partnerships & Joint Ventures */}
        <PartnershipsSection />

        {/* 9. Why FranchiseDunia Feature Panel (Dark Teal with 4 Benefits) */}
        <WhyFranchiseDunia />

        {/* 10. Upcoming Business Events */}
        <UpcomingEvents />

        {/* 11. Structured Process: How It Works */}
        <HowItWorks />

        {/* 12. Trust & Governance */}
        <TrustVerification />

        {/* 13. Final Full-Width Dark Teal CTA */}
        <CtaBanner />
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
