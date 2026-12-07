'use client';

import gsap from 'gsap';
import { useEffect, useRef, type ReactNode } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

interface ScrollRevealGroupProps {
  children: ReactNode;
  className?: string;
  selector?: string;
  stagger?: number;
  yOffset?: number;
  duration?: number;
}

export function ScrollRevealGroup({
  children,
  className = '',
  selector = '.reveal-item',
  stagger = 0.09,
  yOffset = 22,
  duration = 0.58,
}: ScrollRevealGroupProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const el = containerRef.current;
    if (!el || prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      return;
    }

    let triggered = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !triggered) {
          triggered = true;
          const targets = el.querySelectorAll(selector);
          if (targets.length > 0) {
            gsap.fromTo(
              targets,
              { y: yOffset, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration,
                stagger,
                ease: 'power3.out',
                clearProps: 'transform,opacity',
              }
            );
          }
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [selector, stagger, yOffset, duration, prefersReducedMotion]);

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}
