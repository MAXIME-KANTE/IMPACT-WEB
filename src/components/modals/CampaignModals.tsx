import React from 'react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { Modal } from '../shared/Modal';
import { CAMPAIGN_CONTACTS } from '../../data/navigation';
import { CANDIDATE, PROGRAM, type NewsItem, type TeamMember } from '../../data/campaign';
import styles from './modals.module.css';

export type ActiveModalState =
  | { type: 'team'; member: TeamMember }
  | { type: 'speech' }
  | { type: 'program' }
  | { type: 'join' }
  | { type: 'article'; article: NewsItem }
  | null;

interface CampaignModalsProps {
  modal: ActiveModalState;
  onClose: () => void;
}

const WhatsappCta: React.FC<{ label: string }> = ({ label }) => (
  <a
    href={CAMPAIGN_CONTACTS.whatsapp}
    className={`btn-primary ${styles.modalCta}`}
    target="_blank"
    rel="noreferrer noopener"
  >
    {label}
    <MessageCircle size={15} aria-hidden="true" />
  </a>
);

export const CampaignModals: React.FC<CampaignModalsProps> = ({ modal, onClose }) => {
  return (
    <>
      <Modal
        open={modal?.type === 'team'}
        onClose={onClose}
        eyebrow={modal?.type === 'team' ? modal.member.role : undefined}
        title={modal?.type === 'team' ? modal.member.name : ''}
      >
        {modal?.type === 'team' && (
          <div className={styles.profile}>
            {modal.member.image ? (
              <img
                src={modal.member.image}
                alt={modal.member.name}
                className={styles.profileImg}
              />
            ) : (
              <span className={styles.profileInitials} aria-hidden="true">
                {modal.member.initials}
              </span>
            )}
            <div>
              <p className={styles.profileProgram}>{modal.member.program}</p>
              <p>{modal.member.bio}</p>
              <WhatsappCta label="Contacter sur WhatsApp" />
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={modal?.type === 'speech'}
        onClose={onClose}
        eyebrow="Discours de campagne"
        title={CANDIDATE.name}
      >
        <div className={styles.articleBody}>
          <p className={styles.articleLead}>{CANDIDATE.declaration}</p>
          <p>
            « Une voix, une vision, un engagement. » Cette campagne ne part pas d’un programme
            décidé en petit comité, mais d’une méthode : écouter d’abord, proposer ensuite, rendre
            compte toujours.
          </p>
          <p>
            Économie et emploi, éducation et jeunesse, santé et cohésion : trois engagements
            concrets, chiffrés et suivis publiquement. Nous ne promettons pas tout. Nous nous
            engageons sur ce que nous pouvons tenir, et nous publions chaque résultat.
          </p>
          <p>
            Le 15 des événements de campagne, 100 % de transparence financière et 20 partenaires
            mobilisés ne sont pas des slogans : ce sont des objectifs mesurables, que vous pourrez
            contrôler à tout moment.
          </p>
          <WhatsappCta label="Soutenir la campagne" />
        </div>
      </Modal>

      <Modal
        open={modal?.type === 'program'}
        onClose={onClose}
        eyebrow="Programme"
        title="Des engagements concrets pour chaque citoyen."
      >
        <ul className={styles.programList}>
          {PROGRAM.map((item) => (
            <li key={item.id} className={styles.programRow}>
              <h3>{item.title}</h3>
              <p>{item.summary}</p>
            </li>
          ))}
        </ul>
        <WhatsappCta label="Soutenir une mesure" />
      </Modal>

      <Modal
        open={modal?.type === 'join'}
        onClose={onClose}
        eyebrow="Mobilisation"
        title="Rejoindre l’équipe IMPACT"
      >
        <div className={styles.articleBody}>
          <p className={styles.articleLead}>
            Deux postes sont ouverts au bureau : porte-parole et responsable du programme.
          </p>
          <p>
            Ambassadeur de promo, bénévole terrain, photographe, rédacteur : la campagne a besoin
            de toutes les énergies. Dites-nous ce que vous savez faire, nous vous confions un
            mandat clair.
          </p>
          <p className={styles.joinNote}>
            <ArrowRight size={14} aria-hidden="true" />
            Rejoignez le groupe WhatsApp officiel : le calendrier et les briefings y sont publiés.
          </p>
          <WhatsappCta label="Rejoindre le groupe" />
        </div>
      </Modal>

      <Modal
        open={modal?.type === 'article'}
        onClose={onClose}
        eyebrow={modal?.type === 'article' ? `${modal.article.category} · ${modal.article.date}` : ''}
        title={modal?.type === 'article' ? modal.article.title : ''}
      >
        {modal?.type === 'article' && (
          <div className={styles.articleBody}>
            <img
              src={modal.article.image}
              alt={modal.article.imageAlt}
              className={styles.articleImg}
            />
            <p className={styles.articleLead}>{modal.article.excerpt}</p>
            {modal.article.fullText.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <WhatsappCta label="Suivre la campagne" />
          </div>
        )}
      </Modal>
    </>
  );
};
