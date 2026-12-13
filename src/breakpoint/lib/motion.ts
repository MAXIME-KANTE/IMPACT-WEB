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
   Apparitions au scroll — variées, déterministes et réversibles.
   Chaque tween est lié à la progression du scroll (scrub) : descendre anime,
   remonter réinverse exactement. Uniquement transform / opacity / filter.
   ========================================================================== */

export interface RevealVariant {
  x: number;
  y: number;
  rotate: number;
  scale: number;
  blur: number;
}

/** Pool de géométries d'entrée : décalages, angles et flous tous différents. */
const REVEAL_POOL: RevealVariant[] = [
  { x: -62, y: 34, rotate: -2.6, scale: 0.96, blur: 5 },
  { x: 56, y: 46, rotate: 2.1, scale: 0.94, blur: 0 },
  { x: -28, y: 64, rotate: -1.3, scale: 0.99, blur: 7 },
  { x: 74, y: 24, rotate: 3.2, scale: 0.95, blur: 0 },
  { x: -46, y: 54, rotate: 2.7, scale: 0.97, blur: 4 },
  { x: 34, y: 72, rotate: -2, scale: 0.93, blur: 6 },
  { x: -12, y: 82, rotate: 1.4, scale: 0.96, blur: 8 },
];

/** Variante stable pour un index donné (déterministe, jamais aléatoire au rendu). */
export function revealVariant(index: number, seed = 0): RevealVariant {
  return REVEAL_POOL[Math.abs(index * 2 + seed) % REVEAL_POOL.length];
}

export interface ScrubRevealOptions {
  /** Décale la pioche des variantes pour que deux sections n'aient pas le même motif. */
  seed?: number;
  /** 1 = amplitude pleine (desktop). ~0.55 sur mobile pour rester dans l'écran. */
  amplitude?: number;
  /** Début de la progression quand le haut de l'élément atteint ce % du viewport. */
  start?: number;
  /** Fin de la progression (élément pleinement posé). */
  end?: number;
  /** Décalage organique de démarrage entre voisins, en % de viewport. */
  stagger?: number;
  /** Lissage du scrub : nombre de secondes de traîne (true = lié 1:1). */
  scrub?: number | true;
}

/**
 * Apparitions scrubbées : chaque élément reçoit sa géométrie d'entrée et sa
 * fenêtre de scroll propre, décalées de façon organique mais déterministe.
 * Réversibles : au scroll vers le haut chaque tween revient à son état initial.
 */
export function scrubReveal(
  elements: Element[] | HTMLElement[] | NodeListOf<HTMLElement>,
  options: ScrubRevealOptions = {},
): void {
  const list = Array.from(elements);
  const {
    seed = 0,
    amplitude = 1,
    start = 92,
    end = 56,
    stagger = 4,
    scrub = 0.6,
  } = options;

  list.forEach((element, index) => {
    const variant = revealVariant(index, seed);
    const shift = (index * stagger) % 24;
    const from = {
      x: variant.x * amplitude,
      y: variant.y * amplitude,
      rotate: variant.rotate,
      scale: variant.scale,
      opacity: 0,
      filter: `blur(${variant.blur}px)`,
    };

    gsap.fromTo(element, from, {
      x: 0,
      y: 0,
      rotate: 0,
      scale: 1,
      opacity: 1,
      filter: 'blur(0px)',
      ease: 'none',
      duration: 1,
      scrollTrigger: {
        trigger: element,
        /* Borne haute 120 : un start > 100 démarre la révélation avant
           l'entrée de l'élément dans le viewport (fenêtre avancée) —
           c'est voulu, pas un débordement à écrêter. */
        start: `top ${Math.min(120, start - shift)}%`,
        end: `top ${Math.max(28, end - shift)}%`,
        scrub,
        invalidateOnRefresh: true,
      },
    });
  });
}
