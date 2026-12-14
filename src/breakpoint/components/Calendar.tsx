import { useLayoutEffect, useRef } from 'react';
import { CALENDAR } from '../data';
import { MOBILE, MOTION_OK, gsap, scrubReveal, prefersReducedMotion, scrollToId } from '../lib/motion';

export function Calendar() {
  const rootRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;

    const mm = gsap.matchMedia();

    /* Titre : défloutage lié au scroll, identique dans les deux sens. */
    mm.add(MOTION_OK, () => {
      if (!titleRef.current) return;
      gsap.fromTo(
        titleRef.current,
        { filter: 'blur(14px)', opacity: 0.2, y: 26 },
        {
          filter: 'blur(0px)',
          opacity: 1,
          y: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top 80%',
            end: 'top 38%',
            scrub: 0.7,
            invalidateOnRefresh: true,
          },
        },
      );
    });

    /* Kicker + lede + les rendez-vous : effets variés par ligne,
       réversibles au scroll vers le bas et vers le haut. */
    const build = (amplitude: number) => () => {
      scrubReveal(root.querySelectorAll('.bp-calendar-row'), {
        amplitude,
        seed: 6,
        stagger: 6,
        start: 94,
        end: 56,
      });
      scrubReveal(root.querySelectorAll('.bp-kicker, .bp-lede'), {
        amplitude: amplitude * 0.55,
        seed: 3,
      });
      scrubReveal(root.querySelectorAll('.bp-calendar-cta .bp-btn'), {
        amplitude: amplitude * 0.5,
        seed: 5,
        stagger: 5,
      });
    };

    mm.add(`${MOBILE} and ${MOTION_OK}`, build(0.55));
    mm.add(`(min-width: 768px) and ${MOTION_OK}`, build(1));

    return () => mm.revert();
  }, []);

  return (
    <section className="bp-section bp-calendar" id="calendrier" ref={rootRef}>
      <div className="bp-wrap">
        <div className="bp-section-head">
          <div>
            <p className="bp-kicker">Le calendrier</p>
            <h2 className="bp-h2" ref={titleRef}>
              Deux
              <br className="bp-break-lg" />{' '}
              rendez-vous
              <br />
              <span className="bp-outline bp-outline--light">avant le vote</span>
            </h2>
          </div>
          <p className="bp-lede">
            Rencontres et surprise : deux temps forts pour échanger avec les étudiants du campus.
          </p>
        </div>

        <div className="bp-calendar-list">
          {CALENDAR.map((item) => (
            <article className="bp-calendar-row" key={`${item.date}-${item.title}`}>
              <p className="bp-calendar-date">
                {item.date}
                <small>{item.day}</small>
              </p>
              <div className="bp-calendar-content">
                <div>
                  <h3 className="bp-calendar-title">{item.title}</h3>
                  {item.place && <p className="bp-calendar-place">{item.place}</p>}
                </div>
                {item.partnerLogo && (
                  <img
                    className="bp-calendar-partner-logo"
                    src={item.partnerLogo}
                    alt="Logo de Ndawi Sénégal"
                  />
                )}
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
