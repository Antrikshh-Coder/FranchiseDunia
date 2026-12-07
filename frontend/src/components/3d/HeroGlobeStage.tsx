'use client';

import dynamic from 'next/dynamic';
import { Component, useEffect, useState, type ReactNode } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { GlobeFallback } from './GlobeFallback';

const LazyEarthGlobeCanvas = dynamic(() => import('./EarthGlobeCanvas'), {
  ssr: false,
  loading: () => <GlobeFallback />,
});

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

export function HeroGlobeStage({ paused = false }: { paused?: boolean }) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [enable3D, setEnable3D] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || paused) return;
    const isDesktopOrTablet = window.innerWidth >= 768;
    const hasWebGLSupport = 'WebGLRenderingContext' in window;
    setEnable3D(isDesktopOrTablet && hasWebGLSupport);
  }, [paused]);

  if (paused || !enable3D || webglFailed) {
    return <GlobeFallback />;
  }

  return (
    <div className="relative h-[380px] w-full sm:h-[430px] lg:h-[465px] xl:h-[490px]">
      <WebGLErrorBoundary fallback={<GlobeFallback />}>
        <LazyEarthGlobeCanvas
          reducedMotion={prefersReducedMotion}
          onWebglError={() => setWebglFailed(true)}
        />
      </WebGLErrorBoundary>
    </div>
  );
}
