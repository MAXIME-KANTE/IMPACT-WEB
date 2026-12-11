import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Preloader } from './Preloader';

const { gsapMock } = vi.hoisted(() => ({
  gsapMock: {
    registerPlugin: vi.fn(),
    set: vi.fn(),
    timeline: vi.fn(),
    to: vi.fn(),
  },
}));

vi.mock('../lib/motion', () => ({
  gsap: gsapMock,
  prefersReducedMotion: () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
}));

vi.mock('gsap/CustomEase', () => ({
  CustomEase: { create: vi.fn(() => 'impact-ease') },
}));

type TimelineOptions = { onComplete?: () => void };
type TweenVars = {
  duration?: number;
  value?: number;
  onUpdate?: () => void;
};

class FakeTimeline {
  private readonly timers: number[] = [];
  private completionTimer: number | undefined;
  private endTime = 0;
  private killed = false;

  constructor(private readonly options: TimelineOptions) {}

  call(callback: () => void, _params: unknown[] = [], position = 0): this {
    this.scheduleAt(position, callback);
    return this;
  }

  to(target: object, vars: TweenVars, position = 0): this {
    if (isProgress(target) && vars.value !== undefined && vars.onUpdate) {
      this.scheduleProgress(target, target.value, vars.value, vars.onUpdate, vars.duration ?? 0, position);
    }
    this.updateEnd(position + (vars.duration ?? 0));
    return this;
  }

  fromTo(
    target: object,
    fromVars: TweenVars,
    toVars: TweenVars,
    position = 0,
  ): this {
    if (isProgress(target) && fromVars.value !== undefined && toVars.value !== undefined && toVars.onUpdate) {
      this.scheduleProgress(
        target,
        fromVars.value,
        toVars.value,
        toVars.onUpdate,
        toVars.duration ?? 0,
        position,
      );
    }
    this.updateEnd(position + (toVars.duration ?? 0));
    return this;
  }

  kill(): void {
    this.killed = true;
    this.timers.forEach((timer) => window.clearTimeout(timer));
    if (this.completionTimer !== undefined) window.clearTimeout(this.completionTimer);
  }

  private scheduleProgress(
    target: { value: number },
    from: number,
    to: number,
    onUpdate: () => void,
    duration: number,
    position: number,
  ): void {
    const durationMs = Math.round(duration * 1000);
    const steps = Math.max(1, Math.ceil(durationMs / 100));

    for (let step = 0; step <= steps; step += 1) {
      const elapsedMs = Math.min(step * 100, durationMs);
      this.scheduleAt(position + elapsedMs / 1000, () => {
        target.value = from + (to - from) * (durationMs === 0 ? 1 : elapsedMs / durationMs);
        onUpdate();
      });
    }
  }

  private scheduleAt(seconds: number, callback: () => void): void {
    const timer = window.setTimeout(() => {
      if (!this.killed) callback();
    }, seconds * 1000);
    this.timers.push(timer);
  }

  private updateEnd(seconds: number): void {
    this.endTime = Math.max(this.endTime, seconds);
    if (this.completionTimer !== undefined) window.clearTimeout(this.completionTimer);
    if (this.options.onComplete) {
      this.completionTimer = window.setTimeout(
        () => {
          if (!this.killed) this.options.onComplete?.();
        },
        this.endTime * 1000,
      );
    }
  }
}

function isProgress(target: object): target is { value: number } {
  return 'value' in target && typeof target.value === 'number';
}

function setViewport(width: number, height: number, reducedMotion = false): void {
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: width });
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: height });
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: query.includes('prefers-reduced-motion')
        ? reducedMotion
        : query.includes('max-width: 768px')
          ? width <= 768
          : false,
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

beforeEach(() => {
  sessionStorage.clear();
  vi.useFakeTimers();
  setViewport(1024, 768);
  gsapMock.timeline.mockImplementation(
    (options: TimelineOptions) => new FakeTimeline(options),
  );
  gsapMock.to.mockImplementation((_target: object, vars: TweenVars & { onComplete?: () => void }) => {
    const timer = window.setTimeout(() => vars.onComplete?.(), (vars.duration ?? 0) * 1000);
    return { kill: () => window.clearTimeout(timer) };
  });
});

