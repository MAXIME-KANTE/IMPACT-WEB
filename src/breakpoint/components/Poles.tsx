import { useLayoutEffect, useRef } from 'react';
import type { UIEvent } from 'react';
import { BOARD_MEMBERS } from '../data';
import { DESKTOP, gsap, prefersReducedMotion, ScrollTrigger, unpin } from '../lib/motion';
import { useMediaQuery } from '../lib/useMediaQuery';

export function Poles() {
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);

  const isDesktop = useMediaQuery(DESKTOP);
  const setActiveRef = useRef<((index: number) => void) | null>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    const cards = Array.from(track.querySelectorAll<HTMLElement>('.bp-board-card'));

    /* Carte mise en avant : pilotée par l’épingle desktop, par le glissement mobile. */
    const setActive = (index: number) => {
      cards.forEach((card, i) => card.classList.toggle('is-active', i === index));
      if (counterRef.current) counterRef.current.textContent = String(index + 1).padStart(2, '0');
    };
    setActiveRef.current = setActive;

    if (prefersReducedMotion()) {
      setActive(0);
      return () => {
        setActiveRef.current = null;
      };
    }

    if (!isDesktop) {
      setActive(0);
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

      return () => {
        ctx.revert();
        setActiveRef.current = null;
        cards.forEach((card) => card.classList.remove('is-active'));
      };
    }

    setActive(0);
    const distance = () => Math.max(0, track.scrollWidth - window.innerWidth + 24);

    gsap.from(cards, {
      y: 12,
      duration: 0.45,
      stagger: 0.045,
      ease: 'power2.out',
      scrollTrigger: { trigger: section, start: 'top 78%', once: true },
    });

    const tween = gsap.to(track, {
      x: () => -distance(),
      ease: 'none',
      scrollTrigger: {
        id: 'bp-board-horizontal',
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
      setActiveRef.current = null;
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
      const index = Math.round(progress * (BOARD_MEMBERS.length - 1));
      counterRef.current.textContent = String(index + 1).padStart(2, '0');
      setActiveRef.current?.(index);
    }
  };

  const navigateCards = (direction: -1 | 1) => {
    const currentIndex = Number(counterRef.current?.textContent ?? '01') - 1;
    const nextIndex = Math.max(0, Math.min(BOARD_MEMBERS.length - 1, currentIndex + direction));

    if (isDesktop) {
      const trigger = ScrollTrigger.getById('bp-board-horizontal');
      if (trigger) {
        const progress = nextIndex / (BOARD_MEMBERS.length - 1);
        trigger.scroll(trigger.start + progress * (trigger.end - trigger.start));
        return;
      }
    }

    const viewport = viewportRef.current;
    const card = trackRef.current?.children[nextIndex] as HTMLElement | undefined;
    if (viewport && card) {
      viewport.scrollTo({
        left: card.offsetLeft - (viewport.clientWidth - card.offsetWidth) / 2,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });
    }
  };

  return (
    <section className="bp-poles" id="poles" ref={sectionRef}>
      <div className="bp-wrap">
        <div className="bp-section-head">
          <div>
            <p className="bp-kicker">03 — Le bureau</p>
            <h2 className="bp-h2" style={{ marginTop: 18 }}>
              L’équipe
              <br />
              <span className="bp-outline">IMPACT</span>
            </h2>
          </div>
          <p className="bp-lede">
            Découvrez les membres qui portent le projet IMPACT au quotidien. Faites défiler pour
            rencontrer tout le bureau.
          </p>
        </div>
      </div>

      <div className="bp-poles-viewport" ref={viewportRef} onScroll={onViewportScroll}>
        <div className="bp-poles-track" ref={trackRef}>
          {BOARD_MEMBERS.map((member, index) => (
            <article className="bp-board-card" key={member.id}>
              <div className="bp-pole-media">
                <img src={member.image} alt={`Portrait de ${member.name}`} loading="lazy" />
                <span className="bp-pole-index">{String(index + 1).padStart(2, '0')}</span>
              </div>
              <div className="bp-pole-body">
                <h3 className="bp-pole-title">{member.name}</h3>
                <p className="bp-pole-line">{member.role}</p>
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="bp-poles-bar">
        <button
          type="button"
          className="bp-poles-arrow"
          aria-label="Membre précédent"
          onClick={() => navigateCards(-1)}
        >
          ←
        </button>
        <span ref={counterRef}>01</span>
        <span className="bp-poles-progress">
          <span ref={barRef} />
        </span>
        <span>{String(BOARD_MEMBERS.length).padStart(2, '0')}</span>
        <button
          type="button"
          className="bp-poles-arrow"
          aria-label="Membre suivant"
          onClick={() => navigateCards(1)}
        >
          →
        </button>
      </div>
    </section>
  );
}
