import { useLayoutEffect, useRef } from 'react';
import candidateHero from '../../assets/images/candidate-hero.webp';
import { CAMPAIGN } from '../data';
import { MOTION_OK, gsap, prefersReducedMotion, scrollToId } from '../lib/motion';

interface HeroProps {
  started: boolean;
}

/**
 * Hero d'accueil : le portrait détouré du candidat domine l'écran, sans
 * typographie monumentale derrière — le nom géant « IBRAHIMA / KA » vit
 * désormais dans sa propre section plus bas (voir Candidate.tsx). Au
 * scroll, le bloc éditorial et le portrait s'estompent ; en remontant,
 * tout revient exactement à l'état initial.
 */
export function Hero({ started }: HeroProps) {
  const rootRef = useRef<HTMLElement>(null);
  const figureRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const figure = figureRef.current;
    if (!root || !started || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      /* Sortie au scroll. Scrub => réversible : en remontant, chaque
         élément revient à son état d'entrée. fromTo avec état naturel
         explicite : le point de départ du scrub ne dépend jamais de
         l'état inline au moment de sa création. */
      const buildExit = () => {
        if (figure) {
          gsap.fromTo(
            figure,
            { yPercent: 0, opacity: 1 },
            {
              yPercent: 10,
              opacity: 0.1,
              ease: 'none',
              scrollTrigger: {
                trigger: root,
                start: 'top top',
                end: 'bottom 30%',
                scrub: true,
                invalidateOnRefresh: true,
              },
            },
          );
        }
        gsap.fromTo(
          ['.bp-hero-inner', '.bp-hero-id', '.bp-hero-scroll'],
          { y: 0, opacity: 1 },
          {
            y: -46,
            opacity: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: root,
              start: 'top top',
              end: '60% top',
              scrub: true,
              invalidateOnRefresh: true,
            },
          },
        );
      };

      /* Les scrubs ne sont armés qu'une fois l'entrée terminée : créés
         plus tôt, ils captureraient l'état caché des gsap.from (rendus
         synchrones) comme valeurs de repos et casseraient le retour à
         l'état initial en remontant tout en haut. */
      const armExits = () => {
        mm.add(MOTION_OK, buildExit);
      };

      /* Entrée après le lever de rideau : lignes masquées, candidat. */
      const intro = gsap.timeline({ delay: 0.05, onComplete: armExits });
      intro.from('.bp-hero-title .bp-line > span', {
        yPercent: 112,
        duration: 1.1,
        ease: 'expo.out',
        stagger: 0.09,
      }, 0);
      intro.from(['.bp-hero-eyebrow', '.bp-hero-sub', '.bp-actions'], {
        opacity: 0,
        y: 20,
        duration: 0.85,
        ease: 'power2.out',
        stagger: 0.09,
      }, 0.35);
      if (figure) {
        intro.from(figure, {
          yPercent: 12,
          opacity: 0,
          duration: 1.3,
          ease: 'power3.out',
        }, 0.05);
      }
      intro.from('.bp-hero-id', {
        opacity: 0,
        y: 14,
        duration: 0.8,
        ease: 'power2.out',
      }, 0.7);
      intro.from('.bp-hero-scroll', {
        opacity: 0,
        duration: 0.8,
      }, 0.95);

      /* Première interaction de défilement : l'entrée saute à son état
         final pour laisser le scrub seul maître des propriétés animées
         (évite tout duel de rendu pendant la seconde ouvrable). */
      const skipIntroOnScroll = () => {
        if (intro.isActive()) intro.progress(1);
      };
      window.addEventListener('scroll', skipIntroOnScroll, { once: true, passive: true });

      return () => {
        window.removeEventListener('scroll', skipIntroOnScroll);
        mm.revert();
      };
    }, root);

    return () => ctx.revert();
  }, [started]);

  return (
    <section className="bp-hero" id="top" ref={rootRef}>
      <div className="bp-hero-figure" ref={figureRef}>
        <img
          src={candidateHero}
          alt="Ibrahima KA, candidat de la liste IMPACT, bras croisés"
          fetchPriority="high"
        />
      </div>

      <div className="bp-hero-inner">
        <p className="bp-hero-eyebrow">{CAMPAIGN.cycle}</p>
        <h1 className="bp-hero-title">
          <span className="bp-line">
            <span>Ensemble,</span>
          </span>
          <span className="bp-line">
            <span>écrivons une</span>
          </span>
          <span className="bp-line">
            <span className="bp-hero-title-accent">nouvelle page.</span>
          </span>
        </h1>
        <p className="bp-hero-sub">
          Une vision claire, un programme concret et une équipe engagée pour
          redonner la parole à chacun.
        </p>
        <div className="bp-actions">
          <button type="button" className="bp-btn bp-btn--accent" onClick={() => scrollToId('manifeste')}>
            Découvrir la vision
          </button>
          <button type="button" className="bp-hero-link" onClick={() => scrollToId('equipe')}>
            Rencontrer l’équipe
          </button>
        </div>
      </div>

      <div className="bp-hero-id">
        <strong>Ibrahima KA</strong>
        <span>Candidat de la liste IMPACT</span>
      </div>

      <span className="bp-hero-scroll">Défiler ↓</span>
    </section>
  );
}
