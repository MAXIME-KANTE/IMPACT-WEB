import { useLayoutEffect, useRef, useState } from 'react';
import { FAQ } from '../data';
import { MOBILE, MOTION_OK, gsap, scrubReveal } from '../lib/motion';

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  const sectionRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();

    /* Lignes de l'accordéon : entrées latérales alternées réversibles.
       Seuls transform/opacity/filter sont touchés — le clic ouvre/ferme
       toujours via grid-template-rows, sans conflit. */
    const build = (amplitude: number) => () => {
      scrubReveal(section.querySelectorAll('.bp-faq-item'), {
        amplitude,
        seed: 2,
        stagger: 4,
        start: 94,
        end: 60,
      });
      gsap.fromTo(
        section.querySelector('.bp-faq-side'),
        { opacity: 0, y: 30, filter: 'blur(6px)' },
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top 82%',
            end: 'top 44%',
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        },
      );
    };

    mm.add(`${MOBILE} and ${MOTION_OK}`, build(0.5));
    mm.add(`(min-width: 768px) and ${MOTION_OK}`, build(0.85));

    return () => mm.revert();
  }, []);

  return (
    <section className="bp-section bp-faq" id="faq" ref={sectionRef}>
      <div className="bp-wrap">
        <div className="bp-faq-grid">
          <div className="bp-faq-side">
            <p className="bp-kicker">05 — Questions</p>
            <h2 className="bp-h2">
              Tout est
              <br />
              <span className="bp-outline">clair</span>
            </h2>
            <p className="bp-lede" style={{ marginTop: 20 }}>
              Vote, WEI, stands, soirées : les réponses aux questions que nous recevons le plus.
            </p>
          </div>

          <div className="bp-faq-list">
            {FAQ.map((item, index) => {
              const isOpen = open === index;
              return (
                <div className={`bp-faq-item${isOpen ? ' is-open' : ''}`} key={item.q}>
                  <h3 style={{ margin: 0 }}>
                    <button
                      type="button"
                      className="bp-faq-q"
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${index}`}
                      id={`faq-trigger-${index}`}
                      onClick={() => setOpen(isOpen ? null : index)}
                    >
                      <span>{item.q}</span>
                      <span aria-hidden="true">+</span>
                    </button>
                  </h3>
                  <div
                    className="bp-faq-a"
                    id={`faq-panel-${index}`}
                    role="region"
                    aria-labelledby={`faq-trigger-${index}`}
                  >
                    <div>
                      <p>{item.a}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
