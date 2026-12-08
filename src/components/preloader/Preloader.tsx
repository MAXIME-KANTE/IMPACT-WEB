import React, { useEffect, useState } from 'react';
import { usePrefersReducedMotion } from '../../hooks/useScrollReveal';
import logoImg from '../../assets/images/impact-logo.webp';
import styles from './preloader.module.css';

interface PreloaderProps {
  onDone: () => void;
}

export const Preloader: React.FC<PreloaderProps> = ({ onDone }) => {
  const reducedMotion = usePrefersReducedMotion();
  const [hidden, setHidden] = useState(false);
  const totalMs = reducedMotion ? 800 : 4500;
  const unlockMs = reducedMotion ? 400 : 3500;

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const unlockTimer = window.setTimeout(() => {
      document.body.style.overflow = previousOverflow;
    }, unlockMs);

    const hideTimer = window.setTimeout(() => {
      setHidden(true);
      onDone();
    }, totalMs);

    return () => {
      window.clearTimeout(unlockTimer);
      window.clearTimeout(hideTimer);
      document.body.style.overflow = previousOverflow;
    };
  }, [onDone, totalMs, unlockMs]);

  if (hidden) return null;

  return (
    <div
      className={`${styles.overlay} ${reducedMotion ? styles.overlayReduced : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Chargement du site de campagne IMPACT"
    >
      <div className={styles.lockup}>
        <img
          className={styles.seal}
          src={logoImg}
          alt=""
          width={96}
          height={96}
          aria-hidden="true"
        />
        <div className={styles.wordBlock}>
          <span className={styles.word}>IMPACT</span>
          <span className={styles.cycle}>BDE Supdeco 2026-2027</span>
        </div>
      </div>
    </div>
  );
};
