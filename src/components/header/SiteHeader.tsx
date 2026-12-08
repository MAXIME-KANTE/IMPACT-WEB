import React from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';
import { CAMPAIGN_CONTACTS, MAIN_NAV_ITEMS } from '../../data/navigation';
import { ImpactLogo } from '../shared/ImpactLogo';
import { useHeaderLogic } from './useHeaderLogic';
import styles from './header.module.css';

interface SiteHeaderProps {
  onOpenProgram: () => void;
}

export const SiteHeader: React.FC<SiteHeaderProps> = ({ onOpenProgram }) => {
  const { navRef, isScrolled, mobileOpen, setMobileOpen, handleLinkClick } = useHeaderLogic();

  return (
    <header
      ref={navRef}
      className={`${styles.siteHeader} ${isScrolled ? styles.siteHeaderScrolled : ''} ${
        mobileOpen ? styles.siteHeaderOpen : ''
      }`}
    >
      <div className={`container ${styles.headerInner}`}>
        <ImpactLogo onClick={() => setMobileOpen(false)} />

        <nav className={styles.desktopNav} aria-label="Navigation principale">
          <ul className={styles.navList}>
            {MAIN_NAV_ITEMS.map((item) => (
              <li key={item.id} className={styles.navItem}>
                <a
                  href={item.href}
                  className={styles.navLink}
                  onClick={(event) => {
                    event.preventDefault();
                    handleLinkClick(item.href);
                  }}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.headerActions}>
          <button type="button" className={`btn-primary ${styles.headerCta}`} onClick={onOpenProgram}>
            Voir le programme
          </button>

          <button
            type="button"
            className={styles.burgerBtn}
            aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className={styles.mobileBackdrop}
          onClick={(event) => {
            if (event.target === event.currentTarget) setMobileOpen(false);
          }}
        >
          <div className={styles.mobileDrawer} role="dialog" aria-modal="true" aria-label="Menu mobile">
            <div className={styles.mobileDrawerTop}>
              <ImpactLogo onClick={() => setMobileOpen(false)} />
              <button
                type="button"
                className={styles.mobileClose}
                aria-label="Fermer le menu"
                onClick={() => setMobileOpen(false)}
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            <ul className={styles.mobileNavList}>
              {MAIN_NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href}
                    className={styles.mobileNavLink}
                    onClick={(event) => {
                      event.preventDefault();
                      handleLinkClick(item.href);
                    }}
                  >
                    <span>{item.label}</span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>

            <div className={styles.mobileDrawerFooter}>
              <button
                type="button"
                className="btn-primary btn-block"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenProgram();
                }}
              >
                Voir le programme
              </button>
              <a
                href={CAMPAIGN_CONTACTS.whatsapp}
                className={styles.mobileWhatsapp}
                target="_blank"
                rel="noreferrer noopener"
              >
                Rejoindre le groupe WhatsApp
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
