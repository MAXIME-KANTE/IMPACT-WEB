import { useEffect, useRef, useState } from 'react';
import { PASSES } from '../data';
import type { Billing } from '../data';
import { gsap, prefersReducedMotion, scrollToId } from '../lib/motion';

const formatPrice = (value: number) => (value === 0 ? '0' : new Intl.NumberFormat('fr-FR').format(value));

export function Passes() {
  const [billing, setBilling] = useState<Billing>('year');
  const pricesRef = useRef<Record<string, HTMLSpanElement | null>>({});

  useEffect(() => {
    Object.entries(pricesRef.current).forEach(([id, node]) => {
      const pass = PASSES.find((item) => item.id === id);
      if (!pass || !node) return;
      const target = billing === 'week' ? pass.priceWeek : pass.priceYear;
      const from = Number(node.dataset.value ?? target);
      node.dataset.value = String(target);

      if (prefersReducedMotion()) {
        node.textContent = formatPrice(target);
        return;
      }

      const counter = { value: from };
      gsap.to(counter, {
        value: target,
        duration: 0.7,
        ease: 'power2.out',
        overwrite: true,
        onUpdate: () => {
          node.textContent = formatPrice(Math.round(counter.value));
        },
      });
    });
  }, [billing]);

  return (
    <section className="bp-section bp-passes" id="pass">
      <div className="bp-wrap">
        <div className="bp-section-head">
          <div>
            <p className="bp-kicker">04 — Pass campagne</p>
            <h2 className="bp-h2" style={{ marginTop: 18 }}>
              Choisis ton
              <br />
              <span className="bp-outline">accès</span>
            </h2>
          </div>
          <div>
            <p className="bp-lede" style={{ marginBottom: 18 }}>
              Quatre niveaux, un seul prix affiché. Le pass annuel inclut 15 % de réduction sur
              l’ensemble des événements.
            </p>
            <div className="bp-billing" role="group" aria-label="Période de facturation">
              <button
                type="button"
                aria-pressed={billing === 'week'}
                onClick={() => setBilling('week')}
              >
                Semaine
              </button>
              <button
                type="button"
                aria-pressed={billing === 'year'}
                onClick={() => setBilling('year')}
              >
                Année <small>−15 %</small>
              </button>
            </div>
          </div>
        </div>

        <div className="bp-passes-grid">
          {PASSES.map((pass) => (
            <article className={`bp-pass${pass.featured ? ' bp-pass--featured' : ''}`} key={pass.id}>
              {pass.featured ? <span className="bp-pass-badge">Le plus pris</span> : null}
              <p className="bp-pass-name">{pass.name}</p>
              <p className="bp-pass-price">
                <span
                  data-value={pass.priceYear}
                  data-pass-id={pass.id}
                  ref={(node) => {
                    pricesRef.current[pass.id] = node;
                  }}
                >
                  {formatPrice(pass.priceYear)}
                </span>
                <small>FCFA / {billing === 'week' ? 'sem.' : 'an'}</small>
              </p>
              <p className="bp-pass-pitch">{pass.pitch}</p>
              <ul>
                {pass.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
              <button
                type="button"
                className={`bp-btn${pass.featured ? ' bp-btn--accent' : ''}`}
                onClick={() => scrollToId('rejoindre')}
              >
                Choisir
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
