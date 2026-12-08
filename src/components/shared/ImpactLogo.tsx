import React from 'react';
import logoImg from '../../assets/images/impact-logo.webp';
import styles from './shared.module.css';

interface ImpactLogoProps {
  inverted?: boolean;
  onClick?: () => void;
}

export const ImpactLogo: React.FC<ImpactLogoProps> = ({ inverted = false, onClick }) => {
  return (
    <a
      href="#hero"
      className={`${styles.logo} ${inverted ? styles.logoInverted : ''}`}
      onClick={onClick}
      aria-label="IMPACT — BDE Supdeco 2026-2027, retour en haut"
    >
      <img className={styles.logoImg} src={logoImg} alt="" width={44} height={44} aria-hidden="true" />
      <span className={styles.logoTextWrap}>
        <span className={styles.logoName}>IMPACT</span>
        <span className={styles.logoTag}>BDE Supdeco 2026-2027</span>
      </span>
    </a>
  );
};
