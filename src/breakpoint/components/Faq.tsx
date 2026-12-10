import { useState } from 'react';
import { FAQ } from '../data';

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="bp-section bp-faq" id="faq">
      <div className="bp-wrap">
        <div className="bp-faq-grid">
          <div className="bp-faq-side">
            <p className="bp-kicker">05 — Questions</p>
            <h2 className="bp-h2">
              Tout est
              <br />
              <span className="bp-outline">clair</span>
            </h2>
            <p className="bp-lede" style={{ marginTop: 20 }}>
              Vote, WEI, stands, soirées : les réponses aux questions que nous recevons le plus.
            </p>
          </div>

          <div className="bp-faq-list">
            {FAQ.map((item, index) => {
              const isOpen = open === index;
              return (
                <div className={`bp-faq-item${isOpen ? ' is-open' : ''}`} key={item.q}>
                  <h3 style={{ margin: 0 }}>
                    <button
                      type="button"
                      className="bp-faq-q"
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${index}`}
                      id={`faq-trigger-${index}`}
                      onClick={() => setOpen(isOpen ? null : index)}
                    >
                      <span>{item.q}</span>
                      <span aria-hidden="true">+</span>
                    </button>
                  </h3>
                  <div
                    className="bp-faq-a"
                    id={`faq-panel-${index}`}
                    role="region"
                    aria-labelledby={`faq-trigger-${index}`}
                  >
                    <div>
                      <p>{item.a}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
