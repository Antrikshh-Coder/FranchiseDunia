import type { ReactNode } from 'react';

export interface DemoLogo {
  background: string;
  /** Drawn on a 48 by 48 grid. */
  art: ReactNode;
}

const COFFEE: DemoLogo = {
  background: '#4A2C1D',
  art: (
    <>
      <path d="M13 21h19v8a8 8 0 0 1-8 8h-3a8 8 0 0 1-8-8z" fill="#F6E7D3" />
      <path d="M32 23.5h2.2a4 4 0 0 1 0 8H32" fill="none" stroke="#F6E7D3" strokeWidth="2.6" />
      <path
        d="M18.5 17c-2-2.4 2-3.6 0-6.2M26 17c-2-2.4 2-3.6 0-6.2"
        fill="none"
        stroke="#E8A15B"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </>
  ),
};

const ROBOTICS: DemoLogo = {
  background: '#5B21B6',
  art: (
    <>
      <path d="M24 9.5 36.5 16.7v14.6L24 38.5 11.5 31.3V16.7z" fill="#EDE9FE" />
      <path d="M26.2 14.5 17.5 26h5.7l-1.6 8 8.9-11.8h-5.8z" fill="#F59E0B" />
    </>
  ),
};

const PULSE: DemoLogo = {
  background: '#0F766E',
  art: (
    <>
      <circle cx="24" cy="24" r="14" fill="none" stroke="#99F6E4" strokeWidth="2.6" />
      <path
        d="M13 24.5h6l2.8-6.5 4.6 12.5 2.9-6H35"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
};

const CARTON: DemoLogo = {
  background: '#3F6212',
  art: (
    <>
      <path d="m24 10 12 6.3v14.4L24 37l-12-6.3V16.3z" fill="#ECFCCB" />
      <path d="m12 16.3 12 6.3 12-6.3M24 22.6V37" fill="none" stroke="#3F6212" strokeWidth="2" />
      <path d="M27.5 31.5c0-4.2 2.3-6.6 6-7 .2 4.3-2 6.9-6 7z" fill="#65A30D" />
    </>
  ),
};

const HEALTH_CROSS: DemoLogo = {
  background: '#9F1239',
  art: (
    <>
      <path
        d="M24 37S11.5 29.8 11.5 20.6A6.7 6.7 0 0 1 24 17.1a6.7 6.7 0 0 1 12.5 3.5C36.5 29.8 24 37 24 37z"
        fill="#FFE4E6"
      />
      <path d="M24 19.5v10M19 24.5h10" stroke="#BE123C" strokeWidth="3.2" strokeLinecap="round" />
    </>
  ),
};

/**
 * Logos for the demo brands, which are all invented. Keys are listing slugs or organisation
 * slugs; a listing slug wins, because one demo organisation can publish several brands.
 */
export const DEMO_LOGOS: Record<string, DemoLogo> = {
  'urban-brew-coffee-franchise-sample': COFFEE,
  'sparklab-stem-robotics-franchise-sample': ROBOTICS,
  'aeropulse-recovery-wellness-franchise-sample': PULSE,
  'sustainable-packaging-manufacturing-jv-sample': CARTON,
  'diagnostic-screening-distribution-alliance-sample': HEALTH_CROSS,

  // Preview cards shown when the server cannot be reached.
  'demo-specialty-coffee-franchise-concept': COFFEE,
  'demo-clean-packaging-joint-venture': CARTON,
  'demo-medtech-distribution-partnership': HEALTH_CROSS,
  'demo-edtech-learning-studio-franchise': ROBOTICS,

  'dosa-taluka-foods': {
    background: '#B45309',
    art: (
      <>
        <circle cx="24" cy="24" r="15" fill="#FEF3C7" />
        <path d="M13.5 29.5 33 14.5c3 3.5 3.4 8.6 1.2 12.6z" fill="#D97706" />
        <path d="M13.5 29.5 34.2 27l-1.6 3.4z" fill="#92400E" />
        <circle cx="19.5" cy="17.5" r="2.8" fill="#15803D" />
      </>
    ),
  },
  'dealvriksh-advisors': {
    background: '#14532D',
    art: (
      <>
        <path d="M24 25v13M24 32l-5-4M24 30l5-4" stroke="#FDE68A" strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="17" cy="21" r="6.5" fill="#86EFAC" />
        <circle cx="31" cy="20" r="6.5" fill="#4ADE80" />
        <circle cx="24" cy="15" r="7" fill="#BBF7D0" />
      </>
    ),
  },
  'patravali-fibreware': {
    background: '#4D7C0F',
    art: (
      <>
        <path d="M24 9c8.5 5 12.5 11 12.5 17A12.5 12.5 0 0 1 24 38.5 12.5 12.5 0 0 1 11.5 26C11.5 20 15.5 14 24 9z" fill="#ECFCCB" />
        <path d="M24 14v24M24 24l-7-5M24 24l7-5M24 31l-8-5M24 31l8-5" stroke="#4D7C0F" strokeWidth="2" strokeLinecap="round" />
      </>
    ),
  },
  'ojasvriksha-naturals': {
    background: '#166534',
    art: (
      <>
        <path d="M24 9.5c5.5 7 9.5 12 9.5 18a9.5 9.5 0 0 1-19 0c0-6 4-11 9.5-18z" fill="#DCFCE7" />
        <path d="M24 33.5c-5-3-5.5-8-1-12.5 5 3.5 5.5 8.5 1 12.5z" fill="#16A34A" />
      </>
    ),
  },
  'tinkerleaf-learning': {
    background: '#6D28D9',
    art: (
      <>
        <rect x="12.5" y="18" width="23" height="17" rx="5" fill="#F5F3FF" />
        <circle cx="19.5" cy="26" r="2.6" fill="#6D28D9" />
        <circle cx="28.5" cy="26" r="2.6" fill="#6D28D9" />
        <path d="M24 18v-4" stroke="#F5F3FF" strokeWidth="2.4" />
        <path d="M24 14c0-4 3-6 7.5-6 0 4.5-3 6.5-7.5 6z" fill="#A3E635" />
      </>
    ),
  },
  'nirvaaha-diagnostics': {
    background: '#0E7490',
    art: (
      <>
        <path d="M19 10h10M21 10v18.5a3 3 0 0 0 6 0V10" fill="#ECFEFF" stroke="#ECFEFF" strokeWidth="3" strokeLinecap="round" />
        <path d="M21 21h6v7.5a3 3 0 0 1-6 0z" fill="#E11D48" />
        <path d="M12 37.5h24" stroke="#67E8F9" strokeWidth="2.6" strokeLinecap="round" />
      </>
    ),
  },
  'suds-haveli': {
    background: '#1D4ED8',
    art: (
      <>
        <path d="M12 37V22c0-6 5-7 12-13 7 6 12 7 12 13v15z" fill="#DBEAFE" />
        <circle cx="24" cy="27" r="7" fill="#1D4ED8" />
        <path d="M18.5 28.5c2-2 3.5 1.5 5.5 0s3.5-2 5.5 0A5.6 5.6 0 0 1 18.5 28.5z" fill="#7DD3FC" />
        <circle cx="26" cy="23.8" r="1.4" fill="#FFFFFF" />
      </>
    ),
  },
  'volthaat-mobility': {
    background: '#111827',
    art: (
      <>
        <circle cx="24" cy="24" r="14" fill="none" stroke="#34D399" strokeWidth="2.8" strokeDasharray="70 18" strokeLinecap="round" />
        <path d="M26.5 13.5 17 26h6l-1.5 8.5L31 22h-6z" fill="#FACC15" />
      </>
    ),
  },
  'kettle-gully': {
    background: '#9A3412',
    art: (
      <>
        <path d="M15 20h18l-2.5 16h-13z" fill="#FED7AA" />
        <path d="M16 26h16" stroke="#9A3412" strokeWidth="2" />
        <path d="M20 16c-2-2.3 2-3.4 0-6M27.5 16c-2-2.3 2-3.4 0-6" fill="none" stroke="#FFEDD5" strokeWidth="2.4" strokeLinecap="round" />
      </>
    ),
  },
  'sheetvahan-coldchain': {
    background: '#075985',
    art: (
      <path
        d="M24 10v28M11.9 17l24.2 14M36.1 17 11.9 31M20.5 12.5 24 16l3.5-3.5M20.5 35.5 24 32l3.5 3.5"
        fill="none"
        stroke="#E0F2FE"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ),
  },
  'melaworks-events': {
    background: '#BE185D',
    art: (
      <>
        <path d="M24 10 11 22h26z" fill="#FCE7F3" />
        <path d="M24 10 19 22h10z" fill="#FBBF24" />
        <path d="M13 22v15M35 22v15M20 37v-8a4 4 0 0 1 8 0v8" fill="none" stroke="#FCE7F3" strokeWidth="2.6" strokeLinecap="round" />
      </>
    ),
  },
  'saffron-hatch': {
    background: '#C2410C',
    art: (
      <>
        <path d="M24 36c-8-3-10-10-8-17 5 2 8 7 8 17z" fill="#FDBA74" />
        <path d="M24 36c8-3 10-10 8-17-5 2-8 7-8 17z" fill="#FDBA74" />
        <path d="M24 36c-5-8-5-17 0-25 5 8 5 17 0 25z" fill="#FFF7ED" />
      </>
    ),
  },
  'lanternship-systems': {
    background: '#1E3A8A',
    art: (
      <>
        <path d="M19 14a5 5 0 0 1 10 0" fill="none" stroke="#FDE68A" strokeWidth="2.4" />
        <path d="M17 15h14l2 6-2 12H17l-2-12z" fill="#FDE68A" />
        <path d="M24 19c3 3.5 3.5 5.5 3.5 7a3.5 3.5 0 0 1-7 0c0-1.5.5-3.5 3.5-7z" fill="#EA580C" />
        <path d="M16 36.5h16" stroke="#FDE68A" strokeWidth="2.8" strokeLinecap="round" />
      </>
    ),
  },
};
