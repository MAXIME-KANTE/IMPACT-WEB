import alkhLogo from '../../assets/images/partners/ALKHAMDOULILAH SERVICE INFORMATIQUE.webp';
import expressionLogo from '../../assets/images/partners/Expression.jpeg';
import englishClubLogo from '../../assets/images/partners/CLUB ANGLAIS.webp';
import computerClubLogo from '../../assets/images/partners/CLUB INFORMATIQUE.webp';
import horizonDigitalLogo from '../../assets/images/partners/HORIZON DIGITAL.webp';

const PARTNERS = [
  { name: 'ALKHAMDOULILAH SERVICE INFORMATIQUE', logo: alkhLogo },
  { name: 'EXPRESSION', logo: expressionLogo },
  { name: 'CLUB ANGLAIS', logo: englishClubLogo },
  { name: 'CLUB INFORMATIQUE', logo: computerClubLogo },
  { name: 'HORIZON DIGITAL', logo: horizonDigitalLogo },
];

export function Partners() {
  return (
    <section className="bp-section bp-partners" id="partenaires">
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
