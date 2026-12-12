import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Passes } from './Passes';

vi.mock('../lib/motion', () => ({
  MOBILE: '(max-width: 767px)',
  MOTION_OK: '(prefers-reduced-motion: no-preference)',
  gsap: {
    matchMedia: () => ({
      add: vi.fn(),
      revert: vi.fn(),
    }),
  },
  scrubReveal: vi.fn(),
}));

const expectedPillars = [
  {
    name: 'Vie des clubs',
    summary: 'Services rendus aux clubs de SUPDECO.',
    points: [
      'Appui aux bureaux de clubs',
      'Coordination inter-associative',
      'Relais actif sur le campus',
    ],
  },
  {
    name: 'Événementiel',
    summary: "Participation à l'organisation d'événements.",
    points: [
      'Logistique et préparation terrain',
      'Mobilisation des étudiants',
      'Animation de la vie de campus',
    ],
  },
  {
    name: 'BDE précédent',
    summary: 'Ancien membre du Bureau des Étudiants.',
    points: [
      'Maîtrise des rouages du BDE',
      'Expérience directe des projets',
      'Continuité et efficacité dès le jour 1',
      'Connaissance des attentes étudiantes',
    ],
  },
  {
    name: 'Proximité',
    summary: 'Engagement quotidien auprès des promos.',
    points: [
      'Écoute et accompagnement',
      'Lien entre étudiants et campus',
      'Force de proposition concrète',
    ],
  },
];

describe('Ibrahima KA’s campus bilan', () => {
  it('renders the four requested pillars and removes purchase controls and prices', () => {
    render(<Passes />);

    expect(
      screen.getByRole('heading', { level: 2, name: /un parcours au service de supdeco/i }),
    ).toBeInTheDocument();

    const cards = screen.getAllByRole('article');
    expect(cards).toHaveLength(4);

    expectedPillars.forEach((pillar, index) => {
      const card = within(cards[index]);
      expect(card.getByText(pillar.name)).toBeInTheDocument();
      expect(card.getByRole('heading', { name: pillar.summary })).toBeInTheDocument();
      pillar.points.forEach((point) => expect(card.getByText(point)).toBeInTheDocument());
    });

    expect(cards[2]).toHaveClass('bp-pillar-card--featured');
    expect(within(cards[2]).getByText('Expérience clé')).toBeInTheDocument();
    expect(screen.queryByText(/FCFA|LE PLUS PRIS|CHOISIR/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
