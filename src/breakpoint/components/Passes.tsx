import { useLayoutEffect, useRef } from 'react';
import { MOBILE, MOTION_OK, gsap, scrubReveal } from '../lib/motion';

const PILLARS = [
  {
    number: '01',
    name: 'Vie des clubs',
    summary: 'Services rendus aux clubs de SUPDECO.',
    points: [
      'Appui aux bureaux de clubs',
      'Coordination inter-associative',
      'Relais actif sur le campus',
    ],
  },
  {
    number: '02',
    name: 'Événementiel',
    summary: "Participation à l'organisation d'événements.",
    points: [
      'Logistique et préparation terrain',
      'Mobilisation des étudiants',
      'Animation de la vie de campus',
    ],
  },
  {
    number: '03',
    name: 'BDE précédent',
    summary: 'Ancien membre du Bureau des Étudiants.',
    points: [
      'Maîtrise des rouages du BDE',
      'Expérience directe des projets',
      'Continuité et efficacité dès le jour 1',
      'Connaissance des attentes étudiantes',
    ],
    featured: true,
  },
  {
    number: '04',
    name: 'Proximité',
    summary: 'Engagement quotidien auprès des promos.',
    points: [
      'Écoute et accompagnement',
      'Lien entre étudiants et campus',
      'Force de proposition concrète',
    ],
  },
];

export function Passes() {
  const sectionRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();

    /* Quatre entrées aux directions et profondeurs distinctes, liées au
       scroll dans les deux sens (plus rien de statique, plus de once). */
    const build = (amplitude: number) => () => {
      scrubReveal(section.querySelectorAll('.bp-pillar-card'), {
        amplitude,
        seed: 3,
        stagger: 5,
        start: 94,
        end: 58,
      });
      scrubReveal(section.querySelectorAll('.bp-section-head > div > *'), {
        amplitude: amplitude * 0.6,
        seed: 6,
      });
    };

    mm.add(`${MOBILE} and ${MOTION_OK}`, build(0.55));
    mm.add(`(min-width: 768px) and ${MOTION_OK}`, build(1));

    return () => mm.revert();
  }, []);

  return (
    <section className="bp-section bp-bilan" id="bilan" ref={sectionRef}>
      <div className="bp-wrap">
        <div className="bp-section-head">
          <div>
            <p className="bp-kicker">04 — Bilan & engagement</p>
            <h2
              aria-label="Un parcours au service de SUPDECO"
              className="bp-h2"
              style={{ marginTop: 18 }}
            >
              Un parcours au service
              <br />
              <span className="bp-outline">de SUPDECO</span>
            </h2>
          </div>
          <p className="bp-lede">
            Les services rendus aux clubs et au campus par Ibrahima KA témoignent d’un engagement
            concret au service des étudiants.
          </p>
        </div>

        <div className="bp-bilan-grid">
          {PILLARS.map((pillar) => (
            <article
              aria-labelledby={`bp-pillar-${pillar.number}`}
              className={`bp-pillar-card${pillar.featured ? ' bp-pillar-card--featured' : ''}`}
              key={pillar.number}
            >
              {pillar.featured ? <span className="bp-pillar-badge">Expérience clé</span> : null}
              <p className="bp-pillar-name">{pillar.name}</p>
              <p className="bp-pillar-number" aria-hidden="true">
                {pillar.number}
              </p>
              <h3 className="bp-pillar-summary" id={`bp-pillar-${pillar.number}`}>
                {pillar.summary}
              </h3>
              <ul className="bp-pillar-list">
                {pillar.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
