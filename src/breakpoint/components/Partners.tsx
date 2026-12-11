import { useLayoutEffect, useRef } from 'react';
import alkhLogo from '../../assets/images/partners/ALKHAMDOULILAH SERVICE INFORMATIQUE.webp';
import expressionLogo from '../../assets/images/partners/Expression.jpeg';
import englishClubLogo from '../../assets/images/partners/CLUB ANGLAIS.webp';
import computerClubLogo from '../../assets/images/partners/CLUB INFORMATIQUE.webp';
import horizonDigitalLogo from '../../assets/images/partners/HORIZON DIGITAL.webp';
import { MOBILE, MOTION_OK, gsap } from '../lib/motion';

const PARTNERS = [
  { name: 'ALKHAMDOULILAH SERVICE INFORMATIQUE', logo: alkhLogo },
  { name: 'EXPRESSION', logo: expressionLogo },
  { name: 'CLUB ANGLAIS', logo: englishClubLogo },
  { name: 'CLUB INFORMATIQUE', logo: computerClubLogo },
  { name: 'HORIZON DIGITAL', logo: horizonDigitalLogo },
];

export function Partners() {
  const sectionRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();
    mm.add(`${MOBILE} and ${MOTION_OK}`, () => {
      gsap.from(section.querySelectorAll('.bp-partner-card'), {
        opacity: 0,
        y: 18,
        duration: 0.55,
        stagger: 0.07,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: section.querySelector('.bp-partners-grid') ?? section,
          start: 'top 84%',
          once: true,
        },
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section className="bp-section bp-partners" id="partenaires" ref={sectionRef}>
      <div className="bp-wrap">
        <div className="bp-section-head">
          <div>
            <p className="bp-kicker">Nos partenaires</p>
            <h2 className="bp-h2">À nos côtés</h2>
          </div>
          <p className="bp-lede">
            Merci aux clubs et partenaires qui soutiennent les projets du campus.
          </p>
        </div>

        <div className="bp-partners-grid">
          {PARTNERS.map((partner) => (
            <figure className="bp-partner-card" key={partner.name}>
              <img src={partner.logo} alt={`Logo ${partner.name}`} loading="lazy" />
              <figcaption>{partner.name}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
