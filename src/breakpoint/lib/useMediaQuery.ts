import { useEffect, useState } from 'react';

/**
 * Media query réactive. Trois sources de vérité : l'événement `change` de la
 * MediaQueryList, l'événement `resize` de la fenêtre, et un ResizeObserver sur
 * <html> (qui se déclenche même quand `resize` est absent ou étouffé, par
 * exemple en émulation DevTools ou dans une fenêtre masquée).
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia(query).matches : false,
  );

  useEffect(() => {
    const mediaQueryList = window.matchMedia(query);
    const sync = () => setMatches(mediaQueryList.matches);

    sync();
    mediaQueryList.addEventListener('change', sync);
    window.addEventListener('resize', sync);
    window.addEventListener('orientationchange', sync);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(sync);
      observer.observe(document.documentElement);
    }

    return () => {
      mediaQueryList.removeEventListener('change', sync);
      window.removeEventListener('resize', sync);
      window.removeEventListener('orientationchange', sync);
      observer?.disconnect();
    };
  }, [query]);

  return matches;
}
