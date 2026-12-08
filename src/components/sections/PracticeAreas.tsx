import React from 'react';
import type { ProgramItem } from '../../data/campaign';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import programVideo from '../../assets/programme.mp4';
import styles from './sections.module.css';

interface PracticeAreasProps {
  items: ProgramItem[];
  onOpenProgram: () => void;
}

export const PracticeAreas: React.FC<PracticeAreasProps> = ({ items, onOpenProgram }) => {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>();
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

        <div
          ref={ref}
          className={`${styles.programVideoFrame} ${isVisible ? 'is-visible' : ''} reveal`}
        >
          <video
            className={styles.programVideo}
            src={programVideo}
            aria-label="Vidéo de présentation du programme"
            autoPlay
            muted
            loop
            playsInline
            controls
            preload="metadata"
          >
            Votre navigateur ne prend pas en charge la lecture de cette vidéo.
          </video>
        </div>
      </div>
    </section>
  );
};
