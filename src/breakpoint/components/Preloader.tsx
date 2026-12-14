import { useLayoutEffect, useRef } from 'react';
import logo from '../../assets/images/impact-logo.webp';
import { CAMPAIGN } from '../data';
import { gsap, prefersReducedMotion } from '../lib/motion';
import { sound } from '../audio/sound';

interface PreloaderProps {
  onTransitionStart: () => void;
  onDone: () => void;
}

/* L'intro en 3D. Des milliers de particules d'or :
   0,25 s  sortent du nuage et écrivent SUPDECO
   1,75 s  explosent et se reforment en BDE
   2,90 s  explosent plus fort et frappent : IMPACT (onde de choc + secousse)
   4,20 s  le mot éclate en anneau : le médaillon IMPACT surgit au centre
           en tournant comme une pièce, un reflet le traverse
   6,10 s  le médaillon file se ranger dans l'en-tête, les particules
           plongent et deviennent le champ de lumière du site
   La même scène 3D reste ensuite derrière tout le site. */
export const WORDS = ['SUPDECO', 'BDE', 'IMPACT'] as const;
export const CONTACT_AT = 3.5;
export const EMBLEM_AT = 4.2;
export const OUT_AT = 6.1;
const END_AT = 7.7;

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
  const chooseRef = useRef<((withSound: boolean) => void) | null>(null);

  /* Le choix du son se fait dans un clic : c'est ce geste qui autorise
     le navigateur à jouer l'audio. */
  const enter = (withSound: boolean) => {
    if (withSound) sound.unlock();
    sound.setEnabled(withSound && sound.available);
    chooseRef.current?.(withSound);
  };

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
      root.classList.add('is-fallback', 'is-entered');
      timeline = gsap.timeline({ onComplete: finish });
      timeline.fromTo(q('.bp-ii-fallback'), { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.6, ease: 'power3.out' });
      timeline.call(begin, [], 1.3);
      timeline.to(root, { opacity: 0, duration: 0.6, ease: 'power2.inOut' }, 1.3);
    };

    const choice = new Promise<boolean>((resolve) => {
      chooseRef.current = resolve;
    });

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
      world.loadEmblem(logo);
      world.attach(stage, true);
      world.setShape('cloud');
      world.setCamera('text', 0);
      world.fadeTo(1, 0.9);

      const shapes = WORDS.map((word) => world.wordPositions(word));

      /* On attend que le visiteur entre (avec ou sans le son). */
      await choice;
      if (cancelled) return;
      gsap.to(q('.bp-ii-gate'), {
        opacity: 0,
        scale: 0.96,
        duration: 0.45,
        ease: 'power2.in',
        onComplete: () => root.classList.add('is-entered'),
      });

      timeline = gsap.timeline({ onComplete: finish, delay: 0.35 });

      /* 1. Les mots se forment, explosent, se reforment. */
      timeline.call(() => {
        world.morphTo(shapes[0], { duration: 1.25, burst: 1.4 });
        sound.whoosh(1.25, 0.7);
      }, [], 0.25);
      timeline.call(() => {
        world.morphTo(shapes[1], { duration: 0.95, burst: 3 });
        sound.burst(0.6);
        sound.whoosh(0.95, 0.9);
      }, [], 1.75);
      timeline.call(() => {
        world.morphTo(shapes[2], { duration: 0.72, burst: 4.5 });
        sound.burst(0.85);
        sound.whoosh(0.72, 1.15);
      }, [], 2.9);

      /* 2. IMPACT frappe : onde de choc, secousse, flash. */
      timeline.call(
        () => {
          world.shock({ x: 0, y: 0, z: 0 }, 1.25);
          world.quake(1.3);
          sound.impact();
          root.classList.add('is-hit');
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

      /* 3. Le mot éclate en anneau, le médaillon surgit au centre. */
      const medal = q('.bp-ii-emblem')[0] as HTMLElement | undefined;
      const medalRadius = medal ? medal.getBoundingClientRect().width / 2 : 150;
      const ring = world.ringPositions(medalRadius + 28);
      timeline.call(
        () => {
          world.morphTo(ring, { duration: 0.9, burst: 2.6 });
          sound.burst(0.5);
          sound.shimmer();
          if (liveRef.current) liveRef.current.textContent = `IMPACT. ${CAMPAIGN.slogan}`;
        },
        [],
        EMBLEM_AT,
      );
      timeline.fromTo(
        q('.bp-ii-emblem'),
        { opacity: 0, scale: 0.2, rotationY: -540 },
        { opacity: 1, scale: 1, rotationY: 0, duration: 1.15, ease: 'back.out(1.4)', immediateRender: false },
        EMBLEM_AT + 0.25,
      );
      timeline.call(() => {
        world.shock({ x: 0, y: 0, z: 0 }, 0.9);
        sound.pulse(1);
      }, [], EMBLEM_AT + 1.1);
      timeline.call(() => sound.ting(), [], EMBLEM_AT + 1.3);
      timeline.fromTo(
        q('.bp-ii-shine'),
        { xPercent: -160 },
        { xPercent: 160, duration: 0.9, ease: 'power2.inOut', immediateRender: false },
        EMBLEM_AT + 1.25,
      );
      timeline.fromTo(
        q('.bp-ii-slogan'),
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', immediateRender: false },
        EMBLEM_AT + 1.2,
      );

      /* 4. Le médaillon va se ranger dans l'en-tête ; les particules
         plongent et deviennent le sol lumineux du site. */
      timeline.addLabel('out', OUT_AT);
      timeline.call(
        () => {
          begin();
          world.morphTo('field', { duration: 1.8, burst: 1.6 });
          sound.whoosh(1.8, 1);
          sound.startAmbient();
          world.setCamera('field', 1.8);
          world.fadeTo(0.9, 1.8);
          root.classList.add('is-leaving');

          const target = document.querySelector('.bp-brand-logo');
          if (medal && target) {
            const from = medal.getBoundingClientRect();
            const to = target.getBoundingClientRect();
            gsap.to(medal, {
              x: to.left + to.width / 2 - (from.left + from.width / 2),
              y: to.top + to.height / 2 - (from.top + from.height / 2),
              scale: to.width / from.width,
              rotationY: 360,
              duration: 1.2,
              ease: 'power3.inOut',
            });
            gsap.to(medal, { opacity: 0, duration: 0.25, delay: 1.15 });
          }
        },
        [],
        'out',
      );
      timeline.to(q('.bp-ii-slogan'), { opacity: 0, y: -16, duration: 0.4, ease: 'power2.in' }, 'out');
      timeline.to(q('.bp-ii-bg'), { opacity: 0, duration: 1.3, ease: 'power2.inOut' }, OUT_AT + 0.35);
      timeline.call(() => world.showEmblem(true, 1.6), [], OUT_AT + 1.2);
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
    const hurry = (event: Event) => {
      if ((event.target as HTMLElement | null)?.closest?.('.bp-ii-gate')) return;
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

      <div className="bp-ii-center" aria-hidden="true">
        <div className="bp-ii-emblem">
          <img className="bp-ii-medal" src={logo} alt="" draggable={false} />
          <span className="bp-ii-shine" />
        </div>
        <span className="bp-ii-slogan">{CAMPAIGN.slogan}</span>
      </div>

      <div className="bp-ii-fallback" aria-hidden="true">
        <img className="bp-ii-medal bp-ii-medal--small" src={logo} alt="" draggable={false} />
        <span className="bp-ii-word">IMPACT</span>
      </div>

      <div className="bp-ii-gate" role="dialog" aria-label="Entrer sur le site IMPACT">
        <img className="bp-ii-gate-medal" src={logo} alt="Logo IMPACT" draggable={false} />
        <p className="bp-ii-gate-title">IMPACT</p>
        <p className="bp-ii-gate-hint">Expérience immersive · le son est recommandé</p>
        <div className="bp-ii-gate-actions">
          <button type="button" className="bp-btn bp-btn--accent" onClick={() => enter(true)} autoFocus>
            <span className="bp-ii-gate-bars" aria-hidden="true">
              <i /><i /><i /><i />
            </span>
            Entrer avec le son
          </button>
          <button type="button" className="bp-btn" onClick={() => enter(false)}>
            Entrer sans le son
          </button>
        </div>
      </div>

      <div className="bp-ii-flash" aria-hidden="true" />
      <span className="bp-ii-sr" ref={liveRef} role="status" aria-live="polite" aria-atomic="true" />
    </div>
  );
}
