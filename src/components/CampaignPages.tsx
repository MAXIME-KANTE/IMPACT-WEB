import { HeroCarousel } from './hero/HeroCarousel';
import { ScrollStatement } from './shared/ScrollStatement';
import { EngagementStrip } from './banners/EngagementStrip';
import { IdeaBoard } from './banners/DonateNowBar';
import { PracticeAreas } from './sections/PracticeAreas';
import { Testimonials } from './sections/Testimonials';
import { TeamSection } from './sections/TeamSection';
import { EmblemsStrip } from './sections/EmblemsStrip';
import { Gallery } from './sections/Gallery';
import { AttorneySpotlight } from './sections/AttorneySpotlight';
import { StatsBand } from './sections/StatsBand';
import { RecentNews } from './sections/RecentNews';
import type { ActiveModalState } from './modals/CampaignModals';
import { CAMPAIGN_STATS, HERO_SLIDES, PARTNER_GROUPS, PROGRAM, RECENT_NEWS, TEAM_MEMBERS, TESTIMONIALS, TESTIMONIAL_IMAGE, TESTIMONIAL_IMAGE_ALT } from '../data/campaign';

interface CampaignPagesProps {
  path: string;
  started: boolean;
  openModal: (modal: ActiveModalState) => void;
}

const headings: Record<string, { eyebrow: string; title: string; description: string }> = {
  '/candidat': { eyebrow: 'Notre candidat', title: 'Une ambition pour Supdeco.', description: 'Découvrez la personne qui porte la vision IMPACT et son engagement auprès des étudiants.' },
  '/programme': { eyebrow: 'Notre vision', title: 'Des idées aux actions.', description: 'Découvrez les engagements qui dessinent notre projet pour le campus.' },
  '/bureau': { eyebrow: 'Notre équipe', title: 'Ensemble, nous faisons IMPACT.', description: 'Rencontrez les étudiants engagés derrière la campagne.' },
  '/partenaires': { eyebrow: 'Notre réseau', title: 'Avancer ensemble, plus loin.', description: 'Les clubs et partenaires qui accompagnent notre mouvement.' },
  '/actualites': { eyebrow: 'La campagne', title: 'Les dernières actualités.', description: 'Retrouvez les temps forts et les nouvelles du mouvement IMPACT.' },
  '/galerie': { eyebrow: 'En images', title: 'La campagne sur le terrain.', description: 'Revivez les rencontres et les moments partagés avec vous.' },
  '/soutiens': { eyebrow: 'Vos voix', title: 'Une campagne collective.', description: 'Les témoignages de celles et ceux qui font vivre IMPACT.' },
  '/participer': { eyebrow: 'À vous la parole', title: 'Construisons la suite ensemble.', description: 'Partagez vos idées et rejoignez le mouvement.' }
};

export function CampaignPages({ path, started, openModal }: CampaignPagesProps) {
  if (path === '/') return <><HeroCarousel slides={HERO_SLIDES} started={started} /><ScrollStatement label="Notre mouvement" text="Ensemble, écrivons une nouvelle page." /></>;
  const heading = headings[path];
  if (!heading) return <section className="page-intro"><div className="container"><span className="eyebrow">IMPACT</span><h1>Page introuvable.</h1><p>Cette page n’existe pas ou a été déplacée.</p><a className="btn-primary" href="/">Retour à l’accueil</a></div></section>;

  return (
    <>
      <div className="page-intro"><div className="container"><span className="eyebrow">{heading.eyebrow}</span><h1>{heading.title}</h1><p>{heading.description}</p></div></div>
      <ScrollStatement key={path} label={heading.eyebrow} text={heading.title} />
      {path === '/candidat' && <><AttorneySpotlight onReadSpeech={() => openModal({ type: 'speech' })} /><StatsBand items={CAMPAIGN_STATS} /></>}
      {path === '/programme' && <PracticeAreas items={PROGRAM} onOpenProgram={() => openModal({ type: 'program' })} />}
      {path === '/bureau' && <TeamSection members={TEAM_MEMBERS} onSelectMember={(member) => openModal({ type: 'team', member })} />}
      {path === '/partenaires' && <EmblemsStrip groups={PARTNER_GROUPS} />}
      {path === '/actualites' && <RecentNews articles={RECENT_NEWS} onOpenArticle={(article) => openModal({ type: 'article', article })} />}
      {path === '/galerie' && <Gallery />}
      {path === '/soutiens' && <Testimonials items={TESTIMONIALS} image={TESTIMONIAL_IMAGE} imageAlt={TESTIMONIAL_IMAGE_ALT} />}
      {path === '/participer' && <><EngagementStrip onJoin={() => openModal({ type: 'join' })} /><IdeaBoard /></>}
    </>
  );
}
