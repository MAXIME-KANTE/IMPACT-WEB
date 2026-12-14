import { useEffect, useState } from 'react';
import logo from '../../assets/images/impact-bde-logo.webp';
import { CAMPAIGN } from '../data';
import { scrollToId } from '../lib/motion';
import { PullTabMenu } from './PullTabMenu';

const LINKS = [
  { id: 'manifeste', label: 'Manifeste' },
  { id: 'poles', label: 'Bureau' },
  { id: 'bilan', label: 'Bilan' },
  { id: 'faq', label: 'FAQ' },
  { id: 'galerie', label: 'Galerie' },
  { id: 'programme', label: 'Programme' },
];

export function Header() {
  const [footerVisible, setFooterVisible] = useState(false);

  useEffect(() => {
    const footer = document.getElementById('footer');
    if (!footer) return;

    let previousVisibility: boolean | undefined;
    const updateFooterVisibility = () => {
      const bounds = footer.getBoundingClientRect();
      const isVisible = bounds.top < window.innerHeight && bounds.bottom > 0;
      if (isVisible !== previousVisibility) {
        previousVisibility = isVisible;
        setFooterVisible(isVisible);
      }
    };

    updateFooterVisibility();
    window.addEventListener('scroll', updateFooterVisibility, { passive: true });
    window.addEventListener('resize', updateFooterVisibility);
    return () => {
      window.removeEventListener('scroll', updateFooterVisibility);
      window.removeEventListener('resize', updateFooterVisibility);
    };
  }, []);

  return (
    <header className="bp-header">
      <a
        href="#top"
        className="bp-brand"
        onClick={(event) => {
          event.preventDefault();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        aria-label={`${CAMPAIGN.name} — Accueil`}
      >
        <img className="bp-brand-logo" src={logo} alt="" />
        <span className="bp-brand-name">{CAMPAIGN.name}</span>
      </a>

      <nav className="bp-nav" aria-label="Navigation principale">
        <ul>
          {LINKS.map((link) => (
            <li key={link.id}>
              <a
                href={`#${link.id}`}
                onClick={(event) => {
                  event.preventDefault();
                  scrollToId(link.id);
                }}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="bp-header-actions">
        <button type="button" className="bp-btn bp-btn--accent" onClick={() => scrollToId('programme')}>
          Voter
        </button>
      </div>
      {!footerVisible && <PullTabMenu location="header" />}
    </header>
  );
}
