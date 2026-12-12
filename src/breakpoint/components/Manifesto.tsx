import { useLayoutEffect, useRef } from 'react';
import { MANIFESTO, STATS } from '../data';
import {
  MOBILE,
  MOTION_OK,
  SplitText,
  ScrollTrigger,
  gsap,
  scrubReveal,
  prefersReducedMotion,
  waitForFonts,
} from '../lib/motion';

export function Manifesto() {
  const rootRef = useRef<HTMLElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const text = textRef.current;
    if (!root || !text) return;

    const mm = gsap.matchMedia();

    mm.add(MOTION_OK, () => {
      if (prefersReducedMotion()) return;

      /* Compteurs entièrement pilotés par le scroll : ils montent à la
         descente et redescendent jusqu'à 0 quand on remonte. */
      const counters = gsap.utils.toArray<HTMLElement>('[data-count]');
      counters.forEach((node, index) => {
        const target = Number(node.dataset.count || 0);
        const counter = { value: 0 };
        node.textContent = '0';
        gsap.fromTo(counter, { value: 0 }, {
          value: target,
          ease: 'none',
          scrollTrigger: {
            trigger: node,
            start: `top ${94 - (index % 2) * 5}%`,
            end: 'top 52%',
            scrub: 0.5,
            invalidateOnRefresh: true,
          },
          onUpdate: () => {
            node.textContent = String(Math.round(counter.value));
          },
        });
      });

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
        /* mm.revert() a ramené les compteurs à « 0 » : on restaure les
           vraies valeurs si prefers-reduced-motion est activé en session. */
        counters.forEach((node) => {
          node.textContent = String(node.dataset.count || 0);
        });
      };
    });

    /* Les quatre blocs de chiffres entrent avec des trajectoires variées. */
    const buildStats = (amplitude: number) => () => {
      scrubReveal(root.querySelectorAll('.bp-stat'), { amplitude, seed: 2, stagger: 5 });
    };
    mm.add(`${MOBILE} and ${MOTION_OK}`, buildStats(0.55));
    mm.add(`(min-width: 768px) and ${MOTION_OK}`, buildStats(1));

    return () => {
      mm.revert();
    };
  }, []);

  return (
    <section className="bp-section bp-manifesto" id="manifeste" ref={rootRef}>
      <div className="bp-wrap">
        <p className="bp-kicker">01 — Le manifeste</p>
        <p className="bp-manifesto-text" ref={textRef}>
          {MANIFESTO}
        </p>

        <div className="bp-stats">
          {STATS.map((stat) => (
            <div className="bp-stat" key={stat.label}>
              <p className="bp-stat-value">
                <span data-count={stat.value}>{stat.value}</span>
                {stat.suffix ? <sup>{stat.suffix}</sup> : null}
              </p>
              <p className="bp-stat-label">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
