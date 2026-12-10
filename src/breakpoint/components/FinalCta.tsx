import { useLayoutEffect, useRef } from 'react';
import { CAMPAIGN, MEDIA } from '../data';
import { DESKTOP, MOTION_OK, gsap, prefersReducedMotion, scrollToId } from '../lib/motion';

const FOOTER_COLUMNS = [
  {
    title: 'Campagne',
    links: ['Manifeste', 'Programme', 'Pôles', 'Calendrier'],
  },
  {
    title: 'Équipe',
    links: ['Le bureau', 'Postes ouverts', 'Nous rejoindre', 'Partenaires'],
  },
  {
    title: 'Ressources',
    links: ['Budget public', 'Comptes rendus', 'Presse', 'Contact'],
  },
];

export function FinalCta() {
  const rootRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add(`${DESKTOP} and ${MOTION_OK}`, () => {
        if (titleRef.current) {
          gsap.fromTo(
            titleRef.current,
            { filter: 'blur(18px)', opacity: 0.2 },
            {
              filter: 'blur(0px)',
              opacity: 1,
              duration: 1.2,
              ease: 'power2.out',
              scrollTrigger: { trigger: root, start: 'top 60%', once: true },
            },
          );
        }
      });
      mm.add('(max-width: 767px), (prefers-reduced-motion: reduce)', () => {
        if (titleRef.current) {
          gsap.from(titleRef.current, {
            opacity: 0,
            y: 26,
            duration: 0.9,
            ease: 'power2.out',
            scrollTrigger: { trigger: root, start: 'top 70%', once: true },
          });
        }
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <>
      <section className="bp-final" id="rejoindre" ref={rootRef}>
        <div className="bp-final-media">
          <img src={MEDIA.launch} alt="Étudiants du campus Supdeco réunis" loading="lazy" />
        </div>
        <div className="bp-final-inner">
          <p className="bp-kicker bp-kicker--light">09 — Le vote</p>
          <h2 className="bp-final-title" ref={titleRef}>
            Le campus
            <br />
            <span className="bp-outline bp-outline--light">est à vous</span>
          </h2>
          <div className="bp-final-actions">
            <button type="button" className="bp-btn bp-btn--paper" onClick={() => scrollToId('faq')}>
              Comment voter
            </button>
            <button type="button" className="bp-btn bp-btn--ghost" onClick={() => scrollToId('calendrier')}>
              Venir nous voir
            </button>
          </div>
        </div>
      </section>

      <footer className="bp-footer">
        <div className="bp-wrap">
          <div className="bp-footer-grid">
            <div className="bp-footer-brand">
              <strong>{CAMPAIGN.name}</strong>
              <p>
                {CAMPAIGN.slogan} Liste candidate au BDE Supdeco, {CAMPAIGN.cycle}.
              </p>
              <p style={{ color: 'var(--accent)' }}>{CAMPAIGN.date}</p>
            </div>

            {FOOTER_COLUMNS.map((column) => (
              <div className="bp-footer-col" key={column.title}>
                <h4>{column.title}</h4>
                <ul>
                  {column.links.map((link) => (
                    <li key={link}>
                      <a href="#top" onClick={(event) => event.preventDefault()}>
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div className="bp-footer-col">
              <h4>Réseaux</h4>
              <ul>
                <li>
                  <a href="https://instagram.com" target="_blank" rel="noreferrer">
                    Instagram
                  </a>
                </li>
                <li>
                  <a href="https://tiktok.com" target="_blank" rel="noreferrer">
                    TikTok
                  </a>
                </li>
                <li>
                  <a href="https://discord.com" target="_blank" rel="noreferrer">
                    Discord
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="bp-footer-bottom">
            <span>© 2026 {CAMPAIGN.name} · {CAMPAIGN.cycle}</span>
            <span>Site de campagne · contenu indicatif</span>
          </div>
        </div>
      </footer>
    </>
  );
}
