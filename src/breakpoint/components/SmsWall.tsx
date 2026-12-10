import { useLayoutEffect, useRef } from 'react';
import { SMS_WALL } from '../data';
import { gsap, prefersReducedMotion } from '../lib/motion';

export function SmsWall() {
  const rootRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.from('.bp-sms-bubble', {
        opacity: 0,
        y: 26,
        scale: 0.97,
        duration: 0.7,
        ease: 'power2.out',
        stagger: 0.09,
        scrollTrigger: { trigger: '.bp-sms-thread', start: 'top 82%', once: true },
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section className="bp-section bp-sms" id="soutiens" ref={rootRef}>
      <div className="bp-wrap">
        <div className="bp-section-head">
          <div>
            <p className="bp-kicker">06 — Le mur de soutiens</p>
            <h2 className="bp-h2" style={{ marginTop: 18 }}>
              Les messages
              <br />
              <span className="bp-outline">arrivent</span>
            </h2>
          </div>
          <p className="bp-lede">
            Étudiants, anciens membres, partenaires : voici ce que le campus nous envoie depuis le
            lancement de la campagne.
          </p>
        </div>

        <div className="bp-sms-thread">
          {SMS_WALL.map((sms) => (
            <div className="bp-sms-bubble" data-tone={sms.tone} key={sms.id}>
              <span className="bp-sms-from">{sms.from}</span>
              <p className="bp-sms-text">{sms.text}</p>
            </div>
          ))}
          <div className="bp-sms-bubble" data-tone="sand" aria-hidden="true">
            <span className="bp-sms-typing">
              <i />
              <i />
              <i />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
