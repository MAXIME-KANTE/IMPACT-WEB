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
gsap.registerPlugin(CustomEase);
const PREMIUM_EASE = CustomEase.create('impactPremium', 'M0,0 C0.22,1 0.36,1 1,1');
const CURTAIN_EASE = CustomEase.create('impactCurtain', 'M0,0 C0.76,0 0.24,1 1,1');

export function Preloader({ onTransitionStart, onDone }: PreloaderProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const wordStageRef = useRef<HTMLDivElement>(null);
  const wordRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const indexRef = useRef<HTMLSpanElement>(null);
  const liveRef = useRef<HTMLSpanElement>(null);
  const finalRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);
  const logoRef = useRef<HTMLImageElement>(null);
  const impactRef = useRef<HTMLSpanElement>(null);
  const sloganRef = useRef<HTMLSpanElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const exitRef = useRef<(() => void) | null>(null);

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
    const progress = { value: 0 };

    const updateProgress = () => {
      const value = Math.round(progress.value);
      if (countRef.current) countRef.current.textContent = String(value).padStart(3, '0');
      if (barRef.current) barRef.current.style.transform = `scaleX(${progress.value / 100})`;
    };
    updateProgress();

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

    exitRef.current = startTransition;

    const badgeRect = badge.getBoundingClientRect();
    const badgeWidth = badgeRect.width;
    const centeredBadgeX = window.innerWidth / 2 - (badgeRect.left + badgeWidth / 2);

    gsap.set(words, { yPercent: 105, opacity: 0, scale: 1 });
    gsap.set(final, { opacity: 0 });
    gsap.set(badge, { x: centeredBadgeX });
    gsap.set(dot, { scale: 0, opacity: 1 });
    gsap.set(logoImage, { clipPath: 'circle(0% at 50% 50%)' });
    gsap.set(impact, { yPercent: 100, x: -20, opacity: 0 });
    gsap.set(slogan, { yPercent: 100, opacity: 0 });

    timeline = gsap.timeline({ onComplete: startTransition });
    timeline.to(
      progress,
      { value: 85, duration: 25, ease: 'none', onUpdate: updateProgress },
      0,
    );

    WORDS.forEach((word, index) => {
      const element = words[index];
      if (!element) return;
      const start = index * 5;

      timeline.call(
        () => {
          if (indexRef.current) indexRef.current.textContent = `${String(index + 1).padStart(2, '0')} / 05`;
          if (liveRef.current) liveRef.current.textContent = word;
        },
        [],
        start,
      );
      timeline.fromTo(
        element,
        { yPercent: 105, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.6, ease: PREMIUM_EASE },
        start,
      );
      timeline.to(element, { scale: 1.02, duration: 3.8, ease: 'sine.inOut' }, start + 0.6);
      timeline.to(
        element,
        { yPercent: -105, opacity: 0, duration: 0.6, ease: PREMIUM_EASE },
        start + 4.4,
      );
    });

    timeline.fromTo(
      progress,
      { value: 85 },
      { value: 100, duration: 2.6, ease: 'none', onUpdate: updateProgress, immediateRender: false },
      25,
    );
    timeline.call(
      () => {
        wordStage.setAttribute('aria-hidden', 'true');
        final.setAttribute('aria-hidden', 'false');
        if (liveRef.current) liveRef.current.textContent = `IMPACT. ${CAMPAIGN.slogan}`;
      },
      [],
      25,
    );
    timeline.to(final, { opacity: 1, duration: 0.05, ease: 'none' }, 25);
    timeline.fromTo(dot, { scale: 0 }, { scale: 1, duration: 0.35, ease: 'back.out(1.7)' }, 25);
    timeline.to(
      dot,
      { scale: badgeWidth / 12, opacity: 0, duration: 0.4, ease: PREMIUM_EASE },
      25.35,
    );
    timeline.fromTo(
      logoImage,
      { clipPath: 'circle(0% at 50% 50%)' },
      { clipPath: 'circle(50% at 50% 50%)', duration: 0.4, ease: PREMIUM_EASE },
      25.35,
    );
    timeline.to(badge, { x: 0, duration: 0.7, ease: PREMIUM_EASE }, 25.75);
    timeline.to(
      impact,
      { yPercent: 0, x: 0, opacity: 1, duration: 0.7, ease: PREMIUM_EASE },
      25.75,
    );
    timeline.to(
      slogan,
      { yPercent: 0, opacity: 1, duration: 0.15, ease: PREMIUM_EASE },
      26.57,
    );
    timeline.to({}, { duration: 1.1 }, 26.72);

    return () => {
      timeline?.kill();
      curtain?.kill();
      exitRef.current = null;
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
      <div className="bp-preloader-top">
        <span>{CAMPAIGN.cycle}</span>
      </div>

      <div className="bp-preloader-center">
        <div className="bp-preloader-word-stage" ref={wordStageRef} aria-hidden="true">
          <span className="bp-preloader-index" ref={indexRef}>
            01 / 05
          </span>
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

      <div className="bp-preloader-bottom">
        <button
          className="bp-preloader-skip"
          type="button"
          onClick={() => exitRef.current?.()}
        >
          Passer l’intro →
        </button>
        <span className="bp-preloader-bar" aria-hidden="true">
          <span ref={barRef} />
        </span>
        <span className="bp-preloader-count" ref={countRef} aria-label="Progression">
          000
        </span>
      </div>
    </div>
  );
}
