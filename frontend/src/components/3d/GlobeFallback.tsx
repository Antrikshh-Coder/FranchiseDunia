import Image from 'next/image';

export function GlobeFallback() {
  return (
    <div
      className="relative mx-auto flex h-[340px] w-full max-w-[460px] items-center justify-center overflow-hidden sm:h-[420px] lg:h-[465px]"
      aria-label="Global Opportunity Network Visualization"
    >
      {/* Multi-layer luminous atmosphere */}
      <div className="pointer-events-none absolute inset-6 rounded-full bg-gradient-to-tr from-[#0F4EC7]/45 via-[#38BDF8]/40 to-[#BAE6FD]/50 blur-3xl" />

      {/* Sweeping white-cyan orbital rings */}
      <div
        className="pointer-events-none absolute h-[230px] w-[370px] max-w-full rounded-full border-2 border-[#E0F2FE]/80 shadow-[0_0_24px_rgba(125,211,252,0.6)] sm:h-[270px] sm:w-[440px]"
        style={{ transform: 'rotateX(73deg) rotateZ(-8deg)' }}
      />
      <div
        className="pointer-events-none absolute h-[210px] w-[340px] max-w-full rounded-full border border-[#7DD3FC]/65 sm:h-[250px] sm:w-[400px]"
        style={{ transform: 'rotateX(70deg) rotateZ(16deg)' }}
      />

      {/* Illuminated Earth Sphere */}
      <div className="relative h-56 w-56 overflow-hidden rounded-full border-2 border-[#BAE6FD]/85 shadow-[0_0_80px_rgba(56,189,248,0.7)] sm:h-72 sm:w-72 lg:h-[330px] lg:w-[330px]">
        <Image
          src="/textures/earth-equirectangular-1080.jpg"
          alt="Global Business Network Earth"
          fill
          className="object-cover brightness-125 contrast-110"
          sizes="330px"
          priority
        />
        <svg viewBox="0 0 340 340" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <path
            d="M42 145 Q 165 55 290 135"
            fill="none"
            stroke="#E0F2FE"
            strokeWidth="2.2"
            strokeOpacity="0.9"
          />
          <path
            d="M78 215 Q 175 110 296 192"
            fill="none"
            stroke="#7DD3FC"
            strokeWidth="1.8"
            strokeOpacity="0.8"
          />
          <circle cx="96" cy="116" r="4.5" fill="#FDE68A" />
          <circle cx="176" cy="88" r="5" fill="#7DD3FC" />
          <circle cx="248" cy="132" r="4.5" fill="#FDE68A" />
        </svg>
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              'radial-gradient(circle at 35% 28%, rgba(125,211,252,0.22) 0%, rgba(11,31,68,0.08) 58%, rgba(7,21,48,0.65) 100%)',
          }}
        />
      </div>

      {/* Multi-tier Silver-Blue Holographic Pedestal */}
      <div className="pointer-events-none absolute bottom-1 flex flex-col items-center">
        <div
          className="-mb-4 h-12 w-60 rounded-t-full blur-md"
          style={{
            background: 'linear-gradient(to top, rgba(125,211,252,0.35), transparent)',
          }}
        />
        <div className="h-3.5 w-60 rounded-full border-2 border-[#E0F2FE]/90 bg-gradient-to-r from-[#1D3E78] via-[#93B9E8] to-[#1D3E78] shadow-[0_0_28px_rgba(125,211,252,0.85)] sm:w-72" />
        <div className="-mt-1 h-4 w-72 rounded-full border border-[#93E2FF]/75 bg-gradient-to-r from-[#0A1F47] via-[#4D6FA3] to-[#0A1F47] shadow-[0_12px_36px_rgba(7,21,48,0.92)] sm:w-80" />
      </div>
    </div>
  );
}
