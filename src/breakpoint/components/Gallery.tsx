import { useCallback, useLayoutEffect, useRef } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { GALLERY } from '../data';
import { DESKTOP, ScrollTrigger, gsap, prefersReducedMotion } from '../lib/motion';
import { useMediaQuery } from '../lib/useMediaQuery';
import { createGalleryScene } from '../lib/galleryScene';

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function Gallery() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mosaicRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef({ scale: 1, x: 0, y: 0 });

  const applyTransform = useCallback(() => {
    const mosaic = mosaicRef.current;
    if (!mosaic) return;
    const { scale, x, y } = viewRef.current;
    mosaic.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
  }, []);

  const clampPan = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const maxX = (stage.clientWidth * (viewRef.current.scale - 1)) / 2;
    const maxY = (stage.clientHeight * (viewRef.current.scale - 1)) / 2;
    viewRef.current.x = clamp(viewRef.current.x, -maxX, maxX);
    viewRef.current.y = clamp(viewRef.current.y, -maxY, maxY);
  }, []);

  const zoom = useCallback(
    (direction: 1 | -1) => {
      viewRef.current.scale = clamp(viewRef.current.scale + direction * 0.35, 1, 3);
      if (viewRef.current.scale === 1) {
        viewRef.current.x = 0;
        viewRef.current.y = 0;
      }
      clampPan();
      applyTransform();
    },
    [applyTransform, clampPan],
  );

  const isDesktop = useMediaQuery(DESKTOP);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || prefersReducedMotion()) return;

    if (!isDesktop) {
      const ctx = gsap.context(() => {
        gsap.from('.bp-gallery .bp-section-head > *', {
          opacity: 0,
          y: 14,
          duration: 0.5,
          stagger: 0.08,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.bp-gallery .bp-section-head',
            start: 'top 86%',
            once: true,
          },
        });
        gsap.from('.bp-gallery-tile', {
          opacity: 0,
          y: 12,
          scale: 0.98,
          duration: 0.45,
          stagger: 0.06,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.bp-gallery-stage',
            start: 'top 86%',
            once: true,
          },
        });

        /* Équivalent tactile de la scène 3D : chaque tuile glisse au défilement. */
        gsap.utils.toArray<HTMLElement>('.bp-gallery-tile img').forEach((image, index) => {
          const direction = index % 2 === 0 ? 1 : -1;
          gsap.fromTo(
            image,
            { yPercent: 8 * direction, scale: 1.12 },
            {
              yPercent: -8 * direction,
              scale: 1.12,
              ease: 'none',
              scrollTrigger: {
                trigger: image.closest('.bp-gallery-tile') ?? image,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
                invalidateOnRefresh: true,
              },
            },
          );
        });
      }, section);

      return () => ctx.revert();
    }

    if (!canvas) return;

    const scene = createGalleryScene(
      canvas,
      GALLERY.map((item) => item.image),
    );
    if (!scene) return;

    const trigger = ScrollTrigger.create({
      trigger: section,
      start: 'top bottom',
      end: 'top 25%',
      invalidateOnRefresh: true,
      onUpdate: (self) => scene.setProgress(self.progress),
    });

    return () => {
      trigger.kill(true);
      scene.dispose();
    };
  }, [isDesktop]);

  const dragRef = useRef<{ active: boolean; x: number; y: number }>({ active: false, x: 0, y: 0 });

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (viewRef.current.scale <= 1) return;
    dragRef.current = { active: true, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    viewRef.current.x += event.clientX - dragRef.current.x;
    viewRef.current.y += event.clientY - dragRef.current.y;
    dragRef.current.x = event.clientX;
    dragRef.current.y = event.clientY;
    clampPan();
    applyTransform();
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    dragRef.current.active = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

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
            Glissez pour explorer, zoomez pour lire les détails. Six moments de la campagne, du
            premier meeting à la tournée des amphis.
          </p>
        </div>
      </div>

      <div className="bp-wrap">
        <div className="bp-gallery-stage" ref={stageRef}>
          <canvas className="bp-gallery-canvas" ref={canvasRef} aria-label="Galerie interactive" />

          <div
            className="bp-gallery-fallback"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            <div className="bp-gallery-mosaic" ref={mosaicRef}>
              {GALLERY.map((item) => (
                <figure className="bp-gallery-tile" key={item.id}>
                  <img src={item.image} alt={item.caption} loading="lazy" />
                  <span>{item.title}</span>
                </figure>
              ))}
            </div>
          </div>

          <div className="bp-gallery-zoom">
            <button type="button" aria-label="Zoom arrière" onClick={() => zoom(-1)}>
              −
            </button>
            <button type="button" aria-label="Zoom avant" onClick={() => zoom(1)}>
              +
            </button>
          </div>

          <p className="bp-gallery-hint">Glisser · zoomer</p>
        </div>
      </div>
    </section>
  );
}
