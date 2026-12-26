'use client';

import { ArrowRight, Sparkles, Volume2, VolumeX } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

interface IntroSequenceProps {
  forceOpen?: boolean;
  onComplete?: () => void;
  onActiveChange?: (active: boolean) => void;
}

// three.js is downloaded only when the intro really plays, never with the page itself.
const IntroGlobeCanvas = dynamic(() => import('./IntroGlobeCanvas'), { ssr: false });

/** Below this width the full-screen 3D intro does not play by itself; it can still be replayed. */
const AUTOPLAY_MIN_WIDTH = 768;

export function IntroSequence({
  forceOpen = false,
  onComplete,
  onActiveChange,
}: IntroSequenceProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const onActiveRef = useRef(onActiveChange);
  onActiveRef.current = onActiveChange;
  const [visible, setVisible] = useState(false);
  const [fadingOut, setFadingOut] = useState(false);
  const [stage, setStage] = useState<1 | 2 | 3 | 4 | 5 | 6>(1);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const stopAmbientAudio = useCallback(() => {
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setSoundEnabled(false);
  }, []);

  const toggleAmbientSound = () => {
    if (soundEnabled) {
      stopAmbientAudio();
      return;
    }
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.001, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(0.085, ctx.currentTime + 0.6);
      master.connect(ctx.destination);

      const freqs = [130.81, 196.0, 246.94, 293.66];
      freqs.forEach((f) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, ctx.currentTime);
        osc.connect(master);
        osc.start();
      });

      audioCtxRef.current = ctx;
      setSoundEnabled(true);
    } catch {
      setSoundEnabled(false);
    }
  };

  const handleClose = useCallback(() => {
    setFadingOut(true);
    onActiveRef.current?.(false);
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.setItem('fd_intro_seen', '1');
      } catch {
        // ignore storage errors
      }
    }
    window.setTimeout(() => {
      stopAmbientAudio();
      setVisible(false);
      setFadingOut(false);
      onCompleteRef.current?.();
    }, 680);
  }, [stopAmbientAudio]);

  // Sequence timer progression
  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') {
      onActiveRef.current?.(false);
      return;
    }
    if (!forceOpen) {
      if (window.innerWidth < AUTOPLAY_MIN_WIDTH) {
        onActiveRef.current?.(false);
        return;
      }
      try {
        if (window.sessionStorage.getItem('fd_intro_seen') === '1') {
          onActiveRef.current?.(false);
          return;
        }
      } catch {
        // ignore
      }
    }

    onActiveRef.current?.(true);
    setStage(1);
    setFadingOut(false);
    setVisible(true);

    const timers = [
      window.setTimeout(() => setStage(2), 380),
      window.setTimeout(() => setStage(3), 1050),
      window.setTimeout(() => setStage(4), 1750),
      window.setTimeout(() => setStage(5), 2450),
      window.setTimeout(() => setStage(6), 3150),
      window.setTimeout(() => handleClose(), 5000),
    ];

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      stopAmbientAudio();
    };
  }, [forceOpen, prefersReducedMotion, handleClose, stopAmbientAudio]);

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="FranchiseDunia Cinematic Introduction"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-end overflow-hidden bg-[#030A1C] pb-12 text-white transition-opacity duration-700 sm:pb-16 ${
        fadingOut ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* Horizon Luminous Blue Horizon Glow */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-[-25%] h-[68%] rounded-[100%] transition-opacity duration-1000"
        style={{
          background:
            'radial-gradient(ellipse at 50% 0%, rgba(56, 189, 248, 0.34) 0%, rgba(15, 78, 199, 0.16) 44%, rgba(3, 10, 28, 0) 76%)',
          opacity: stage >= 1 ? 1 : 0.2,
        }}
        aria-hidden="true"
      />

      {/* Fullscreen Live 3D WebGL Starfield & Earth Stage */}
      <IntroGlobeCanvas />

      {/* Top Controls: Audio & Skip Intro */}
      <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-5 py-5 sm:px-8">
        <button
          type="button"
          onClick={toggleAmbientSound}
          className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-sky-100 backdrop-blur-md transition hover:border-cyan-300/60 hover:bg-white/10"
        >
          {soundEnabled ? (
            <>
              <Volume2 className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
              Ambient Audio On
            </>
          ) : (
            <>
              <VolumeX className="h-3.5 w-3.5 text-slate-300" aria-hidden="true" />
              Enable Audio
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleClose}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition hover:border-cyan-300 hover:bg-white/20"
        >
          Skip Intro
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Lower Brand Mark & Tagline Reveal floating cleanly beneath the 3D WebGL Earth */}
      <div className="relative z-10 flex flex-col items-center px-6 text-center">
        <div
          className="flex items-center gap-3 transition-all duration-700"
          style={{
            opacity: stage >= 5 ? 1 : 0,
            transform: stage >= 5 ? 'translateY(0) scale(1)' : 'translateY(14px) scale(0.95)',
          }}
        >
          <svg
            viewBox="0 0 38 36"
            className="h-10 w-10 shrink-0 drop-shadow-[0_0_20px_rgba(77,163,255,0.65)]"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M8 6.5C8 4.567 9.567 3 11.5 3H32.5C34.157 3 35.15 4.84 34.24 6.22L31.4 10.5C30.84 11.35 29.89 11.86 28.87 11.86H15.8L14.2 15.8H8V6.5Z"
              fill="#60B8FF"
            />
            <path
              d="M8 15.2H26.4C28.02 15.2 29.02 16.96 28.18 18.35L26.1 21.8C25.55 22.71 24.57 23.26 23.51 23.26H15.2L13.1 31.4C12.76 32.73 11.56 33.66 10.19 33.66H8.9C7.3 33.66 6 32.36 6 30.76V17.2C6 16.095 6.895 15.2 8 15.2Z"
              fill="#2563EB"
            />
          </svg>
          <span className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            <span className="text-white">Franchise</span>
            <span className="text-cyan-300">Dunia</span>
          </span>
        </div>

        <div
          className="mt-3 max-w-xl transition-all duration-700"
          style={{
            opacity: stage >= 6 ? 1 : 0,
            transform: stage >= 6 ? 'translateY(0)' : 'translateY(10px)',
          }}
        >
          <p className="inline-flex items-center gap-1.5 rounded-full border border-cyan-300/25 bg-white/5 px-3.5 py-1 text-xs font-medium text-cyan-200 backdrop-blur-sm">
            <Sparkles className="h-3 w-3 text-cyan-300" aria-hidden="true" />
            Global Business Opportunity & Networking Ecosystem
          </p>
          <h2 className="mt-2.5 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Discover Opportunities.{' '}
            <span className="text-[#60B8FF]">Build Your Future.</span>
          </h2>
        </div>
      </div>
    </div>
  );
}
