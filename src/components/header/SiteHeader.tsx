import React, { useEffect, useRef } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';
import { CAMPAIGN_CONTACTS, MAIN_NAV_ITEMS } from '../../data/navigation';
import { ImpactLogo } from '../shared/ImpactLogo';
import { useHeaderLogic } from './useHeaderLogic';
import styles from './header.module.css';

interface SiteHeaderProps { currentPath: string }

export const SiteHeader: React.FC<SiteHeaderProps> = ({ currentPath }) => {
  const { navRef, isScrolled, mobileOpen, setMobileOpen } = useHeaderLogic();
  const drawerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const links = MAIN_NAV_ITEMS.filter((item) => item.id !== 'participer');

  useEffect(() => {
    if (!mobileOpen) return;
    const drawer = drawerRef.current;
    const focusable = drawer?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
    focusable?.[0]?.focus();
    const trapFocus = (event: KeyboardEvent) => {
      if (event.key !== 'Tab' || !focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', trapFocus);
    return () => { document.removeEventListener('keydown', trapFocus); triggerRef.current?.focus(); };
  }, [mobileOpen]);

  return (
    <header ref={navRef} className={`${styles.siteHeader} ${isScrolled ? styles.siteHeaderScrolled : ''} ${mobileOpen ? styles.siteHeaderOpen : ''}`}>
      <div className={`container ${styles.headerInner}`}>
        <ImpactLogo onClick={() => setMobileOpen(false)} />
        <nav className={styles.desktopNav} aria-label="Navigation principale">
          <ul className={styles.navList}>
            {links.map((item) => <li key={item.id} className={styles.navItem}><a href={item.href} className={`${styles.navLink} ${currentPath === item.href ? styles.navLinkActive : ''}`} aria-current={currentPath === item.href ? 'page' : undefined}>{item.label}</a></li>)}
          </ul>
        </nav>
        <div className={styles.headerActions}>
          <a href="/participer" className={`btn-primary ${styles.headerCta}`}>Participer <ArrowRight size={15} aria-hidden="true" /></a>
          <button ref={triggerRef} type="button" className={styles.burgerBtn} aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={mobileOpen} aria-controls="mobile-nav-drawer" onClick={() => setMobileOpen((prev) => !prev)}>
            {mobileOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        </div>
      </div>
      {mobileOpen && <div id="mobile-nav-drawer" className={styles.mobileBackdrop} onClick={(event) => { if (event.target === event.currentTarget) setMobileOpen(false); }}>
        <div ref={drawerRef} className={styles.mobileDrawer} role="dialog" aria-modal="true" aria-label="Menu mobile">
          <div className={styles.mobileDrawerTop}><ImpactLogo onClick={() => setMobileOpen(false)} /><button type="button" className={styles.mobileClose} aria-label="Fermer le menu" onClick={() => setMobileOpen(false)}><X size={20} aria-hidden="true" /></button></div>
          <nav aria-label="Navigation mobile"><ul className={styles.mobileNavList}>{MAIN_NAV_ITEMS.map((item) => <li key={item.id}><a href={item.href} className={styles.mobileNavLink} aria-current={currentPath === item.href ? 'page' : undefined} onClick={() => setMobileOpen(false)}><span>{item.label}</span><ArrowRight size={16} aria-hidden="true" /></a></li>)}</ul></nav>
          <div className={styles.mobileDrawerFooter}><a href={CAMPAIGN_CONTACTS.whatsapp} className={styles.mobileWhatsapp} target="_blank" rel="noreferrer noopener">Rejoindre le groupe WhatsApp</a></div>
        </div>
      </div>}
    </header>
  );
};
