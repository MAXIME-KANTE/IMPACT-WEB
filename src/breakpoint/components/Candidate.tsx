import { useLayoutEffect, useRef } from 'react';
import candidateHero from '../../assets/images/candidate-hero.webp';
import { CAMPAIGN } from '../data';
import { MOTION_OK, gsap, prefersReducedMotion, scrubReveal } from '../lib/motion';

/**
 * Le candidat : le monument typographique « IBRAHIMA / KA » déplacé ici
 * depuis le hero. Contrairement au hero, le « KA » en contour est posé
 * dans l'espace libre à gauche du portrait — il reste entièrement lisible
 * à toutes les tailles d'écran. Tout est scrubbé et réversible : le nom
 * apparaît à l'arrivée dans la section et s'efface à la sortie.
 */
export function Candidate() {
  const rootRef = useRef<HTMLElement>(null);
  const nameRef = useRef<HTMLDivElement>(null);
  const figureRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const name = nameRef.current;
    const figure = figureRef.current;
    if (!root || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        if (name) {
          const lines = name.querySelectorAll<HTMLElement>('.bp-candidate-word');
          /* Le nom se révèle mot par mot en entrant dans la section, puis
             dérive et s'efface à la sortie — strictement réversible. */
          gsap.fromTo(
            lines,
            { yPercent: 34, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              ease: 'none',
              stagger: 0.12,
              scrollTrigger: {
                trigger: root,
                start: 'top 78%',
                end: 'top 22%',
                scrub: true,
                invalidateOnRefresh: true,
              },
            },
          );
          gsap.fromTo(
            name,
            { yPercent: 6, opacity: 1 },
            {
              yPercent: -6,
              opacity: 0,
              ease: 'none',
              scrollTrigger: {
                trigger: root,
                start: 'bottom 70%',
                end: 'bottom 24%',
                scrub: true,
                invalidateOnRefresh: true,
              },
            },
          );
        }

        if (figure) {
          /* Parallaxe douce du portrait : il suit le scroll avec retard.
             Plage symétrique -8/+8 : à mi-parcours (section plein cadre)
             yPercent vaut 0, le bas du portrait n'est jamais clippé par
             le overflow: clip de la section au moment « poster ». */
          gsap.fromTo(
            figure,
            { yPercent: 8 },
            {
              yPercent: -8,
              ease: 'none',
              scrollTrigger: {
                trigger: root,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
                invalidateOnRefresh: true,
              },
            },
          );
        }

        /* Fenêtre avancée : la légende est pleinement révélée dès que la
           section est centrée à l'écran (elle siège en bas de section). */
        scrubReveal(root.querySelectorAll('.bp-candidate-caption'), {
          start: 112,
          end: 84,
        });
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section className="bp-candidate" id="candidat" ref={rootRef}>
      <div className="bp-candidate-name" ref={nameRef} aria-hidden="true">
        <span className="bp-candidate-word bp-candidate-word--fill">IBRAHIMA</span>
        <span className="bp-candidate-word bp-candidate-word--outline">KA</span>
      </div>

      <div className="bp-candidate-figure" ref={figureRef}>
        <img
          src={candidateHero}
          alt="Ibrahima KA, candidat de la liste IMPACT, bras croisés"
          loading="lazy"
        />
      </div>

      <div className="bp-candidate-caption">
        <p className="bp-kicker">Le candidat</p>
        <h2 className="bp-candidate-caption-name">Ibrahima KA</h2>
        <p className="bp-candidate-caption-role">
          Candidat de la liste IMPACT — {CAMPAIGN.cycle}
        </p>
      </div>
    </section>
  );
}
