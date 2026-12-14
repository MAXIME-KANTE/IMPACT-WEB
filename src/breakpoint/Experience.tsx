import { useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Manifesto } from './components/Manifesto';
import { Partners } from './components/Partners';
import { Candidate } from './components/Candidate';
import { Poles } from './components/Poles';
import { Passes } from './components/Passes';
import { Faq } from './components/Faq';
import { SmsWall } from './components/SmsWall';
import { Calendar } from './components/Calendar';
import { Gallery } from './components/Gallery';
import { FinalCta } from './components/FinalCta';
import {
  DESKTOP,
  ScrollTrigger,
  createSmoothScroll,
  prefersReducedMotion,
  refreshAfterImages,
} from './lib/motion';
import { useMediaQuery } from './lib/useMediaQuery';

interface ExperienceProps {
  started: boolean;
  onOpenMemberProfile: (memberId: string) => void;
}

export function Experience({ started, onOpenMemberProfile }: ExperienceProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const isDesktop = useMediaQuery(DESKTOP);

  /* Lenis uniquement sur desktop : le tactile garde le scroll natif. */
  useEffect(() => {
    if (!isDesktop || prefersReducedMotion()) return;
    return createSmoothScroll();
  }, [isDesktop]);

  /* Les mesures sont refaites au chargement et à chaque changement de breakpoint. */
  useEffect(() => {
    const root = rootRef.current;
    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh();
      if (started && root) refreshAfterImages(root);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [started, isDesktop]);

  return (
    <div className="bp" ref={rootRef}>
      <a href="#main-content" className="skip-link">
        Aller au contenu principal
      </a>

      <Header />

      <main id="main-content" tabIndex={-1}>
        <Hero started={started} />
        <Manifesto />
        <Partners />
        <Candidate />
        <Poles onOpenMemberProfile={onOpenMemberProfile} />
        <Passes />
        <Faq />
        <SmsWall />
        <Calendar />
        <Gallery />
        <FinalCta />
      </main>
    </div>
  );
}
