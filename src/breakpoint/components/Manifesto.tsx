import { useLayoutEffect, useRef } from 'react';
import { MANIFESTO } from '../data';
import {
  MOTION_OK,
  SplitText,
  ScrollTrigger,
  gsap,
  prefersReducedMotion,
  waitForFonts,
} from '../lib/motion';

export function Manifesto() {
  const textRef = useRef<HTMLParagraphElement>(null);

  useLayoutEffect(() => {
    const text = textRef.current;
    if (!text) return;

    const mm = gsap.matchMedia();

    mm.add(MOTION_OK, () => {
      if (prefersReducedMotion()) return;

      /* Le manifeste se colore mot à mot sur toutes les tailles d’écran. */
      let disposed = false;
      let split: SplitText | null = null;
      let colorTween: gsap.core.Tween | null = null;

      waitForFonts().then(() => {
        if (disposed || !text.isConnected || prefersReducedMotion()) return;
        split = new SplitText(text, { type: 'words', wordsClass: 'bp-word' });
        colorTween = gsap.to(split.words, {
          color: '#141414',
          stagger: 0.08,
          ease: 'none',
          scrollTrigger: {
            trigger: text,
            start: 'top 80%',
            end: 'bottom 58%',
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
        ScrollTrigger.refresh();
      });

      return () => {
        disposed = true;
        /* Le tween est créé dans un callback asynchrone : il échappe au
           contexte matchMedia, il faut donc le tuer explicitement. */
        colorTween?.scrollTrigger?.kill();
        colorTween?.kill();
        split?.revert();
      };
    });

    return () => {
      mm.revert();
    };
  }, []);

  return (
    <section className="bp-section bp-manifesto" id="manifeste">
      <div className="bp-wrap">
        <p className="bp-kicker">Le manifeste</p>
        <p className="bp-manifesto-text" ref={textRef}>
          {MANIFESTO}
        </p>
      </div>
    </section>
  );
}
