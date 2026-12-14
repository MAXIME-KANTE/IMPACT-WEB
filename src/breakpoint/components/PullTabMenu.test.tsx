import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PullTabMenu } from './PullTabMenu';

const { scrollToId } = vi.hoisted(() => ({ scrollToId: vi.fn() }));

vi.mock('../lib/motion', () => ({
  gsap: {
    set: vi.fn(),
    to: vi.fn(),
    timeline: vi.fn(() => ({ to: vi.fn(), kill: vi.fn() })),
  },
  prefersReducedMotion: () => false,
  scrollToId,
}));

describe('PullTabMenu', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('creates independent controls for the header and footer menus', () => {
    render(
      <>
        <PullTabMenu location="header" />
        <PullTabMenu location="footer" />
      </>,
    );

    const buttons = screen.getAllByRole('button', { name: /Ouvrir le menu IMPACT/i });
    expect(buttons).toHaveLength(2);
    expect(buttons[0].getAttribute('aria-controls')).not.toBe(buttons[1].getAttribute('aria-controls'));
  });

  it('opens, navigates through Lenis, and closes after choosing a destination', () => {
    render(<PullTabMenu location="header" />);

    fireEvent.click(screen.getByRole('button', { name: /Ouvrir le menu IMPACT/i }));
    expect(screen.getByRole('button', { name: /Fermer le menu IMPACT/i })).toHaveAttribute(
      'aria-expanded',
      'true',
    );

    fireEvent.click(screen.getByRole('link', { name: /Le candidat/i }));
    expect(scrollToId).toHaveBeenCalledWith('candidat');
    expect(screen.getByRole('button', { name: /Ouvrir le menu IMPACT/i })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });

  it('closes on Escape and on an outside click', () => {
    render(
      <>
        <PullTabMenu location="footer" />
        <button type="button">Outside</button>
      </>,
    );

    fireEvent.click(screen.getByRole('button', { name: /Ouvrir le menu IMPACT/i }));
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.getByRole('button', { name: /Ouvrir le menu IMPACT/i })).toHaveAttribute(
      'aria-expanded',
      'false',
    );

    fireEvent.click(screen.getByRole('button', { name: /Ouvrir le menu IMPACT/i }));
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Outside' }));
    expect(screen.getByRole('button', { name: /Ouvrir le menu IMPACT/i })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });
});
