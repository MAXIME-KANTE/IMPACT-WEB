import { useCallback, useEffect, useState } from 'react';
import { Preloader } from './breakpoint/components/Preloader';
import { Experience } from './breakpoint/Experience';

export function App() {
  /* L'animation d'introduction est rejouée à chaque visite, sans exception :
     aucun marqueur de session ne court-circuite le préchargeur. */
  const [heroStarted, setHeroStarted] = useState(false);
  const [introDone, setIntroDone] = useState(false);

  useEffect(() => {
    document.title = 'IMPACT — Ensemble, écrivons une nouvelle page · BDE Supdeco 2026-2027';
  }, []);

  const handleTransitionStart = useCallback(() => setHeroStarted(true), []);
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
