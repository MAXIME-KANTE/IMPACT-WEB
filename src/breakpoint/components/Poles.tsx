import { useLayoutEffect, useRef } from 'react';
import type { UIEvent } from 'react';
import { POLES } from '../data';
import { DESKTOP, gsap, prefersReducedMotion, ScrollTrigger, unpin } from '../lib/motion';
import { useMediaQuery } from '../lib/useMediaQuery';

export function Poles() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);

  const isDesktop = useMediaQuery(DESKTOP);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track || prefersReducedMotion()) return;

    const cards = Array.from(track.querySelectorAll<HTMLElement>('.bp-pole-card'));
    if (!isDesktop) {
      const ctx = gsap.context(() => {
        gsap.from(cards, {
          opacity: 0,
          y: 16,
          duration: 0.5,
          stagger: 0.07,
          ease: 'power2.out',
          scrollTrigger: { trigger: section, start: 'top 82%', once: true },
        });
      }, section);

      return () => ctx.revert();
    }

    const setActive = (index: number) => {
      cards.forEach((card, i) => card.classList.toggle('is-active', i === index));
      if (counterRef.current) counterRef.current.textContent = String(index + 1).padStart(2, '0');
    };

    setActive(0);
    const distance = () => Math.max(0, track.scrollWidth - window.innerWidth + 24);

    const tween = gsap.to(track, {
      x: () => -distance(),
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: () => `+=${distance() + window.innerHeight * 0.5}`,
        pin: true,
        scrub: 1,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        pinSpacing: true,
        onUpdate: (self) => {
          setActive(Math.round(self.progress * (cards.length - 1)));
          if (barRef.current) {
            barRef.current.style.transform = `scaleX(${Math.max(0.04, self.progress)})`;
          }
        },
      },
    });

    ScrollTrigger.refresh();

    return () => {
      const trigger = tween.scrollTrigger;
      trigger?.kill(true);
      tween.kill();
      unpin(section);
      gsap.set(track, { clearProps: 'transform' });
      cards.forEach((card) => card.classList.remove('is-active'));
      if (barRef.current) barRef.current.style.transform = 'scaleX(0)';
    };
  }, [isDesktop]);

  const onViewportScroll = (event: UIEvent<HTMLDivElement>) => {
    const element = event.currentTarget;
    const max = element.scrollWidth - element.clientWidth;
    const progress = max > 0 ? element.scrollLeft / max : 0;
    if (barRef.current) {
      barRef.current.style.transform = `scaleX(${Math.max(0.04, progress)})`;
    }
    if (counterRef.current) {
      const index = Math.round(progress * (POLES.length - 1));
      counterRef.current.textContent = String(index + 1).padStart(2, '0');
    }
  };

  return (
    <section className="bp-poles" id="poles" ref={sectionRef}>
      <div className="bp-wrap">
        <div className="bp-section-head">
          <div>
            <p className="bp-kicker">03 — Les pôles</p>
            <h2 className="bp-h2" style={{ marginTop: 18 }}>
              Six pôles,
              <br />
              <span className="bp-outline">zéro flou</span>
            </h2>
          </div>
          <p className="bp-lede">
            Chaque pôle a un budget, un responsable et un calendrier public. Faites défiler pour
            voir le programme complet.
          </p>
        </div>
      </div>

      <div className="bp-poles-viewport" onScroll={onViewportScroll}>
        <div className="bp-poles-track" ref={trackRef}>
          {POLES.map((pole) => (
            <article className="bp-pole-card" key={pole.id}>
              <div className="bp-pole-media">
                <img src={pole.image} alt={`Pôle ${pole.title}`} loading="lazy" />
                <span className="bp-pole-index">{pole.index}</span>
              </div>
              <div className="bp-pole-body">
                <h3 className="bp-pole-title">{pole.title}</h3>
                <p className="bp-pole-line">{pole.line}</p>
                <p className="bp-pole-text">{pole.text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="bp-poles-bar">
        <span ref={counterRef}>01</span>
        <span className="bp-poles-progress">
          <span ref={barRef} />
        </span>
        <span>{String(POLES.length).padStart(2, '0')}</span>
      </div>
    </section>
  );
}
