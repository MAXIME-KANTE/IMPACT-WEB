import hero1Img from '../assets/images/hero-1.jpg';
import candidateImg from '../assets/images/PHOTO.jpg';
import presidentImg from '../assets/images/PHOTO2.jpg';
import communicationImg from '../assets/images/PHOTO3.jpg';
import financeImg from '../assets/images/PHOTO4.jpg';
import relationsImg from '../assets/images/PHOTO5.jpg';
import newsLaunchImg from '../assets/images/hero-1.jpg';
import newsProgramImg from '../assets/images/news-donations.jpg';
import newsCampusImg from '../assets/images/news-veterans.jpg';
import campusImg from '../assets/images/testimonial-building.webp';
import partnerEnglishClubImg from '../assets/images/partner-english-club.png';
import partnerClubInformatiqueImg from '../assets/images/partner-club-informatique.png';
import partnerEntrepriseImg from '../assets/images/partner-logo-app.png';

export const CAMPAIGN = {
  name: 'IMPACT',
  cycle: 'BDE Supdeco 2026-2027',
  slogan: 'Ensemble, écrivons une nouvelle page.',
  pitch:
    'Une vision claire, un programme concret et une équipe engagée pour redonner la parole à chacun.'
} as const;

export interface HeroSlide {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  primaryLabel: string;
  primaryTargetId: string;
  secondaryLabel: string;
  secondaryTargetId: string;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'ensemble',
    eyebrow: 'BDE Supdeco 2026-2027',
    title: 'Ensemble, écrivons une nouvelle page.',
    description:
      'Une vision claire, un programme concret et une équipe engagée pour redonner la parole à chacun.',
    image: hero1Img,
    imageAlt: 'Prise de parole de campagne devant les étudiants réunis dans un amphithéâtre',
    primaryLabel: 'Découvrir la vision',
    primaryTargetId: 'programme',
    secondaryLabel: "Rencontrer l'équipe",
    secondaryTargetId: 'bureau'
  },
  {
    id: 'proximite',
    eyebrow: 'Proximité & action',
    title: 'Un BDE à l\u2019écoute de chaque étudiant.',
    description:
      'Des permanences ouvertes, des sondages réguliers et des décisions expliquées : chaque étudiant garde la parole, toute l\u2019année.',
    image: campusImg,
    imageAlt: 'Façade et esplanade du campus Supdeco',
    primaryLabel: 'Explorer le programme',
    primaryTargetId: 'programme',
    secondaryLabel: 'Proposer une idée',
    secondaryTargetId: 'idees'
  },
  {
    id: 'avenir',
    eyebrow: 'Avenir & réseau',
    title: 'Connecter Supdeco aux opportunités de demain.',
    description:
      'Forums, stages, alumni et partenariats solides : un pont direct entre le campus et le monde professionnel.',
    image: newsCampusImg,
    imageAlt: 'Délégation reçue sur les marches d’un bâtiment institutionnel',
    primaryLabel: 'Voir les partenaires',
    primaryTargetId: 'partenaires',
    secondaryLabel: 'Rejoindre la team',
    secondaryTargetId: 'bureau'
  }
];

export interface ProgramItem {
  id: string;
  title: string;
  summary: string;
  icon: 'economy' | 'education' | 'health' | 'campus';
}

