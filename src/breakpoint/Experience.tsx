import { useEffect, useRef } from 'react';
import logo from '../assets/images/impact-logo.webp';
import { sound } from './audio/sound';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Manifesto } from './components/Manifesto';
import { Partners } from './components/Partners';
import { Candidate } from './components/Candidate';
import { TeamDepth } from './components/TeamDepth';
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
}

export function Experience({ started }: ExperienceProps) {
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

  /* Le monde 3D : le champ de particules vit derrière tout le site.
     Chaque nouvelle section envoie une onde à travers le champ, un clic aussi. */
  useEffect(() => {
    const root = rootRef.current;
    if (!started || !root || prefersReducedMotion()) return;
    let cleanup: (() => void) | undefined;
    let cancelled = false;

    import('./three/world')
      .then(({ getWorld }) => getWorld())
      .then((world) => {
        if (cancelled || !world) return;
        world.loadEmblem(logo);
        if (!world.introActive) world.showField();

        /* Chaque onde du champ s'entend ; celles du médaillon sont plus discrètes. */
        world.onShock = (strength, ambient) => sound.pulse(ambient ? 0.35 : Math.min(1, strength));

        const seen = new WeakSet<Element>();
        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (!entry.isIntersecting || seen.has(entry.target)) return;
              seen.add(entry.target);
              if (entry.target.id !== 'top') world.shock(undefined, 0.9);
            });
          },
          { threshold: 0.3 },
        );
        root.querySelectorAll('main > section').forEach((section) => observer.observe(section));

        const onClick = (event: MouseEvent) => {
          const target = event.target as HTMLElement | null;
          if (target?.closest('a, button, input, textarea, select, label')) return;
          world.shockAtScreen(event.clientX, event.clientY);
        };
        window.addEventListener('click', onClick);

        /* Visite suivante : le son revient au premier geste si le visiteur
           l'avait choisi (le navigateur exige un clic ou une touche). */
        const resumeSound = () => {
          if (!sound.wanted || sound.enabled) return;
          if (sound.unlock()) {
            sound.setEnabled(true);
            sound.startAmbient();
          }
        };
        window.addEventListener('pointerdown', resumeSound, { once: true });
        window.addEventListener('keydown', resumeSound, { once: true });

        /* La nappe d'ambiance s'ouvre avec la vitesse de défilement. */
        let lastY = window.scrollY;
        let energy = 0;
        let frame = 0;
        const listen = () => {
          const y = window.scrollY;
          const speed = Math.abs(y - lastY);
          lastY = y;
          energy += (Math.min(1, speed / 60) - energy) * 0.08;
          sound.setScrollEnergy(energy);
          frame = requestAnimationFrame(listen);
        };
        frame = requestAnimationFrame(listen);

        cleanup = () => {
          observer.disconnect();
          window.removeEventListener('click', onClick);
          window.removeEventListener('pointerdown', resumeSound);
          window.removeEventListener('keydown', resumeSound);
          cancelAnimationFrame(frame);
          world.onShock = null;
        };
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [started]);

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
        <TeamDepth />
        <Poles />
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
