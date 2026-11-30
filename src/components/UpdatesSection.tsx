'use client';

import React from 'react';
import Link from 'next/link';
import { motion, useInView } from 'framer-motion';
import { staggerContainer, fadeUp } from './animations';
import { FALLBACK_HOME, HomeContent, safeHref } from '../../lib/cmsTypes';
import { FALLBACK_READINGS, Reading } from '../../lib/readings';
import { cmsRegionAttrs } from './cmsRegionAttrs';

export function UpdatesSection({
  readings = FALLBACK_READINGS,
  home = FALLBACK_HOME,
  cmsPreview = false,
}: {
  readings?: Reading[];
  home?: HomeContent;
  cmsPreview?: boolean;
}) {
  const ref = React.useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });
  const visibleUpdates = readings;

  return (
    <section
      className="section-gallery"
      id="community"
      ref={ref}
      {...cmsRegionAttrs(cmsPreview, 'home:updates', 'Readings', {
        home: {
          updatesTitle: home.updatesTitle,
          updatesSubtitle: home.updatesSubtitle,
        },
      })}
    >
      <div className="container">
        <motion.div
          className="section-header"
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          variants={staggerContainer}
        >
          <motion.div className="section-header-text" variants={fadeUp}>
            <h3 className="section-title">{home.updatesTitle}</h3>
            <p className="section-subtitle">
              {home.updatesSubtitle}
            </p>
          </motion.div>
        </motion.div>

        {visibleUpdates.length === 0 ? null : (
          <motion.div
            className="updates-grid"
            initial="hidden"
            animate={isInView ? 'visible' : 'hidden'}
            variants={staggerContainer}
          >
            {visibleUpdates.map(update => {
              const targetHref = safeHref(update.href, '/community');
              const isExternal = targetHref.startsWith('http://') || targetHref.startsWith('https://');
              const imgSrc = safeHref(update.imageUrl, '/hero.webp');

              const card = (
                <motion.article
                  className="update-card"
                  variants={fadeUp}
                  {...cmsRegionAttrs(cmsPreview, `reading:${update.id}`, update.title, { id: update.id })}
                  whileHover={{ y: -12 }}
                  transition={{ duration: 0.5 }}
                  style={{ cursor: 'pointer', height: '100%' }}
                >
                  <motion.div
                    className="update-card-image"
                    whileHover={{ scale: 1.03 }}
                    transition={{ duration: 0.6 }}
                  >
                    <img src={imgSrc} alt={update.title} loading="lazy" decoding="async" />
                    <span className="badge badge-glass">
                      {update.icon && (
                        <i className={update.icon} style={{ marginRight: '0.4rem' }} aria-hidden="true" />
                      )}
                      {update.dateLabel || 'Reading'}
                    </span>
                  </motion.div>
                  <div className="update-card-content">
                    <span className="update-date">{update.tag}</span>
                    <h4 className="update-title">{update.title}</h4>
                    <p className="update-description">{update.description}</p>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        color: '#6a8fff',
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        marginTop: '0.75rem',
                      }}
                    >
                      Read More <i className="fas fa-arrow-right" style={{ fontSize: '0.75rem' }} />
                    </span>
                  </div>
                </motion.article>
              );

              return isExternal ? (
                <a
                  key={update.id}
                  href={targetHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ textDecoration: 'none' }}
                >
                  {card}
                </a>
              ) : (
                <Link key={update.id} href={targetHref} style={{ textDecoration: 'none' }}>
                  {card}
                </Link>
              );
            })}
          </motion.div>
        )}
      </div>
    </section>
  );
}
