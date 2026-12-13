import { useLayoutEffect, useRef } from 'react';
import portrait5 from '../../assets/images/team-portrait-5.webp';
import portrait6 from '../../assets/images/team-portrait-6.webp';
import portrait7 from '../../assets/images/team-portrait-7.webp';
import { TEAM, type TeamMember } from '../data';
import { DESKTOP, MOBILE, MOTION_OK, gsap, scrubReveal, unpin } from '../lib/motion';
import { useMediaQuery } from '../lib/useMediaQuery';
import type { DepthScene } from '../lib/depthScene';

const NAMED_TEAM_MEMBERS = TEAM.filter((member) => member.image);
const OPEN_TEAM_ROLES = TEAM.filter((member) => !member.image);
const ADDITIONAL_TEAM_PHOTOS = [
  { src: portrait5, alt: 'Portrait d’un membre de l’équipe en costume bleu et lunettes.' },
  { src: portrait6, alt: 'Portrait d’une membre de l’équipe en uniforme et lunettes.' },
  { src: portrait7, alt: 'Portrait d’un membre de l’équipe en costume tenant un téléphone.' },
];

const PHOTOS = [
  ...NAMED_TEAM_MEMBERS.map((member) => member.image as string),
  ...ADDITIONAL_TEAM_PHOTOS.map((photo) => photo.src),
];

function renderTeamMember(member: TeamMember) {
  return (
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
  );
}

export function TeamDepth() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  const isDesktop = useMediaQuery(DESKTOP);
  /* Réactif : si prefers-reduced-motion bascule en session, l'effet se
     reconstruit pour rester cohérent avec le CSS (grille vs scène 3D). */
  const motionOk = useMediaQuery(MOTION_OK);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !motionOk) return;

    if (!isDesktop) {
      const mm = gsap.matchMedia();

      /* Mobile : titre et kicker entrent une fois, sans flou. */
      mm.add(`${MOBILE} and ${MOTION_OK}`, () => {
        gsap.fromTo(
          '.bp-depth-stage .bp-kicker',
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: section,
              start: 'top 88%',
              once: true,
              invalidateOnRefresh: true,
            },
          },
        );
        if (titleRef.current) {
          gsap.fromTo(
            titleRef.current,
            { opacity: 0, y: 26 },
            {
              opacity: 1,
              y: 0,
              duration: 0.8,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: section,
                start: 'top 84%',
                once: true,
                invalidateOnRefresh: true,
              },
            },
          );
        }
        scrubReveal(section.querySelectorAll('.bp-depth-grid > *'), {
          amplitude: 0.55,
          seed: 5,
          stagger: 4,
        });
      });

      return () => mm.revert();
    }

    if (!canvas) return;

    /* V2 : Three.js (~600 Ko) n'est téléchargé que sur desktop, quand la
       scène 3D est réellement utilisée. Le mobile ne le charge jamais. */
    let scene: DepthScene | null = null;
    let disposed = false;
    import('../lib/depthScene').then(({ createDepthScene }) => {
      if (disposed) return;
      scene = createDepthScene(canvas, PHOTOS);
      scene?.setProgress(timeline.scrollTrigger?.progress ?? 0);
    });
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
      disposed = true;
      scene?.dispose();
    };
  }, [isDesktop, motionOk]);

  return (
    <section className="bp-depth" id="equipe" ref={sectionRef}>
      <canvas className="bp-depth-canvas" ref={canvasRef} aria-hidden="true" />

      <div className="bp-depth-stage">
        <p className="bp-kicker bp-kicker--light">La team</p>
        <h2 className="bp-depth-title" ref={titleRef}>
          Une équipe prête
          <br />
          <span className="bp-outline bp-outline--light">pour l’année</span>
        </h2>
      </div>

      <div className="bp-depth-grid" aria-hidden="false">
        {NAMED_TEAM_MEMBERS.map(renderTeamMember)}
        {ADDITIONAL_TEAM_PHOTOS.map((photo) => (
          <figure key={photo.src} style={{ margin: 0 }}>
            <img src={photo.src} alt={photo.alt} loading="lazy" />
          </figure>
        ))}
        {OPEN_TEAM_ROLES.map(renderTeamMember)}
      </div>
    </section>
  );
}
