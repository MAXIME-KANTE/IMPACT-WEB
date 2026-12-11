import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App, { INTRO_SESSION_KEY } from './App';

vi.mock('./breakpoint/components/Preloader', () => ({
  Preloader: ({
    onTransitionStart,
    onDone,
  }: {
    onTransitionStart: () => void;
    onDone: () => void;
  }) => (
    <div data-testid="preloader">
      <button type="button" onClick={onTransitionStart}>
        Passer l’intro →
      </button>
      <button type="button" onClick={onDone}>
        Terminer l’intro
      </button>
    </div>
  ),
}));

vi.mock('./breakpoint/Experience', () => ({
  Experience: ({ started }: { started: boolean }) => (
    <main data-testid="hero" data-started={String(started)}>
      <img src="/assets/hero-test.jpg" alt="Équipe IMPACT réunie sur le campus" />
    </main>
  ),
}));

beforeEach(() => {
  sessionStorage.clear();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('App intro state', () => {
  it('shows the Hero directly when the intro is already complete in this session', () => {
    sessionStorage.setItem(INTRO_SESSION_KEY, 'true');

    render(<App />);

    expect(screen.queryByTestId('preloader')).not.toBeInTheDocument();
    expect(screen.getByTestId('hero')).toHaveAttribute('data-started', 'true');
    expect(screen.getByRole('img', { name: 'Équipe IMPACT réunie sur le campus' }))
      .toHaveAttribute('src', '/assets/hero-test.jpg');
  });

  it('persists the skip action and starts the Hero', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /passer l’intro/i }));

    expect(sessionStorage.getItem(INTRO_SESSION_KEY)).toBe('true');
    expect(screen.getByTestId('hero')).toHaveAttribute('data-started', 'true');

    fireEvent.click(screen.getByRole('button', { name: 'Terminer l’intro' }));
    expect(screen.queryByTestId('preloader')).not.toBeInTheDocument();
  });

  it('renders the skip action and Hero image at a mobile viewport', () => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 375 });
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 812 });
    vi.stubGlobal(
      'matchMedia',
      vi.fn((query: string) => ({
        matches: query === '(max-width: 768px)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(() => true),
      })),
    );

    render(<App />);

    fireEvent(window, new Event('resize'));
    expect(window.matchMedia('(max-width: 768px)').matches).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: /passer l’intro/i }));
    expect(screen.getByRole('img', { name: 'Équipe IMPACT réunie sur le campus' }))
      .toHaveAttribute('src', '/assets/hero-test.jpg');
    expect(window.innerWidth).toBe(375);
    expect(window.innerHeight).toBe(812);
  });
});
