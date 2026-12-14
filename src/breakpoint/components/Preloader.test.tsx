import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Preloader } from './Preloader';

type Scheduled = { at: number | string; run: () => void };

class FakeTimeline {
  static last: FakeTimeline | null = null;
  readonly calls: Scheduled[] = [];
  readonly labels: Record<string, number> = {};
  readonly seek = vi.fn();
  readonly kill = vi.fn();
  constructor(private readonly options: { onComplete?: () => void }) {
    FakeTimeline.last = this;
  }
  to(): this {
    return this;
  }
  fromTo(): this {
    return this;
  }
  addLabel(name: string, at: number): this {
    this.labels[name] = at;
    return this;
  }
  call(callback: () => void, _params: unknown[], at: number | string): this {
    this.calls.push({ at, run: callback });
    return this;
  }
  playToEnd(): void {
    const resolve = (at: number | string) => (typeof at === 'string' ? this.labels[at] ?? 0 : at);
    [...this.calls].sort((a, b) => resolve(a.at) - resolve(b.at)).forEach((step) => step.run());
    this.options.onComplete?.();
  }
}

const { soundMock } = vi.hoisted(() => ({
  soundMock: {
    available: true,
    enabled: false,
    unlock: vi.fn(() => true),
    setEnabled: vi.fn(),
    whoosh: vi.fn(),
    burst: vi.fn(),
    impact: vi.fn(),
    pulse: vi.fn(),
    shimmer: vi.fn(),
    ting: vi.fn(),
    startAmbient: vi.fn(),
  },
}));

vi.mock('../audio/sound', () => ({ sound: soundMock }));

const { gsapMock, worldMock, getWorld } = vi.hoisted(() => {
  const worldMock = {
    introActive: false,
    attach: vi.fn(),
    setShape: vi.fn(),
    setCamera: vi.fn(),
    fadeTo: vi.fn(),
    wordPositions: vi.fn((_word: string) => new Float32Array(3)),
    ringPositions: vi.fn(() => new Float32Array(3)),
    loadEmblem: vi.fn(),
    showEmblem: vi.fn(),
    morphTo: vi.fn(),
    shock: vi.fn(),
    quake: vi.fn(),
  };
  return {
    worldMock,
    getWorld: vi.fn(async () => worldMock as typeof worldMock | null),
    gsapMock: {
      set: vi.fn(),
      to: vi.fn(),
      fromTo: vi.fn(),
      timeline: vi.fn(),
      utils: {
        selector: (root: HTMLElement) => (selector: string) => Array.from(root.querySelectorAll(selector)),
      },
    },
  };
});

vi.mock('../lib/motion', () => ({
  gsap: gsapMock,
  prefersReducedMotion: () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
}));

vi.mock('../three/world', () => ({ getWorld }));

function stubMatchMedia(reduced: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: reduced && query === '(prefers-reduced-motion: reduce)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(() => true),
    })),
  );
}

const flush = () => act(async () => {
  await new Promise((resolve) => setTimeout(resolve, 0));
});

beforeEach(() => {
  FakeTimeline.last = null;
  worldMock.introActive = false;
  getWorld.mockImplementation(async () => worldMock);
  gsapMock.timeline.mockImplementation((options: { onComplete?: () => void }) => new FakeTimeline(options));
  stubMatchMedia(false);
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
  document.body.classList.remove('bp-locked');
});

describe('Preloader — intro 3D', () => {
  it('écrit SUPDECO, BDE puis IMPACT, révèle le médaillon, puis plonge dans le champ', async () => {
    const onTransitionStart = vi.fn();
    const onDone = vi.fn();
    render(<Preloader onTransitionStart={onTransitionStart} onDone={onDone} />);
    await flush();

    /* L'écran d'entrée attend le choix du son avant de lancer l'intro. */
    expect(FakeTimeline.last).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /entrer avec le son/i }));
    await flush();
    expect(soundMock.unlock).toHaveBeenCalledOnce();
    expect(soundMock.setEnabled).toHaveBeenCalledWith(true);

    expect(document.body).toHaveClass('bp-locked');
    expect(worldMock.wordPositions.mock.calls.map((call) => call[0])).toEqual(['SUPDECO', 'BDE', 'IMPACT']);
    expect(worldMock.introActive).toBe(true);

    act(() => FakeTimeline.last!.playToEnd());

    expect(worldMock.loadEmblem).toHaveBeenCalledOnce();
    expect(worldMock.morphTo).toHaveBeenCalledTimes(5);
    expect(worldMock.morphTo).toHaveBeenLastCalledWith('field', expect.any(Object));
    expect(worldMock.shock).toHaveBeenCalledTimes(2);
    expect(worldMock.showEmblem).toHaveBeenCalledWith(true, expect.any(Number));
    expect(screen.getByRole('status')).toHaveTextContent('IMPACT. Ensemble, écrivons une nouvelle page.');
    expect(worldMock.attach).toHaveBeenLastCalledWith(document.body, false);
    expect(worldMock.introActive).toBe(false);
    expect(soundMock.impact).toHaveBeenCalledOnce();
    expect(soundMock.shimmer).toHaveBeenCalledOnce();
    expect(soundMock.startAmbient).toHaveBeenCalledOnce();
    expect(onTransitionStart).toHaveBeenCalledOnce();
    expect(onDone).toHaveBeenCalledOnce();
    expect(document.body).not.toHaveClass('bp-locked');
  });

  it('peut entrer sans le son', async () => {
    render(<Preloader onTransitionStart={vi.fn()} onDone={vi.fn()} />);
    await flush();
    fireEvent.click(screen.getByRole('button', { name: /entrer sans le son/i }));
    await flush();
    expect(soundMock.unlock).not.toHaveBeenCalled();
    expect(soundMock.setEnabled).toHaveBeenCalledWith(false);
    expect(FakeTimeline.last).not.toBeNull();
  });

  it('se rabat sur une intro simple sans WebGL', async () => {
    getWorld.mockImplementation(async () => null);
    const onDone = vi.fn();
    const onTransitionStart = vi.fn();
    render(<Preloader onTransitionStart={onTransitionStart} onDone={onDone} />);
    await flush();

    expect(document.querySelector('.bp-impact-intro')).toHaveClass('is-fallback');
    act(() => FakeTimeline.last!.playToEnd());
    expect(onTransitionStart).toHaveBeenCalledOnce();
    expect(onDone).toHaveBeenCalledOnce();
  });

  it('saute l’intro quand les animations réduites sont demandées', () => {
    stubMatchMedia(true);
    const onTransitionStart = vi.fn();
    const onDone = vi.fn();
    render(<Preloader onTransitionStart={onTransitionStart} onDone={onDone} />);

    expect(onTransitionStart).toHaveBeenCalledOnce();
    expect(onDone).toHaveBeenCalledOnce();
    expect(getWorld).not.toHaveBeenCalled();
    expect(document.body).not.toHaveClass('bp-locked');
  });

  it('nettoie l’animation au démontage', async () => {
    const onDone = vi.fn();
    const { unmount } = render(<Preloader onTransitionStart={vi.fn()} onDone={onDone} />);
    await flush();
    fireEvent.click(screen.getByRole('button', { name: /entrer sans le son/i }));
    await flush();
    const timeline = FakeTimeline.last!;
    unmount();

    expect(timeline.kill).toHaveBeenCalled();
    expect(onDone).not.toHaveBeenCalled();
    expect(document.body).not.toHaveClass('bp-locked');
  });
});
