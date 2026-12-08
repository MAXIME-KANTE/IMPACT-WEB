import React, { useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { CAMPAIGN_CONTACTS } from '../../data/navigation';
import { GALLERY_ITEMS } from '../../data/campaign';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import styles from './sections.module.css';

export const Gallery: React.FC = () => {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>();
  const [paused, setPaused] = useState(false);

  return (
    <section id="galerie" className="section section-dark" aria-labelledby="galerie-title">
      <div className="container">
        <div className={styles.galleryHead}>
          <div>
            <span className={`eyebrow ${styles.eyebrowLight}`}>Galerie</span>
            <h2 id="galerie-title" className={`section-title ${styles.titleLight}`}>
              La campagne en mouvement
            </h2>
            <p className={styles.galleryLede}>
              Rassemblements, rencontres et tournées de terrain : les moments qui font la campagne.
            </p>
          </div>
          <a
            href={CAMPAIGN_CONTACTS.whatsapp}
            className="btn-primary"
            target="_blank"
            rel="noreferrer noopener"
          >
            Rejoindre le mouvement
            <MessageCircle size={15} aria-hidden="true" />
          </a>
        </div>

        <div ref={ref} className={`${styles.galleryMotion} ${paused ? styles.galleryMotionPaused : ''} ${isVisible ? 'is-visible' : ''} reveal`}>
          <div className={styles.galleryStatement} aria-hidden="true">
            <span>Ensemble,</span>
            <span>on fait</span>
            <span>bouger</span>
            <span>Supdeco.</span>
          </div>
          <div className={styles.galleryMotionWindow} aria-hidden="true">
            <div className={styles.galleryMotionTrack}>
              {[0, 1].map((copy) => (
                <div className={styles.galleryMotionGroup} key={copy}>
                  {GALLERY_ITEMS.map((item, index) => (
                    <span key={item.id} className={styles.galleryMotionWord} data-variant={index % 3}>
                      {item.title}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <ul className="visually-hidden">
            {GALLERY_ITEMS.map((item) => (
              <li key={item.id}>{item.title} : {item.caption}</li>
            ))}
          </ul>
        </div>

        <button
          type="button"
          className={styles.galleryPause}
          aria-pressed={paused}
          onClick={() => setPaused((current) => !current)}
        >
          {paused ? 'Reprendre l’animation' : 'Mettre l’animation en pause'}
        </button>

        <p className={styles.galleryNote}>
          Rejoignez le mouvement. Rejoignez notre groupe WhatsApp pour suivre la campagne et
          participer aux prochains événements.
        </p>
      </div>
    </section>
  );
};
