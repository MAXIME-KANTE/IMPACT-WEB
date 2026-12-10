import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

/* Enregistrement unique des plugins côté client. */
gsap.registerPlugin(ScrollTrigger, SplitText);

export { gsap, ScrollTrigger, SplitText };

export const DESKTOP = '(min-width: 768px)';
export const MOBILE = '(max-width: 767px)';
export const MOTION_OK = '(prefers-reduced-motion: no-preference)';

export const hasReducedMotion = (): boolean =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const prefersReducedMotion = hasReducedMotion;

let activeLenis: Lenis | null = null;

/** Retire les styles d'épingle laissés par ScrollTrigger et le pin-spacer. */
export function unpin(element: HTMLElement | null): void {
  if (!element) return;
  ['position', 'top', 'left', 'width', 'max-width', 'height', 'max-height', 'padding', 'margin', 'transform', 'inset'].forEach(
    (property) => element.style.removeProperty(property),
  );
  const spacer = element.parentElement;
  if (spacer && spacer.classList.contains('pin-spacer')) {
    spacer.parentElement?.insertBefore(element, spacer);
    spacer.remove();
  }
}

/** Défilement interne qui passe par Lenis quand il est actif. */
export function scrollToId(id: string, offset = 88): void {
  const target = document.getElementById(id);
  if (!target) return;
  if (activeLenis) {
    activeLenis.scrollTo(target, { offset: -offset, duration: 1.4 });
    return;
  }
  const top = target.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top, behavior: hasReducedMotion() ? 'auto' : 'smooth' });
}

/**
 * Lenis et GSAP partagent la même boucle : gsap.ticker pilote lenis.raf(),
 * et chaque scroll Lenis met à jour ScrollTrigger. Aucun rAF séparé.
 */
export function createSmoothScroll(): () => void {
  const lenis = new Lenis({
    duration: 1.2,
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.2,
  });

  const onScroll = () => ScrollTrigger.update();
  lenis.on('scroll', onScroll);

  const tick = (time: number) => {
    lenis.raf(time * 1000);
  };
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  activeLenis = lenis;

  ScrollTrigger.refresh();

  return () => {
    gsap.ticker.remove(tick);
    lenis.off('scroll', onScroll);
    lenis.destroy();
    activeLenis = null;
    gsap.ticker.lagSmoothing(500, 33);
  };
}

/** Attend les polices (et un minimum de mise en page) avant de découper le texte. */
export function waitForFonts(): Promise<void> {
  const fonts = typeof document !== 'undefined' ? document.fonts : undefined;
  const ready = fonts && fonts.ready ? fonts.ready.then(() => undefined) : Promise.resolve();
  return Promise.race([
    ready,
    new Promise<void>((resolve) => window.setTimeout(resolve, 1600)),
  ]);
}

/** Rafraîchit les mesures une fois les images chargées. */
export function refreshAfterImages(root: HTMLElement): void {
  const images = Array.from(root.querySelectorAll('img'));
  const pending = images.filter((img) => !img.complete);
  if (pending.length === 0) {
    ScrollTrigger.refresh();
    return;
  }
  let left = pending.length;
  const done = () => {
    left -= 1;
    if (left <= 0) ScrollTrigger.refresh();
  };
  pending.forEach((img) => {
    img.addEventListener('load', done, { once: true });
    img.addEventListener('error', done, { once: true });
  });
}
