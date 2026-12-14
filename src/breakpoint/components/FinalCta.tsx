import { useLayoutEffect, useRef } from 'react';
import logo from '../../assets/images/impact-bde-logo.webp';
import { gsap, scrubReveal, ScrollTrigger, scrollToId, scrollToY } from '../lib/motion';
import { PullTabMenu } from './PullTabMenu';

const DIRECTIONS = ['right', 'left', 'left', 'right', 'right', 'left', 'right', 'left'] as const;

const PROGRAMME = [
  {
    number: '01',
    title: 'Pédagogie & vie académique',
    sections: [
      {
        label: 'Pédagogie',
        text:
          'Système de tutorat & mentorat entre promotions, veille & liaison académique, ateliers de méthode et réussite, Réserve Académique (annales & ressources centralisées), dialogue mensuel avec l’administration.',
      },
      {
        label: 'Vie académique',
        text:
          'Welcome Week+, Supdeco Fest trimestriel avec scènes ouvertes, eSport et mini-marché étudiant, Sup’Sport Days avec tournois inter-promos et journée fitness/santé.',
      },
    ],
  },
  {
    number: '02',
    title: 'Bien-être & santé mentale',
    sections: [
      { label: 'Semaine du Bien-être', text: 'Invités spécialisés et actions de prévention avec ANCS, Croix-Rouge…' },
      { label: 'Écoute & Soutien', text: 'Entretiens anonymes avec des psychologues partenaires et formation de secouristes.' },
      { label: 'FASE', text: 'Mise en place du Fonds d’Assistance et de Solidarité des Étudiants.' },
    ],
  },
  {
    number: '03',
    title: 'Culture & développement personnel',
    sections: [
      { label: 'Culture Fridays', text: 'Projections-débats, cultures africaines & internationales, café littéraire, Semaine Culturelle & Foire des Talents, soutien aux clubs thématiques et sorties culturelles.' },
      { label: 'Skills Boost Workshops', text: 'Prise de parole, leadership, gestion de projet, CV & pitch, soft skills et concours d’éloquence.' },
    ],
  },
  {
    number: '04',
    title: 'Entrepreneuriat & carrière',
    sections: [
      { label: 'Sup’Business Challenge', text: 'Compétition d’idées encadrée par des entrepreneurs, prix pour les meilleurs projets, Vendredi du Pitch et ateliers de co-construction.' },
      { label: 'Carrière Express Week', text: 'Simulations d’entretien, rencontres avec des experts business et mini-forum de stages.' },
    ],
  },
  {
    number: '05',
    title: 'Engagement citoyen & solidarité',
    sections: [
      { label: 'Campus Solidaire', text: 'Collecte de vêtements, don de sang, mentorat scolaire, Panier Solidaires, Eco-Campus & Reboisement, Charte de vie collective et attestations d’engagement citoyen.' },
      { label: 'Supdeco Green', text: 'Sensibilisation écologique, réduction du plastique, tri sélectif et journées « zéro déchet ».' },
    ],
  },
  {
    number: '06',
    title: 'Digital & innovation',
    sections: [
      { label: 'Supdeco Pro-hub Vie Campus', text: 'Planning des activités, inscriptions en ligne, notifications d’événements et espace suggestions.' },
      { label: 'Tech & Innovation Week', text: 'Ateliers IA, assistant IA intégré au Pro-hub pour les études et projets, sensibilisation à l’IA et réductions sur les outils IA : Claude, Gemini, Grok, ChatGPT.' },
    ],
  },
  {
    number: '07',
    title: 'Intégration & communication',
    sections: [
      { label: 'Ambassadeurs de Promo', text: 'Un représentant par promo, remontée d’idées, écoute des affaires internes et appels à projets sportifs & entrepreneuriaux.' },
      { label: 'Campus Voice', text: 'Boîte à idées physique & digitale, vote étudiant pour 1 grand événement par semestre et tableau de suivi public sous 24h : reçue, en traitement, résolue.' },
      { label: 'Réalisation du mois', text: 'Publication rapide des plannings après chaque réunion avec l’administration.' },
    ],
  },
  {
    number: '08',
    title: 'Transparence sur la gestion du BDE',
    sections: [
      { label: 'Open BDE', text: 'Publication systématique des états financiers après chaque événement.' },
      { label: 'Autosuffisance financière', text: 'Activités génératrices de revenus pour le BDE.' },
      { label: 'Rendez-vous du président', text: 'Bilan mensuel en direct sur les réseaux ou en assemblée ouverte, sans filtre.' },
      { label: 'Règle de la double signature', text: 'Accord et signature conjointe du Président, du Trésorier et d’un conseil d’étudiants représentant chaque promo pour tout décaissement.' },
    ],
  },
] as const;

