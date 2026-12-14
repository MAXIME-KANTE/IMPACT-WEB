import { useLayoutEffect, useRef } from 'react';
import alkhLogo from '../../assets/images/partners/ALKHAMDOULILAH SERVICE INFORMATIQUE.webp';
import expressionLogo from '../../assets/images/partners/Expression.jpeg';
import englishClubLogo from '../../assets/images/partners/CLUB ANGLAIS.webp';
import computerClubLogo from '../../assets/images/partners/CLUB INFORMATIQUE.webp';
import horizonDigitalLogo from '../../assets/images/partners/HORIZON DIGITAL.webp';
import entrepreneursLogo from '../../assets/images/partners/partner-groupe-entrepreneurs.png';
import ndawiLogo from '../../assets/images/partners/partner-ndawi-senegal.png';
import saienLogo from '../../assets/images/partners/partner-saien.png';
import softazureLogo from '../../assets/images/partners/partner-softazure.png';
import ueuptLogo from '../../assets/images/partners/UEUPT.webp';
import bdeLogo from '../../assets/images/partners/bde-2026-2027.webp';
import { MOBILE, MOTION_OK, gsap, scrubReveal } from '../lib/motion';

type Partner = { name: string; logo: string; large?: boolean };

const PARTNERS: Partner[] = [
  { name: 'ALKHAMDOULILAH SERVICE INFORMATIQUE', logo: alkhLogo },
  { name: 'EXPRESSION', logo: expressionLogo },
  { name: 'CLUB ANGLAIS', logo: englishClubLogo },
  { name: 'CLUB INFORMATIQUE', logo: computerClubLogo },
  { name: 'HORIZON DIGITAL', logo: horizonDigitalLogo },
  { name: 'GROUPE ENTREPRENEURS', logo: entrepreneursLogo },
  { name: 'NDAWI SENEGAL', logo: ndawiLogo },
  { name: 'SAIEN', logo: saienLogo },
  { name: 'SOFTAZURE', logo: softazureLogo },
  { name: 'U.E.U.P.T', logo: ueuptLogo },
  { name: 'BDE 2026-2027', logo: bdeLogo, large: true },
];

export function Partners() {
  const sectionRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();

    /* Chaque logo arrive avec sa propre géométrie (angle, décalage, flou),
       réversible au scroll vers le bas comme vers le haut. */
    const build = (amplitude: number) => () => {
      scrubReveal(section.querySelectorAll('.bp-partner-card'), {
        amplitude,
        seed: 1,
        stagger: 6,
      });
      scrubReveal(section.querySelectorAll('.bp-section-head > div > *'), {
        amplitude: amplitude * 0.6,
        seed: 4,
        stagger: 5,
      });
    };

    mm.add(`${MOBILE} and ${MOTION_OK}`, build(0.55));
    mm.add(`(min-width: 768px) and ${MOTION_OK}`, build(1));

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
            <figure
              className={`bp-partner-card${partner.large ? ' bp-partner-card--large' : ''}`}
              key={partner.name}
            >
              <img src={partner.logo} alt={`Logo ${partner.name}`} loading="lazy" />
              <figcaption>{partner.name}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
