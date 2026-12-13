import { useCallback, useEffect, useState } from 'react';
import { Preloader } from './breakpoint/components/Preloader';
import { Experience } from './breakpoint/Experience';

const INTRO_KEY = 'impact-intro-complete';

function readIntroSeen(): boolean {
  try {
    return window.sessionStorage.getItem(INTRO_KEY) === 'true';
  } catch {
    return false;
  }
}

function markIntroSeen(): void {
  try {
    window.sessionStorage.setItem(INTRO_KEY, 'true');
  } catch {
    /* Stockage indisponible (navigation privée stricte) : l'intro se rejouera. */
  }
}

export function App() {
  /* V2 : l'intro se joue une fois par session d'onglet. Un étudiant qui
     revient vérifier une info (date, programme) arrive directement au site. */
  const [seenIntro] = useState(readIntroSeen);
  const [heroStarted, setHeroStarted] = useState(seenIntro);
  const [introDone, setIntroDone] = useState(seenIntro);

  useEffect(() => {
    document.title = 'IMPACT — Ensemble, écrivons une nouvelle page · BDE Supdeco 2026-2027';
  }, []);

  const handleTransitionStart = useCallback(() => setHeroStarted(true), []);
  const handlePreloaderDone = useCallback(() => {
    markIntroSeen();
    setIntroDone(true);
  }, []);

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
