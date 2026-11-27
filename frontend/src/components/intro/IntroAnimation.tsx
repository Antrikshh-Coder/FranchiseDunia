'use client';

import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { X } from 'lucide-react';

interface IntroAnimationProps {
  onComplete: () => void;
  forcePlay?: boolean;
}

export const IntroAnimation: React.FC<IntroAnimationProps> = ({ onComplete, forcePlay = false }) => {
  const [isSkipped, setIsSkipped] = useState(false);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointOfLightRef = useRef<HTMLDivElement | null>(null);
  const symbolSvgRef = useRef<SVGSVGElement | null>(null);
  const globeCircleRef = useRef<SVGCircleElement | null>(null);
  const globeEllipse1Ref = useRef<SVGEllipseElement | null>(null);
  const globeEllipse2Ref = useRef<SVGEllipseElement | null>(null);
  const networkNodesRef = useRef<SVGGElement | null>(null);
  const spineRef = useRef<SVGPathElement | null>(null);
  const topArmRef = useRef<SVGPathElement | null>(null);
  const midArmRef = useRef<SVGPathElement | null>(null);
  const starRef = useRef<SVGPathElement | null>(null);
  const wordmarkContainerRef = useRef<HTMLDivElement | null>(null);
  const wordmarkShimmerRef = useRef<HTMLDivElement | null>(null);
  const taglineRef = useRef<HTMLDivElement | null>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  // Canvas particle starfield with subtle drift in teal/lime tones
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const particles: Array<{
      x: number;
      y: number;
      radius: number;
      alpha: number;
      vx: number;
      vy: number;
      color: string;
    }> = [];

    const colors = ['#C8F36A', '#D9F995', '#E5FCC2', '#FFFFFF'];
    for (let i = 0; i < 55; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.8 + 0.4,
        alpha: Math.random() * 0.6 + 0.2,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fill();
        ctx.globalAlpha = 1;
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  // GSAP Cinematic Timeline (~3.5s total)
  useEffect(() => {
    if (isSkipped) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          if (containerRef.current) {
            gsap.to(containerRef.current, {
              opacity: 0,
              scale: 0.98,
              duration: 0.6,
              ease: 'power2.inOut',
              onComplete: () => {
                if (onCompleteRef.current) {
                  onCompleteRef.current();
                }
              },
            });
          } else {
            if (onCompleteRef.current) {
              onCompleteRef.current();
            }
          }
        },
      });

      timelineRef.current = tl;

      // Initial CSS states
      gsap.set(pointOfLightRef.current, { scale: 0, opacity: 0 });
      gsap.set(symbolSvgRef.current, { opacity: 0, scale: 0.9 });
      gsap.set([globeCircleRef.current, globeEllipse1Ref.current, globeEllipse2Ref.current], {
        opacity: 0,
        strokeDashoffset: 300,
        strokeDasharray: 300,
      });
      gsap.set([spineRef.current, topArmRef.current, midArmRef.current], {
        opacity: 0,
        scale: 0.8,
        transformOrigin: '50% 50%',
      });
      gsap.set(networkNodesRef.current, { opacity: 0, scale: 0.5, transformOrigin: '50% 50%' });
      gsap.set(starRef.current, { opacity: 0, scale: 0, transformOrigin: '74px 22px' });
      gsap.set(wordmarkContainerRef.current, {
        clipPath: 'inset(0 100% 0 0)',
        opacity: 0,
      });
      gsap.set(wordmarkShimmerRef.current, { x: '-120%', opacity: 0 });
      gsap.set(taglineRef.current, { opacity: 0, y: 15 });

      // 1. Atmosphere (0.4s)
      tl.to(containerRef.current, { opacity: 1, duration: 0.4 });

      // 2. Lime light point & symbol formation (1.1s)
      tl.to(pointOfLightRef.current, {
        scale: 1,
        opacity: 1,
        duration: 0.35,
        ease: 'power2.out',
      });
      tl.to(pointOfLightRef.current, {
        scale: 1.8,
        opacity: 0,
        duration: 0.25,
        ease: 'power2.in',
      }, '-=0.1');

      tl.to(symbolSvgRef.current, {
        opacity: 1,
        scale: 1,
        duration: 0.35,
        ease: 'power2.out',
      }, '-=0.2');

      tl.to(
        [spineRef.current, topArmRef.current, midArmRef.current],
        {
          opacity: 1,
          scale: 1,
          duration: 0.5,
          stagger: 0.1,
          ease: 'back.out(1.5)',
        },
        '-=0.25'
      );

      tl.to(
        [globeCircleRef.current, globeEllipse1Ref.current, globeEllipse2Ref.current],
        {
          opacity: 1,
          strokeDashoffset: 0,
          duration: 0.55,
          stagger: 0.08,
          ease: 'power2.out',
        },
        '-=0.4'
      );

      tl.to(
        networkNodesRef.current,
        {
          opacity: 1,
          scale: 1,
          duration: 0.3,
          ease: 'power2.out',
        },
        '-=0.25'
      );

      tl.to(
        starRef.current,
        {
          opacity: 1,
          scale: 1,
          duration: 0.35,
          ease: 'elastic.out(1, 0.5)',
        },
        '-=0.15'
      );

      // 3. Wordmark reveal (0.8s)
      tl.to(
        wordmarkContainerRef.current,
        {
          clipPath: 'inset(0 0% 0 0)',
          opacity: 1,
          duration: 0.65,
          ease: 'power3.inOut',
        },
        '-=0.1'
      );

      tl.to(
        wordmarkShimmerRef.current,
        {
          x: '200%',
          opacity: 0.75,
          duration: 0.55,
          ease: 'power2.out',
        },
        '-=0.3'
      );

      // 4. Tagline (0.5s)
      tl.to(
        taglineRef.current,
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          ease: 'power2.out',
        },
        '-=0.15'
      );

      // Brief hold (~0.6s)
      tl.to({}, { duration: 0.6 });
    }, containerRef);

    return () => {
      ctx.revert();
    };
  }, [isSkipped, onComplete]);

  const handleSkip = () => {
    setIsSkipped(true);
    if (timelineRef.current) {
      timelineRef.current.kill();
    }
    if (containerRef.current) {
      gsap.to(containerRef.current, {
        opacity: 0,
        scale: 0.98,
        duration: 0.25,
        ease: 'power2.out',
        onComplete: () => {
          if (onCompleteRef.current) {
            onCompleteRef.current();
          }
        },
      });
    } else {
      if (onCompleteRef.current) {
        onCompleteRef.current();
      }
    }
  };

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#062329] overflow-hidden select-none"
    >
      {/* Background Starfield Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-0" />

      {/* Atmospheric Ambient Glow */}
      <div className="absolute w-[600px] h-[600px] rounded-full bg-[#16464A]/50 blur-[140px] pointer-events-none" />
      <div className="absolute w-[350px] h-[350px] rounded-full bg-[#C8F36A]/10 blur-[100px] pointer-events-none animate-pulse-slow" />

      {/* Skip Intro Option */}
      <button
        onClick={handleSkip}
        aria-label="Skip Intro"
        className="absolute top-6 right-6 z-50 flex items-center gap-2 px-4 py-2 rounded-full glass-panel border border-[#C8F36A]/25 text-slate-300 hover:text-white hover:border-[#C8F36A]/60 text-xs font-semibold tracking-wider uppercase transition-all duration-300 group shadow-lg"
      >
        <span>Skip Intro</span>
        <X className="w-3.5 h-3.5 group-hover:rotate-90 transition-transform duration-300 text-[#C8F36A]" />
      </button>

      {/* Central Identity Composition */}
      <div className="relative z-20 flex flex-col items-center text-center px-4 max-w-2xl">
        {/* Point of Light */}
        <div
          ref={pointOfLightRef}
          className="absolute top-12 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white shadow-[0_0_40px_15px_rgba(200,243,106,0.9)] pointer-events-none"
        />

        {/* Custom Logo Symbol */}
        <div className="relative mb-6 p-4 rounded-3xl bg-[#092C32]/80 border border-[#C8F36A]/30 shadow-lime backdrop-blur-xl">
          <svg
            ref={symbolSvgRef}
            width={72}
            height={72}
            viewBox="0 0 100 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="overflow-visible"
          >
            <defs>
              <linearGradient id="introLimeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#E5FCC2" />
                <stop offset="40%" stopColor="#D9F995" />
                <stop offset="100%" stopColor="#C8F36A" />
              </linearGradient>

              <linearGradient id="introTealOrb" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#16464A" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#092C32" stopOpacity="0.98" />
              </linearGradient>

              <filter id="introLimeGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            <circle
              ref={globeCircleRef}
              cx="50"
              cy="50"
              r="44"
              fill="url(#introTealOrb)"
              stroke="url(#introLimeGrad)"
              strokeWidth="2.5"
            />

            <ellipse
              ref={globeEllipse1Ref}
              cx="50"
              cy="50"
              rx="44"
              ry="18"
              stroke="url(#introLimeGrad)"
              strokeWidth="1.2"
              strokeOpacity="0.5"
            />
            <ellipse
              ref={globeEllipse2Ref}
              cx="50"
              cy="50"
              rx="18"
              ry="44"
              stroke="url(#introLimeGrad)"
              strokeWidth="1.2"
              strokeOpacity="0.5"
            />

            <g ref={networkNodesRef}>
              <circle cx="28" cy="38" r="2.5" fill="#C8F36A" />
              <circle cx="72" cy="62" r="2.5" fill="#C8F36A" />
              <circle cx="34" cy="68" r="2" fill="#D9F995" />
              <line x1="28" y1="38" x2="42" y2="28" stroke="#C8F36A" strokeWidth="1" strokeOpacity="0.6" />
              <line x1="72" y1="62" x2="60" y2="72" stroke="#C8F36A" strokeWidth="1" strokeOpacity="0.6" />
            </g>

            <path
              ref={spineRef}
              d="M36 24 C36 21.79 37.79 20 40 20 L50 20 C52.21 20 54 21.79 54 24 L54 76 C54 78.21 52.21 80 50 80 L40 80 C37.79 80 36 78.21 36 76 Z"
              fill="url(#introLimeGrad)"
              filter="url(#introLimeGlow)"
            />

            <path
              ref={topArmRef}
              d="M50 20 L76 20 C78.21 20 79.5 22.5 78.2 24.2 L70.5 34.5 C69.6 35.7 68.1 36.5 66.5 36.5 L50 36.5 Z"
              fill="url(#introLimeGrad)"
            />

            <path
              ref={midArmRef}
              d="M50 46 L68 46 C70.2 46 71.5 48.3 70.3 50.1 L64.8 58.5 C63.9 59.8 62.4 60.5 60.8 60.5 L50 60.5 Z"
              fill="url(#introLimeGrad)"
            />

            <path
              ref={starRef}
              d="M74 15 L76 20 L81 21 L77 24 L78 29 L74 26 L70 29 L71 24 L67 21 L72 20 Z"
              fill="#FFFFFF"
              filter="url(#introLimeGlow)"
            />
          </svg>
        </div>

        {/* Wordmark Reveal with Light Sweep */}
        <div className="relative overflow-hidden mb-4 py-1">
          <div ref={wordmarkContainerRef} className="relative">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold font-heading tracking-tight leading-none">
              <span className="text-white">Franchise</span>
              <span className="text-lime-gradient ml-1.5">Dunia</span>
            </h1>

            <div
              ref={wordmarkShimmerRef}
              className="absolute inset-0 w-24 bg-gradient-to-r from-transparent via-white/40 to-transparent skew-x-12 pointer-events-none"
            />
          </div>
        </div>

        {/* Tagline & Pillars */}
        <div ref={taglineRef} className="flex flex-col items-center gap-3.5">
          <p className="text-base sm:text-lg font-medium text-slate-200 font-sans tracking-wide">
            "Where Opportunities Become Businesses."
          </p>

          <div className="flex items-center gap-3 sm:gap-4 text-xs uppercase tracking-[0.28em] font-semibold text-[#C8F36A] font-heading px-5 py-2 rounded-full bg-[#092C32]/80 border border-[#C8F36A]/25 shadow-sm">
            <span>DISCOVER</span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#C8F36A]/60" />
            <span>CONNECT</span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#C8F36A]/60" />
            <span>GROW</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IntroAnimation;
