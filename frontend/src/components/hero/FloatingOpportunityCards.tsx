import { ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

interface FloatingCardConfig {
  id: 'franchise' | 'business' | 'partnership' | 'events';
  title: string;
  subtitle: string;
  imageSrc: string;
  href: string;
  positionClass: string;
  tiltStyle: string;
  floatClass: string;
}

const FLOATING_CARDS: FloatingCardConfig[] = [
  {
    id: 'franchise',
    title: 'Franchise\nOpportunities',
    subtitle: 'Discover proven brands',
    imageSrc: '/images/card-franchise.jpg',
    href: '/explore?category=franchise',
    positionClass: 'md:-left-6 md:top-6 lg:-left-4 lg:top-4 xl:-left-6 xl:top-4',
    tiltStyle: 'perspective(900px) rotateY(9deg) rotateZ(-1.5deg)',
    floatClass: 'animate-float-slow',
  },
  {
    id: 'partnership',
    title: 'Strategic\nPartnerships',
    subtitle: 'Build global alliances',
    imageSrc: '/images/card-partnership.jpg',
    href: '/explore?category=strategic_partnership',
    positionClass: 'md:-right-4 md:top-8 lg:-right-2 lg:top-10 xl:-right-8 xl:top-11',
    tiltStyle: 'perspective(900px) rotateY(-9deg) rotateZ(1.5deg)',
    floatClass: 'animate-float-delayed',
  },
  {
    id: 'business',
    title: 'Businesses\nFor Sale',
    subtitle: 'Acquire operating ventures',
    imageSrc: '/images/card-business.jpg',
    href: '/explore?category=business_for_sale',
    positionClass: 'md:-left-5 md:bottom-[72px] lg:-left-4 lg:bottom-[88px] xl:-left-6 xl:bottom-24',
    tiltStyle: 'perspective(900px) rotateY(9deg) rotateZ(1.5deg)',
    floatClass: 'animate-float-delayed',
  },
  {
    id: 'events',
    title: 'Global Business\nEvents',
    subtitle: 'Connect at summits & expos',
    imageSrc: '/images/card-events.jpg',
    href: '/events',
    positionClass: 'md:-right-4 md:bottom-16 lg:-right-2 lg:bottom-20 xl:-right-8 xl:bottom-[88px]',
    tiltStyle: 'perspective(900px) rotateY(-9deg) rotateZ(-1.5deg)',
    floatClass: 'animate-float-slow',
  },
];

export function FloatingOpportunityCards() {
  return (
    <>
      {/* Desktop & Tablet Orbital Perspective Cards */}
      <div className="pointer-events-none hidden md:block">
        {FLOATING_CARDS.map((card) => (
          <div
            key={card.id}
            style={{ transform: card.tiltStyle }}
            className={`pointer-events-auto absolute z-20 ${card.positionClass}`}
          >
            <Link
              href={card.href}
              className={`group flex min-h-[82px] w-[240px] items-center lg:w-[208px] gap-3 rounded-2xl border border-white/55 px-3 py-2.5 shadow-[0_20px_48px_rgba(6,20,52,0.45),inset_0_1px_1px_rgba(255,255,255,0.55)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1.5 hover:scale-[1.03] hover:border-cyan-200 hover:shadow-[0_24px_54px_rgba(56,189,248,0.48)] focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 xl:w-[262px] ${card.floatClass}`}
              style={{
                background:
                  'linear-gradient(135deg, rgba(40, 88, 160, 0.58) 0%, rgba(16, 44, 96, 0.78) 100%)',
              }}
            >
              <div className="relative h-14 w-14 shrink-0 lg:h-11 lg:w-11 xl:h-14 xl:w-14 overflow-hidden rounded-xl border border-white/45 shadow-sm">
                <Image
                  src={card.imageSrc}
                  alt={card.title.replace('\n', ' ')}
                  fill
                  sizes="56px"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>

              <div className="min-w-0 flex-1">
                <p className="whitespace-pre-line font-display text-[14px] font-bold leading-tight text-white lg:text-[13px] xl:text-[14px]">
                  {card.title}
                </p>
                <p className="mt-1 text-xs font-medium text-sky-100/90 lg:hidden xl:block">{card.subtitle}</p>
              </div>

              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-[#0B1F44] shadow-sm transition-transform group-hover:translate-x-0.5">
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </Link>
          </div>
        ))}
      </div>

      {/* Mobile Compact Cards below Globe */}
      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 md:hidden">
        {FLOATING_CARDS.map((card) => (
          <Link
            key={card.id}
            href={card.href}
            className="group flex items-center gap-3 rounded-2xl border border-white/40 p-3 shadow-lg backdrop-blur-xl transition hover:border-cyan-300/75"
            style={{
              background:
                'linear-gradient(135deg, rgba(40, 88, 160, 0.68) 0%, rgba(16, 44, 96, 0.85) 100%)',
            }}
          >
            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-white/35">
              <Image
                src={card.imageSrc}
                alt={card.title.replace('\n', ' ')}
                fill
                sizes="48px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-display text-sm font-bold text-white">
                {card.title.replace('\n', ' ')}
              </p>
              <p className="mt-0.5 text-xs text-sky-100/90">{card.subtitle}</p>
            </div>
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-[#0B1F44]">
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>
    </>
  );
}
