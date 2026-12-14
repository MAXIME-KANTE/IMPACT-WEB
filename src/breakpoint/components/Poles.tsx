import { useLayoutEffect, useRef } from 'react';
import type { MouseEvent, UIEvent } from 'react';
import { BOARD_MEMBERS } from '../data';
import { DESKTOP, gsap, prefersReducedMotion, ScrollTrigger, scrollToY, unpin } from '../lib/motion';
import { useMediaQuery } from '../lib/useMediaQuery';

interface PolesProps {
  onOpenMemberProfile: (memberId: string) => void;
}

export function Poles({ onOpenMemberProfile }: PolesProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);

  const isDesktop = useMediaQuery(DESKTOP);
  const setActiveRef = useRef<((index: number) => void) | null>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    const viewport = viewportRef.current;
    const pin = pinRef.current;
    if (!section || !track || !viewport || !pin) return;

    const cards = Array.from(track.querySelectorAll<HTMLElement>('.bp-board-card'));

    /* Carte mise en avant : pilotée par la progression du scroll vertical. */
    const setActive = (index: number) => {
      cards.forEach((card, i) => card.classList.toggle('is-active', i === index));
      const label = String(index + 1).padStart(2, '0');
      const counter = counterRef.current;
      if (counter && counter.textContent !== label) counter.textContent = label;
    };
    setActiveRef.current = setActive;

    if (prefersReducedMotion()) {
      setActive(0);
      return () => {
        setActiveRef.current = null;
      };
    }

    setActive(0);

    /* Desktop : toute la section est épinglée (titre + rail + barre).
       Mobile : seul le bloc rail + barre est épinglé sous le header. */
    const pinned = isDesktop ? section : pin;
    /* Hauteur réelle du header fixe (68px mobile / 78px desktop) : le rail
       se colle exactement dessous, sans bande de contenu qui dépasse. */
    const headerHeight = Math.round(
      document.querySelector('.bp-header')?.getBoundingClientRect().height || 68,
    );
    const distance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);

    const tween = gsap.to(track, {
      x: () => -distance(),
      ease: 'none',
      scrollTrigger: {
        id: 'bp-board-horizontal',
        trigger: pinned,
        start: isDesktop ? 'top top' : `top top+=${headerHeight}`,
        end: () => `+=${distance() + window.innerHeight * (isDesktop ? 0.5 : 0.35)}`,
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
      unpin(pinned);
      gsap.set(track, { clearProps: 'transform' });
      cards.forEach((card) => card.classList.remove('is-active'));
      if (barRef.current) barRef.current.style.transform = 'scaleX(0)';
      setActiveRef.current = null;
    };
  }, [isDesktop]);

  /* Fallback natif (prefers-reduced-motion) : le rail redevient glissant. */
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
    const trigger = ScrollTrigger.getById('bp-board-horizontal');
    const currentIndex = Number(counterRef.current?.textContent ?? '01') - 1;
    const nextIndex = Math.max(0, Math.min(BOARD_MEMBERS.length - 1, currentIndex + direction));

    /* Le rail est piloté par le scroll : les flèches déplacent le scroll,
       via Lenis quand il est actif (sinon le natif se bat avec lui). */
    if (trigger) {
      const progress = nextIndex / (BOARD_MEMBERS.length - 1);
      scrollToY(trigger.start + progress * (trigger.end - trigger.start));
      return;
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
            <p className="bp-kicker">Le bureau</p>
            <h2 className="bp-h2" style={{ marginTop: 18 }}>
              L’équipe
              <br />
              <span className="bp-outline">IMPACT</span>
            </h2>
          </div>
          <p className="bp-lede">
            Découvrez les membres qui portent le projet IMPACT au quotidien. Le défilement
            vertical fait glisser le bureau, de 01 à {String(BOARD_MEMBERS.length).padStart(2, '0')}.
          </p>
        </div>
      </div>

      <div className="bp-poles-pin" ref={pinRef}>
        <div className="bp-poles-viewport" ref={viewportRef} onScroll={onViewportScroll}>
          <div className="bp-poles-track" ref={trackRef}>
            {BOARD_MEMBERS.map((member, index) => (
              <article className="bp-board-card" key={member.id}>
                <a
                  className="bp-board-card-link"
                  href={`/bureau/${member.id}`}
                  aria-label={`Voir le profil de ${member.name}`}
                  onClick={(event: MouseEvent<HTMLAnchorElement>) => {
                    if (
                      event.button !== 0 ||
                      event.metaKey ||
                      event.ctrlKey ||
                      event.shiftKey ||
                      event.altKey
                    ) {
                      return;
                    }
                    event.preventDefault();
                    onOpenMemberProfile(member.id);
                  }}
                >
                  <div className="bp-pole-media">
                    {member.image ? (
                      <img src={member.image} alt={`Portrait de ${member.name}`} loading="lazy" />
                    ) : (
                      <div className="bp-pole-placeholder" role="img" aria-label={`Initiales de ${member.name}`}>
                        {member.initials}
                      </div>
                    )}
                    <span className="bp-pole-index">{String(index + 1).padStart(2, '0')}</span>
                  </div>
                  <div className="bp-pole-body">
                    <h3 className="bp-pole-title">{member.name}</h3>
                    <p className="bp-pole-line">{member.role}</p>
                    <span className="bp-pole-profile-action">
                      Voir la fiche <span aria-hidden="true">↗</span>
                    </span>
                  </div>
                </a>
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
      </div>
    </section>
  );
}
