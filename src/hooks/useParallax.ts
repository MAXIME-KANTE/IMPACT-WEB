import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from './useScrollReveal';

/**
 * Applies smooth, GPU-composited scroll parallax via requestAnimationFrame,
 * gated by IntersectionObserver so off-screen elements incur zero scroll work.
 */
export function useParallax<T extends HTMLElement>(speed = 24) {
  const ref = useRef<T | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const target = ref.current;
    if (!target) return;

    if (reducedMotion) {
      target.style.transform = '';
      return;
    }

    let isInView = false;
    let rafId = 0;

    const update = () => {
      rafId = 0;
      if (!isInView || !ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const center = rect.top + rect.height / 2;
      const normalized = Math.max(-1, Math.min(1, (center - vh / 2) / (vh * 0.75)));
      const offsetY = -(normalized * speed);
      ref.current.style.transform = `translate3d(0, ${offsetY.toFixed(2)}px, 0)`;
    };

    const schedule = () => {
      if (!rafId && isInView) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          isInView = entry.isIntersecting;
          if (isInView) schedule();
        }
      },
      { rootMargin: '120px 0px' }
    );

    observer.observe(target);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion, speed]);

  return ref;
}
