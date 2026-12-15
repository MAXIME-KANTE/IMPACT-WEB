import { useEffect, useState, type KeyboardEvent } from 'react';
import { GALLERY } from '../data';

const AUTOPLAY_DELAY = 3000;

const ARROWS = [
  { modifier: 'prev', label: 'Photo précédente', delta: -1, path: 'M15 5l-7 7 7 7' },
  { modifier: 'next', label: 'Photo suivante', delta: 1, path: 'M9 5l7 7-7 7' },
];

/**
 * La galerie.
 * Carrousel automatique : les portraits défilent toutes les 3 secondes.
 * Les flèches, les points et le clavier permettent de naviguer manuellement,
 * et le défilement se met en pause quand la souris survole le carrousel.
 */
export function Gallery() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = GALLERY.length;

  const step = (delta: number) =>
    setIndex((current) => (current + delta + count) % count);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => step(1), AUTOPLAY_DELAY);
    return () => window.clearInterval(id);
  }, [paused, count]);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowLeft') step(-1);
    else if (event.key === 'ArrowRight') step(1);
  };

  return (
    <section className="bp-section bp-gallery" id="galerie">
      <div className="bp-wrap">
        <div className="bp-section-head">
          <div>
            <p className="bp-kicker">Les visages IMPACT</p>
            <h2 className="bp-h2" style={{ marginTop: 18 }}>
              Une équipe
              <br />
              <span className="bp-outline">engagée</span>
            </h2>
          </div>
          <p className="bp-lede">
            Découvrez les portraits des membres du bureau. Les photos défilent
            automatiquement toutes les 3 secondes ; utilisez les flèches pour les
            parcourir à votre rythme.
          </p>
        </div>

        <div
          className="bp-gallery-carousel"
          role="region"
          aria-roledescription="carrousel"
          aria-label="Portraits des membres du bureau IMPACT"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
          onKeyDown={onKeyDown}
        >
          <div className="bp-gallery-stage">
            {GALLERY.map((item, i) => (
              <figure
                className={i === index ? 'bp-gallery-slide is-active' : 'bp-gallery-slide'}
                key={item.id}
                aria-hidden={i !== index}
              >
                <img
                  src={item.image}
                  alt={`Portrait ${i + 1} d’un membre du bureau IMPACT`}
                />
              </figure>
            ))}

            {ARROWS.map((arrow) => (
              <button
                key={arrow.modifier}
                type="button"
                className={`bp-gallery-arrow bp-gallery-arrow--${arrow.modifier}`}
                aria-label={arrow.label}
                onClick={() => step(arrow.delta)}
              >
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                  <path
                    d={arrow.path}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            ))}
          </div>

          <div className="bp-gallery-dots">
            {GALLERY.map((item, i) => (
              <button
                type="button"
                key={item.id}
                className={i === index ? 'bp-gallery-dot is-active' : 'bp-gallery-dot'}
                aria-label={`Afficher la photo ${i + 1}`}
                aria-current={i === index ? 'true' : undefined}
                onClick={() => setIndex(i)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
