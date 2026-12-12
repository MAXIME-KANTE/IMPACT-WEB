import { useLayoutEffect, useRef } from 'react';
import { CustomEase } from 'gsap/CustomEase';
import logo from '../../assets/images/impact-bde-logo.webp';
import { CAMPAIGN } from '../data';
import { gsap, prefersReducedMotion } from '../lib/motion';

interface PreloaderProps {
  onTransitionStart: () => void;
  onDone: () => void;
}

const WORDS = ['SUPDECO', 'BDE', 'VIE ASSOCIATIVE', 'COMPÉTENCES', 'LEADERSHIP'];
const WORD_SLOT = 1.5;
const FINAL_AT = WORDS.length * WORD_SLOT;
gsap.registerPlugin(CustomEase);
const PREMIUM_EASE = CustomEase.create('impactPremium', 'M0,0 C0.22,1 0.36,1 1,1');
const CURTAIN_EASE = CustomEase.create('impactCurtain', 'M0,0 C0.76,0 0.24,1 1,1');

export function Preloader({ onTransitionStart, onDone }: PreloaderProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const wordStageRef = useRef<HTMLDivElement>(null);
  const wordRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const liveRef = useRef<HTMLSpanElement>(null);
  const finalRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);
  const logoRef = useRef<HTMLImageElement>(null);
  const impactRef = useRef<HTMLSpanElement>(null);
  const sloganRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const wordStage = wordStageRef.current;
    const words = wordRefs.current.slice(0, WORDS.length);
    const final = finalRef.current;
    const badge = badgeRef.current;
    const dot = dotRef.current;
    const logoImage = logoRef.current;
    const impact = impactRef.current;
    const slogan = sloganRef.current;

    if (!root || !wordStage || !final || !badge || !dot || !logoImage || !impact || !slogan) {
      throw new Error('The intro animation could not initialize because required elements are missing.');
    }

    if (prefersReducedMotion()) {
      onTransitionStart();
      onDone();
      return;
    }

    document.body.classList.add('bp-locked');

    let finished = false;
    let transitioning = false;
    let timeline: gsap.core.Timeline | null = null;
    let curtain: gsap.core.Tween | null = null;

    const finish = () => {
      if (finished) return;
      finished = true;
      document.body.classList.remove('bp-locked');
      onDone();
    };

    const startTransition = () => {
      if (transitioning || finished) return;
      transitioning = true;
      timeline?.kill();
      onTransitionStart();
      curtain = gsap.to(root, {
        yPercent: -100,
        duration: 0.8,
        ease: CURTAIN_EASE,
        onComplete: finish,
      });
    };

    const badgeRect = badge.getBoundingClientRect();
    const badgeWidth = badgeRect.width;
    /* clientWidth ignore la barre de défilement : le badge part bien du centre. */
    const viewportWidth = document.documentElement.clientWidth || window.innerWidth;
    const centeredBadgeX = viewportWidth / 2 - (badgeRect.left + badgeWidth / 2);

    gsap.set(words, { yPercent: 105, opacity: 0, scale: 1 });
    gsap.set(final, { opacity: 0 });
    gsap.set(badge, { x: centeredBadgeX });
    gsap.set(dot, { scale: 0, opacity: 1 });
    gsap.set(logoImage, { clipPath: 'circle(0% at 50% 50%)' });
    gsap.set(impact, { yPercent: 100, x: -20, opacity: 0 });
    gsap.set(slogan, { yPercent: 100, opacity: 0 });

    timeline = gsap.timeline({ onComplete: startTransition });

    /* Chaque mot reste affiché 1,50 s : entrée 0,60 s, sortie 0,60 s. */
    WORDS.forEach((word, index) => {
      const element = words[index];
      if (!element) return;
      const start = index * WORD_SLOT;

      timeline!.call(
        () => {
          if (liveRef.current) liveRef.current.textContent = word;
        },
        [],
        start,
      );
      timeline!.fromTo(
        element,
        { yPercent: 105, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.6, ease: PREMIUM_EASE },
        start,
      );
      timeline!.to(element, { scale: 1.02, duration: 0.9, ease: 'sine.inOut' }, start + 0.6);
      timeline!.to(
        element,
        { yPercent: -105, opacity: 0, duration: 0.6, ease: PREMIUM_EASE },
        start + 0.9,
      );
    });

    timeline.call(
      () => {
        wordStage.setAttribute('aria-hidden', 'true');
        final.setAttribute('aria-hidden', 'false');
        if (liveRef.current) liveRef.current.textContent = `IMPACT. ${CAMPAIGN.slogan}`;
      },
      [],
      FINAL_AT,
    );
    timeline.to(final, { opacity: 1, duration: 0.05, ease: 'none' }, FINAL_AT);
    timeline.fromTo(dot, { scale: 0 }, { scale: 1, duration: 0.35, ease: 'back.out(1.7)' }, FINAL_AT);
    timeline.to(
      dot,
      { scale: badgeWidth / 12, opacity: 0, duration: 0.4, ease: PREMIUM_EASE },
      FINAL_AT + 0.35,
    );
    timeline.fromTo(
      logoImage,
      { clipPath: 'circle(0% at 50% 50%)' },
      { clipPath: 'circle(50% at 50% 50%)', duration: 0.4, ease: PREMIUM_EASE },
      FINAL_AT + 0.35,
    );
    timeline.to(badge, { x: 0, duration: 0.7, ease: PREMIUM_EASE }, FINAL_AT + 0.75);
    timeline.to(
      impact,
      { yPercent: 0, x: 0, opacity: 1, duration: 0.7, ease: PREMIUM_EASE },
      FINAL_AT + 0.75,
    );
    timeline.to(
      slogan,
      { yPercent: 0, opacity: 1, duration: 0.15, ease: PREMIUM_EASE },
      FINAL_AT + 1.57,
    );
    timeline.to({}, { duration: 1.1 }, FINAL_AT + 1.72);

    return () => {
      timeline?.kill();
      curtain?.kill();
      document.body.classList.remove('bp-locked');
    };
  }, [onDone, onTransitionStart]);

  return (
    <div
      className="bp-preloader"
      ref={rootRef}
      role="region"
      aria-label="Introduction IMPACT"
    >
      <div className="bp-preloader-center">
        <div className="bp-preloader-word-stage" ref={wordStageRef} aria-hidden="true">
          <div className="bp-preloader-word-mask">
            {WORDS.map((word, index) => (
              <span
                className="bp-preloader-word"
                key={word}
                ref={(element) => {
                  wordRefs.current[index] = element;
                }}
              >
                {word}
              </span>
            ))}
          </div>
        </div>

        <div className="bp-preloader-lockup" ref={finalRef} aria-hidden="true">
          <div className="bp-preloader-badge" ref={badgeRef}>
            <span className="bp-preloader-dot" ref={dotRef} />
            <img className="bp-preloader-lockup-logo" src={logo} alt="Logo IMPACT" ref={logoRef} />
          </div>
          <div className="bp-preloader-lockup-copy">
            <div className="bp-preloader-impact-mask">
              <span className="bp-preloader-impact" ref={impactRef}>
                IMPACT
              </span>
            </div>
            <div className="bp-preloader-slogan-mask">
              <span className="bp-preloader-slogan" ref={sloganRef}>
                {CAMPAIGN.slogan}
              </span>
            </div>
          </div>
        </div>
      </div>

      <span className="bp-preloader-sr" ref={liveRef} role="status" aria-live="polite" aria-atomic="true" />
    </div>
  );
}
