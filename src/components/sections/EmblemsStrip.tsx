import React from 'react';
import type { PartnerGroup } from '../../data/campaign';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import styles from './sections.module.css';

interface EmblemsStripProps {
  groups: PartnerGroup[];
}

export const EmblemsStrip: React.FC<EmblemsStripProps> = ({ groups }) => {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>();

  return (
    <section id="partenaires" className="section section-surface" aria-labelledby="partenaires-title">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">Partenaires</span>
          <h2 id="partenaires-title" className="section-title">
            Ils nous font confiance.
          </h2>
          <p className="section-lede">
            Des institutions, associations et entreprises s’engagent à nos côtés pour porter le
            programme.
          </p>
        </div>

        <div ref={ref} className={`${styles.partnerGroups} ${isVisible ? 'is-visible' : ''} reveal`}>
          {groups
            .filter((group) => group.items.length > 0)
            .map((group) => (
              <div key={group.id} className={styles.partnerGroup}>
                <h3 className={styles.partnerGroupTitle}>{group.title}</h3>
                <ul className={styles.partnerGrid}>
                  {group.items.map((partner) => (
                    <li key={partner.id} className={styles.partnerTile}>
                      <img
                        className={styles.partnerLogo}
                        src={partner.logo}
                        alt={partner.name}
                        decoding="async"
                      />
                      <span className={styles.partnerName}>{partner.name}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
        </div>
      </div>
    </section>
  );
};
