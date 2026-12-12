import { useLayoutEffect, useRef } from 'react';
import { SMS_WALL } from '../data';
import { MOBILE, MOTION_OK, gsap, scrubReveal, prefersReducedMotion } from '../lib/motion';

export function SmsWall() {
  const rootRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;

    const mm = gsap.matchMedia();

    /* Bulles en quinconce : angles et trajectoires tous différents,
       réversibles au scroll bas/haut. La bulle « … » garde son animation. */
    const build = (amplitude: number) => () => {
      scrubReveal(root.querySelectorAll('.bp-sms-bubble'), {
        amplitude,
        seed: 4,
        stagger: 5,
        start: 94,
        end: 58,
      });
      scrubReveal(root.querySelectorAll('.bp-section-head > div > *'), {
        amplitude: amplitude * 0.6,
        seed: 1,
      });
    };

    mm.add(`${MOBILE} and ${MOTION_OK}`, build(0.6));
    mm.add(`(min-width: 768px) and ${MOTION_OK}`, build(1));

    return () => mm.revert();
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
