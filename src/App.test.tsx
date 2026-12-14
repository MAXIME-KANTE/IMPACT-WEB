import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';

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
  Experience: ({
    started,
    onOpenMemberProfile,
  }: {
    started: boolean;
    onOpenMemberProfile: (memberId: string) => void;
  }) => (
    <main data-testid="hero" data-started={String(started)}>
      <img src="/assets/hero-test.jpg" alt="Équipe IMPACT réunie sur le campus" />
      <button type="button" onClick={() => onOpenMemberProfile('ibrahima-khalil-ka')}>
        Ouvrir le profil d’Ibrahima
      </button>
    </main>
  ),
}));

vi.mock('./breakpoint/components/MemberProfilePage', () => ({
  MemberProfilePage: ({
    memberId,
    onBack,
  }: {
    memberId: string;
    onBack: () => void;
  }) => (
    <main data-testid="member-profile">
      <h1>{memberId === 'ibrahima-khalil-ka' ? 'Ibrahima Khalil KA' : memberId}</h1>
      <button type="button" onClick={onBack}>
        Retour au bureau
      </button>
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
  it('replays the preloader on every mount, even after a previous run in the same session', () => {
    sessionStorage.setItem('impact-intro-complete', 'true');

    render(<App />);

    /* Le marqueur hérité d'une visite précédente ne doit plus rien court-circuiter. */
    expect(screen.getByTestId('preloader')).toBeInTheDocument();
    expect(screen.getByTestId('hero')).toHaveAttribute('data-started', 'false');

    fireEvent.click(screen.getByRole('button', { name: /terminer l’intro/i }));
    expect(screen.queryByTestId('preloader')).not.toBeInTheDocument();
  });

  it('starts the Hero at the curtain and removes the preloader when done', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /passer l’intro/i }));

    expect(screen.getByTestId('hero')).toHaveAttribute('data-started', 'true');
    expect(screen.getByTestId('preloader')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /terminer l’intro/i }));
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

  it('opens a member profile at a shareable URL and returns to the bureau without replaying the intro', async () => {
    window.history.replaceState(null, '', '/');
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /ouvrir le profil d’ibrahima/i }));

    expect(await screen.findByRole('heading', { level: 1, name: 'Ibrahima Khalil KA' }))
      .toBeInTheDocument();
    expect(window.location.pathname).toBe('/bureau/ibrahima-khalil-ka');
    expect(document.title).toContain('Ibrahima Khalil KA');
    expect(screen.queryByTestId('preloader')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /retour au bureau/i }));

    expect(await screen.findByTestId('hero')).toBeInTheDocument();
    expect(window.location.pathname).toBe('/');
    expect(window.location.hash).toBe('#poles');
    expect(screen.queryByTestId('preloader')).not.toBeInTheDocument();
    expect(scrollTo).toHaveBeenCalled();
  });
});
