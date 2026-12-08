import React from 'react';
import { ArrowRight, BadgeCheck } from 'lucide-react';
import { CANDIDATE } from '../../data/campaign';
import styles from './sections.module.css';

interface AttorneySpotlightProps {
  onReadSpeech: () => void;
}

export const AttorneySpotlight: React.FC<AttorneySpotlightProps> = ({ onReadSpeech }) => {
  return (
    <section id="candidat" className="section" aria-labelledby="candidat-title">
      <div className={`container ${styles.candidate}`}>
        <div className={styles.candidateBody}>
          <span className="eyebrow">Le candidat tête de liste</span>
          <h2 id="candidat-title" className={styles.candidateName}>
            {CANDIDATE.name}
          </h2>
          <p className={styles.candidateStatus}>
            <BadgeCheck size={16} aria-hidden="true" />
            {CANDIDATE.status}
          </p>
          <p className={styles.candidateSectionTitle}>{CANDIDATE.sectionTitle}</p>
          <p className={styles.candidateQuote}>{CANDIDATE.declaration}</p>
          <p className={styles.signature} aria-hidden="true">
            {CANDIDATE.signature}
          </p>
          <button type="button" className="btn-primary" onClick={onReadSpeech}>
            Lire son discours
            <ArrowRight size={15} aria-hidden="true" />
          </button>
        </div>

        <div className={styles.candidateMedia}>
          <span className={styles.candidateShapeAmber} aria-hidden="true" />
          <span className={styles.candidateShapeDark} aria-hidden="true" />
          <img
            src={CANDIDATE.image}
            alt={CANDIDATE.imageAlt}
            className={styles.candidateImg}
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
};
