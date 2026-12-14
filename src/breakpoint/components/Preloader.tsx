import { useLayoutEffect, useRef } from 'react';
import logo from '../../assets/images/impact-logo-line.webp';
import { CAMPAIGN } from '../data';
import { gsap, prefersReducedMotion } from '../lib/motion';

interface PreloaderProps {
  onTransitionStart: () => void;
  onDone: () => void;
}

/* L'intro en 3D. Des milliers de particules d'or :
   0,25 s  sortent du nuage et écrivent SUPDECO
   1,75 s  explosent et se reforment en BDE
   2,90 s  explosent plus fort et frappent : IMPACT (onde de choc + secousse)
   4,70 s  plongent vers le sol et deviennent le champ de lumière du site
   La même scène 3D reste ensuite derrière tout le site. */
export const WORDS = ['SUPDECO', 'BDE', 'IMPACT'] as const;
export const CONTACT_AT = 3.5;
export const OUT_AT = 4.7;
const END_AT = 6.4;

async function fontsReady(): Promise<void> {
  const fonts = typeof document !== 'undefined' ? document.fonts : undefined;
  if (!fonts || typeof fonts.load !== 'function') return;
  await Promise.race([
    fonts.load('400 220px Anton').then(() => undefined),
    new Promise<void>((resolve) => window.setTimeout(resolve, 1500)),
  ]);
}

export function Preloader({ onTransitionStart, onDone }: PreloaderProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const liveRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    if (!root || !stage) {
      throw new Error('The intro animation could not initialize because required elements are missing.');
    }

    if (prefersReducedMotion()) {
      onTransitionStart();
      onDone();
      return;
    }

    document.body.classList.add('bp-locked');

    let cancelled = false;
    let started = false;
    let finished = false;
    let timeline: gsap.core.Timeline | null = null;

    const q = gsap.utils.selector(root);

    const finish = () => {
      if (finished) return;
      finished = true;
      document.body.classList.remove('bp-locked');
      onDone();
    };

    const begin = () => {
      if (started) return;
      started = true;
      onTransitionStart();
    };

    /* Sans WebGL : le logo et le mot apparaissent, puis le site. */
    const fallback = () => {
      root.classList.add('is-fallback');
      timeline = gsap.timeline({ onComplete: finish });
      timeline.fromTo(q('.bp-ii-fallback'), { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.6, ease: 'power3.out' });
      timeline.call(begin, [], 1.3);
      timeline.to(root, { opacity: 0, duration: 0.6, ease: 'power2.inOut' }, 1.3);
    };

    const run = async () => {
      const [{ getWorld }] = await Promise.all([import('../three/world'), fontsReady()]);
      if (cancelled) return;
      const world = await getWorld();
      if (cancelled) return;
      if (!world) {
        fallback();
        return;
      }

      world.introActive = true;
      world.attach(stage, true);
      world.setShape('cloud');
      world.setCamera('text', 0);
      world.fadeTo(1, 0.9);

      const shapes = WORDS.map((word) => world.wordPositions(word));

      timeline = gsap.timeline({ onComplete: finish });

      /* 1. Les mots se forment, explosent, se reforment. */
      timeline.call(() => world.morphTo(shapes[0], { duration: 1.25, burst: 1.4 }), [], 0.25);
      timeline.call(() => world.morphTo(shapes[1], { duration: 0.95, burst: 3 }), [], 1.75);
      timeline.call(() => world.morphTo(shapes[2], { duration: 0.72, burst: 4.5 }), [], 2.9);

      /* 2. IMPACT frappe : onde de choc, secousse, flash, logo. */
      timeline.call(
        () => {
          world.shock({ x: 0, y: 0, z: 0 }, 1.25);
          world.quake(1.3);
          root.classList.add('is-hit');
          if (liveRef.current) liveRef.current.textContent = `IMPACT. ${CAMPAIGN.slogan}`;
        },
        [],
        CONTACT_AT,
      );
      timeline.fromTo(
        q('.bp-ii-flash'),
        { opacity: 0.55 },
        { opacity: 0, duration: 0.5, ease: 'power2.out', immediateRender: false },
        CONTACT_AT,
      );
      timeline.fromTo(
        q('.bp-ii-copy > *'),
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.1, immediateRender: false },
        CONTACT_AT + 0.15,
      );

      /* 3. Les particules plongent et deviennent le sol lumineux du site. */
      timeline.addLabel('out', OUT_AT);
      timeline.call(
        () => {
          begin();
          world.morphTo('field', { duration: 1.8, burst: 1.6 });
          world.setCamera('field', 1.8);
          world.fadeTo(0.9, 1.8);
          root.classList.add('is-leaving');
        },
        [],
        'out',
      );
      timeline.to(q('.bp-ii-copy'), { opacity: 0, y: -24, duration: 0.5, ease: 'power2.in' }, 'out');
      timeline.to(q('.bp-ii-bg'), { opacity: 0, duration: 1.3, ease: 'power2.inOut' }, OUT_AT + 0.3);
      timeline.call(
        () => {
          world.attach(document.body, false);
          world.introActive = false;
        },
        [],
        END_AT,
      );
    };

    run().catch(() => {
      if (!cancelled) fallback();
    });

    /* Un clic ou une touche passe directement à la plongée. */
    const hurry = () => {
      if (!timeline || started || finished) return;
      if (timeline.labels.out !== undefined) timeline.seek('out', false);
    };
    root.addEventListener('pointerdown', hurry);
    window.addEventListener('keydown', hurry);

    return () => {
      cancelled = true;
      root.removeEventListener('pointerdown', hurry);
      window.removeEventListener('keydown', hurry);
      timeline?.kill();
      document.body.classList.remove('bp-locked');
    };
  }, [onDone, onTransitionStart]);

  return (
    <div className="bp-impact-intro" ref={rootRef} role="region" aria-label="Introduction IMPACT">
      <div className="bp-ii-bg" />
      <div className="bp-ii-stage" ref={stageRef} aria-hidden="true" />

      <div className="bp-ii-copy" aria-hidden="true">
        <img className="bp-ii-logo" src={logo} alt="" draggable={false} />
        <span className="bp-ii-slogan">{CAMPAIGN.slogan}</span>
      </div>

      <div className="bp-ii-fallback" aria-hidden="true">
        <img className="bp-ii-logo" src={logo} alt="" draggable={false} />
        <span className="bp-ii-word">IMPACT</span>
      </div>

      <div className="bp-ii-flash" aria-hidden="true" />
      <span className="bp-ii-sr" ref={liveRef} role="status" aria-live="polite" aria-atomic="true" />
    </div>
  );
}
