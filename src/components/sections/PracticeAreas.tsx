import React, { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { ProgramItem } from '../../data/campaign';
import { CAMPAIGN_CONTACTS } from '../../data/navigation';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import styles from './sections.module.css';

const AUTOPLAY_MS = 6500;

const pad = (value: number) => String(value + 1).padStart(2, '0');

interface PracticeAreasProps {
  items: ProgramItem[];
  onOpenProgram: () => void;
}

export const PracticeAreas: React.FC<PracticeAreasProps> = ({ items, onOpenProgram }) => {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (paused || reducedMotion || items.length < 2) return;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % items.length);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [paused, reducedMotion, items.length]);

  if (items.length === 0) return null;

  const current = items[active];
  const goTo = (next: number) => setActive((next + items.length) % items.length);

  return (
    <section
      id="programme"
      className={`section ${styles.programSection}`}
      aria-labelledby="programme-title"
    >
      <div className="container">
        <div className={styles.programHead}>
          <div>
            <span className="eyebrow">Notre programme</span>
            <h2 id="programme-title" className={`section-title ${styles.programHeadTitle}`}>
              Des engagements concrets <em>pour chaque citoyen.</em>
            </h2>
            <p className="section-lede">
              Quatre priorités, un seul mandat. Chaque engagement est chiffré, daté et rendu public —
              vous pouvez suivre son avancement en temps réel.
            </p>
          </div>
          <button type="button" className="btn-outline" onClick={onOpenProgram}>
            Explorer tout le programme
          </button>
        </div>

        <div
          ref={ref}
          className={`${styles.programFrame} ${isVisible ? 'is-visible' : ''} reveal`}
          role="group"
          aria-roledescription="carrousel"
          aria-label="Les quatre axes du programme"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
        >
          <span className={styles.programWatermark} aria-hidden="true">
            {pad(active)}
          </span>

          <article key={current.id} className={styles.programSlide} aria-live="polite">
            <span className={styles.programAxe}>
              Axe {pad(active)} <span aria-hidden="true">/</span> {pad(items.length - 1)}
            </span>
            <h3 className={styles.programTitle}>{current.title}</h3>
            <p className={styles.programText}>{current.summary}</p>
            <a
              href={CAMPAIGN_CONTACTS.whatsapp}
              className={styles.programLink}
              target="_blank"
              rel="noreferrer noopener"
            >
              Soutenir cette mesure
              <ArrowRight size={15} aria-hidden="true" />
            </a>
          </article>

          <div className={styles.programControls}>
            <ul className={styles.programIndexList}>
              {items.map((item, index) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className={`${styles.programIndexBtn} ${
                      index === active ? styles.programIndexBtnActive : ''
                    }`}
                    aria-label={`Axe ${pad(index)} : ${item.title}`}
                    aria-current={index === active ? 'true' : undefined}
                    onClick={() => goTo(index)}
                  >
                    <span className={styles.programIndexNum}>{pad(index)}</span>
                    <span className={styles.programIndexLabel}>{item.title}</span>
                  </button>
                </li>
              ))}
            </ul>

            <div className={styles.programArrows}>
              <button
                type="button"
                className={styles.programArrow}
                aria-label="Axe précédent"
                onClick={() => goTo(active - 1)}
              >
                <ChevronLeft size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                className={styles.programArrow}
                aria-label="Axe suivant"
                onClick={() => goTo(active + 1)}
              >
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
