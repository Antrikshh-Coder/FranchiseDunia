import Link from 'next/link';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  className?: string;
}

export function BrandLogo({ variant = 'light', className = '' }: BrandLogoProps) {
  const isDarkSurface = variant === 'dark';

  return (
    <Link
      href="/"
      className={`group inline-flex min-h-[40px] items-center gap-2.5 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-electric-500 focus-visible:ring-offset-2 ${className}`}
      aria-label="FranchiseDunia Home"
    >
      {/* Sculpted Open 3D Cobalt-Blue "F" Emblem (matches reference header mark) */}
      <svg
        viewBox="0 0 38 36"
        className="h-9 w-9 shrink-0 drop-shadow-[0_4px_10px_rgba(29,122,252,0.35)] transition-transform duration-200 group-hover:scale-105"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="fd-f-top" x1="4" y1="3" x2="34" y2="14" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4DA3FF" />
            <stop offset="55%" stopColor="#1D7AFC" />
            <stop offset="100%" stopColor="#0F4EC7" />
          </linearGradient>
          <linearGradient id="fd-f-mid" x1="5" y1="13" x2="29" y2="33" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#0A369D" />
          </linearGradient>
        </defs>
        <path
          d="M8 6.5C8 4.567 9.567 3 11.5 3H32.5C34.157 3 35.15 4.84 34.24 6.22L31.4 10.5C30.84 11.35 29.89 11.86 28.87 11.86H15.8L14.2 15.8H8V6.5Z"
          fill="url(#fd-f-top)"
        />
        <path
          d="M8 15.2H26.4C28.02 15.2 29.02 16.96 28.18 18.35L26.1 21.8C25.55 22.71 24.57 23.26 23.51 23.26H15.2L13.1 31.4C12.76 32.73 11.56 33.66 10.19 33.66H8.9C7.3 33.66 6 32.36 6 30.76V17.2C6 16.095 6.895 15.2 8 15.2Z"
          fill="url(#fd-f-mid)"
        />
      </svg>

      <span className="font-display text-[21px] font-bold tracking-tight">
        <span className={isDarkSurface ? 'text-white' : 'text-[#0B1F44]'}>Franchise</span>
        <span className={isDarkSurface ? 'text-cyan-300' : 'text-[#123880]'}>Dunia</span>
      </span>
    </Link>
  );
}
