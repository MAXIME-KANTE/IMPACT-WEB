import heroImg from '../assets/candidate/ibrahima-ka-hero.png';
import p2 from '../assets/images/PHOTO2.jpg';
import p3 from '../assets/images/PHOTO3.jpg';
import p4 from '../assets/images/PHOTO4.jpg';
import p5 from '../assets/images/PHOTO5.jpg';
import campusImg from '../assets/images/PHOTO5.jpg';
import newsLaunchImg from '../assets/candidate/ibrahima-ka-hero.png';
import newsCampusImg from '../assets/images/PHOTO5.jpg';
import boardCandidatePortrait from '../assets/team/ibrahima-khalil-ka.png';
import boardDirectorPortrait from '../assets/team/oumou-koulsoumy-diallo.jpeg';
import boardMouhamedPortrait from '../assets/team/mouhamed-diaye.jpeg';
import boardAbdoulPortrait from '../assets/team/abdoul-rakhmane.jpeg';
import boardMdeyePortrait from '../assets/team/mdeye-wathe.jpeg';
import boardAissatouPortrait from '../assets/team/aissatou-thiam.jpeg';
import boardMoustaphaPortrait from '../assets/team/moustapha-diop.webp';
import boardMamadouPortrait from '../assets/team/mamadou-diallo.webp';
import ndawiSenegalLogo from '../assets/images/partners/partner-ndawi-senegal.png';

export const MEDIA = {
  hero: heroImg,
  campus: campusImg,
  launch: newsLaunchImg,
  news: newsCampusImg,
};

export const CAMPAIGN = {
  name: 'IMPACT',
  cycle: 'BDE Supdeco 2026-2027',
  slogan: 'Ensemble, écrivons une nouvelle page.',
  date: 'Élections — 12 février 2026',
  city: 'Campus de Thiès',
} as const;

export const MANIFESTO = [
  'IMPACT, c’est une liste qui écoute avant de décider. Nous voulons un BDE ouvert,',
  'des événements qui rassemblent, et un budget que chaque étudiant peut vérifier.',
  'Pas de promesse en l’air : un programme écrit, chiffré, et tenu.',
].join(' ');

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  image?: string;
  initials?: string;
}

export const BOARD_MEMBERS: TeamMember[] = [
  {
    id: 'ibrahima-khalil-ka',
    name: 'Ibrahima Khalil KA',
    role: "Candidat · Directeur d'Initiative Entrepreneuriale Estudiantine à Supdeco",
    image: boardCandidatePortrait,
  },
  {
    id: 'oumou-koulsoumy-diallo',
    name: 'Oumou Koulsoumy Diallo',
    role: 'Directrice de Campagne · Présidente du Club Anglais',
    image: boardDirectorPortrait,
  },
  {
    id: 'moustapha-diop',
    name: 'Moustapha Diop',
    role: "Président de l'organisation IMPACT",
    image: boardMoustaphaPortrait,
  },
  {
    id: 'mouhamed-diaye',
    name: 'Mouhamed Ndiaye',
    role: "Dirigeant du Pôle Communication · PDG & Fondateur d'Expression",
    image: boardMouhamedPortrait,
  },
  {
    id: 'abdoul-rakhmane',
    name: 'Abdou Rahmane',
    role: "Membre de l'Équipe de Communication · Président d'ASI (Alkhamdoulilah Service Informatique)",
    image: boardAbdoulPortrait,
  },
  {
    id: 'mdeye-wathe',
    name: 'Mdeye Wathe',
    role: "Chargée de la Coordination · Membre de l'Équipe de Coordination",
    image: boardMdeyePortrait,
  },
  {
    id: 'aissatou-thiam',
    name: 'Aissatou Thiam',
    role: 'Ancienne membre du Pôle Communication Digitale (BDE)',
    image: boardAissatouPortrait,
  },
  {
    id: 'mamadou-diallo',
    name: 'Mamadou Diallo',
    role: 'Responsable des relations extérieures',
    image: boardMamadouPortrait,
  },
];

export interface Pole {
  id: string;
  index: string;
  title: string;
  line: string;
  text: string;
  image: string;
}

