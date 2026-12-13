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
 * Déplace le scroll de la page en passant par Lenis quand il est actif :
 * un window.scrollTo natif pendant une animation Lenis se bat avec elle
 * frame par frame (saccades). Respecte prefers-reduced-motion.
 */
export function scrollToY(top: number, smooth = true): void {
  if (activeLenis) {
    activeLenis.scrollTo(top, { duration: smooth ? 1.1 : 0 });
    return;
  }
  window.scrollTo({ top, behavior: smooth && !hasReducedMotion() ? 'smooth' : 'auto' });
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

/* ==========================================================================
   Apparitions au scroll — V2.
   Une entrée courte (glissement + fondu), jouée une seule fois quand
   l'élément arrive dans l'écran. Plus de flou ni de rotation : le contenu
   est lisible en moins d'une seconde au lieu de rester flou pendant le scroll.
   Le flou est réservé aux deux moments forts (titre de l'équipe, intro).
   ========================================================================== */

export interface RevealVariant {
  x: number;
  y: number;
}

/** Géométries d'entrée discrètes : surtout verticales, légers décalages latéraux. */
const REVEAL_POOL: RevealVariant[] = [
  { x: 0, y: 28 },
  { x: -18, y: 20 },
  { x: 0, y: 34 },
  { x: 18, y: 20 },
];

/** Variante stable pour un index donné (déterministe, jamais aléatoire au rendu). */
export function revealVariant(index: number, seed = 0): RevealVariant {
  return REVEAL_POOL[Math.abs(index + seed) % REVEAL_POOL.length];
}

export interface ScrubRevealOptions {
  /** Décale la pioche des variantes pour que deux sections n'aient pas le même motif. */
  seed?: number;
  /** 1 = amplitude pleine (desktop). ~0.55 sur mobile. */
  amplitude?: number;
  /** Déclenchement quand le haut de l'élément atteint ce % du viewport. */
  start?: number;
  /** Conservé pour compatibilité (ancienne fenêtre de scrub), ignoré. */
  end?: number;
  /** Conservé pour compatibilité, ignoré : le décalage entre voisins est temporel. */
  stagger?: number;
  /** Conservé pour compatibilité, ignoré. */
  scrub?: number | true;
}

/**
 * Apparitions jouées une fois : les éléments voisins entrent en cascade
 * (60 ms d'écart), en 0,7 s. Garde le nom historique pour ne pas toucher
 * aux appels existants.
 */
export function scrubReveal(
  elements: Element[] | HTMLElement[] | NodeListOf<HTMLElement>,
  options: ScrubRevealOptions = {},
): void {
  const list = Array.from(elements);
  const { seed = 0, amplitude = 1, start = 88 } = options;

  list.forEach((element, index) => {
    const variant = revealVariant(index, seed);
    gsap.fromTo(
      element,
      { x: variant.x * amplitude, y: variant.y * amplitude, opacity: 0 },
      {
        x: 0,
        y: 0,
        opacity: 1,
        duration: 0.7,
        delay: (index % 6) * 0.06,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: element,
          start: `top ${Math.min(96, start)}%`,
          once: true,
          invalidateOnRefresh: true,
        },
      },
    );
  });
}
