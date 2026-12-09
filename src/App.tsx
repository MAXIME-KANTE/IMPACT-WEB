import React, { startTransition, useCallback, useEffect, useState } from 'react';
import { Preloader } from './components/preloader/Preloader';
import { SiteHeader } from './components/header/SiteHeader';
import { CampaignPages } from './components/CampaignPages';
import { SiteFooter } from './components/sections/SiteFooter';
import { BackToTop } from './components/sections/BackToTop';
import { CampaignModals, type ActiveModalState } from './components/modals/CampaignModals';
import { MAIN_NAV_ITEMS, legacyPath } from './data/navigation';

const ViewTransition = (React as unknown as { ViewTransition?: React.ElementType }).ViewTransition;
const paths = new Set(MAIN_NAV_ITEMS.map((item) => item.href));

function currentPath() {
  const legacy = legacyPath(window.location.hash);
  return legacy || window.location.pathname.replace(/\/$/, '') || '/';
}

export function App() {
  const [modal, setModal] = useState<ActiveModalState>(null);
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [path, setPath] = useState(currentPath);
  const handlePreloaderDone = useCallback(() => setPreloaderDone(true), []);

  useEffect(() => {
    const legacy = legacyPath(window.location.hash);
    if (legacy) window.history.replaceState(null, '', legacy);
    const onPopState = () => {
      startTransition(() => setPath(currentPath()));
      window.scrollTo({ top: 0, behavior: 'instant' });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const label = MAIN_NAV_ITEMS.find((item) => item.href === path)?.label || 'Page introuvable';
    document.title = `${label} | IMPACT · BDE Supdeco`;
  }, [path]);

  const navigate = (nextPath: string) => {
    if (nextPath === path) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    window.history.pushState(null, '', nextPath);
    setModal(null);
    startTransition(() => setPath(nextPath));
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleNavigation = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = (event.target as Element).closest('a');
    if (!link || link.target || link.hasAttribute('download') || link.origin !== window.location.origin || link.hash || link.search) return;
    if (!paths.has(link.pathname)) return;
    event.preventDefault();
    navigate(link.pathname);
  };

  const page = <CampaignPages path={path} started={preloaderDone} openModal={setModal} />;

  return (
    <div onClick={handleNavigation}>
      {!preloaderDone && <Preloader onDone={handlePreloaderDone} />}
      <a href="#main-content" className="skip-link">Aller au contenu principal</a>
      <SiteHeader currentPath={path} />
      <main id="main-content" tabIndex={-1}>
        {ViewTransition ? <ViewTransition key={path} name="campaign-page" share="page-fade" enter="page-fade" exit="page-fade" default="none">{page}</ViewTransition> : page}
      </main>
      <SiteFooter onJoin={() => setModal({ type: 'join' })} />
      <BackToTop />
      <CampaignModals modal={modal} onClose={() => setModal(null)} />
    </div>
  );
}

export default App;
