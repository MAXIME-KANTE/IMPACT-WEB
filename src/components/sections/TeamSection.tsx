import React from 'react';
import { ArrowRight, Mail, User } from 'lucide-react';
import type { TeamMember } from '../../data/campaign';
import { CAMPAIGN_CONTACTS } from '../../data/navigation';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import styles from './sections.module.css';

interface TeamSectionProps {
  members: TeamMember[];
  onSelectMember: (member: TeamMember) => void;
}

export const TeamSection: React.FC<TeamSectionProps> = ({ members, onSelectMember }) => {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>();

  return (
    <section id="bureau" className="section" aria-labelledby="bureau-title">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">Le bureau</span>
          <h2 id="bureau-title" className="section-title">
            Une équipe engagée au service de chacun.
          </h2>
          <p className="section-lede">
            Des étudiants comme vous, identifiables et joignables. Chaque membre du bureau publie
            son rôle, sa filière et sa feuille de route.
          </p>
        </div>

        <div ref={ref} className={`${styles.teamGrid} ${isVisible ? 'is-visible' : ''} reveal`}>
          {members.map((member) => (
            <article key={member.id} className={styles.memberCard}>
              <div className={styles.memberMedia}>
                {member.image ? (
                  <img
                    src={member.image}
                    alt={`${member.name}, ${member.role}`}
                    className={styles.memberImg}
                    loading="lazy"
                  />
                ) : (
                  <span className={styles.memberPlaceholder} aria-hidden="true">
                    {member.initials}
                  </span>
                )}

                {member.vacant && <span className={styles.vacantBadge}>Recrutement ouvert</span>}

                <div className={styles.memberOverlay}>
                  <button
                    type="button"
                    className={styles.memberAction}
                    onClick={() => onSelectMember(member)}
                  >
                    <User size={14} aria-hidden="true" />
                    Profil
                  </button>
                  <a
                    href={CAMPAIGN_CONTACTS.whatsapp}
                    className={styles.memberAction}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    <Mail size={14} aria-hidden="true" />
                    Contact
                  </a>
                </div>
              </div>

              <div className={styles.memberBody}>
                <h3 className={styles.memberName}>{member.name}</h3>
                <p className={styles.memberRole}>{member.role}</p>
                <p className={styles.memberProgram}>{member.program}</p>
              </div>
            </article>
          ))}
        </div>

        <div className={styles.teamFooter}>
          <button
            type="button"
            className="btn-primary"
            onClick={() => onSelectMember(members.find((member) => member.vacant) ?? members[0])}
          >
            Candidater à un poste
            <ArrowRight size={15} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
};
