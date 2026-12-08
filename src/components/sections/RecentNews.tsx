import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { NewsItem } from '../../data/campaign';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import styles from './sections.module.css';

interface RecentNewsProps {
  articles: NewsItem[];
  onOpenArticle: (article: NewsItem) => void;
}

export const RecentNews: React.FC<RecentNewsProps> = ({ articles, onOpenArticle }) => {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>();

  return (
    <section id="actualites" className="section" aria-labelledby="actualites-title">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">Actualités & agenda</span>
          <h2 id="actualites-title" className="section-title">
            La campagne, semaine après semaine.
          </h2>
          <p className="section-lede">
            Les rendez-vous à venir et les comptes rendus des rencontres sur le campus.
          </p>
        </div>

        <div ref={ref} className={`${styles.newsGrid} ${isVisible ? 'is-visible' : ''} reveal`}>
          {articles.map((article) => (
            <article key={article.id} className={styles.newsCard}>
              <div className={styles.newsMedia}>
                <img
                  src={article.image}
                  alt={article.imageAlt}
                  className={styles.newsImage}
                  loading="lazy"
                />
                <span className={styles.newsBadge}>{article.category}</span>
              </div>
              <div className={styles.newsBody}>
                <span className={styles.newsDate}>{article.date}</span>
                <h3 className={styles.newsTitle}>{article.title}</h3>
                <p className={styles.newsExcerpt}>{article.excerpt}</p>
                <button
                  type="button"
                  className={styles.newsLink}
                  onClick={() => onOpenArticle(article)}
                >
                  Lire la suite
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