export function FinalCta() {
  const trackRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const mm = gsap.matchMedia();
    /* Contextes conditionnés par prefers-reduced-motion : gsap.matchMedia
       y réagit en direct — activer/désactiver le mode reconstruit ou
       détruit les animations sans laisser de panneaux non positionnés. */
    const MOTION = '(prefers-reduced-motion: no-preference)';

    /* Téléphone : cartes empilées, entrées variées réversibles et compteur
       01/08 ↔ 08/08 piloté par la position de scroll. */
    mm.add(`(max-width: 639px) and ${MOTION}`, () => {
      const cards = Array.from(track.querySelectorAll<HTMLElement>('.bp-program-stack-card'));
      scrubReveal(cards, {
        amplitude: 0.6,
        seed: 1,
        stagger: 4,
        start: 94,
        end: 62,
      });

      const counter = track.querySelector<HTMLElement>('.bp-program-stack-counter');
      const setActive = (index: number) => {
        const label = `${String(index + 1).padStart(2, '0')} / 08`;
        /* Écriture seulement au changement : aria-live ne doit pas spammer
           le lecteur d'écran à chaque frame du scrub. */
        if (counter && counter.textContent !== label) counter.textContent = label;
      };
      const progressTrigger = ScrollTrigger.create({
        trigger: track.querySelector('.bp-program-stack') ?? track,
        start: 'top center',
        end: 'bottom center',
        onUpdate: (self) => setActive(Math.round(self.progress * (cards.length - 1))),
      });

      return () => {
        progressTrigger.kill();
      };
    });

    /* Desktop et tablette : panneaux pilotés par le scroll de la piste. */
    mm.add(`(min-width: 640px) and ${MOTION}`, () => {
    const panels = Array.from(track.querySelectorAll<HTMLElement>('.bp-program-panel'));
    const counter = track.querySelector<HTMLElement>('.bp-program-counter');
    const segments = Array.from(track.querySelectorAll<HTMLButtonElement>('.bp-program-segment'));

    const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
    const setPanelPosition = (position: number) => {
      const sequence = clamp(position, 0, PROGRAMME.length);
      const activeIndex = clamp(Math.round(sequence), 0, PROGRAMME.length - 1);

      if (counter) {
        const label = `${String(activeIndex + 1).padStart(2, '0')} / 08`;
        if (counter.textContent !== label) counter.textContent = label;
      }
      segments.forEach((segment, index) => segment.setAttribute('aria-current', index === activeIndex ? 'step' : 'false'));

      panels.forEach((panel, index) => {
        const distance = sequence - index;
        let offset = 0;

        if (distance < -0.2) {
          if (distance < -1.2) {
            offset = DIRECTIONS[index] === 'right' ? 112 : -112;
          } else {
            const edge = DIRECTIONS[index] === 'right' ? 112 : -112;
            const entered = clamp((distance + 1) / 0.8, 0, 1);
            offset = edge * (1 - entered);
          }
        } else if (distance > 0.8 && index < PROGRAMME.length - 1) {
          const progress = clamp((distance - 0.8) / 0.4, 0, 1);
          const exit = DIRECTIONS[index] === 'right' ? -112 : 112;
          offset = exit * progress;
        }

        gsap.set(panel, {
          xPercent: offset,
          opacity: Math.abs(offset) >= 112 ? 0 : 1,
          zIndex: 10 - Math.abs(index - activeIndex),
        });
      });
    };

    gsap.set(panels, { xPercent: (_index, panel) => {
      const index = panels.indexOf(panel);
      return DIRECTIONS[index] === 'right' ? 112 : -112;
    }, opacity: 0 });
    gsap.set(panels[0], { xPercent: 0, opacity: 1 });
    setPanelPosition(0);

    const position = { value: 0 };
    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: track,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1.2,
        invalidateOnRefresh: true,
      },
    });
    timeline.to(position, {
      value: PROGRAMME.length,
      duration: 1,
      ease: 'none',
      onUpdate: () => setPanelPosition(position.value),
    });

    const trigger = timeline.scrollTrigger;
    return () => {
      trigger?.kill();
      timeline.kill();
      gsap.set(panels, { clearProps: 'xPercent,opacity,zIndex' });
    };
    });

    return () => mm.revert();
  }, []);

  return (
    <>
      <section className="bp-program-track" id="programme" ref={trackRef} aria-label="Programme officiel IMPACT">
        <div className="bp-program-scene">
          <header className="bp-program-header">
            <p>Le programme</p>
            <div className="bp-program-nav" aria-label="Navigation du programme">
              <span className="bp-program-counter" aria-live="polite">01 / 08</span>
              <div className="bp-program-segments">
                {PROGRAMME.map((axis, index) => (
                  <button
                    type="button"
                    className="bp-program-segment"
                    aria-label={`Afficher l’axe ${index + 1} : ${axis.title}`}
                    aria-current={index === 0 ? 'step' : 'false'}
                    key={axis.number}
                    onClick={() => {
                      const rect = trackRef.current?.getBoundingClientRect();
                      if (!rect || !trackRef.current) return;
                      scrollToY(
                        window.scrollY +
                          rect.top +
                          (index / PROGRAMME.length) *
                            (trackRef.current.offsetHeight - window.innerHeight),
                      );
                    }}
                  />
                ))}
              </div>
            </div>
          </header>

          <div className="bp-program-stage">
            {PROGRAMME.map((axis, index) => (
              <article
                className={`bp-program-panel${index % 2 === 1 ? ' bp-program-panel--dark' : ''}`}
                aria-label={`Axe ${axis.number} — ${axis.title}`}
                key={axis.number}
              >
                <div className="bp-program-panel-head">
                  <p className="bp-program-kicker">Axe prioritaire</p>
                  <span className="bp-program-number">{axis.number}</span>
                </div>
                <h2>{axis.title}</h2>
                <div className="bp-program-body">
                  {axis.sections.map((section) => (
                    <section className="bp-program-action" key={section.label}>
                      <h3>{section.label}</h3>
                      <p>{section.text}</p>
                    </section>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="bp-program-stack">
          <header className="bp-program-stack-head">
            <p>Le programme</p>
            <span className="bp-program-stack-counter" aria-live="polite">01 / 08</span>
          </header>
          {PROGRAMME.map((axis, index) => (
            <article
              className={`bp-program-stack-card${index % 2 === 1 ? ' bp-program-panel--dark' : ''}`}
              aria-label={`Axe ${axis.number} — ${axis.title}`}
              key={axis.number}
            >
              <div className="bp-program-panel-head">
                <p className="bp-program-kicker">Axe prioritaire</p>
                <span className="bp-program-number">{axis.number}</span>
              </div>
              <h2>{axis.title}</h2>
              <div className="bp-program-body">
                {axis.sections.map((section) => (
                  <section className="bp-program-action" key={section.label}>
                    <h3>{section.label}</h3>
                    <p>{section.text}</p>
                  </section>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <footer className="bp-footer" id="footer">
        <div className="bp-wrap">
          <div className="bp-footer-intro">
            <div className="bp-footer-meta">
              <span>BDE SUPDECO 2026–2027</span>
              <span>ENSEMBLE, ÉCRIVONS UNE NOUVELLE PAGE</span>
            </div>
            <div className="bp-footer-lockup" aria-label="Ensemble pour Supdeco, liste IMPACT">
              <span>Ensemble</span>
              <img src={logo} alt="Logo officiel IMPACT" />
              <span>Pour Supdeco</span>
            </div>
            <PullTabMenu location="footer" />
          </div>

          <h2 className="bp-footer-word" aria-label="IMPACT">IMPACT</h2>
        </div>

        <div className="bp-footer-dark">
          <div className="bp-wrap bp-footer-dark-inner">
            <img className="bp-footer-dark-logo" src={logo} alt="Logo officiel IMPACT" />
            <nav className="bp-footer-essential" aria-label="Liens essentiels">
              <a href="#candidat" onClick={(event) => { event.preventDefault(); scrollToId('candidat'); }}>Le candidat</a>
              <a href="#poles" onClick={(event) => { event.preventDefault(); scrollToId('poles'); }}>Le bureau</a>
              <a href="#programme" onClick={(event) => { event.preventDefault(); scrollToId('programme'); }}>Le programme</a>
              <a href="#bilan" onClick={(event) => { event.preventDefault(); scrollToId('bilan'); }}>Bilan</a>
            </nav>
            <div className="bp-footer-contact" id="footer-contact">
              <span>Campus Supdeco · Thiès</span>
              <a href="https://instagram.com" target="_blank" rel="noreferrer noopener">Instagram</a>
              <a href="https://tiktok.com" target="_blank" rel="noreferrer noopener">TikTok</a>
            </div>
            <div className="bp-footer-bottom">
              <span>© 2026-2027 Liste IMPACT · BDE SUPDECO</span>
              <span>Mentions légales · Campagne étudiante</span>
              <button type="button" onClick={() => scrollToId('top', 0)}>Retour en haut ↑</button>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
