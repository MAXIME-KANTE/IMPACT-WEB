import React from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { useHeroLogic } from './useHeroLogic';
import { CANDIDATE, type HeroSlide } from '../../data/campaign';
import candidatePortrait from '../../assets/images/candidate-cutout.png';
import styles from './hero.module.css';

interface HeroCarouselProps {
  slides: HeroSlide[];
  started: boolean;
}

export const HeroCarousel: React.FC<HeroCarouselProps> = ({ slides, started }) => {
  const { activeIndex, isPaused, setIsPaused, goTo, next, prev } = useHeroLogic(
    slides.length,
    started
  );
  const activeSlide = slides[activeIndex];

  const scrollTo = (targetId: string) => {
    const target = document.getElementById(targetId);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="hero"
      className={styles.hero}
      aria-roledescription="carrousel"
      aria-label="Temps forts de la campagne"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') next();
        if (event.key === 'ArrowLeft') prev();
      }}
    >
      <div className={styles.slidesTrack}>
        {slides.map((slide, index) => {
          const isActive = index === activeIndex;
          return (
            <div
              key={slide.id}
              className={`${styles.slide} ${isActive ? styles.slideActive : ''}`}
              aria-hidden={!isActive}
            >
              <img
                src={slide.image}
                alt={slide.imageAlt}
                width={1600}
                height={900}
                className={styles.slideImage}
                fetchPriority={index === 0 ? 'high' : 'auto'}
              />
              <div className={styles.slideScrim} aria-hidden="true" />
            </div>
          );
        })}
      </div>

      <div className={styles.nameBackdrop} aria-hidden="true">
        <span>IBRAHIMA</span>
        <span>KA</span>
      </div>
      <img
        className={styles.candidatePortrait}
        src={candidatePortrait}
        alt={CANDIDATE.imageAlt}
        width={520}
        height={709}
        fetchPriority="high"
      />
      <div className={styles.candidateCaption}>
        <strong>{CANDIDATE.name}</strong>
        <span>Candidat de la liste IMPACT</span>
      </div>

      <div className={`container ${styles.contentWrap}`}>
        <div key={activeSlide.id} className={styles.content} aria-live="polite">
          <span className={styles.eyebrow}>{activeSlide.eyebrow}</span>
          <h1 className={styles.title}>{activeSlide.title}</h1>
          <p className={styles.description}>{activeSlide.description}</p>
          <div className={styles.actions}>
            <button
              type="button"
              className="btn-primary"
              onClick={() => scrollTo(activeSlide.primaryTargetId)}
            >
              {activeSlide.primaryLabel}
              <ArrowRight size={15} aria-hidden="true" />
            </button>
            <button
              type="button"
              className={styles.secondaryLink}
              onClick={() => scrollTo(activeSlide.secondaryTargetId)}
            >
              {activeSlide.secondaryLabel}
            </button>
          </div>
        </div>
      </div>

      <button
        type="button"
        className={`${styles.arrowBtn} ${styles.arrowPrev}`}
        onClick={prev}
        aria-label="Diapositive précédente"
      >
        <ChevronLeft size={24} aria-hidden="true" />
      </button>

      <button
        type="button"
        className={`${styles.arrowBtn} ${styles.arrowNext}`}
        onClick={next}
        aria-label="Diapositive suivante"
      >
        <ChevronRight size={24} aria-hidden="true" />
      </button>

      <div className={`container ${styles.controlsBar}`}>
        <div className={styles.dots} role="tablist" aria-label="Choisir une diapositive">
          {slides.map((slide, index) => {
            const selected = index === activeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-label={`Diapositive ${index + 1} : ${slide.eyebrow}`}
                className={`${styles.dotBtn} ${selected ? styles.dotBtnActive : ''}`}
                onClick={() => goTo(index)}
              />
            );
          })}
        </div>

        <button
          type="button"
          className={styles.pauseBtn}
          aria-label={isPaused ? 'Reprendre le diaporama' : 'Mettre en pause le diaporama'}
          onClick={() => setIsPaused((paused) => !paused)}
        >
          {isPaused ? <Play size={13} aria-hidden="true" /> : <Pause size={13} aria-hidden="true" />}
        </button>
      </div>
    </section>
  );
};
