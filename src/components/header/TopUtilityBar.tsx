import React from 'react';
import { Instagram, Linkedin, MapPin, MessageCircle, Music2 } from 'lucide-react';
import { CAMPAIGN_CONTACTS } from '../../data/navigation';
import styles from './header.module.css';

interface TopUtilityBarProps {
  onJoinTeam: () => void;
}

export const TopUtilityBar: React.FC<TopUtilityBarProps> = ({ onJoinTeam }) => {
  return (
    <div className={styles.utilityBar}>
      <div className={`container ${styles.utilityInner}`}>
        <div className={styles.utilityContacts}>
          <a
            href={CAMPAIGN_CONTACTS.whatsapp}
            className={styles.utilityLink}
            target="_blank"
            rel="noreferrer noopener"
          >
            <MessageCircle size={13} aria-hidden="true" className={styles.utilityIcon} />
            <span>WhatsApp officiel</span>
          </a>
          <span className={styles.utilityAddress}>
            <MapPin size={13} aria-hidden="true" className={styles.utilityIcon} />
            <span>{CAMPAIGN_CONTACTS.campus}</span>
          </span>
        </div>

        <div className={styles.utilityActions}>
          <button type="button" className={styles.utilityQuickAction} onClick={onJoinTeam}>
            Rejoindre la team
          </button>
          <div className={styles.utilitySocials} aria-label="Réseaux sociaux de la campagne">
            <a
              href={CAMPAIGN_CONTACTS.instagram}
              className={styles.socialIcon}
              aria-label="IMPACT sur Instagram"
              target="_blank"
              rel="noreferrer noopener"
            >
              <Instagram size={14} aria-hidden="true" />
            </a>
            <a
              href={CAMPAIGN_CONTACTS.tiktok}
              className={styles.socialIcon}
              aria-label="IMPACT sur TikTok"
              target="_blank"
              rel="noreferrer noopener"
            >
              <Music2 size={14} aria-hidden="true" />
            </a>
            <a
              href={CAMPAIGN_CONTACTS.linkedin}
              className={styles.socialIcon}
              aria-label="IMPACT sur LinkedIn"
              target="_blank"
              rel="noreferrer noopener"
            >
              <Linkedin size={14} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
