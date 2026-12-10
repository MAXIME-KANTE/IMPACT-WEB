import { useLayoutEffect, useRef } from 'react';
import { MEDIA, TEAM } from '../data';
import { DESKTOP, gsap, prefersReducedMotion, unpin } from '../lib/motion';
import { useMediaQuery } from '../lib/useMediaQuery';
import { createDepthScene } from '../lib/depthScene';

const PHOTOS = [
  ...TEAM.filter((member) => member.image).map((member) => member.image as string),
  MEDIA.hero,
  MEDIA.campus,
  MEDIA.launch,
  MEDIA.news,
];

export function TeamDepth() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  const isDesktop = useMediaQuery(DESKTOP);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!isDesktop || !section || !canvas || prefersReducedMotion()) return;

    const scene = createDepthScene(canvas, PHOTOS);
    const title = titleRef.current;

    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: '+=2600',
        pin: true,
        scrub: 1,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        pinSpacing: true,
        onUpdate: (self) => scene?.setProgress(self.progress),
      },
    });

    if (title) {
      timeline.fromTo(
        title,
        { filter: 'blur(14px)', opacity: 0.32 },
        { filter: 'blur(0px)', opacity: 1, ease: 'none', duration: 0.34 },
        0,
      );
    }

    return () => {
      const trigger = timeline.scrollTrigger;
      /* kill(true) d'abord : il rétablit l'épingle avant que le tween ne meure */
      trigger?.kill(true);
      timeline.kill();
      unpin(section);
      if (title) gsap.set(title, { clearProps: 'opacity,filter' });
      scene?.dispose();
    };
  }, [isDesktop]);

  return (
    <section className="bp-depth" id="equipe" ref={sectionRef}>
      <canvas className="bp-depth-canvas" ref={canvasRef} aria-hidden="true" />

      <div className="bp-depth-stage">
        <p className="bp-kicker bp-kicker--light">02 — La team</p>
        <h2 className="bp-depth-title" ref={titleRef}>
          Une équipe prête
          <br />
          <span className="bp-outline bp-outline--light">pour l’année</span>
        </h2>
        <p className="bp-sms-text" style={{ maxWidth: '44ch', color: 'rgba(250,248,245,0.68)' }}>
          Cinq visages, deux postes ouverts, une seule règle : dire ce qu’on fait, faire ce qu’on dit.
        </p>
      </div>

      <div className="bp-depth-foot">
        <span>05 membres · 02 postes à pourvoir</span>
        <span>Portraits N&amp;B · profondeur Z</span>
      </div>

      <div className="bp-depth-grid" aria-hidden="false">
        {TEAM.map((member) => (
          <figure key={member.id} style={{ margin: 0 }}>
            {member.image ? (
              <img src={member.image} alt={`${member.name} — ${member.role}`} loading="lazy" />
            ) : (
              <div
                style={{
                  aspectRatio: '3 / 4',
                  display: 'grid',
                  placeItems: 'center',
                  border: '1px solid rgba(250,248,245,0.2)',
                  fontFamily: 'var(--font-display)',
                  fontSize: '2rem',
                  color: 'rgba(250,248,245,0.6)',
                }}
              >
                {member.initials}
              </div>
            )}
            <figcaption style={{ marginTop: 8, fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'rgba(250,248,245,0.7)' }}>
              {member.name}
              <br />
              <span style={{ color: 'rgba(250,248,245,0.45)' }}>{member.role}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
