import { useLayoutEffect, useRef } from 'react';
import { GALLERY } from '../data';
import { DESKTOP, MOBILE, MOTION_OK, gsap, scrubReveal, unpin, prefersReducedMotion } from '../lib/motion';

/**
 * 08 — La galerie.
 * Aucune interaction manuelle : l’apparition, le zoom et la parallaxe des
 * photos sont entièrement pilotés par le scroll vertical, à la descente
 * comme à la remontée (scrub réversible, transform/opacity uniquement).
 */
export function Gallery() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const mosaicRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const mosaic = mosaicRef.current;
    if (!section || !stage || !mosaic || prefersReducedMotion()) return;

    const tiles = Array.from(mosaic.querySelectorAll<HTMLElement>('.bp-gallery-tile'));
    const images = tiles.map((tile) => tile.querySelector('img')).filter(Boolean) as HTMLImageElement[];
    const headItems = Array.from(section.querySelectorAll<HTMLElement>('.bp-section-head > div > *'));

    const mm = gsap.matchMedia();

    /* Desktop : entrées de tuiles dès l'approche (scrubs indépendants,
       réversibles), puis scène épinglée où le scroll vertical zoome la
       mosaïque et fait glisser chaque photo en parallaxe. */
    mm.add(`${DESKTOP} and ${MOTION_OK}`, () => {
      scrubReveal(tiles, { amplitude: 0.7, seed: 8, stagger: 5, start: 96, end: 62 });
      scrubReveal(headItems, { amplitude: 0.6, seed: 2 });

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: 'top 18%',
          end: '+=130%',
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      timeline.fromTo(
        mosaic,
        { scale: 0.82, y: 46, rotate: -1.2 },
        { scale: 1.04, y: -14, rotate: 0, ease: 'none', duration: 1 },
        0,
      );

      images.forEach((image, index) => {
        const direction = index % 2 === 0 ? 1 : -1;
        timeline.fromTo(
          image,
          { yPercent: 9 * direction, scale: 1.22 },
          { yPercent: -9 * direction, scale: 1.08, ease: 'none', duration: 1 },
          0,
        );
      });

      const trigger = timeline.scrollTrigger;
      return () => {
        trigger?.kill(true);
        timeline.kill();
        unpin(stage);
        gsap.set([mosaic, ...tiles, ...images], { clearProps: 'all' });
      };
    });

    /* Mobile : pas d’épingle — chaque tuile glisse et respire au fil du
       défilement, entrées variées réversibles. */
    mm.add(`${MOBILE} and ${MOTION_OK}`, () => {
      const triggers: Array<gsap.core.Tween> = [];

      scrubReveal(tiles, { amplitude: 0.55, seed: 2, stagger: 5 });
      scrubReveal(headItems, { amplitude: 0.4, seed: 2 });

      triggers.push(
        gsap.fromTo(
          mosaic,
          { scale: 0.94 },
          {
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: stage,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
              invalidateOnRefresh: true,
            },
          },
        ),
      );

      images.forEach((image, index) => {
        const direction = index % 2 === 0 ? 1 : -1;
        triggers.push(
          gsap.fromTo(
            image,
            { yPercent: 8 * direction, scale: 1.18 },
            {
              yPercent: -8 * direction,
              scale: 1.1,
              ease: 'none',
              scrollTrigger: {
                trigger: tiles[index],
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
                invalidateOnRefresh: true,
              },
            },
          ),
        );
      });

      return () => {
        triggers.forEach((tween) => {
          tween.scrollTrigger?.kill();
          tween.kill();
        });
        gsap.set([mosaic, ...images], { clearProps: 'all' });
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <section className="bp-section bp-gallery" id="galerie" ref={sectionRef}>
      <div className="bp-wrap">
        <div className="bp-section-head">
          <div>
            <p className="bp-kicker">08 — La galerie</p>
            <h2 className="bp-h2" style={{ marginTop: 18 }}>
              La vie
              <br />
              <span className="bp-outline">du campus</span>
            </h2>
          </div>
          <p className="bp-lede">
            Six moments de campagne, du premier meeting à la tournée des amphis. Le
            défilement s’en charge : chaque photo s’approche, glisse et se répond au
            rythme du scroll.
          </p>
        </div>

        <div className="bp-gallery-stage" ref={stageRef}>
          <div className="bp-gallery-mosaic" ref={mosaicRef}>
            {GALLERY.map((item) => (
              <figure className="bp-gallery-tile" key={item.id}>
                <img src={item.image} alt={`${item.title} — ${item.caption}`} loading="lazy" />
                <span>{item.title}</span>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
