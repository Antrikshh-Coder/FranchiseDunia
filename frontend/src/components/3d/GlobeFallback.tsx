import Image from 'next/image';

export function GlobeFallback() {
  return (
    <div
      className="relative mx-auto flex h-[380px] w-full max-w-[480px] items-center justify-center sm:h-[440px] lg:h-[520px]"
      aria-label="Global Opportunity Network Visualization"
    >
      {/* Multi-layer luminous atmosphere */}
      <div className="pointer-events-none absolute inset-6 rounded-full bg-gradient-to-tr from-[#0F4EC7]/45 via-[#38BDF8]/40 to-[#BAE6FD]/50 blur-3xl" />

      {/* Sweeping white-cyan orbital rings */}
      <div
        className="pointer-events-none absolute h-[240px] w-[390px] sm:h-[280px] sm:w-[450px] rounded-full border-2 border-[#E0F2FE]/80 shadow-[0_0_24px_rgba(125,211,252,0.6)]"
        style={{ transform: 'rotateX(73deg) rotateZ(-8deg)' }}
      />
      <div
        className="pointer-events-none absolute h-[220px] w-[360px] sm:h-[260px] sm:w-[410px] rounded-full border border-[#7DD3FC]/65"
        style={{ transform: 'rotateX(70deg) rotateZ(16deg)' }}
      />

      {/* Illuminated Earth Sphere */}
      <div className="relative h-64 w-64 overflow-hidden rounded-full border-2 border-[#BAE6FD]/80 shadow-[0_0_75px_rgba(56,189,248,0.65)] sm:h-76 sm:w-76 lg:h-[340px] lg:w-[340px]">
        <Image
          src="/textures/earth-equirectangular.jpg"
          alt="Global Business Network Earth"
          fill
          className="object-cover brightness-125 contrast-110"
          sizes="340px"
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
          <circle cx="96" cy="116" r="4" fill="#FDE68A" />
          <circle cx="176" cy="88" r="4.5" fill="#7DD3FC" />
          <circle cx="248" cy="132" r="4" fill="#FDE68A" />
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
        <div className="h-12 w-60 rounded-t-full bg-gradient-to-t from-sky-300/25 to-transparent blur-md -mb-6" />
        <div className="h-3.5 w-64 sm:w-72 rounded-full border-2 border-[#E0F2FE]/85 bg-gradient-to-r from-[#1D3E78] via-[#8EB3E2] to-[#1D3E78] shadow-[0_0_28px_rgba(125,211,252,0.85)]" />
        <div className="-mt-1 h-4.5 w-76 sm:w-88 rounded-full border border-[#93E2FF]/70 bg-gradient-to-r from-[#0A1F47] via-[#476899] to-[#0A1F47] shadow-[0_12px_36px_rgba(7,21,48,0.9)]" />
      </div>
    </div>
  );
}
