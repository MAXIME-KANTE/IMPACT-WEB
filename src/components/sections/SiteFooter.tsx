import React from 'react';
import { ArrowUp, Instagram, Linkedin, MapPin, MessageCircle, Music2 } from 'lucide-react';
import { CAMPAIGN_CONTACTS, MAIN_NAV_ITEMS } from '../../data/navigation';
import { CAMPAIGN } from '../../data/campaign';
import { ImpactLogo } from '../shared/ImpactLogo';
import styles from './sections.module.css';

interface SiteFooterProps {
  onOpenProgram: () => void;
  onJoin: () => void;
}

export const SiteFooter: React.FC<SiteFooterProps> = ({ onOpenProgram, onJoin }) => {
  return (
    <footer id="footer" className={styles.footer}>
      <div className="container">
        <div className={styles.footerTop}>
          <div className={styles.footerBrand}>
            <ImpactLogo inverted />
            <p className={styles.footerSlogan}>
              « {CAMPAIGN.slogan} »
              <span className={styles.footerCycle}>{CAMPAIGN.cycle}</span>
            </p>
            <button type="button" className="btn-primary" onClick={onJoin}>
              Rejoindre la campagne
            </button>
          </div>

          <div className={styles.footerCol}>
            <h2 className={styles.footerHeading}>Navigation</h2>
            <ul className={styles.footerList}>
              {MAIN_NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <a href={item.href} className={styles.footerLink}>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.footerCol}>
            <h2 className={styles.footerHeading}>Contact</h2>
            <ul className={styles.footerList}>
              <li className={styles.footerContact}>
                <MessageCircle size={15} aria-hidden="true" />
                <a
                  href={CAMPAIGN_CONTACTS.whatsapp}
                  className={styles.footerLink}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  {CAMPAIGN_CONTACTS.whatsappLabel}
                </a>
              </li>
              <li className={styles.footerContact}>
                <MapPin size={15} aria-hidden="true" />
                <span>{CAMPAIGN_CONTACTS.campus}</span>
              </li>
              <li>
                <button type="button" className={styles.footerTextButton} onClick={onOpenProgram}>
                  Programme de campagne
                </button>
              </li>
            </ul>
          </div>

          <div className={styles.footerCol}>
            <h2 className={styles.footerHeading}>Réseaux</h2>
            <ul className={styles.footerSocials}>
              <li>
                <a
                  href={CAMPAIGN_CONTACTS.instagram}
                  className={styles.footerSocialLink}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  <Instagram size={16} aria-hidden="true" />
                  Instagram
                </a>
              </li>
              <li>
                <a
                  href={CAMPAIGN_CONTACTS.tiktok}
                  className={styles.footerSocialLink}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  <Music2 size={16} aria-hidden="true" />
                  TikTok
                </a>
              </li>
              <li>
                <a
                  href={CAMPAIGN_CONTACTS.linkedin}
                  className={styles.footerSocialLink}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  <Linkedin size={16} aria-hidden="true" />
                  LinkedIn
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className={styles.footerBottom}>
          <p>© 2027 IMPACT</p>
          <p className={styles.footerLegal}>Mentions légales · Confidentialité</p>
          <button
            type="button"
            className={styles.footerTopBtn}
            aria-label="Retour en haut de page"
            onClick={() =>
              window.scrollTo({
                top: 0,
                behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
                  ? 'auto'
                  : 'smooth'
              })
            }
          >
            <ArrowUp size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
};
