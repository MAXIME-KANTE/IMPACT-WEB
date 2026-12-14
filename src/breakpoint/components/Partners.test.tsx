import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Partners } from './Partners';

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

describe('partner logos', () => {
  it('keeps existing partners and renders the four newly supplied logos', () => {
    render(<Partners />);

    expect(screen.getAllByRole('figure')).toHaveLength(11);

    const newPartners = [
      ['GROUPE ENTREPRENEURS', 'partner-groupe-entrepreneurs.png'],
      ['NDAWI SENEGAL', 'partner-ndawi-senegal.png'],
      ['SAIEN', 'partner-saien.png'],
      ['SOFTAZURE', 'partner-softazure.png'],
      ['U.E.U.P.T', 'UEUPT.webp'],
      ['BDE 2026-2027', 'bde-2026-2027.webp'],
    ];

    for (const [name, filename] of newPartners) {
      expect(screen.getByText(name)).toBeInTheDocument();
      expect(screen.getByRole('img', { name: `Logo ${name}` })).toHaveAttribute(
        'src',
        expect.stringContaining(filename),
      );
    }
  });
});