export const PROGRAM: ProgramItem[] = [
  {
    id: 'economie',
    title: 'Économie et emploi',
    summary:
      'Soutenir les entrepreneurs, créer des emplois durables et dynamiser les territoires.',
    icon: 'economy'
  },
  {
    id: 'education',
    title: 'Éducation et jeunesse',
    summary:
      'Des écoles modernes, la formation professionnelle et de vraies opportunités pour les jeunes.',
    icon: 'education'
  },
  {
    id: 'sante',
    title: 'Santé et cohésion',
    summary:
      'Un accès aux soins pour tous et des services publics plus proches des citoyens.',
    icon: 'health'
  },
  {
    id: 'vie-etudiante',
    title: 'Vie étudiante et culture',
    summary:
      'Soirées, semaine d\u2019intégration et événements campus : une vie étudiante qui rassemble et qui dure.',
    icon: 'campus'
  }
];

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  program: string;
  bio: string;
  image?: string;
  initials?: string;
  vacant?: boolean;
}

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'ibrahima-ka',
    name: 'Ibrahima KA',
    role: 'Candidat',
    program: 'Licence 2 Gestion des entreprises',
    bio: 'Porte le projet IMPACT et la vision de la campagne. Il défend une société plus juste, plus prospère et plus solidaire, bâtie avec chaque étudiant.',
    image: candidateImg
  },
  {
    id: 'oumou-diallo',
    name: 'Oumou Khoulsoumy Diallo',
    role: 'Directrice de campagne',
    program: 'Licence 2 Gestion des entreprises',
    bio: 'Coordonne la stratégie et l\u2019ensemble des équipes. Elle pilote le calendrier de campagne et l\u2019articulation entre les pôles.',
    image: presidentImg
  },
  {
    id: 'mouhamed-ndiaye',
    name: 'Mouhamed Ndiaye',
    role: 'Responsable communication',
    program: 'Licence 2 Informatique',
    bio: 'Relaie les actualités et les prises de parole du mouvement sur le campus et sur les réseaux sociaux.',
    image: communicationImg
  },
  {
    id: 'aissatou-thiam',
    name: 'Aïssatou Thiam',
    role: 'Directrice des finances',
    program: 'Licence 2 Informatique',
    bio: 'Gère le budget et les finances de la campagne, avec un engagement de transparence totale sur chaque dépense.',
    image: financeImg
  },
  {
    id: 'mamadou-diallo',
    name: 'Mamadou Diallo',
    role: 'Chargé des relations extérieures',
    program: 'Membre du bureau',
    bio: 'Il construit et entretient les liens avec les partenaires extérieurs — clubs, entreprises et institutions — pour ouvrir la campagne au-delà du campus.',
    image: relationsImg
  },
  {
    id: 'porte-parole',
    name: 'Poste à pourvoir',
    role: 'Porte-parole',
    program: 'Recrutement ouvert',
    bio: 'Porte la voix du candidat dans les médias et sur le terrain. Le poste est ouvert aux étudiants du campus.',
    initials: 'PN',
    vacant: true
  },
  {
    id: 'responsable-programme',
    name: 'Poste à pourvoir',
    role: 'Responsable du programme',
    program: 'Recrutement ouvert',
    bio: 'Prépare les mesures avec des experts et des habitants. Le poste est ouvert aux étudiants du campus.',
    initials: 'PN',
    vacant: true
  }
];

export const CANDIDATE = {
  name: 'Ibrahima KA',
  status: 'Candidat d\u2019IMPACT · Étudiant en Licence 2 Gestion des entreprises',
  sectionTitle: 'Une voix, une vision, un engagement.',
  declaration:
    'Je suis Ibrahima KA, candidat d\u2019IMPACT et étudiant en Licence 2 Gestion des entreprises. Je veux bâtir demain avec chacun d\u2019entre vous : une société plus juste, plus prospère et plus solidaire.',
  image: candidateImg,
  imageAlt: 'Ibrahima KA, candidat de la liste IMPACT au BDE de Supdeco',
  signature: 'Ibrahima KA'
} as const;

export interface StatItem {
  id: string;
  target: number;
  suffix?: string;
  label: string;
  icon: 'events' | 'transparency' | 'partners' | 'goal';
}

export const CAMPAIGN_STATS: StatItem[] = [
  { id: 'events', target: 15, suffix: '+', label: 'Événements prévus', icon: 'events' },
  { id: 'transparency', target: 100, suffix: '%', label: 'Transparence financière', icon: 'transparency' },
  { id: 'partners', target: 20, suffix: '+', label: 'Partenaires mobilisés', icon: 'partners' },
  { id: 'goal', target: 1, label: 'Objectif : Supdeco au sommet', icon: 'goal' }
];

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  role: string;
  initials: string;
}

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'soutien-1',
    quote:
      '« Enfin une liste qui explique ses choix et qui vient chercher l\u2019avis des étudiants avant de décider. C\u2019est exactement ce qu\u2019on attend d\u2019un BDE. »',
    author: 'Aminata S.',
    role: 'L2 Marketing · Déléguée de promo',
    initials: 'AS'
  },
  {
    id: 'soutien-2',
    quote:
      '« Le volet insertion professionnelle me parle particulièrement : des forums utiles, des alumni accessibles, pas juste des promesses de campagne. »',
    author: 'Cheikh D.',
    role: 'L3 Finance · Membre d\u2019association',
    initials: 'CD'
  },
  {
    id: 'soutien-3',
    quote:
      '« J\u2019ai suivi l\u2019atelier programme : les propositions sont chiffrées et réalisables sur une seule année de mandat. Ça change tout. »',
    author: 'Mariam T.',
    role: 'Alumni Supdeco · Promotion 2024',
    initials: 'MT'
  }
];

export const TESTIMONIAL_IMAGE = campusImg;
export const TESTIMONIAL_IMAGE_ALT = 'Bâtiment et esplanade du campus Supdeco';

export interface PartnerItem {
  id: string;
  name: string;
  logo: string;
}

