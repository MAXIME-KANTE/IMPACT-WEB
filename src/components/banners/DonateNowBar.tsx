import React, { useState } from 'react';
import { Check, Lightbulb } from 'lucide-react';
import { IDEA_BOARD } from '../../data/campaign';
import styles from './banners.module.css';

export const IdeaBoard: React.FC = () => {
  const [name, setName] = useState('');
  const [promo, setPromo] = useState('');
  const [idea, setIdea] = useState('');
  const [sent, setSent] = useState(false);

  return (
    <section id="idees" className={styles.ideas} aria-labelledby="ideas-title">
      <div className={`container ${styles.ideasGrid}`}>
        <div className={styles.ideasIntro}>
          <span className="eyebrow">Boîte à idées</span>
          <h2 id="ideas-title" className={styles.ideasTitle}>
            {IDEA_BOARD.title}
          </h2>
          <p className={styles.ideasText}>{IDEA_BOARD.lede}</p>
          <p className={styles.ideasNote}>
            <Lightbulb size={16} aria-hidden="true" />
            Toutes les propositions sont lues et publiées avec une réponse.
          </p>
        </div>

        {sent ? (
          <div className={styles.ideasSuccess} role="status">
            <Check size={22} aria-hidden="true" />
            <h3>Proposition envoyée</h3>
            <p>Merci {name.trim() || 'à vous'} — votre idée a bien été enregistrée.</p>
          </div>
        ) : (
          <form
            className={styles.ideaForm}
            onSubmit={(event) => {
              event.preventDefault();
              setSent(true);
            }}
          >
            <div className={styles.field}>
              <label htmlFor="idea-name">Votre nom</label>
              <input
                id="idea-name"
                className={styles.input}
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
            </div>
            <div className={styles.field}>
              <label htmlFor="idea-promo">Votre filière / promo</label>
              <input
                id="idea-promo"
                className={styles.input}
                placeholder="Ex. L2 Gestion des entreprises"
                value={promo}
                onChange={(event) => setPromo(event.target.value)}
                required
              />
            </div>
            <div className={styles.field}>
              <label htmlFor="idea-text">Votre proposition</label>
              <textarea
                id="idea-text"
                className={`${styles.input} ${styles.textarea}`}
                rows={4}
                value={idea}
                onChange={(event) => setIdea(event.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn-primary btn-block">
              Proposer
            </button>
          </form>
        )}
      </div>
    </section>
  );
};
