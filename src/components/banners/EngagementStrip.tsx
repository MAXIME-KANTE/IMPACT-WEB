import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { AMBASSADOR } from '../../data/campaign';
import styles from './banners.module.css';

interface EngagementStripProps {
  onJoin: () => void;
}

export const EngagementStrip: React.FC<EngagementStripProps> = ({ onJoin }) => {
  const [value, setValue] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  return (
    <section className={styles.strip} aria-label="Rester informé de la campagne">
      <div className={`container ${styles.stripGrid}`}>
        <div className={styles.newsletter}>
          <h2 className={styles.stripTitle}>Restez informé de la campagne</h2>
          <p className={styles.stripText}>
            Un message par semaine : les rendez-vous, les propositions et les décisions. Pas de
            spam, et vous pouvez vous retirer à tout moment.
          </p>

          {subscribed ? (
            <p className={styles.success} role="status">
              <Check size={16} aria-hidden="true" />
              Merci ! Vous serez prévenu des prochains rendez-vous.
            </p>
          ) : (
            <form
              className={styles.newsletterForm}
              onSubmit={(event) => {
                event.preventDefault();
                if (value.trim().length > 2) setSubscribed(true);
              }}
            >
              <label className="visually-hidden" htmlFor="newsletter-contact">
                Adresse e-mail ou numéro WhatsApp
              </label>
              <input
                id="newsletter-contact"
                className={styles.input}
                type="text"
                placeholder="E-mail ou numéro WhatsApp"
                value={value}
                onChange={(event) => setValue(event.target.value)}
                required
              />
              <button type="submit" className="btn-primary">
                S’inscrire
              </button>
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