afterEach(() => {
  cleanup();
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('Preloader', () => {
  it('plays each word for five seconds, completes the reveal, and calls its callbacks', () => {
    const onTransitionStart = vi.fn();
    const onDone = vi.fn();

    render(<Preloader onTransitionStart={onTransitionStart} onDone={onDone} />);

    expect(screen.getByRole('status')).toHaveTextContent('');
    expect(screen.getByLabelText('Progression')).toHaveTextContent('000');
    act(() => vi.advanceTimersByTime(0));
    expect(screen.getByRole('status')).toHaveTextContent('SUPDECO');

    let previousWord = 'SUPDECO';
    for (const [index, word] of ['BDE', 'VIE ASSOCIATIVE', 'COMPÉTENCES', 'LEADERSHIP'].entries()) {
      act(() => vi.advanceTimersByTime(4999));
      expect(screen.getByRole('status')).toHaveTextContent(previousWord);
      act(() => vi.advanceTimersByTime(1));
      expect(screen.getByRole('status')).toHaveTextContent(word);
      expect(screen.getByText(`${String(index + 2).padStart(2, '0')} / 05`)).toBeInTheDocument();
      previousWord = word;
    }

    act(() => vi.advanceTimersByTime(5000));
    expect(screen.getByRole('status')).toHaveTextContent(
      'IMPACT. Ensemble, écrivons une nouvelle page.',
    );
    expect(screen.getByLabelText('Progression')).toHaveTextContent('085');
    expect(screen.getByText('IMPACT')).toBeInTheDocument();
    expect(screen.getByText('Ensemble, écrivons une nouvelle page.')).toBeInTheDocument();
    expect(onTransitionStart).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(2600));
    expect(screen.getByLabelText('Progression')).toHaveTextContent('100');
    act(() => vi.advanceTimersByTime(220));
    expect(onTransitionStart).toHaveBeenCalledOnce();
    act(() => vi.advanceTimersByTime(800));
    expect(onDone).toHaveBeenCalledOnce();
  });

  it('starts the curtain immediately when the skip button is clicked', () => {
    const onTransitionStart = vi.fn();
    const onDone = vi.fn();
    render(<Preloader onTransitionStart={onTransitionStart} onDone={onDone} />);

    fireEvent.click(screen.getByRole('button', { name: /passer l’intro/i }));

    expect(onTransitionStart).toHaveBeenCalledOnce();
    expect(onDone).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(800));
    expect(onDone).toHaveBeenCalledOnce();
  });

  it('renders and remains operable at 375×812', () => {
    setViewport(375, 812);
    const onTransitionStart = vi.fn();
    const onDone = vi.fn();
    render(<Preloader onTransitionStart={onTransitionStart} onDone={onDone} />);

    expect(window.matchMedia('(max-width: 768px)').matches).toBe(true);
    expect(document.querySelector('.bp-preloader')).toBeInTheDocument();
    fireEvent(window, new Event('resize'));
    fireEvent.click(screen.getByRole('button', { name: /passer l’intro/i }));
    expect(onTransitionStart).toHaveBeenCalledOnce();
    act(() => vi.advanceTimersByTime(800));
    expect(onDone).toHaveBeenCalledOnce();
  });

  it('bypasses the intro when reduced motion is requested', () => {
    setViewport(375, 812, true);
    const onTransitionStart = vi.fn();
    const onDone = vi.fn();

    render(<Preloader onTransitionStart={onTransitionStart} onDone={onDone} />);

    expect(onTransitionStart).toHaveBeenCalledOnce();
    expect(onDone).toHaveBeenCalledOnce();
    expect(document.body).not.toHaveClass('bp-locked');
  });

  it('cleans up the animation timers when unmounted', () => {
    const onTransitionStart = vi.fn();
    const onDone = vi.fn();
    const { unmount } = render(<Preloader onTransitionStart={onTransitionStart} onDone={onDone} />);

    unmount();
    act(() => vi.advanceTimersByTime(30000));

    expect(onTransitionStart).not.toHaveBeenCalled();
    expect(onDone).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
    expect(document.body).not.toHaveClass('bp-locked');
  });
});
