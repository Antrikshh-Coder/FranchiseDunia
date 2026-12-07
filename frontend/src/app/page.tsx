import { CategoryAndStatsStrip } from '@/components/categories/CategoryPanel';
import { HeroSection } from '@/components/hero/HeroSection';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/navigation/Navbar';
import { FeaturedOpportunitiesSection } from '@/components/sections/FeaturedOpportunitiesSection';
import { FinalCtaSection } from '@/components/sections/FinalCtaSection';
import { HowItWorksSection } from '@/components/sections/HowItWorksSection';
import { ProjectIntroSection } from '@/components/sections/ProjectIntroSection';
import { UpcomingEventsSection } from '@/components/sections/UpcomingEventsSection';
import { WhyFranchiseDuniaSection } from '@/components/sections/WhyFranchiseDuniaSection';

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-ice-50">
      <div className="relative bg-[#EDF4FD]">
        <Navbar />
        <main>
          <HeroSection>
            <CategoryAndStatsStrip />
          </HeroSection>
          <ProjectIntroSection />
          <FeaturedOpportunitiesSection />
          <HowItWorksSection />
          <UpcomingEventsSection />
          <WhyFranchiseDuniaSection />
          <FinalCtaSection />
        </main>
      </div>
      <Footer />
    </div>
  );
}
