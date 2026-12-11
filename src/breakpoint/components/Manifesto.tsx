import { useLayoutEffect, useRef } from 'react';
import { MANIFESTO, STATS } from '../data';
import {
  DESKTOP,
  MOBILE,
  MOTION_OK,
  SplitText,
  ScrollTrigger,
  gsap,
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

    const ctx = gsap.context(() => {
      if (prefersReducedMotion()) return;

      gsap.utils.toArray<HTMLElement>('[data-count]').forEach((node) => {
        const target = Number(node.dataset.count || 0);
        const counter = { value: 0 };
        gsap.to(counter, {
          value: target,
          duration: 1.6,
          ease: 'power2.out',
          scrollTrigger: { trigger: node, start: 'top 90%', once: true },
          onUpdate: () => {
            node.textContent = String(Math.round(counter.value));
          },
          onStart: () => {
            node.textContent = '0';
          },
        });
      });
    }, root);

    const mm = gsap.matchMedia();
    mm.add(`${MOBILE} and ${MOTION_OK}`, () => {
      gsap.from(text, {
        opacity: 0,
        y: 22,
        duration: 0.75,
        ease: 'power2.out',
        scrollTrigger: { trigger: text, start: 'top 86%', once: true },
      });
    });

    mm.add(`${DESKTOP} and ${MOTION_OK}`, () => {
      let disposed = false;
      let split: SplitText | null = null;

      waitForFonts().then(() => {
        if (disposed || !text.isConnected) return;
        split = new SplitText(text, { type: 'words', wordsClass: 'bp-word' });
        gsap.to(split.words, {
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
        split?.revert();
      };
    });

    return () => {
      mm.revert();
      ctx.revert();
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
