import { useCallback, useEffect, useState } from 'react';
import { Preloader } from './breakpoint/components/Preloader';
import { Experience } from './breakpoint/Experience';

export const INTRO_SESSION_KEY = 'impact-intro-complete';

export function App() {
  const [heroStarted, setHeroStarted] = useState(
    () => sessionStorage.getItem(INTRO_SESSION_KEY) === 'true',
  );
  const [introDone, setIntroDone] = useState(
    () => sessionStorage.getItem(INTRO_SESSION_KEY) === 'true',
  );

  useEffect(() => {
    document.title = 'IMPACT — Ensemble, écrivons une nouvelle page · BDE Supdeco 2026-2027';
  }, []);

  const handleTransitionStart = useCallback(() => {
    sessionStorage.setItem(INTRO_SESSION_KEY, 'true');
    setHeroStarted(true);
  }, []);
  const handlePreloaderDone = useCallback(() => setIntroDone(true), []);

  return (
    <>
      {!introDone && (
        <Preloader
          onTransitionStart={handleTransitionStart}
          onDone={handlePreloaderDone}
        />
      )}
      <Experience started={heroStarted} />
    </>
  );
}

export default App;
