import { useLayoutEffect, useRef } from 'react';
import { CALENDAR } from '../data';
import { DESKTOP, MOTION_OK, gsap, prefersReducedMotion, scrollToId } from '../lib/motion';

export function Calendar() {
  const rootRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.from('.bp-calendar-row', {
        opacity: 0,
        y: 18,
        duration: 0.6,
        ease: 'power2.out',
        stagger: 0.08,
        scrollTrigger: { trigger: '.bp-calendar-list', start: 'top 85%', once: true },
      });
    }, root);

    const mm = gsap.matchMedia();

    mm.add(`${DESKTOP} and ${MOTION_OK}`, () => {
        if (titleRef.current) {
          gsap.fromTo(
            titleRef.current,
            { filter: 'blur(16px)', opacity: 0.2, y: 24 },
            {
              filter: 'blur(0px)',
              opacity: 1,
              y: 0,
              duration: 1.1,
              ease: 'power2.out',
              scrollTrigger: { trigger: root, start: 'top 72%', once: true },
            },
          );
        }
      });

      mm.add(`(max-width: 767px) and ${MOTION_OK}`, () => {
        if (titleRef.current) {
          gsap.fromTo(
            titleRef.current,
            { filter: 'blur(10px)', opacity: 0.2, y: 22 },
            {
              filter: 'blur(0px)',
              opacity: 1,
              y: 0,
              duration: 0.9,
              ease: 'power2.out',
              scrollTrigger: { trigger: root, start: 'top 78%', once: true },
            },
          );
        }
      });

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  return (
    <section className="bp-section bp-calendar" id="calendrier" ref={rootRef}>
      <div className="bp-wrap">
        <div className="bp-section-head">
          <div>
            <p className="bp-kicker">07 — Le calendrier</p>
            <h2 className="bp-h2" ref={titleRef}>
              Quatre
              <br className="bp-break-lg" />{' '}
              rendez-vous
              <br />
              <span className="bp-outline bp-outline--light">avant le vote</span>
            </h2>
          </div>
          <p className="bp-lede">
            Petits-déjeuners, tournois, débats : les temps forts de la campagne, ouverts à tous les
            étudiants du campus.
          </p>
        </div>

        <div className="bp-calendar-list">
          {CALENDAR.map((item) => (
            <article className="bp-calendar-row" key={`${item.date}-${item.title}`}>
              <p className="bp-calendar-date">
                {item.date}
                <small>{item.day}</small>
              </p>
              <div>
                <h3 className="bp-calendar-title">{item.title}</h3>
                <p className="bp-calendar-place">{item.place}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="bp-calendar-cta">
          <button type="button" className="bp-btn bp-btn--accent" onClick={() => scrollToId('programme')}>
            S’inscrire aux événements
          </button>
          <button type="button" className="bp-btn bp-btn--ghost" onClick={() => scrollToId('poles')}>
            Voir les pôles
          </button>
        </div>
      </div>
    </section>
  );
}
