'use client';

import React from 'react';
import Link from 'next/link';
import { motion, useInView } from 'framer-motion';
import { StructuredData } from '../components/StructuredData';
import { CmsPreviewOverlay } from '../components/CmsPreviewOverlay';
import { cmsRegionAttrs } from '../components/cmsRegionAttrs';
import {
  CommunityAidPageContent,
  FALLBACK_COMMUNITY_AID_PAGE,
  FALLBACK_SITE_SETTINGS,
  safeHref,
} from '../../lib/cmsTypes';
import '../CommunityAid.css';

interface CommunityAidProps {
  page?: CommunityAidPageContent;
  insideImageUrl?: string;
  outsideCleaningImageUrl?: string;
  cmsPreview?: boolean;
}

const CommunityAid: React.FC<CommunityAidProps> = ({
  page = FALLBACK_COMMUNITY_AID_PAGE,
  insideImageUrl = FALLBACK_SITE_SETTINGS.insideImageUrl,
  outsideCleaningImageUrl = FALLBACK_SITE_SETTINGS.outsideCleaningImageUrl,
  cmsPreview = false,
}) => {
  const resolvedInside = safeHref(insideImageUrl, FALLBACK_SITE_SETTINGS.insideImageUrl);
  const resolvedOutside = safeHref(outsideCleaningImageUrl, FALLBACK_SITE_SETTINGS.outsideCleaningImageUrl);
  const heroRef = React.useRef(null);
  const opportunitiesRef = React.useRef(null);
  const heroInView = useInView(heroRef, { once: true, margin: '-50px' });
  const opportunitiesInView = useInView(opportunitiesRef, { once: true, margin: '-100px' });

  const fadeUp = {
    hidden: { opacity: 0, y: 40 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] as const }
    }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.1 }
    }
  };

  return (
    <div className="community-aid-page">
      <StructuredData
        breadcrumbs={[
          { name: 'Home', url: '/' },
          { name: 'Community Aid', url: '/community-aid' },
        ]}
      />
      {/* Back Navigation */}
      <motion.header
        className="ca-header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.2 }}
      >
        <Link href="/" className="ca-back-link">
          <i className="fas fa-arrow-left"></i>
          <span>{page.backLabel}</span>
        </Link>
      </motion.header>

      {/* Hero Section with Image */}
      <section className="ca-hero" ref={heroRef} {...cmsRegionAttrs(cmsPreview, 'aid:hero', 'Hero')}>
        <div className="ca-hero-image">
          <img src={resolvedInside} alt="Inside Al Rahma Islamic Center" loading="lazy" decoding="async" />
          <div className="ca-hero-overlay"></div>
        </div>
        <motion.div
          className="ca-hero-content"
          initial="hidden"
          animate={heroInView ? 'visible' : 'hidden'}
          variants={staggerContainer}
        >
          <motion.span className="ca-label" variants={fadeUp}>
            {page.heroLabel}
          </motion.span>
          <motion.h1 className="ca-title" variants={fadeUp}>
            {page.heroTitle}
          </motion.h1>
          <motion.p className="ca-subtitle" variants={fadeUp}>
            {page.heroSubtitle}
          </motion.p>
          <motion.div variants={fadeUp}>
            <Link href="/volunteer" className="ca-hero-btn">
              <i className="fas fa-hand-holding-heart"></i>
              {page.heroButton}
            </Link>
          </motion.div>
        </motion.div>
      </section>

      {/* Impact Stats */}
      <section className="ca-stats" {...cmsRegionAttrs(cmsPreview, 'aid:stats', 'Impact numbers')}>
        <div className="container">
          <div className="ca-stats-grid">
            {page.stats.map(stat => (
              <div className="ca-stat" key={`${stat.number}-${stat.label}`}>
                <span className="ca-stat-number">{stat.number}</span>
                <span className="ca-stat-label">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Image Section */}
      <section className="ca-featured" {...cmsRegionAttrs(cmsPreview, 'aid:featured', 'Together we serve')}>
        <div className="container">
          <div className="ca-featured-grid">
            <motion.div
              className="ca-featured-image"
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <img src={resolvedOutside} alt="Community volunteers cleaning outside the masjid" loading="lazy" decoding="async" />
            </motion.div>
            <motion.div
              className="ca-featured-content"
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <h2>{page.featuredTitle}</h2>
              <p>{page.featuredParagraph1}</p>
              <p>{page.featuredParagraph2}</p>
              <blockquote>
                <p>"{page.featuredQuote}"</p>
                <cite>{page.featuredCite}</cite>
              </blockquote>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Opportunities Section */}
      <section className="ca-opportunities" ref={opportunitiesRef} {...cmsRegionAttrs(cmsPreview, 'aid:opportunities', 'Opportunities')}>
        <div className="container">
          <motion.div
            className="ca-section-header"
            initial="hidden"
            animate={opportunitiesInView ? 'visible' : 'hidden'}
            variants={staggerContainer}
          >
            <motion.h2 className="ca-section-title" variants={fadeUp}>
              {page.opportunitiesTitle}
            </motion.h2>
            <motion.p className="ca-section-description" variants={fadeUp}>
              {page.opportunitiesDescription}
            </motion.p>
          </motion.div>

          <motion.div
            className="ca-opportunities-grid"
            initial="hidden"
            animate={opportunitiesInView ? 'visible' : 'hidden'}
            variants={staggerContainer}
          >
            {page.opportunities.map((opp, index) => (
              <motion.div key={index} className="ca-opportunity-card" variants={fadeUp}>
                <div className="ca-opportunity-icon">
                  <i className={opp.icon}></i>
                </div>
                <div className="ca-opportunity-content">
                  <span className="ca-opportunity-category">{opp.category}</span>
                  <h3>{opp.title}</h3>
                  <p>{opp.description}</p>
                  <div className="ca-opportunity-commitment">
                    <i className="fas fa-clock"></i>
                    {opp.commitment}
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="ca-cta" {...cmsRegionAttrs(cmsPreview, 'aid:cta', 'Call to action')}>
        <div className="container">
          <motion.div
            className="ca-cta-content"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h3>{page.ctaTitle}</h3>
            <p>{page.ctaDescription}</p>
            <Link href="/volunteer" className="ca-cta-btn">
              <i className="fas fa-user-plus"></i>
              {page.ctaButton}
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="ca-footer" {...cmsRegionAttrs(cmsPreview, 'aid:footer', 'Footer')}>
        <div className="container">
          <div className="ca-footer-content">
            <div className="ca-footer-brand">
              <div className="logo-icon">
                <i className="fas fa-mosque"></i>
              </div>
              <div className="logo-text">
                <span className="logo-name" style={{ color: 'var(--primary)' }}>{page.footerName}</span>
                <span className="logo-tagline" style={{ color: 'rgba(26,26,26,0.5)' }}>{page.footerTagline}</span>
              </div>
            </div>
            <p className="ca-footer-copyright">
              © {new Date().getFullYear()} {page.footerCopyright}
            </p>
          </div>
        </div>
      </footer>
      {cmsPreview ? <CmsPreviewOverlay /> : null}
    </div>
  );
};

export default CommunityAid;
