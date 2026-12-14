import { useEffect, useState } from 'react';
import logo from '../../assets/images/impact-logo.webp';
import { CAMPAIGN } from '../data';
import { scrollToId } from '../lib/motion';
import { sound } from '../audio/sound';

/* Couper / remettre le son à tout moment. */
function SoundToggle() {
  const [on, setOn] = useState(sound.enabled);
  useEffect(() => sound.subscribe(setOn), []);
  if (!sound.available) return null;
  return (
    <button
      type="button"
      className="bp-sound-btn"
      aria-pressed={on}
      aria-label={on ? 'Couper le son' : 'Activer le son'}
      onClick={() => sound.toggle()}
    >
      <span className="bp-sound-bars" aria-hidden="true">
        <i /><i /><i /><i />
      </span>
      <span className="bp-sound-label">{on ? 'Son' : 'Muet'}</span>
    </button>
  );
}

const LINKS = [
  { id: 'manifeste', label: 'Manifeste' },
  { id: 'equipe', label: 'Équipe' },
  { id: 'poles', label: 'Bureau' },
  { id: 'bilan', label: 'Bilan' },
  { id: 'faq', label: 'FAQ' },
  { id: 'galerie', label: 'Galerie' },
  { id: 'programme', label: 'Programme' },
];

export function Header() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const go = (id: string) => {
    setOpen(false);
    scrollToId(id);
  };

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
                  go(link.id);
                }}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="bp-header-actions">
        <SoundToggle />
        <button type="button" className="bp-btn bp-btn--accent" onClick={() => go('faq')}>
          <span>
            <span className="bp-hide-sm">Comment </span>voter
          </span>
        </button>
        <button
          type="button"
          className="bp-menu-btn"
          aria-expanded={open}
          aria-controls="bp-mobile-nav"
          aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
          onClick={() => setOpen((value) => !value)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>

      {open && (
        <div className="bp-mobile-nav" id="bp-mobile-nav">
          <ul>
            {LINKS.map((link) => (
              <li key={link.id}>
                <a
                  href={`#${link.id}`}
                  onClick={(event) => {
                    event.preventDefault();
                    go(link.id);
                  }}
                >
                  {link.label}
                </a>
              </li>
            ))}
            <li>
              <a
                href="#programme"
                onClick={(event) => {
                  event.preventDefault();
                  go('programme');
                }}
              >
                Voir le programme
              </a>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
