'use client';

import React from 'react';
import Link from 'next/link';
import { motion, useInView } from 'framer-motion';
import { staggerContainer, fadeUp } from './animations';
import { FALLBACK_HOME, FALLBACK_SITE_SETTINGS, HomeContent, safeHref } from '../../lib/cmsTypes';
import { cmsRegionAttrs } from './cmsRegionAttrs';

// Custom easing
const easeOutExpo: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function MadrasahSection({
  imageUrl = FALLBACK_SITE_SETTINGS.educationImageUrl,
  home = FALLBACK_HOME,
  cmsPreview = false,
}: {
  imageUrl?: string;
  home?: HomeContent;
  cmsPreview?: boolean;
}) {
  const resolvedImage = safeHref(imageUrl, FALLBACK_SITE_SETTINGS.educationImageUrl);
  const ref = React.useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section
      className="section-gallery feature-section"
      id="education"
      ref={ref}
      {...cmsRegionAttrs(cmsPreview, 'home:madrasah', 'Madrasah', {
        educationImageUrl: imageUrl,
        home: {
          madrasahBadge: home.madrasahBadge,
          madrasahEyebrow: home.madrasahEyebrow,
          madrasahTitle: home.madrasahTitle,
          madrasahDescription: home.madrasahDescription,
          madrasahLearnLabel: home.madrasahLearnLabel,
          madrasahEnrollLabel: home.madrasahEnrollLabel,
        },
      })}
    >
      <div className="container">
        <div className="feature-grid">
          <motion.div
            className="feature-image"
            initial={{ opacity: 0, x: -60 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 1.2, ease: easeOutExpo }}
            whileHover={{ scale: 1.02 }}
          >
            <img
              src={resolvedImage}
              alt={home.madrasahTitle}
              loading="lazy"
              decoding="async"
            />
            <div className="feature-image-overlay"></div>
            <motion.span
              className="badge badge-primary feature-badge"
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.5, duration: 0.8 }}
            >
              {home.madrasahBadge}
            </motion.span>
          </motion.div>

          <motion.div
            className="feature-content"
            initial="hidden"
            animate={isInView ? 'visible' : 'hidden'}
            variants={staggerContainer}
          >
            <motion.span className="accent-line" variants={fadeUp}>{home.madrasahEyebrow}</motion.span>
            <motion.h2 className="feature-title" variants={fadeUp}>
              {home.madrasahTitle}
            </motion.h2>
            <motion.p className="feature-description" variants={fadeUp}>
              {home.madrasahDescription}
            </motion.p>
            <motion.div className="feature-buttons" variants={fadeUp}>
              <Link href="/education" style={{ textDecoration: 'none' }}>
                <motion.span
                  className="btn btn-primary"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.3 }}
                >
                  {home.madrasahLearnLabel}
                  <i className="fas fa-arrow-right"></i>
                </motion.span>
              </Link>
              <Link href="/register" style={{ textDecoration: 'none' }}>
                <motion.span
                  className="btn btn-secondary-dark"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.3 }}
                >
                  <i className="fas fa-user-plus"></i>
                  {home.madrasahEnrollLabel}
                </motion.span>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
