import { useCallback, useEffect, useState } from 'react';
import { Preloader } from './breakpoint/components/Preloader';
import { Experience } from './breakpoint/Experience';

export function App() {
  const [started, setStarted] = useState(false);

  useEffect(() => {
    document.title = 'IMPACT — Ensemble, écrivons une nouvelle page · BDE Supdeco 2026-2027';
  }, []);

  const handlePreloaderDone = useCallback(() => setStarted(true), []);

  return (
    <>
      {!started && <Preloader onDone={handlePreloaderDone} />}
      <Experience started={started} />
    </>
  );
}

export default App;
