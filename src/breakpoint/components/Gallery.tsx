import { useEffect, useState } from 'react';
import { GALLERY } from '../data';

const AUTOPLAY_DELAY = 3000;

/**
 * La galerie.
 * Carrousel automatique : les portraits défilent toutes les 3 secondes.
 * Les flèches et les points permettent de naviguer manuellement, et le
 * défilement se met en pause quand la souris survole le carrousel.
 */
export function Gallery() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = GALLERY.length;

  const goTo = (next: number) => setIndex(((next % count) + count) % count);
  const prev = () => goTo(index - 1);
  const next = () => goTo(index + 1);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % count);
    }, AUTOPLAY_DELAY);
    return () => window.clearInterval(id);
  }, [paused, count]);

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
        >
          <div className="bp-gallery-stage">
            {GALLERY.map((item, i) => (
              <figure
                className={
                  i === index ? 'bp-gallery-slide is-active' : 'bp-gallery-slide'
                }
                key={item.id}
                aria-hidden={i !== index}
              >
                <img
                  src={item.image}
                  alt={`Portrait ${i + 1} d’un membre du bureau IMPACT`}
                  loading={i === 0 ? 'eager' : 'lazy'}
                />
              </figure>
            ))}

            <button
              type="button"
              className="bp-gallery-arrow bp-gallery-arrow--prev"
              aria-label="Photo précédente"
              onClick={prev}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path
                  d="M15 5l-7 7 7 7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <button
              type="button"
              className="bp-gallery-arrow bp-gallery-arrow--next"
              aria-label="Photo suivante"
              onClick={next}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path
                  d="M9 5l7 7-7 7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>

          <div className="bp-gallery-dots">
            {GALLERY.map((item, i) => (
              <button
                type="button"
                key={item.id}
                className={
                  i === index ? 'bp-gallery-dot is-active' : 'bp-gallery-dot'
                }
                aria-label={`Afficher la photo ${i + 1}`}
                aria-current={i === index ? 'true' : undefined}
                onClick={() => goTo(i)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