export const POLES: Pole[] = [
  {
    id: 'soirees',
    index: '01',
    title: 'Soirées',
    line: 'Des nuits qui rassemblent',
    text: 'Quatre soirées campus par an, une billetterie claire et des artistes locaux sur scène.',
    image: heroImg,
  },
  {
    id: 'wei',
    index: '02',
    title: 'WEI',
    line: 'Le week-end fondateur',
    text: 'Trois jours d’intégration, un budget annoncé à l’avance et zéro surprise sur place.',
    image: p2,
  },
  {
    id: 'sport',
    index: '03',
    title: 'Sport',
    line: 'Le campus en mouvement',
    text: 'Tournois inter-promos, créneaux libres et une équipe qui représente Supdeco.',
    image: p5,
  },
  {
    id: 'culture',
    index: '04',
    title: 'Culture',
    line: 'La scène étudiante',
    text: 'Scène ouverte, ciné-club et débats : la culture n’attend pas la fin des cours.',
    image: p3,
  },
  {
    id: 'partenariats',
    index: '05',
    title: 'Partenariats',
    line: 'Des avantages concrets',
    text: 'Des tarifs négociés avec les commerces du campus et des entreprises partenaires.',
    image: newsLaunchImg,
  },
  {
    id: 'goodies',
    index: '06',
    title: 'Goodies',
    line: 'L’identité de la promo',
    text: 'Une collection dessinée avec les étudiants, produite en série limitée.',
    image: p4,
  },
];

export interface FaqItem {
  q: string;
  a: string;
}

export const FAQ: FaqItem[] = [
  {
    q: 'Comment voter le 12 février ?',
    a: 'Le scrutin se tient en ligne depuis ton espace étudiant, de 8 h à 20 h. Un lien te sera envoyé par mail la veille. Tu peux aussi voter sur les stands du hall principal avec ta carte étudiante.',
  },
  {
    q: 'Combien coûte le WEI ?',
    a: 'Le WEI est annoncé à 35 000 FCFA tout compris : transport, hébergement, repas et activités. Le Pass VIP inclut une réduction de 5 000 FCFA.',
  },
  {
    q: 'Où trouver les stands de campagne ?',
    a: 'Du lundi au vendredi, de 10 h à 16 h, dans le hall principal et devant la bibliothèque. Les mercredis, l’équipe tient une permanence ouverte à tous.',
  },
  {
    q: 'Les soirées sont-elles accessibles à tous ?',
    a: 'Oui. Chaque soirée prévoit une jauge étudiante à tarif réduit et un créneau sans alcool. Les étudiants de première année ont une entrée prioritaire.',
  },
  {
    q: 'Comment rejoindre l’équipe ?',
    a: 'Deux postes sont ouverts : ressources humaines et événements. Écris-nous via le formulaire ou passe au stand, nous répondons en 48 h.',
  },
];

export interface Sms {
  id: string;
  from: string;
  text: string;
  tone: 'ink' | 'sand' | 'accent';
}

export const SMS_WALL: Sms[] = [
  {
    id: 's1',
    from: 'Aminata S. · L2 Marketing',
    text: 'Enfin une liste qui explique ses choix avant de décider. Ça change tout.',
    tone: 'sand',
  },
  {
    id: 's2',
    from: 'Cheikh D. · L3 Finance',
    text: 'Le volet insertion pro me parle. Des forums utiles, pas juste des promesses.',
    tone: 'ink',
  },
  {
    id: 's3',
    from: 'IMPACT',
    text: 'Merci ! Le programme complet est en ligne, et le budget sera publié chaque mois.',
    tone: 'accent',
  },
  {
    id: 's4',
    from: 'Mariam T. · Alumni 2024',
    text: 'J’ai suivi l’atelier programme : les mesures sont chiffrées et tenables.',
    tone: 'sand',
  },
  {
    id: 's5',
    from: 'Ibrahima KA · Candidat',
    text: 'On passe vous voir en amphi cette semaine. Dites-nous ce qui bloque.',
    tone: 'ink',
  },
];

export interface CalendarItem {
  date: string;
  day: string;
  title: string;
  place?: string;
  partnerLogo?: string;
}

export const CALENDAR: CalendarItem[] = [
  {
    date: '03',
    day: 'Mardi · Fév.',
    title: 'Prise de contact officielle de la tendance IMPACT avec les étudiants du campus',
  },
  {
    date: '05',
    day: 'Jeudi · Fév.',
    title: 'Grande surprise avec tous les étudiants du campus',
    place: 'Avec notre partenaire Ndawi Sénégal',
    partnerLogo: ndawiSenegalLogo,
  },
];

export interface GalleryItem {
  id: string;
  title: string;
  caption: string;
  image: string;
}

export const GALLERY: GalleryItem[] = [
  { id: 'g2', title: 'La direction', caption: 'Oumou Koulsoumy Diallo', image: boardDirectorPortrait },
  { id: 'g3', title: 'Communication', caption: 'Mouhamed Ndiaye', image: boardMouhamedPortrait },
  { id: 'g4', title: 'Communication', caption: 'Abdou Rahmane', image: boardAbdoulPortrait },
  { id: 'g5', title: 'Coordination', caption: 'Mdeye Wathe', image: boardMdeyePortrait },
  { id: 'g6', title: 'Communication digitale', caption: 'Aissatou Thiam', image: boardAissatouPortrait },
];
