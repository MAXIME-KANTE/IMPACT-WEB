import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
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

const members = [
  {
    name: 'Ibrahima Khalil KA',
    role: "Candidat · Directeur d'Initiative Entrepreneuriale Estudiantine à Supdeco",
    image: 'board-ibrahima-khalil-ka.jpeg',
  },
  {
    name: 'Oumou Koulsoumy Diallo',
    role: 'Directrice de Campagne · Présidente du Club Anglais',
    image: 'board-oumou-koulsoumy-diallo.jpeg',
  },
  {
    name: 'Mouhamed Diaye',
    role: "Dirigeant du Pôle Communication · PDG & Fondateur d'Expression",
    image: 'board-mouhamed-diaye.jpeg',
  },
  {
    name: 'Abdoul Rakhmane',
    role: "Membre de l'Équipe de Communication · Président d'ASI (Alkhamdoulilah Service Informatique)",
    image: 'board-abdoul-rakhmane.jpeg',
  },
  {
    name: 'Mdeye Wathe',
    role: "Chargée de la Coordination · Membre de l'Équipe de Coordination",
    image: 'board-mdeye-wathe.jpeg',
  },
  {
    name: 'Aissatou Faye',
    role: 'Ancienne membre du Pôle Communication Digitale (BDE)',
    image: 'board-aissatou-faye.jpeg',
  },
];

describe('IMPACT bureau carousel', () => {
  it('renders only the six people and roles found in the supplied profile PDFs in order', () => {
    render(<Poles />);

    expect(screen.getByText('03 — Le bureau')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /l’équipe\s*impact/i })).toBeInTheDocument();

    const cards = screen.getAllByRole('article');
    expect(cards).toHaveLength(members.length);

    members.forEach((member, index) => {
      const card = within(cards[index]);
      expect(card.getByText(String(index + 1).padStart(2, '0'))).toBeInTheDocument();
      expect(card.getByRole('heading', { name: member.name })).toBeInTheDocument();
      expect(card.getByText(member.role)).toBeInTheDocument();

      const image = card.getByRole('img', { name: `Portrait de ${member.name}` });
      expect(image).toHaveAttribute('src', expect.stringContaining(member.image));
    });

    expect(screen.queryByText(/Relations extérieures/i)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Membre précédent' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Membre suivant' })).toBeInTheDocument();
  });
});
