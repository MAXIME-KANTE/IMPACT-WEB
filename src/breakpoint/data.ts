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
import gallery01 from '../assets/gallery/gallery-01.webp';
import gallery02 from '../assets/gallery/gallery-02.webp';
import gallery03 from '../assets/gallery/gallery-03.webp';
import gallery04 from '../assets/gallery/gallery-04.webp';
import gallery05 from '../assets/gallery/gallery-05.webp';
import gallery06 from '../assets/gallery/gallery-06.webp';
import gallery07 from '../assets/gallery/gallery-07.webp';
import gallery08 from '../assets/gallery/gallery-08.webp';
import gallery09 from '../assets/gallery/gallery-09.webp';
import gallery10 from '../assets/gallery/gallery-10.webp';
import gallery11 from '../assets/gallery/gallery-11.webp';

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
  date: 'Élections · 12 février 2026',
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
    date: '15',
    day: 'Mardi · Déc.',
    title: 'Prise de contact officielle de la tendance IMPACT avec les étudiants du campus',
  },
  {
    date: '17',
    day: 'Jeudi · Déc.',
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
  { id: 'g1', title: 'Le bureau', caption: 'Portrait 1', image: gallery01 },
  { id: 'g2', title: 'Le bureau', caption: 'Portrait 2', image: gallery02 },
  { id: 'g3', title: 'Le bureau', caption: 'Portrait 3', image: gallery03 },
  { id: 'g4', title: 'Le bureau', caption: 'Portrait 4', image: gallery04 },
  { id: 'g5', title: 'Le bureau', caption: 'Portrait 5', image: gallery05 },
  { id: 'g6', title: 'Le bureau', caption: 'Portrait 6', image: gallery06 },
  { id: 'g7', title: 'Le bureau', caption: 'Portrait 7', image: gallery07 },
  { id: 'g8', title: 'Le bureau', caption: 'Portrait 8', image: gallery08 },
  { id: 'g9', title: 'Le bureau', caption: 'Portrait 9', image: gallery09 },
  { id: 'g10', title: 'Le bureau', caption: 'Portrait 10', image: gallery10 },
  { id: 'g11', title: 'Le bureau', caption: 'Portrait 11', image: gallery11 },
];
