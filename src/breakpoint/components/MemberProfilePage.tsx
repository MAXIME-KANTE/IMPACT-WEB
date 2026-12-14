import { useLayoutEffect, useRef } from 'react';
import logo from '../../assets/images/impact-bde-logo.webp';
import { BOARD_MEMBERS, CAMPAIGN } from '../data';
import { MEMBER_PROFILES } from '../memberProfiles';
import { gsap, prefersReducedMotion } from '../lib/motion';

interface MemberProfilePageProps {
  memberId: string;
  onBack: () => void;
  onNavigateToMember: (memberId: string) => void;
}

export function MemberProfilePage({
  memberId,
  onBack,
  onNavigateToMember,
}: MemberProfilePageProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const member = BOARD_MEMBERS.find((item) => item.id === memberId);
  const profile = MEMBER_PROFILES[memberId];

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || !member || !profile || prefersReducedMotion()) return;

    const context = gsap.context(() => {
      gsap.fromTo(
        root.querySelectorAll('.bp-profile-enter'),
        { opacity: 0, y: 26 },
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'all',
        },
      );

      root.querySelectorAll<HTMLElement>('.bp-profile-reveal').forEach((element) => {
        gsap.fromTo(
          element,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: element,
              start: 'top 88%',
              once: true,
            },
          },
        );
      });
    }, root);

    return () => context.revert();
  }, [member, profile]);

  if (!member || !profile || !member.image) {
    return (
      <div className="bp bp-profile-page" ref={rootRef}>
        <header className="bp-profile-header">
          <a className="bp-profile-brand" href="/" onClick={(event) => {
            event.preventDefault();
            onBack();
          }}>
            <img src={logo} alt="" />
            <span>{CAMPAIGN.name}</span>
          </a>
        </header>
        <main className="bp-profile-not-found">
          <p className="bp-kicker">Fiche indisponible</p>
          <h1 className="bp-h2">Ce profil n’existe pas.</h1>
          <button type="button" className="bp-btn bp-btn--accent" onClick={onBack}>
            Retour au bureau
          </button>
        </main>
      </div>
    );
  }

  const memberIndex = BOARD_MEMBERS.findIndex((item) => item.id === member.id);
  const previousMember = BOARD_MEMBERS[memberIndex - 1];
  const nextMember = BOARD_MEMBERS[memberIndex + 1];

  return (
    <div className="bp bp-profile-page" ref={rootRef}>
      <header className="bp-profile-header">
        <a
          className="bp-profile-brand"
          href="/#poles"
          onClick={(event) => {
            event.preventDefault();
            onBack();
          }}
          aria-label={`${CAMPAIGN.name} — retourner au bureau`}
        >
          <img src={logo} alt="" />
          <span>{CAMPAIGN.name}</span>
        </a>
        <button type="button" className="bp-profile-back" onClick={onBack}>
          <span aria-hidden="true">←</span> Retour au bureau
        </button>
      </header>

      <main className="bp-profile-main">
        <section className="bp-profile-hero">
          <div className="bp-profile-copy">
            <p className="bp-kicker bp-profile-enter">{profile.eyebrow}</p>
            {profile.alias && <p className="bp-profile-alias bp-profile-enter">{profile.alias}</p>}
            <h1 className="bp-profile-name bp-profile-enter">{member.name}</h1>
            <p className="bp-profile-role bp-profile-enter">{member.role}</p>
            <div className="bp-profile-tags bp-profile-enter" aria-label="Domaines et engagements">
              {profile.tags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
          </div>

          <figure className="bp-profile-portrait bp-profile-enter">
            <img src={member.image} alt={`Portrait de ${member.name}`} fetchPriority="high" />
            <figcaption>
              <span>{String(memberIndex + 1).padStart(2, '0')}</span>
              <span>Équipe IMPACT</span>
            </figcaption>
          </figure>
        </section>

        <section className="bp-profile-section bp-profile-reveal">
          <p className="bp-kicker">Le parcours</p>
          <h2 className="bp-profile-section-title">Présentation</h2>
          <div className="bp-profile-presentation">
            {profile.presentation.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </section>

        <section className="bp-profile-section bp-profile-reveal">
          <p className="bp-kicker">Engagement & expertise</p>
          <h2 className="bp-profile-section-title">{profile.contributionsTitle}</h2>
          <ol className="bp-profile-contributions">
            {profile.contributions.map((contribution, index) => (
              <li key={contribution.area}>
                <span className="bp-profile-contribution-index">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3>{contribution.area}</h3>
                  <p>{contribution.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {profile.highlight && (
          <aside className="bp-profile-highlight bp-profile-reveal">
            <img src={profile.highlight.image} alt={profile.highlight.imageAlt} loading="lazy" />
            <div>
              <p className="bp-kicker">Engagement associé</p>
              <h2>{profile.highlight.title}</h2>
              <p>{profile.highlight.description}</p>
            </div>
          </aside>
        )}

        <nav className="bp-profile-pagination bp-profile-reveal" aria-label="Autres profils">
          {previousMember ? (
            <button type="button" onClick={() => onNavigateToMember(previousMember.id)}>
              <span>← Profil précédent</span>
              <strong>{previousMember.name}</strong>
            </button>
          ) : <span />}
          {nextMember ? (
            <button type="button" onClick={() => onNavigateToMember(nextMember.id)}>
              <span>Profil suivant →</span>
              <strong>{nextMember.name}</strong>
            </button>
          ) : <span />}
        </nav>
      </main>
    </div>
  );
}
