import { useCallback, useEffect, useRef, useState } from 'react';
import { Preloader } from './breakpoint/components/Preloader';
import { MemberProfilePage } from './breakpoint/components/MemberProfilePage';
import { Experience } from './breakpoint/Experience';
import { BOARD_MEMBERS } from './breakpoint/data';

export function App() {
  const getProfileId = () => {
    const match = window.location.pathname.match(/^\/bureau\/([^/]+)\/?$/);
    return match ? decodeURIComponent(match[1]) : null;
  };
  const initialProfileId = getProfileId();
  const [profileId, setProfileId] = useState(initialProfileId);
  const homeScrollPosition = useRef<number | null>(null);
  const restoreHomePosition = useRef(false);

  /* L'animation d'introduction est rejouée à chaque visite, sans exception :
     aucun marqueur de session ne court-circuite le préchargeur. */
  const [heroStarted, setHeroStarted] = useState(Boolean(initialProfileId));
  const [introDone, setIntroDone] = useState(Boolean(initialProfileId));

  useEffect(() => {
    const member = BOARD_MEMBERS.find((item) => item.id === profileId);
    document.title = member
      ? `${member.name} — Équipe IMPACT · BDE Supdeco 2026-2027`
      : 'IMPACT — Ensemble, écrivons une nouvelle page · BDE Supdeco 2026-2027';
  }, [profileId]);

  useEffect(() => {
    const onPopState = () => {
      const nextProfileId = getProfileId();
      setProfileId(nextProfileId);
      if (nextProfileId) window.scrollTo(0, 0);
      else restoreHomePosition.current = true;
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (profileId || !restoreHomePosition.current) return;
    restoreHomePosition.current = false;

    let secondFrame = 0;
    const firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => {
        const savedPosition = homeScrollPosition.current;
        if (savedPosition !== null) {
          window.scrollTo(0, savedPosition);
          homeScrollPosition.current = null;
          return;
        }

        document.getElementById('poles')?.scrollIntoView({
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        });
      });
    });

    return () => {
      window.cancelAnimationFrame(firstFrame);
      if (secondFrame) window.cancelAnimationFrame(secondFrame);
    };
  }, [profileId]);

  const handleTransitionStart = useCallback(() => setHeroStarted(true), []);
  const handlePreloaderDone = useCallback(() => setIntroDone(true), []);
  const navigateToMember = useCallback((memberId: string) => {
    if (!profileId) homeScrollPosition.current = window.scrollY;
    window.history.pushState(null, '', `/bureau/${encodeURIComponent(memberId)}`);
    setHeroStarted(true);
    setIntroDone(true);
    setProfileId(memberId);
    window.scrollTo(0, 0);
  }, [profileId]);
  const navigateBackToBureau = useCallback(() => {
    window.history.pushState(null, '', '/#poles');
    restoreHomePosition.current = true;
    setProfileId(null);
  }, []);

  return (
    profileId ? (
      <MemberProfilePage
        memberId={profileId}
        onBack={navigateBackToBureau}
        onNavigateToMember={navigateToMember}
      />
    ) : (
      <>
        {!introDone && (
          <Preloader
            onTransitionStart={handleTransitionStart}
            onDone={handlePreloaderDone}
          />
        )}
        <Experience started={heroStarted} onOpenMemberProfile={navigateToMember} />
      </>
    )
  );
}

export default App;
