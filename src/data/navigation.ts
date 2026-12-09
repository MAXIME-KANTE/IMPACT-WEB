export interface NavItem {
  id: string;
  label: string;
  href: string;
}

export const CAMPAIGN_CONTACTS = {
  whatsapp: 'https://chat.whatsapp.com/EFhYWHBE0lpCKuMca1kBDH?s=cl&p=i&iam=2',
  whatsappLabel: 'Groupe WhatsApp officiel',
  campus: 'Campus Supdeco',
  instagram: 'https://www.instagram.com/',
  tiktok: 'https://www.tiktok.com/',
  linkedin: 'https://www.linkedin.com/'
} as const;

export const MAIN_NAV_ITEMS: NavItem[] = [
  { id: 'accueil', label: 'Accueil', href: '/' },
  { id: 'candidat', label: 'Le candidat', href: '/candidat' },
  { id: 'vision', label: 'Programme', href: '/programme' },
  { id: 'bureau', label: 'Le bureau', href: '/bureau' },
  { id: 'partenaires', label: 'Partenaires', href: '/partenaires' },
  { id: 'actualites', label: 'Actualités', href: '/actualites' },
  { id: 'galerie', label: 'Galerie', href: '/galerie' },
  { id: 'soutiens', label: 'Soutiens', href: '/soutiens' },
  { id: 'participer', label: 'Participer', href: '/participer' }
];

const legacyRoutes: Record<string, string> = {
  '#hero': '/', '#candidat': '/candidat', '#programme': '/programme', '#bureau': '/bureau',
  '#partenaires': '/partenaires', '#actualites': '/actualites', '#galerie': '/galerie',
  '#idees': '/participer', '#soutiens': '/soutiens'
};

export function legacyPath(hash: string) {
  return legacyRoutes[hash];
}