export interface PartnerGroup {
  id: string;
  title: string;
  items: PartnerItem[];
}

export const PARTNER_GROUPS: PartnerGroup[] = [
  {
    id: 'partenaires',
    title: 'Les partenaires qui nous soutiennent',
    items: [
      {
        id: 'english-club',
        name: 'SUPdeCO English Club',
        logo: partnerEnglishClubImg
      },
      {
        id: 'club-informatique',
        name: 'Club Informatique Supdeco Campus Thiès',
        logo: partnerClubInformatiqueImg
      }
    ]
  },
  {
    id: 'entreprises',
    title: 'Les entreprises qui nous soutiennent',
    items: [
      {
        id: 'entreprise-partenaire',
        name: 'Entreprise partenaire',
        logo: partnerEntrepriseImg
      }
    ]
  }
];

export const GALLERY_ITEMS = [
  { id: 'rassemblement', title: 'Rassemblement', caption: 'Le lancement officiel de la campagne' },
  { id: 'tournee', title: 'Tournée de terrain', caption: 'À la rencontre des étudiants, classe par classe' },
  { id: 'jeunes', title: 'Rencontre avec les jeunes', caption: 'Échanges ouverts sur les attentes de la promo' },
  { id: 'atelier', title: 'Atelier du programme', caption: 'Construire les mesures avec les délégués' },
  { id: 'marche', title: 'Marché de quartier', caption: 'Parler concret, loin des amphis' },
  { id: 'reunion', title: 'Réunion publique', caption: 'Restitution et questions ouvertes' }
] as const;

export interface NewsItem {
  id: string;
  category: string;
  date: string;
  title: string;
  excerpt: string;
  fullText: string[];
  image: string;
  imageAlt: string;
}

export const RECENT_NEWS: NewsItem[] = [
  {
    id: 'lancement',
    category: 'Meeting',
    date: 'Janvier 2027',
    title: 'IMPACT lance officiellement sa campagne',
    excerpt:
      'Présentation du candidat, de l\u2019équipe et des trois engagements fondateurs devant les étudiants réunis à l\u2019amphithéâtre.',
    fullText: [
      'Ibrahima KA a présenté la liste IMPACT et son slogan : « Ensemble, écrivons une nouvelle page. » L\u2019occasion de rappeler la méthode : écouter d\u2019abord, proposer ensuite, rendre compte toujours.',
      'L\u2019équipe de campagne a détaillé les trois engagements fondateurs — économie et emploi, éducation et jeunesse, santé et cohésion — ainsi que le calendrier des rencontres sur le campus.'
    ],
    image: newsLaunchImg,
    imageAlt: 'Prise de parole du candidat IMPACT devant les étudiants'
  },
  {
    id: 'atelier-programme',
    category: 'Projet',
    date: 'Janvier 2027',
    title: 'Atelier programme : chiffrer chaque engagement',
    excerpt:
      'Délégués, associations et étudiants se sont réunis pour transformer les intentions en mesures réalistes et finançables.',
    fullText: [
      'Chaque proposition a été passée au crible : coût, faisabilité sur un mandat, partenaires nécessaires. Les mesures retenues seront publiées avec leur budget indicatif.',
      'La transparence financière reste la règle : le budget de campagne et le compte de résultat du BDE seront accessibles à tous les étudiants.'
    ],
    image: newsProgramImg,
    imageAlt: 'Documents de travail et notes de l\u2019atelier programme'
  },
  {
    id: 'tournee-campus',
    category: 'Campus',
    date: 'Février 2027',
    title: 'Tournée campus : retour sur une semaine de terrain',
    excerpt:
      'Cinq jours, douze promotions rencontrées et une centaine de propositions recueillies dans la boîte à idées.',
    fullText: [
      'La tournée a confirmé une attente forte : plus de vie associative, plus de lien avec les alumni et des événements mieux annoncés.',
      'Toutes les propositions recueillies sont en cours de tri et seront publiées, avec une réponse pour chacune, avant le vote.'
    ],
    image: newsCampusImg,
    imageAlt: 'Délégation en déplacement sur les marches d’un bâtiment institutionnel'
  }
];

export const IDEA_BOARD = {
  title: 'Une idée pour Supdeco ?',
  lede:
    'Une remarque, une proposition, un projet : dites-nous ce qui ferait la différence dans votre quotidien. Chaque idée reçoit une réponse.'
} as const;

export const AMBASSADOR = {
  eyebrow: 'Mobilisation',
  title: 'Devenez ambassadeur IMPACT',
  text:
    'Relayez la campagne dans votre promo, organisez une rencontre et faites remonter les attentes du terrain. Nous vous fournissons les supports.',
  action: 'Nous rejoindre'
} as const;
