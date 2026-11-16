'use client';

import React from 'react';
import Link from 'next/link';

interface LogoProps {
  variant?: 'full' | 'icon' | 'wordmark';
  theme?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  showTagline?: boolean;
  asLink?: boolean;
}

export const Logo: React.FC<LogoProps> = ({
  variant = 'full',
  theme = 'dark',
  size = 'md',
  className = '',
  showTagline = false,
  asLink = true,
}) => {
  const dimensions = {
    sm: { icon: 32, text: 'text-xl', subtext: 'text-[11px]' },
    md: { icon: 40, text: 'text-2xl', subtext: 'text-xs' },
    lg: { icon: 50, text: 'text-3xl', subtext: 'text-sm' },
    xl: { icon: 64, text: 'text-4xl', subtext: 'text-sm' },
  }[size];

  const iconSvg = (
    <svg
      width={dimensions.icon}
      height={dimensions.icon}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="transition-transform duration-300 group-hover:scale-105 shrink-0"
    >
      <defs>
        {/* Lime Accent Gradient */}
        <linearGradient id="limeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E5FCC2" />
          <stop offset="40%" stopColor="#D9F995" />
          <stop offset="100%" stopColor="#C8F36A" />
        </linearGradient>

        {/* Deep Teal Glass Glow */}
        <linearGradient id="tealOrb" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#16464A" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#092C32" stopOpacity="0.98" />
        </linearGradient>

        <filter id="limeGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* Global Network Orb Background */}
      <circle cx="50" cy="50" r="44" fill="url(#tealOrb)" stroke="url(#limeGrad)" strokeWidth="2.5" />

      {/* Latitudes & Longitudes */}
      <ellipse cx="50" cy="50" rx="44" ry="18" stroke="url(#limeGrad)" strokeWidth="1" strokeOpacity="0.4" strokeDasharray="3 3" />
      <ellipse cx="50" cy="50" rx="18" ry="44" stroke="url(#limeGrad)" strokeWidth="1" strokeOpacity="0.4" strokeDasharray="3 3" />

      {/* Network Nodes */}
      <circle cx="28" cy="38" r="2.5" fill="#C8F36A" />
      <circle cx="72" cy="62" r="2.5" fill="#C8F36A" />
      <circle cx="34" cy="68" r="2" fill="#D9F995" />
      <line x1="28" y1="38" x2="42" y2="28" stroke="#C8F36A" strokeWidth="0.8" strokeOpacity="0.6" />
      <line x1="72" y1="62" x2="60" y2="72" stroke="#C8F36A" strokeWidth="0.8" strokeOpacity="0.6" />

      {/* Stylized Letter 'F' */}
      <path
        d="M36 24 C36 21.79 37.79 20 40 20 L50 20 C52.21 20 54 21.79 54 24 L54 76 C54 78.21 52.21 80 50 80 L40 80 C37.79 80 36 78.21 36 76 Z"
        fill="url(#limeGrad)"
        filter="url(#limeGlow)"
      />

      <path
        d="M50 20 L76 20 C78.21 20 79.5 22.5 78.2 24.2 L70.5 34.5 C69.6 35.7 68.1 36.5 66.5 36.5 L50 36.5 Z"
        fill="url(#limeGrad)"
      />

      <path
        d="M50 46 L68 46 C70.2 46 71.5 48.3 70.3 50.1 L64.8 58.5 C63.9 59.8 62.4 60.5 60.8 60.5 L50 60.5 Z"
        fill="url(#limeGrad)"
      />

      {/* Pinnacle Star of Growth */}
      <path
        d="M74 15 L76 20 L81 21 L77 24 L78 29 L74 26 L70 29 L71 24 L67 21 L72 20 Z"
        fill="#FFFFFF"
        filter="url(#limeGlow)"
      />
    </svg>
  );

  const wordmark = (
    <div className="flex flex-col leading-none">
      <div className={`flex items-center tracking-tight font-extrabold font-heading ${dimensions.text}`}>
        <span className={theme === 'dark' ? 'text-white' : 'text-[#092C32]'}>
          Franchise
        </span>
        <span className="text-lime-gradient ml-1.5">
          Dunia
        </span>
      </div>
      {showTagline && (
        <span className={`tracking-wider uppercase font-semibold ${dimensions.subtext} ${theme === 'dark' ? 'text-slate-300' : 'text-[#526268]'} mt-1 font-heading`}>
          Where Opportunities Become Businesses.
        </span>
      )}
    </div>
  );

  const content = (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {variant !== 'wordmark' && iconSvg}
      {variant !== 'icon' && wordmark}
    </div>
  );

  if (!asLink) {
    return content;
  }

  return (
    <Link href="/" className="inline-block group focus:outline-none">
      {content}
    </Link>
  );
};

export default Logo;
