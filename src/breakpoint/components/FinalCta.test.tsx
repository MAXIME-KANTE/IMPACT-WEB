import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FinalCta } from './FinalCta';

vi.mock('../lib/motion', () => ({
  gsap: {
    set: vi.fn(),
    from: vi.fn(),
    fromTo: vi.fn(),
    matchMedia: vi.fn(() => ({ add: vi.fn(), revert: vi.fn() })),
    utils: { toArray: vi.fn(() => []) },
    timeline: vi.fn(() => ({
      to: vi.fn(),
      kill: vi.fn(),
      scrollTrigger: { kill: vi.fn() },
    })),
  },
  ScrollTrigger: {},
  hasReducedMotion: () => false,
  prefersReducedMotion: () => false,
  scrubReveal: vi.fn(),
  scrollToId: vi.fn(),
  scrollToY: vi.fn(),
}));

const TITLES = [
  'Pédagogie & vie académique',
  'Bien-être & santé mentale',
  'Culture & développement personnel',
  'Entrepreneuriat & carrière',
  'Engagement citoyen & solidarité',
  'Digital & innovation',
  'Intégration & communication',
  'Transparence sur la gestion du BDE',
];

describe('programme IMPACT', () => {
  afterEach(cleanup);

  it('renders all eight official axes and navigation counters', () => {
    render(<FinalCta />);

    const section = screen.getByRole('region', { name: 'Programme officiel IMPACT' });
    const panels = within(section).getAllByRole('article');
    expect(panels.length).toBeGreaterThanOrEqual(8);

    TITLES.forEach((title) => {
      expect(within(section).getAllByRole('heading', { level: 2, name: title }).length).toBeGreaterThan(0);
    });

    expect(within(section).getAllByText('Le programme').length).toBeGreaterThan(0);
    expect(within(section).getAllByRole('button', { name: /Afficher l’axe/i })).toHaveLength(8);
  });

  it('includes the exact key pillars and removes the old vote CTA', () => {
    render(<FinalCta />);

    const section = screen.getByRole('region', { name: 'Programme officiel IMPACT' });
    expect(within(section).getAllByText(/Welcome Week\+/i).length).toBeGreaterThan(0);
    expect(within(section).getAllByText(/Open BDE/i).length).toBeGreaterThan(0);
    expect(within(section).queryByText(/Le campus est à vous/i)).not.toBeInTheDocument();
  });
});
