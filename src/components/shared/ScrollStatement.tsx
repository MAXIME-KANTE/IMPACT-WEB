import { useEffect, useRef } from 'react';
import styles from './scroll-statement.module.css';

interface ScrollStatementProps {
  text: string;
  label: string;
}

const clamp = (value: number) => Math.max(0, Math.min(1, value));

export function ScrollStatement({ text, label }: ScrollStatementProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let active = false;
    const letters = Array.from(track.querySelectorAll<HTMLElement>('[data-letter]'));

    const update = () => {
      frame = 0;
      const bounds = section.getBoundingClientRect();
      const distance = section.offsetHeight - window.innerHeight;
      const progress = distance > 0 ? clamp(-bounds.top / distance) : 0;
      const viewport = window.innerWidth;
      const x = viewport * 0.65 - progress * (track.scrollWidth + viewport * 0.4);
      track.style.transform = `translate3d(${x}px, 0, 0)`;
      section.style.setProperty('--scroll-progress', String(progress));

      for (const [index, letter] of letters.entries()) {
        const letterX = x + letter.offsetLeft + letter.offsetWidth / 2;
        const reveal = clamp((viewport - letterX) / (viewport * 0.68));
        const remaining = 1 - reveal;
        const direction = index % 2 === 0 ? -1 : 1;
        letter.style.transform = `translate3d(0, ${direction * remaining * 75}%, 0) rotate(${direction * remaining * 16}deg)`;
        letter.style.opacity = String(0.35 + reveal * 0.65);
      }
    };

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    const resize = () => {
      const travel = track.scrollWidth + window.innerWidth * 0.4;
      const scrollDistance = Math.max(window.innerHeight * 2.2, travel * 1.3);
      section.style.setProperty('--scroll-distance', `${scrollDistance}px`);
      schedule();
    };

    const configure = () => {
      if (active) {
        window.removeEventListener('scroll', schedule);
        window.removeEventListener('resize', resize);
        window.cancelAnimationFrame(frame);
        frame = 0;
        active = false;
      }
      track.style.removeProperty('transform');
      section.style.removeProperty('--scroll-progress');
      section.style.removeProperty('--scroll-distance');
      letters.forEach((letter) => {
        letter.style.removeProperty('transform');
        letter.style.removeProperty('opacity');
      });
      delete section.dataset.motion;
      if (motion.matches) return;
      section.dataset.motion = 'enabled';
      active = true;
      window.addEventListener('scroll', schedule, { passive: true });
      window.addEventListener('resize', resize);
      resize();
      document.fonts.ready.then(() => { if (active) resize(); });
    };

    motion.addEventListener('change', configure);
    configure();
    return () => {
      active = false;
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(frame);
      motion.removeEventListener('change', configure);
    };
  }, [text]);

  return (
    <section ref={sectionRef} className={styles.scene} aria-label={label}>
      <div className={styles.sticky}>
        <div className={styles.topline} aria-hidden="true">
          <span>IMPACT · BDE SUPDECO</span>
          <span>FAIRE DÉFILER POUR DÉCOUVRIR</span>
        </div>
        <h2 className={styles.heading} aria-label={text}>
          <span ref={trackRef} className={styles.track} aria-hidden="true">
            {text.split(' ').map((word, wordIndex) => (
              <span className={styles.word} key={`${word}-${wordIndex}`}>
                {Array.from(word).map((letter, letterIndex) => (
                  <span className={styles.letter} data-letter key={`${letter}-${letterIndex}`}>{letter}</span>
                ))}
              </span>
            ))}
          </span>
        </h2>
        <div className={styles.bottomline} aria-hidden="true">
          <span>ENSEMBLE, FAISONS IMPACT.</span>
          <span className={styles.progress}><span /></span>
        </div>
      </div>
    </section>
  );
}
