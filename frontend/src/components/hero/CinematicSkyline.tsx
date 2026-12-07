import Image from 'next/image';

export function CinematicSkyline() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Reference-Matched Sunlit Waterfront Skyline, Luxury Yacht & Twilight Sky */}
      <Image
        src="/images/hero-cityscape.jpg"
        alt=""
        fill
        priority
        quality={92}
        sizes="100vw"
        className="object-cover object-center lg:object-[center_58%]"
      />

      {/* Delicate upper-left sky clarity veil for crisp navy typography while preserving lower-left sunrise water & yacht */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 52% 48% at 22% 32%, rgba(238, 244, 253, 0.56) 0%, rgba(232, 241, 252, 0.22) 60%, transparent 100%)',
        }}
      />

      {/* Luminous azure ambient halo behind the 3D Earth & orbital rings */}
      <div
        className="absolute right-[6%] top-[6%] h-[500px] w-[500px] rounded-full opacity-55 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(96, 184, 255, 0.45) 0%, rgba(29, 122, 252, 0.18) 52%, transparent 78%)',
        }}
      />

      {/* Subtle bottom harbor water darkening directly above the midnight-navy wave bar */}
      <div
        className="absolute inset-x-0 bottom-0 h-28"
        style={{
          background:
            'linear-gradient(180deg, rgba(8, 24, 58, 0) 0%, rgba(8, 24, 58, 0.45) 65%, rgba(6, 19, 46, 0.9) 100%)',
        }}
      />
    </div>
  );
}
