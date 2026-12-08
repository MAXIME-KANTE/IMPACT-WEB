import React from 'react';
import { CalendarDays, Handshake, ShieldCheck, Trophy } from 'lucide-react';
import type { StatItem } from '../../data/campaign';
import { useCountUp } from '../../hooks/useCountUp';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import styles from './sections.module.css';

const ICONS = {
  events: CalendarDays,
  transparency: ShieldCheck,
  partners: Handshake,
  goal: Trophy
} as const;

interface StatValueProps {
  target: number;
  suffix?: string;
  start: boolean;
}

const StatValue: React.FC<StatValueProps> = ({ target, suffix, start }) => {
  const value = useCountUp(target, start);
  return (
    <span className={`${styles.statValue} tabular-nums`}>
      {value}
      {suffix ?? ''}
    </span>
  );
};

interface StatsBandProps {
  items: StatItem[];
}

export const StatsBand: React.FC<StatsBandProps> = ({ items }) => {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>(0.2);

  return (
    <section className={styles.stats} aria-label="Les chiffres clés de la campagne">
      <div className="container">
        <div ref={ref} className={styles.statsGrid}>
          {items.map((stat) => {
            const Icon = ICONS[stat.icon];
            return (
              <div key={stat.id} className={styles.stat}>
                <Icon size={22} strokeWidth={1.6} className={styles.statIcon} aria-hidden="true" />
                <StatValue target={stat.target} suffix={stat.suffix} start={isVisible} />
                <span className={styles.statLabel}>{stat.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
