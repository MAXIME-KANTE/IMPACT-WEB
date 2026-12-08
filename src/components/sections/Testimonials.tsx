import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import type { TestimonialItem } from '../../data/campaign';
import styles from './sections.module.css';

interface TestimonialsProps {
  items: TestimonialItem[];
  image: string;
  imageAlt: string;
}

export const Testimonials: React.FC<TestimonialsProps> = ({ items, image, imageAlt }) => {
  const [index, setIndex] = useState(0);
  const active = items[index];

  const go = (direction: number) => {
    setIndex((current) => (current + direction + items.length) % items.length);
  };

  return (
    <section className="section section-surface" aria-labelledby="soutiens-title">
      <div className={`container ${styles.split}`}>
        <div className={styles.splitMedia}>
          <img src={image} alt={imageAlt} className={styles.splitImage} loading="lazy" />
          <div className={styles.splitBadge}>
            <span className={styles.splitBadgeEyebrow}>Soutiens</span>
            <span className={styles.splitBadgeTitle}>Ils portent IMPACT</span>
          </div>
        </div>

        <div className={styles.splitBody}>
          <span className="eyebrow">Ils nous soutiennent</span>
          <h2 id="soutiens-title" className="section-title">
            La campagne se construit avec vous.
          </h2>

          <div className={styles.quoteCard} aria-live="polite">
            <Quote size={30} className={styles.quoteIcon} aria-hidden="true" />
            <blockquote className={styles.quoteText}>{active.quote}</blockquote>
            <div className={styles.quoteAuthor}>
              <span className={styles.quoteAvatar} aria-hidden="true">
                {active.initials}
              </span>
              <span>
                <strong>{active.author}</strong>
                <span className={styles.quoteRole}>{active.role}</span>
              </span>
            </div>
          </div>

          <div className={styles.quoteControls}>
            <button
              type="button"
              className={styles.quoteBtn}
              onClick={() => go(-1)}
              aria-label="Soutien précédent"
            >
              <ChevronLeft size={18} aria-hidden="true" />
            </button>
            <button
              type="button"
              className={styles.quoteBtn}
              onClick={() => go(1)}
              aria-label="Soutien suivant"
            >
              <ChevronRight size={18} aria-hidden="true" />
            </button>
            <span className={`${styles.quoteCounter} tabular-nums`}>
              {index + 1} / {items.length}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
