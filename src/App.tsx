import { useCallback, useState } from 'react';
import { Preloader } from './components/preloader/Preloader';
import { TopUtilityBar } from './components/header/TopUtilityBar';
import { SiteHeader } from './components/header/SiteHeader';
import { HeroCarousel } from './components/hero/HeroCarousel';
import { EngagementStrip } from './components/banners/EngagementStrip';
import { IdeaBoard } from './components/banners/DonateNowBar';
import { PracticeAreas } from './components/sections/PracticeAreas';
import { Testimonials } from './components/sections/Testimonials';
import { TeamSection } from './components/sections/TeamSection';
import { EmblemsStrip } from './components/sections/EmblemsStrip';
import { Gallery } from './components/sections/Gallery';
import { AttorneySpotlight } from './components/sections/AttorneySpotlight';
import { StatsBand } from './components/sections/StatsBand';
import { RecentNews } from './components/sections/RecentNews';
import { SiteFooter } from './components/sections/SiteFooter';
import { BackToTop } from './components/sections/BackToTop';
import { CampaignModals, type ActiveModalState } from './components/modals/CampaignModals';
import {
  CAMPAIGN_STATS,
  HERO_SLIDES,
  PARTNER_GROUPS,
  PROGRAM,
  RECENT_NEWS,
  TEAM_MEMBERS,
  TESTIMONIALS,
  TESTIMONIAL_IMAGE,
  TESTIMONIAL_IMAGE_ALT
} from './data/campaign';

export function App() {
  const [modal, setModal] = useState<ActiveModalState>(null);
  const [preloaderDone, setPreloaderDone] = useState(false);

  const handlePreloaderDone = useCallback(() => setPreloaderDone(true), []);

  return (
    <>
      {!preloaderDone && <Preloader onDone={handlePreloaderDone} />}

      <a href="#main-content" className="skip-link">
        Aller au contenu principal
      </a>

      <TopUtilityBar onJoinTeam={() => setModal({ type: 'join' })} />

      <SiteHeader onOpenProgram={() => setModal({ type: 'program' })} />

      <main id="main-content" tabIndex={-1}>
        <HeroCarousel slides={HERO_SLIDES} started={preloaderDone} />

        <EngagementStrip onJoin={() => setModal({ type: 'join' })} />

        <PracticeAreas items={PROGRAM} onOpenProgram={() => setModal({ type: 'program' })} />

        <IdeaBoard />

        <Testimonials
          items={TESTIMONIALS}
          image={TESTIMONIAL_IMAGE}
          imageAlt={TESTIMONIAL_IMAGE_ALT}
        />

        <TeamSection
          members={TEAM_MEMBERS}
          onSelectMember={(member) => setModal({ type: 'team', member })}
        />

        <EmblemsStrip groups={PARTNER_GROUPS} />

        <Gallery />

        <AttorneySpotlight onReadSpeech={() => setModal({ type: 'speech' })} />

        <StatsBand items={CAMPAIGN_STATS} />

        <RecentNews
          articles={RECENT_NEWS}
          onOpenArticle={(article) => setModal({ type: 'article', article })}
        />
      </main>

      <SiteFooter
        onOpenProgram={() => setModal({ type: 'program' })}
        onJoin={() => setModal({ type: 'join' })}
      />

      <BackToTop />

      <CampaignModals modal={modal} onClose={() => setModal(null)} />
    </>
  );
}

export default App;
