'use client';

import React from 'react';
import Link from 'next/link';
import { motion, useInView } from 'framer-motion';
import { staggerContainer, fadeUp } from './animations';
import { FALLBACK_HOME, FALLBACK_SITE_SETTINGS, HomeContent, safeHref } from '../../lib/cmsTypes';
import { cmsRegionAttrs } from './cmsRegionAttrs';

// Custom easing
const easeOutExpo: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function StorySection({
  plansImageUrl = FALLBACK_SITE_SETTINGS.plansImageUrl,
  sideImageUrl = FALLBACK_SITE_SETTINGS.sideImageUrl,
  home = FALLBACK_HOME,
  cmsPreview = false,
}: {
  plansImageUrl?: string;
  sideImageUrl?: string;
  home?: HomeContent;
  cmsPreview?: boolean;
}) {
  const resolvedPlans = safeHref(plansImageUrl, FALLBACK_SITE_SETTINGS.plansImageUrl);
  const resolvedSide = safeHref(sideImageUrl, FALLBACK_SITE_SETTINGS.sideImageUrl);
  const ref = React.useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section
      className="section-gallery feature-section feature-section-dark"
      id="about"
      ref={ref}
      {...cmsRegionAttrs(cmsPreview, 'home:story', 'Our Story', {
        plansImageUrl,
        sideImageUrl,
        home: {
          storyEyebrow: home.storyEyebrow,
          storyTitle: home.storyTitle,
          storyDescription: home.storyDescription,
          storyButtonLabel: home.storyButtonLabel,
          storyPlansBadge: home.storyPlansBadge,
          storySideBadge: home.storySideBadge,
        },
      })}
    >
      <div className="container">
        <div className="feature-grid reverse">
          <motion.div
            className="feature-content"
            initial="hidden"
            animate={isInView ? 'visible' : 'hidden'}
            variants={staggerContainer}
          >
            <motion.span className="accent-line" variants={fadeUp}>{home.storyEyebrow}</motion.span>
            <motion.h2 className="feature-title" variants={fadeUp}>
              {home.storyTitle}
            </motion.h2>
            <motion.p className="feature-description" variants={fadeUp}>
              {home.storyDescription}
            </motion.p>
            <motion.div variants={fadeUp}>
              <Link href="/about">
                <motion.span
                  className="btn btn-accent"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.3 }}
                >
                  {home.storyButtonLabel}
                  <i className="fas fa-arrow-right"></i>
                </motion.span>
              </Link>
            </motion.div>
          </motion.div>

          {/* Desktop/Tablet Image - Plans */}
          <motion.div
            className="feature-image feature-image-plans hide-mobile"
            initial={{ opacity: 0, x: 60 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 1.2, ease: easeOutExpo }}
            whileHover={{ scale: 1.02 }}
          >
            <img
              src={resolvedPlans}
              alt={home.storyTitle}
              loading="lazy"
              decoding="async"
            />
            <motion.span
              className="badge badge-primary feature-badge right"
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.5, duration: 0.8 }}
            >
              {home.storyPlansBadge}
            </motion.span>
          </motion.div>

          {/* Mobile Image - Side view of masjid */}
          <motion.div
            className="feature-image show-mobile-only"
            initial={{ opacity: 0, y: 40 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 1.2, ease: easeOutExpo }}
          >
            <img
              src={resolvedSide}
              alt={home.storySideBadge}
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
              {home.storySideBadge}
            </motion.span>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
