'use client';

import dynamic from 'next/dynamic';
import { Component, useCallback, useEffect, useState, type ReactNode } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { GlobeFallback } from './GlobeFallback';

const LazyEarthGlobeCanvas = dynamic(() => import('./EarthGlobeCanvas'), {
  ssr: false,
  loading: () => <GlobeFallback />,
});

// On phones the still picture is already on screen while this loads.
const LiteEarthGlobeCanvas = dynamic(() => import('./EarthGlobeCanvas'), { ssr: false });

class WebGLErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: ReactNode; children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.warn('3D Globe WebGL fallback activated:', error.message);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

const PHONE_MAX_WIDTH = 767;
/** Lets the page finish loading before a phone starts on the 3D globe. */
const PHONE_START_DELAY_MS = 1200;

type GlobeMode = 'still' | 'full' | 'lite';

function chooseMode(prefersReducedMotion: boolean): GlobeMode {
  if (!('WebGLRenderingContext' in window)) return 'still';
  if (window.innerWidth > PHONE_MAX_WIDTH) return 'full';
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  return prefersReducedMotion || connection?.saveData ? 'still' : 'lite';
}

export function HeroGlobeStage({ paused = false }: { paused?: boolean }) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [mode, setMode] = useState<GlobeMode>('still');
  const [liteReady, setLiteReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const handleWebglError = useCallback(() => setWebglFailed(true), []);
  const handleLiteReady = useCallback(() => setLiteReady(true), []);

  useEffect(() => {
    if (paused) return;
    setLiteReady(false);
    const nextMode = chooseMode(prefersReducedMotion);
    if (nextMode !== 'lite') {
      setMode(nextMode);
      return;
    }

    setMode('still');
    let timer = 0;
    const start = () => {
      timer = window.setTimeout(() => setMode('lite'), PHONE_START_DELAY_MS);
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('load', start);
    };
  }, [paused, prefersReducedMotion]);

  if (paused || webglFailed || mode === 'still') {
    return <GlobeFallback />;
  }

  if (mode === 'lite') {
    // Same height as the still picture, which stays on top until the 3D globe is drawn.
    return (
      <div className="relative h-[340px] w-full sm:h-[420px]">
        <WebGLErrorBoundary fallback={<GlobeFallback />}>
          <LiteEarthGlobeCanvas
            lite
            reducedMotion={false}
            onWebglError={handleWebglError}
            onReady={handleLiteReady}
          />
          <div
            className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${
              liteReady ? 'opacity-0' : 'opacity-100'
            }`}
            aria-hidden={liteReady}
          >
            <GlobeFallback />
          </div>
        </WebGLErrorBoundary>
      </div>
    );
  }

  return (
    <div className="relative h-[380px] w-full sm:h-[430px] lg:h-[465px] xl:h-[490px]">
      <WebGLErrorBoundary fallback={<GlobeFallback />}>
        <LazyEarthGlobeCanvas
          reducedMotion={prefersReducedMotion}
          onWebglError={handleWebglError}
        />
      </WebGLErrorBoundary>
    </div>
  );
}
