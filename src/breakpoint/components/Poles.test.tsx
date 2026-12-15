import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Poles } from './Poles';

vi.mock('../lib/useMediaQuery', () => ({
  useMediaQuery: () => false,
}));

vi.mock('../lib/motion', () => ({
  DESKTOP: '(min-width: 768px)',
  gsap: {},
  prefersReducedMotion: () => true,
  ScrollTrigger: {},
  scrollToY: vi.fn(),
  unpin: vi.fn(),
}));

const members: Array<{ name: string; role: string; image?: string; initials?: string }> = [
  {
    name: 'Ibrahima Khalil KA',
    role: "Candidat · Directeur d'Initiative Entrepreneuriale Estudiantine à Supdeco",
    image: 'ibrahima-khalil-ka.webp',
  },
  {
    name: 'Oumou Koulsoumy Diallo',
    role: 'Directrice de Campagne · Présidente du Club Anglais',
    image: 'oumou-koulsoumy-diallo.webp',
  },
  {
    name: 'Moustapha Diop',
    role: "Président de l'organisation IMPACT",
    image: 'moustapha-diop.webp',
  },
  {
    name: 'Mouhamed Ndiaye',
    role: "Dirigeant du Pôle Communication · PDG & Fondateur d'Expression",
    image: 'mouhamed-diaye.webp',
  },
  {
    name: 'Abdou Rahmane',
    role: "Membre de l'Équipe de Communication · Président d'ASI (Alkhamdoulilah Service Informatique)",
    image: 'abdoul-rakhmane.webp',
  },
  {
    name: 'Ndeye Wathie',
    role: "Chargée de la Coordination · Membre de l'Équipe de Coordination",
    image: 'mdeye-wathe.webp',
  },
  {
    name: 'Aissatou Thiam',
    role: 'Ancienne membre du Pôle Communication Digitale (BDE)',
    image: 'aissatou-thiam.webp',
  },
  {
    name: 'Mamadou Diallo',
    role: 'Responsable des relations extérieures',
    image: 'mamadou-diallo.webp',
  },
];

const onOpenMemberProfile = vi.fn();

afterEach(() => {
  cleanup();
  onOpenMemberProfile.mockClear();
});

describe('IMPACT bureau carousel', () => {
  it('renders the bureau members and their roles in order', () => {
    render(<Poles onOpenMemberProfile={onOpenMemberProfile} />);

    expect(screen.getByText('Le bureau')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /l’équipe\s*impact/i })).toBeInTheDocument();

    const cards = screen.getAllByRole('article');
    expect(cards).toHaveLength(members.length);

    members.forEach((member, index) => {
      const card = within(cards[index]);
      expect(card.getByText(String(index + 1).padStart(2, '0'))).toBeInTheDocument();
      expect(card.getByRole('heading', { name: member.name })).toBeInTheDocument();
      expect(card.getByText(member.role)).toBeInTheDocument();

      if (member.image) {
        const image = card.getByRole('img', { name: `Portrait de ${member.name}` });
        expect(image).toHaveAttribute('src', expect.stringContaining(member.image));
      } else {
        expect(card.getByRole('img', { name: `Initiales de ${member.name}` }))
          .toHaveTextContent(member.initials ?? '');
      }
    });

    expect(screen.getByText(/Responsable des relations extérieures/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Membre précédent' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Membre suivant' })).not.toBeInTheDocument();
  });

  it('opens the selected member profile from its bureau card', () => {
    render(<Poles onOpenMemberProfile={onOpenMemberProfile} />);

    fireEvent.click(screen.getByRole('link', { name: 'Voir le profil de Ibrahima Khalil KA' }));

    expect(onOpenMemberProfile).toHaveBeenCalledWith('ibrahima-khalil-ka');
  });
});
