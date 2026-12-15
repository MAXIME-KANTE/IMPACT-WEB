import entrepreneursLogo from '../assets/images/partners/partner-groupe-entrepreneurs.webp';
import englishClubLogo from '../assets/images/partners/CLUB ANGLAIS.webp';
import asiLogo from '../assets/images/partners/ALKHAMDOULILAH SERVICE INFORMATIQUE.webp';
import expressionLogo from '../assets/images/partners/Expression.webp';

export interface MemberProfileDetails {
  eyebrow: string;
  alias?: string;
  tags: string[];
  presentation: string[];
  contributionsTitle: string;
  contributions: Array<{ area: string; detail: string }>;
  highlight?: { title: string; description: string; image: string; imageAlt: string };
}

export const MEMBER_PROFILES: Record<string, MemberProfileDetails> = {
  'ibrahima-khalil-ka': {
    eyebrow: 'Fiche profil · Le candidat',
    tags: ['Candidat', 'Ancien du BDE', 'Entrepreneuriat étudiant', 'Art oratoire'],
    presentation: [
      "Porteur de la candidature du parti, Ibrahima Khalil KA incarne un leadership de terrain forgé par l'action étudiante et l'entrepreneuriat à Supdeco. Ancien membre du BDE de l'année passée, il a activement contribué à la vie du campus en participant à l'organisation de nombreux événements étudiants.",
      "Directeur d'une initiative entrepreneuriale estudiantine au sein de l'école, il a notamment fondé une entreprise qui a assuré la gestion de la cafétéria de Supdeco durant l'année académique 2026. Orateur reconnu, il met son sens de l'initiative, sa capacité à fédérer et son expérience concrète de gestion au service de son engagement.",
    ],
    contributionsTitle: 'Parcours, responsabilités et atouts',
    contributions: [
      { area: 'Candidature', detail: 'Candidat principal, porteur du projet et de la vision du parti.' },
      {
        area: 'Entrepreneuriat à Supdeco',
        detail:
          "Directeur d'une initiative entrepreneuriale estudiantine (Groupe d'Entrepreneurs) et fondateur de l'entreprise ayant géré la cafétéria de l'école pendant l'année académique 2026.",
      },
      {
        area: 'BDE & Vie de Campus',
        detail:
          "Ancien membre du Bureau des Étudiants (BDE) de l'année passée, impliqué dans l'organisation de nombreux événements sur le campus.",
      },
      {
        area: 'Art Oratoire',
        detail: "Très bon orateur, doté d'une forte aisance à l'oral et d'une capacité à convaincre.",
      },
    ],
    highlight: {
      title: "Initiative entrepreneuriale : Groupe d'Entrepreneurs",
      description:
        "Créée au sein de Supdeco et dirigée par Ibrahima Khalil KA, cette entreprise étudiante a notamment assuré la gestion opérationnelle de la cafétéria de l'école au cours de l'année académique 2026.",
      image: entrepreneursLogo,
      imageAlt: "Logo du Groupe d'Entrepreneurs",
    },
  },
  'oumou-koulsoumy-diallo': {
    eyebrow: 'Fiche profil · Direction de campagne',
    tags: ['Direction de campagne', 'Présidente du Club Anglais', 'L2 Gestion'],
    presentation: [
      "En qualité de directrice de campagne, Oumou Koulsoumy Diallo pilote la stratégie de mobilisation et veille à la cohérence des actions menées sur le terrain. Son sens de l'organisation et sa capacité à fédérer les équipes font d'elle un pilier central de la dynamique du parti.",
      "Étudiante en Licence 2 (L2) Gestion, elle allie des compétences solides en pilotage et en management à un fort engagement associatif en tant que présidente du Club Anglais, où elle encourage le leadership, l'ouverture et la prise de parole.",
    ],
    contributionsTitle: 'Rôles et parcours',
    contributions: [
      {
        area: 'Direction de Campagne',
        detail:
          'Directrice de campagne : pilotage stratégique, coordination des équipes et conduite des actions de mobilisation.',
      },
      {
        area: 'Club Anglais',
        detail:
          'Présidente du Club Anglais (SUPDECO English Club) : animation, leadership et développement des activités du club.',
      },
      {
        area: 'Parcours Académique',
        detail:
          'Étudiante en Licence 2 (L2) Gestion, apportant méthode, rigueur organisationnelle et vision managériale.',
      },
    ],
    highlight: {
      title: 'SUPDECO English Club · Présidence',
      description:
        "En tant que présidente du Club Anglais (« Speak to connect, learn to lead »), Oumou Koulsoumy Diallo impulse une dynamique d'échange, d'expression et de leadership au sein de la communauté étudiante.",
      image: englishClubLogo,
      imageAlt: 'Logo du SUPDECO English Club',
    },
  },
  'mouhamed-diaye': {
    eyebrow: 'Fiche profil · Équipe & partenaires',
    tags: ['Direction de la communication', 'Conseiller & coach en art oratoire', 'L2 Informatique'],
    presentation: [
      "À la croisée de la communication stratégique, de l'éloquence et du numérique, Mouhamed Ndiaye dirige le pôle communication du parti avec rigueur et créativité. Également PDG et fondateur d'Expression, partenaire officiel du parti, il met son leadership entrepreneurial et sa maîtrise de l'expression publique au service du collectif.",
      "Orateur reconnu, il intervient comme conseiller et coach en art oratoire pour structurer les discours et renforcer la force de conviction. Son parcours en Licence 2 (L2) Informatique complète ce profil en alliant culture technique et communication moderne.",
    ],
    contributionsTitle: "Rôles et domaines d'expertise",
    contributions: [
      {
        area: 'Pôle Communication',
        detail:
          "Dirigeant du pôle communication du parti : pilotage de l'image, des messages clés et de la prise de parole.",
      },
      {
        area: 'Expression (Partenaire)',
        detail: "PDG et fondateur d'Expression, structure partenaire du parti.",
      },
      {
        area: 'Art Oratoire',
        detail:
          'Conseiller et coach en art oratoire : expertise confirmée en éloquence et préparation à la prise de parole en public.',
      },
      {
        area: 'Parcours Académique',
        detail:
          'Étudiant en Licence 2 (L2) Informatique, associant compétences numériques et sens de la communication.',
      },
    ],
    highlight: {
      title: 'Partenaire officiel : Expression',
      description:
        "Fondée et dirigée par Mouhamed Ndiaye (PDG), Expression est une structure partenaire du parti, engagée aux côtés du pôle communication et de l'accompagnement en art oratoire.",
      image: expressionLogo,
      imageAlt: 'Logo de la structure Expression',
    },
  },
  'abdoul-rakhmane': {
    eyebrow: 'Fiche profil · Équipe de communication',
    alias: 'Alias « ALKHAMDOULILAH »',
    tags: ['L2 Informatique', 'Développement Web & Apps', 'Art oratoire', 'Professeur de philosophie'],
    presentation: [
      "Profil résolument polyvalent, Abdou Rahmane, connu sous l'alias ALKHAMDOULILAH, est membre de l'équipe de communication du parti et président d'ASI (Alkhamdoulilah Service Informatique). Étudiant en Licence 2 (L2) Informatique, il conçoit des applications et des sites web tout en apportant une solide maîtrise de l'art oratoire.",
      "Ancien membre du BDE et figure éminente du Club Informatique, où il a contribué à l'organisation de nombreux événements, il se distingue également par sa passion pour la philosophie, discipline qu'il enseigne à des élèves de Terminale.",
    ],
    contributionsTitle: 'Rôles, engagements et expertise',
    contributions: [
      {
        area: 'Équipe de Communication',
        detail: "Membre actif de l'équipe de communication du parti.",
      },
      {
        area: 'ASI · Direction',
        detail: "Président d'ASI (Alkhamdoulilah Service Informatique), structure dédiée aux services informatiques.",
      },
      {
        area: 'Développement & L2 Info',
        detail:
          "Étudiant en Licence 2 Informatique, spécialisé en développement d'applications et de sites web.",
      },
      {
        area: 'Engagement Étudiant',
        detail:
          "Ancien membre du BDE (année précédente) et membre éminent du Club Informatique, impliqué dans l'organisation de plusieurs événements.",
      },
      {
        area: 'Art Oratoire & Philosophie',
        detail:
          "Orateur confirmé et professeur de philosophie auprès d'élèves de Terminale, alliant esprit critique et éloquence.",
      },
    ],
    highlight: {
      title: 'ASI · Alkhamdoulilah Service Informatique',
      description:
        "Présidée par Abdou Rahmane, ASI (Alkhamdoulilah Service Informatique) incarne son engagement dans le secteur des services informatiques et du développement numérique.",
      image: asiLogo,
      imageAlt: 'Logo d’ASI · Alkhamdoulilah Service Informatique',
    },
  },
  'mdeye-wathe': {
    eyebrow: 'Fiche profil · Équipe de coordination',
    tags: ['Équipe de coordination', 'Coordination du parti', 'L2 Transports et Logistique'],
    presentation: [
      "Membre active de l'équipe de coordination, Ndeye Wathie occupe la fonction de chargée de la coordination au niveau du parti. Par son sens de l'organisation et sa rigueur, elle contribue à la fluidité des actions et à la bonne articulation des initiatives portées par le collectif.",
      "Étudiante en Licence 2 (L2) Transports et Logistique, elle s'appuie sur une formation axée sur la logistique et l'organisation pour accompagner le suivi opérationnel des projets et renforcer l'efficacité de la coordination interne.",
    ],
    contributionsTitle: 'Rôles et parcours',
    contributions: [
      {
        area: 'Équipe de Coordination',
        detail: "Membre à part entière de l'équipe de coordination du parti.",
      },
      {
        area: 'Coordination du Parti',
        detail:
          'Chargée de la coordination : organisation, suivi opérationnel et liaison entre les différentes activités du parti.',
      },
      {
        area: 'Parcours Académique',
        detail:
          "Étudiante en Licence 2 (L2) Transports et Logistique, apportant méthode, sens de l'organisation et rigueur opérationnelle.",
      },
    ],
  },
  'aissatou-thiam': {
    eyebrow: 'Fiche profil · Communication digitale & informatique',
    tags: ['Communication digitale', 'Ancienne du BDE', 'Club Informatique', 'L2 Informatique'],
    presentation: [
      'Étudiante en Licence 2 (L2) Informatique, Aissatou Thiam associe une formation technique solide à une expérience concrète en communication numérique. Elle a notamment évolué au sein du pôle communication digitale du dernier BDE (Bureau des Étudiants), contribuant à la visibilité et au rayonnement des actions étudiantes.',
      "Également membre du Club Informatique, elle reste connectée à l'écosystème technologique et associatif, mettant sa polyvalence numérique au service des projets collectifs.",
    ],
    contributionsTitle: 'Expériences et parcours',
    contributions: [
      {
        area: 'Communication Digitale (BDE)',
        detail: 'Membre du pôle communication digitale lors du dernier mandat du Bureau des Étudiants (BDE).',
      },
      {
        area: 'Club Informatique',
        detail: 'Membre du Club Informatique, en lien avec les activités et la communauté informatique.',
      },
      {
        area: 'Parcours Académique',
        detail:
          'Étudiante en Licence 2 (L2) Informatique, développant des bases solides en informatique et outils numériques.',
      },
    ],
  },
  'moustapha-diop': {
    eyebrow: 'Fiche profil · Présidence',
    tags: ['Président', "Organisation IMPACT", 'Direction du collectif'],
    presentation: [
      "Moustapha Diop préside l'organisation IMPACT. Il porte la ligne du collectif, veille à la cohérence des actions menées par les pôles et représente l'organisation auprès des étudiants et des partenaires.",
      "À la tête de l'organisation, il coordonne les équipes et suit la mise en œuvre du programme, dans une logique d'écoute et de transparence.",
    ],
    contributionsTitle: 'Rôle et responsabilités',
    contributions: [
      {
        area: 'Présidence',
        detail: "Président de l'organisation IMPACT : direction du collectif et arbitrage des décisions.",
      },
      {
        area: 'Coordination des pôles',
        detail:
          'Liaison entre les pôles (communication, coordination, relations extérieures) pour garder une action cohérente.',
      },
      {
        area: 'Représentation',
        detail:
          "Porte-parole de l'organisation auprès des étudiants, de l'administration et des partenaires.",
      },
    ],
  },
  'mamadou-diallo': {
    eyebrow: 'Fiche profil · Relations extérieures',
    tags: ['Relations extérieures', 'Partenariats', 'L2 Gestion des entreprises'],
    presentation: [
      "Mamadou Diallo est responsable des relations extérieures d'IMPACT. Il fait le lien entre l'organisation et les partenaires, les structures du campus et les institutions.",
      "Il a été adjoint du ministre des Finances du BDE 2025-2026. Il est aussi étudiant en Licence 2 Gestion des entreprises.",
      "Son rôle est de construire et d'entretenir des contacts utiles pour le collectif, et de porter les demandes de l'organisation auprès de ses interlocuteurs.",
    ],
    contributionsTitle: 'Rôle et responsabilités',
    contributions: [
      {
        area: 'Relations extérieures',
        detail:
          "Responsable des relations extérieures : contacts, suivi des échanges et représentation de l'organisation vers l'extérieur.",
      },
      {
        area: 'Partenariats',
        detail:
          'Recherche et suivi des partenaires qui accompagnent les activités du collectif.',
      },
      {
        area: 'Ouverture',
        detail:
          'Lien avec les acteurs du campus et les organisations proches, pour élargir les opportunités offertes aux étudiants.',
      },
      {
        area: 'BDE 2025-2026 · Finances',
        detail:
          'Adjoint du ministre des Finances du BDE 2025-2026.',
      },
      {
        area: 'Parcours académique',
        detail: 'Étudiant en Licence 2 Gestion des entreprises.',
      },
    ],
  },
};
