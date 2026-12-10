import { useEffect, useRef } from 'react';
import logo from '../../assets/images/impact-bde-logo.webp';
import { CAMPAIGN } from '../data';
import { gsap, prefersReducedMotion } from '../lib/motion';

interface PreloaderProps {
  onDone: () => void;
}

export function Preloader({ onDone }: PreloaderProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLParagraphElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (prefersReducedMotion()) {
      onDone();
      return;
    }

    document.body.classList.add('bp-locked');
    const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#/';
    const word = CAMPAIGN.name;
    let step = 0;
    const scramble = window.setInterval(() => {
      step += 1;
      const revealed = Math.floor(step / 3);
      if (wordRef.current) {
        wordRef.current.textContent = word
          .split('')
          .map((char, index) =>
            index < revealed ? char : glyphs[Math.floor(Math.random() * glyphs.length)],
          )
          .join('');
      }
      if (revealed > word.length) window.clearInterval(scramble);
    }, 55);

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      window.clearInterval(scramble);
      document.body.classList.remove('bp-locked');
      onDone();
    };

    /* Filet de sécurité : le contenu ne reste jamais bloqué par le preloader. */
    const safety = window.setTimeout(finish, 5200);

    const counter = { value: 0 };
    const tl = gsap.timeline({ onComplete: finish });

    tl.to(counter, {
      value: 100,
      duration: 1.5,
      ease: 'power2.inOut',
      onUpdate: () => {
        const rounded = Math.round(counter.value);
        if (countRef.current) countRef.current.textContent = String(rounded).padStart(3, '0');
        if (barRef.current) barRef.current.style.transform = `scaleX(${counter.value / 100})`;
      },
    })
      .to('.bp-preloader-mid', { opacity: 1, duration: 0.4, ease: 'power2.out' }, 0.1)
      .to(root, { yPercent: -100, duration: 0.9, ease: 'power4.inOut' }, '+=0.12');

    return () => {
      window.clearTimeout(safety);
      window.clearInterval(scramble);
      document.body.classList.remove('bp-locked');
      tl.kill();
    };
  }, [onDone]);

  return (
    <div className="bp-preloader" ref={rootRef} role="status" aria-live="polite">
      <div className="bp-preloader-top">
        <img className="bp-preloader-logo" src={logo} alt="Logo IMPACT" />
        <span>{CAMPAIGN.cycle}</span>
      </div>

      <div className="bp-preloader-mid" style={{ opacity: 0 }}>
        <p className="bp-preloader-word" ref={wordRef}>
          {CAMPAIGN.name}
        </p>
        <p className="bp-preloader-sub">{CAMPAIGN.slogan}</p>
      </div>

      <div className="bp-preloader-bottom">
        <span className="bp-preloader-bar" aria-hidden="true">
          <span ref={barRef} />
        </span>
        <span className="bp-preloader-count" ref={countRef}>
          000
        </span>
      </div>
    </div>
  );
}
