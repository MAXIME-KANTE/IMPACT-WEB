import React from 'react';
import type { ProgramItem } from '../../data/campaign';
import styles from './sections.module.css';

interface PracticeAreasProps {
  items: ProgramItem[];
  onOpenProgram: () => void;
}

export const PracticeAreas: React.FC<PracticeAreasProps> = ({ items, onOpenProgram }) => {
  if (items.length === 0) return null;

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

        <div className={styles.programGrid}>
          {items.map((item) => (
            <article className={styles.programCard} key={item.id}>
              <h3>{item.title}</h3>
              <p>{item.summary}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
