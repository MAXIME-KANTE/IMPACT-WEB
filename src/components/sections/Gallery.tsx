import React from 'react';
import { ArrowUpRight, MessageCircle } from 'lucide-react';
import { CAMPAIGN_CONTACTS } from '../../data/navigation';
import { GALLERY_ITEMS } from '../../data/campaign';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import styles from './sections.module.css';

export const Gallery: React.FC = () => {
  const { ref, isVisible } = useScrollReveal<HTMLUListElement>();

  return (
    <section id="galerie" className="section section-dark" aria-labelledby="galerie-title">
      <div className="container">
        <div className={styles.galleryHead}>
          <div>
            <span className={`eyebrow ${styles.eyebrowLight}`}>Galerie</span>
            <h2 id="galerie-title" className={`section-title ${styles.titleLight}`}>
              La campagne en images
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

        <ul ref={ref} className={`${styles.galleryGrid} ${isVisible ? 'is-visible' : ''} reveal`}>
          {GALLERY_ITEMS.map((item, index) => (
            <li key={item.id} className={styles.galleryTile} data-variant={index % 3}>
              <div className={styles.galleryTileInner}>
                <span className={styles.galleryTileTitle}>{item.title}</span>
                <span className={styles.galleryTileCaption}>{item.caption}</span>
              </div>
              <ArrowUpRight size={18} className={styles.galleryArrow} aria-hidden="true" />
            </li>
          ))}
        </ul>

        <p className={styles.galleryNote}>
          Rejoignez le mouvement. Rejoignez notre groupe WhatsApp pour suivre la campagne et
          participer aux prochains événements.
        </p>
      </div>
    </section>
  );
};
