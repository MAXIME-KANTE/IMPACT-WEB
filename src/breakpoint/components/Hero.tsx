import { useLayoutEffect, useRef } from 'react';
import { CAMPAIGN, MEDIA } from '../data';
import { DESKTOP, MOBILE, MOTION_OK, gsap, prefersReducedMotion, scrollToId } from '../lib/motion';

interface HeroProps {
  started: boolean;
}

export function Hero({ started }: HeroProps) {
  const rootRef = useRef<HTMLElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || !started || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.from('.bp-line > span', {
        yPercent: 112,
        duration: 1.15,
        ease: 'expo.out',
        stagger: 0.09,
        delay: 0.05,
      });
      gsap.from('.bp-hero-foot > *', {
        opacity: 0,
        y: 18,
        duration: 0.9,
        ease: 'power2.out',
        stagger: 0.07,
        delay: 0.35,
      });

      const mm = gsap.matchMedia();
      mm.add(`${DESKTOP} and ${MOTION_OK}`, () => {
        gsap.to(mediaRef.current, {
          yPercent: 8,
          scale: 1.08,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
      });
      mm.add(`${MOBILE} and ${MOTION_OK}`, () => {
        gsap.fromTo(
          mediaRef.current,
          { yPercent: -4, scale: 1.02 },
          {
            yPercent: 6,
            scale: 1.08,
            ease: 'none',
            scrollTrigger: {
              trigger: root,
              start: 'top top',
              end: 'bottom top',
              scrub: true,
              invalidateOnRefresh: true,
            },
          },
        );
      });
    }, root);

    return () => ctx.revert();
  }, [started]);

  return (
    <section className="bp-hero" id="top" ref={rootRef}>
      <div className="bp-hero-media" ref={mediaRef}>
        <img
          src={MEDIA.hero}
          alt="Étudiants réunis lors du lancement de la campagne IMPACT"
          fetchPriority="high"
        />
      </div>

      <div className="bp-hero-inner">
        <h1 className="bp-hero-title">
          <span className="bp-line">
            <span>{CAMPAIGN.name}</span>
          </span>
          <span className="bp-line">
            <span className="bp-outline">ÉCRIVONS</span>
          </span>
          <span className="bp-line">
            <span>LA SUITE</span>
          </span>
        </h1>

        <div className="bp-hero-foot">
          <p>
            Une liste qui écoute avant de décider : un programme chiffré, des événements
            ouverts, un budget vérifiable.
          </p>
          <div className="bp-actions">
            <button type="button" className="bp-btn bp-btn--paper" onClick={() => scrollToId('manifeste')}>
              Découvrir le programme
            </button>
            <button type="button" className="bp-btn bp-btn--ghost" onClick={() => scrollToId('programme')}>
              Voir le programme
            </button>
          </div>
          <span className="bp-hero-scroll">Défiler ↓</span>
        </div>
      </div>
    </section>
  );
}
