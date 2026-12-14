import { useLayoutEffect, useRef } from 'react';
import { CAMPAIGN } from '../data';
import { MOTION_OK, gsap, prefersReducedMotion, scrubReveal } from '../lib/motion';

/** Le nom et le rôle du candidat, révélés au scroll sans portrait. */
export function Candidate() {
  const rootRef = useRef<HTMLElement>(null);
  const nameRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const name = nameRef.current;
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
