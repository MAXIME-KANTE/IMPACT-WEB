import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import logo from '../../assets/images/impact-bde-logo.webp';
import { gsap, prefersReducedMotion, scrollToId } from '../lib/motion';

const LINKS = [
  { id: 'candidat', label: 'Le candidat' },
  { id: 'poles', label: 'Le bureau' },
  { id: 'programme', label: 'Le programme' },
  { id: 'bilan', label: 'Bilan' },
  { id: 'footer-contact', label: 'Contact' },
];

interface PullTabMenuProps {
  location: 'header' | 'footer';
}

export function PullTabMenu({ location }: PullTabMenuProps) {
  const [open, setOpen] = useState(false);
  const instanceId = useId().replace(/:/g, '');
  const panelId = `impact-pulltab-${instanceId}`;
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const dragStartY = useRef<number | null>(null);
  const suppressClick = useRef(false);

  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;

    const links = panel.querySelectorAll<HTMLElement>('.bp-pulltab-link');
    if (prefersReducedMotion()) {
      gsap.set(panel, {
        autoAlpha: open ? 1 : 0,
        clipPath: open ? 'inset(0 0 0 0)' : 'inset(0 0 100% 0)',
      });
      gsap.set(links, {
        clipPath: open ? 'inset(0 0 0 0)' : 'inset(0 100% 0 0)',
        x: 0,
        opacity: open ? 1 : 0,
      });
      return;
    }

    const timeline = gsap.timeline();

    if (open) {
      gsap.set(panel, { autoAlpha: 1 });
      gsap.set(links, { clipPath: 'inset(0 100% 0 0)', x: -12, opacity: 0 });
      timeline.to(panel, {
        clipPath: 'inset(0 0 0% 0)',
        duration: 0.35,
        ease: 'power3.out',
      });
      timeline.to(
        links,
        {
          clipPath: 'inset(0 0 0 0)',
          x: 0,
          opacity: 1,
          duration: 0.24,
          stagger: 0.05,
          ease: 'power2.out',
        },
        '-=0.08',
      );
    } else if (panel.style.visibility === 'visible') {
      timeline.to(links, {
        clipPath: 'inset(0 100% 0 0)',
        x: -12,
        opacity: 0,
        duration: 0.14,
        stagger: { each: 0.025, from: 'end' },
        ease: 'power1.in',
      });
      timeline.to(
        panel,
        {
          clipPath: 'inset(0 0 100% 0)',
          duration: 0.28,
          ease: 'back.in(1.7)',
          onComplete: () => gsap.set(panel, { autoAlpha: 0 }),
        },
        '-=0.02',
      );
    } else {
      gsap.set(panel, { autoAlpha: 0, clipPath: 'inset(0 0 100% 0)' });
    }

    return () => {
      timeline.kill();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const handlePointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    dragStartY.current = event.clientY;
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (dragStartY.current === null) return;
    const delta = event.clientY - dragStartY.current;
    dragStartY.current = null;
    if ((!open && delta > 24) || (open && delta < -24)) {
      suppressClick.current = true;
      setOpen(!open);
    }
  };

  const handleTabClick = () => {
    if (suppressClick.current) {
      suppressClick.current = false;
      return;
    }
    setOpen((value) => !value);
  };

  const handleLinkClick = (event: ReactMouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault();
    setOpen(false);
    scrollToId(id);
  };

  const onTabEnter = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === 'touch' || prefersReducedMotion()) return;
    gsap.to(event.currentTarget, { y: 4, duration: 0.32, ease: 'elastic.out(1, 0.55)' });
  };

  const onTabLeave = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (prefersReducedMotion()) return;
    gsap.to(event.currentTarget, { y: 0, duration: 0.28, ease: 'power2.out' });
  };

  return (
    <div className={`bp-pulltab bp-pulltab--${location}`} ref={rootRef}>
      <div
        className="bp-pulltab-panel"
        id={panelId}
        ref={panelRef}
        aria-hidden={!open}
      >
        <div className="bp-pulltab-panel-head">
          <span>IMPACT · NAVIGATION</span>
          <span>0{LINKS.length}</span>
        </div>
        <nav aria-label={location === 'header' ? 'Navigation principale' : 'Navigation du pied de page'}>
          {LINKS.map((link, index) => (
            <a
              className="bp-pulltab-link"
              href={`#${link.id}`}
              key={link.id}
              tabIndex={open ? 0 : -1}
              onClick={(event) => handleLinkClick(event, link.id)}
            >
              <img className="bp-pulltab-badge" src={logo} alt="" aria-hidden="true" />
              <span className="bp-pulltab-link-label">{link.label}</span>
              <span className="bp-pulltab-link-index">0{index + 1}</span>
              <span className="bp-pulltab-arrow" aria-hidden="true">↗</span>
            </a>
          ))}
        </nav>
      </div>

      <button
        type="button"
        className={`bp-pulltab-tab bp-pulltab-tab--closed${open ? ' is-hidden' : ''}`}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label="Ouvrir le menu IMPACT — tirer vers le bas"
        tabIndex={open ? -1 : 0}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerEnter={onTabEnter}
        onPointerLeave={onTabLeave}
        onClick={handleTabClick}
      >
        <span className="bp-pulltab-fold" aria-hidden="true" />
        <span className="bp-pulltab-tab-label">MENU</span>
        <span className="bp-pulltab-tab-arrow" aria-hidden="true">↓</span>
      </button>

      <button
        type="button"
        className={`bp-pulltab-tab bp-pulltab-tab--open${open ? '' : ' is-hidden'}`}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label="Fermer le menu IMPACT — tirer vers le haut"
        tabIndex={open ? 0 : -1}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerEnter={onTabEnter}
        onPointerLeave={onTabLeave}
        onClick={handleTabClick}
      >
        <span className="bp-pulltab-fold" aria-hidden="true" />
        <span className="bp-pulltab-tab-label">FERMER</span>
        <span className="bp-pulltab-tab-arrow" aria-hidden="true">↑</span>
      </button>
    </div>
  );
}
