import { useCallback, useEffect, useState } from 'react';
import { usePrefersReducedMotion } from '../../hooks/useScrollReveal';

export function useHeroLogic(slideCount: number, enabled = true) {
  const reducedMotion = usePrefersReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const [isPaused, setIsPaused] = useState(false);

  const goTo = useCallback(
    (nextIndex: number, dir?: 'next' | 'prev') => {
      setActiveIndex((curr) => {
        const normalized = ((nextIndex % slideCount) + slideCount) % slideCount;
        if (normalized === curr) return curr;
        setDirection(dir ?? (normalized > curr ? 'next' : 'prev'));
        return normalized;
      });
    },
    [slideCount]
  );

  const next = useCallback(() => {
    setDirection('next');
    setActiveIndex((curr) => (curr + 1) % slideCount);
  }, [slideCount]);

  const prev = useCallback(() => {
    setDirection('prev');
    setActiveIndex((curr) => (curr - 1 + slideCount) % slideCount);
  }, [slideCount]);

  useEffect(() => {
    if (!enabled || reducedMotion || isPaused || slideCount <= 1) return;
    const timer = window.setInterval(() => {
      setDirection('next');
      setActiveIndex((curr) => (curr + 1) % slideCount);
    }, 6200);
    return () => window.clearInterval(timer);
  }, [enabled, isPaused, reducedMotion, slideCount]);

  return {
    activeIndex,
    direction,
    isPaused,
    setIsPaused,
    goTo,
    next,
    prev
  };
}
