import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { AMBASSADOR } from '../../data/campaign';
import { submitForm } from './submitForm';
import styles from './banners.module.css';

interface EngagementStripProps {
  onJoin: () => void;
}

export const EngagementStrip: React.FC<EngagementStripProps> = ({ onJoin }) => {
  const [value, setValue] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setError('');
    setPending(true);
    try {
      await submitForm({ type: 'subscription', contact: value });
      setSubscribed(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible d’enregistrer votre inscription.');
    } finally {
      setPending(false);
    }
  }

  return (
    <section className={styles.strip} aria-label="Rester informé de la campagne">
      <div className={`container ${styles.stripGrid}`}>
        <div className={styles.newsletter}>
          <h2 className={styles.stripTitle}>Restez informé de la campagne</h2>
          <p className={styles.stripText}>
            Inscrivez-vous pour recevoir les actualités et les rendez-vous de la campagne.
          </p>
          {subscribed ? (
            <p className={styles.success} role="status">
              <Check size={16} aria-hidden="true" />
              Merci ! Votre inscription a bien été enregistrée.
            </p>
          ) : (
            <form className={styles.newsletterForm} onSubmit={handleSubmit}>
              <label className="visually-hidden" htmlFor="newsletter-contact">Adresse e-mail ou numéro WhatsApp</label>
              <input id="newsletter-contact" className={styles.input} type="text" placeholder="E-mail ou numéro WhatsApp" value={value} onChange={(event) => setValue(event.target.value)} maxLength={254} required aria-describedby={error ? 'newsletter-error' : undefined} />
              <button type="submit" className="btn-primary" disabled={pending}>{pending ? 'Envoi en cours…' : 'S’inscrire'}</button>
              {error && <p id="newsletter-error" className={styles.formError} role="alert">{error}</p>}
            </form>
          )}
        </div>
        <div className={styles.ambassadorCard}>
          <span className={styles.cardEyebrow}>{AMBASSADOR.eyebrow}</span>
          <h2 className={styles.cardTitle}>{AMBASSADOR.title}</h2>
          <p className={styles.cardText}>{AMBASSADOR.text}</p>
          <button type="button" className="btn-primary" onClick={onJoin}>
            {AMBASSADOR.action}
            <ArrowRight size={15} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
};
