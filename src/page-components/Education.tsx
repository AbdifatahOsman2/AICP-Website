'use client';

import React from 'react';
import Link from 'next/link';
import { motion, Variants, useInView } from 'framer-motion';
import { StructuredData } from '../components/StructuredData';
import { CmsPreviewOverlay } from '../components/CmsPreviewOverlay';
import { cmsRegionAttrs } from '../components/cmsRegionAttrs';
import {
  EducationPageContent,
  FALLBACK_EDUCATION_PAGE,
  FALLBACK_PROGRAMS,
  FALLBACK_SITE_SETTINGS,
  Program,
  safeHref,
} from '../../lib/cmsTypes';
import '../Education.css';

interface EducationProps {
  programs?: Program[];
  page?: EducationPageContent;
  class1ImageUrl?: string;
  class2ImageUrl?: string;
  appScreenshotImageUrl?: string;
  phoneNumber?: string;
  cmsPreview?: boolean;
}

const Education: React.FC<EducationProps> = ({
  programs = FALLBACK_PROGRAMS,
  page = FALLBACK_EDUCATION_PAGE,
  class1ImageUrl = FALLBACK_SITE_SETTINGS.class1ImageUrl,
  class2ImageUrl = FALLBACK_SITE_SETTINGS.class2ImageUrl,
  appScreenshotImageUrl = FALLBACK_SITE_SETTINGS.appScreenshotImageUrl,
  phoneNumber = FALLBACK_SITE_SETTINGS.phoneNumber,
  cmsPreview = false,
}) => {
  const resolvedClass1 = safeHref(class1ImageUrl, FALLBACK_SITE_SETTINGS.class1ImageUrl);
  const resolvedClass2 = safeHref(class2ImageUrl, FALLBACK_SITE_SETTINGS.class2ImageUrl);
  const resolvedAppScreenshot = safeHref(appScreenshotImageUrl, FALLBACK_SITE_SETTINGS.appScreenshotImageUrl);
  const telDigits = (phoneNumber || FALLBACK_SITE_SETTINGS.phoneNumber).replace(/[^\d+]/g, '') || '+16025748750';
  const features = page.features;
  const scheduleItems = page.scheduleItems;
  const heroRef = React.useRef(null);
  const programsRef = React.useRef(null);
  const heroInView = useInView(heroRef, { once: true, margin: '-50px' });
  const programsInView = useInView(programsRef, { once: true, margin: '-100px' });

  const fadeUp: Variants = {
    hidden: { opacity: 0, y: 40 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }
    }
  };

  const staggerContainer: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15, delayChildren: 0.1 }
    }
  };

  const scaleIn: Variants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { duration: 1.2, ease: [0.25, 0.46, 0.45, 0.94] }
    }
  };

  return (
    <div className="education-page">
      <StructuredData
        breadcrumbs={[
          { name: 'Home', url: '/' },
          { name: 'Education', url: '/education' },
        ]}
      />
      {/* Navigation Header - Same as AboutPage */}
      <motion.header
        className="about-header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.2 }}
      >
        <div className="about-nav-container">
          <Link href="/" className="about-back-link">
            <i className="fas fa-arrow-left"></i>
            <span>{page.backLabel}</span>
          </Link>
          <nav className="about-nav-links">
            <Link href="/about" className="about-nav-link">{page.navAbout}</Link>
            <Link href="/education" className="about-nav-link active">{page.navEducation}</Link>
            <Link href="/community" className="about-nav-link">{page.navCommunity}</Link>
            <Link href="/prayer-times" className="about-nav-link">{page.navPrayer}</Link>
          </nav>
        </div>
      </motion.header>

      {/* Hero Section */}
      <section className="about-hero" ref={heroRef} {...cmsRegionAttrs(cmsPreview, 'education:hero', 'Hero')}>
        <motion.div
          className="about-hero-content"
          initial="hidden"
          animate={heroInView ? 'visible' : 'hidden'}
          variants={staggerContainer}
        >
          <motion.span className="about-established" variants={fadeUp}>
            {page.heroLabel}
          </motion.span>
          <motion.h1 className="about-title" variants={fadeUp}>
            {page.heroTitle}<br />
            <span className="about-title-italic">{page.heroTitleItalic}</span>
          </motion.h1>
        </motion.div>

        {/* Featured Image */}
        <motion.div
          className="about-featured-image"
          variants={scaleIn}
          initial="hidden"
          animate={heroInView ? 'visible' : 'hidden'}
        >
          <img src={resolvedClass2} alt="Students learning at AICP" loading="lazy" decoding="async" />
          <div className="about-image-overlay"></div>
          <div className="about-image-caption">
            <span className="about-image-title">{page.heroImageTitle}</span>
            <span className="about-image-subtitle">{page.heroImageSubtitle}</span>
          </div>
        </motion.div>
      </section>

      {/* Programs Section */}
      <section className="edu-programs" ref={programsRef} {...cmsRegionAttrs(cmsPreview, 'education:programs', 'Programs')}>
        <div className="container">
          <motion.div
            className="edu-programs-header"
            initial="hidden"
            animate={programsInView ? 'visible' : 'hidden'}
            variants={staggerContainer}
          >
            <motion.span className="edu-section-label" variants={fadeUp}>
              {page.programsLabel}
            </motion.span>
            <motion.h2 className="edu-section-title" variants={fadeUp}>
              {page.programsTitle}
            </motion.h2>
            <motion.p className="edu-section-description" variants={fadeUp}>
              {page.programsDescription}
            </motion.p>
          </motion.div>

          <motion.div
            className="edu-programs-grid"
            initial="hidden"
            animate={programsInView ? 'visible' : 'hidden'}
            variants={staggerContainer}
          >
            {programs.map((program, index) => (
              <motion.div
                key={index}
                className="edu-program-card"
                variants={fadeUp}
                whileHover={{ y: -8 }}
                transition={{ duration: 0.4 }}
              >
                <div className="edu-program-icon">
                  <i className={program.icon}></i>
                </div>
                <h3 className="edu-program-title">{program.title}</h3>
                <p className="edu-program-description">{program.description}</p>
                <span className="edu-program-ages">{program.ages}</span>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="edu-features" {...cmsRegionAttrs(cmsPreview, 'education:features', 'Features')}>
        <div className="container">
          <motion.div
            className="edu-features-header"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.span className="edu-section-label" variants={fadeUp}>
              {page.featuresLabel}
            </motion.span>
            <motion.h2 className="edu-section-title" variants={fadeUp}>
              {page.featuresTitle}
            </motion.h2>
            <motion.p className="edu-section-description" variants={fadeUp}>
              {page.featuresDescription}
            </motion.p>
          </motion.div>
          <motion.div
            className="edu-features-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            {features.map((feature, index) => (
              <motion.div
                key={index}
                className="edu-feature-card"
                variants={fadeUp}
              >
                <div className="edu-feature-icon">
                  <i className={feature.icon}></i>
                </div>
                <h3 className="edu-feature-title">{feature.title}</h3>
                <p className="edu-feature-description">{feature.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Schedule Section */}
      <section className="edu-schedule" {...cmsRegionAttrs(cmsPreview, 'education:schedule', 'Schedule')}>
        <div className="container">
          <motion.div
            className="edu-schedule-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
          >
            <motion.div className="edu-schedule-content" variants={fadeUp}>
              <span className="edu-section-label accent">{page.scheduleLabel}</span>
              <h2 className="edu-section-title">{page.scheduleTitle}</h2>
              <p className="edu-schedule-description">
                {page.scheduleDescription}
              </p>
              <div className="edu-schedule-times">
                {scheduleItems.map(item => (
                  <div className="edu-schedule-item" key={`${item.title}-${item.detail}`}>
                    <i className={item.icon}></i>
                    <div>
                      <h4>{item.title}</h4>
                      <p>{item.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
              <Link href="/register" className="edu-enroll-btn">
                <i className="fas fa-user-plus"></i>
                {page.scheduleButton}
              </Link>
            </motion.div>
            <motion.div
              className="edu-schedule-image"
              variants={scaleIn}
            >
              <img src={resolvedClass1} alt="AICP Learning Environment" loading="lazy" decoding="async" />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* App Section - Compact */}
      <section className="edu-app-section" {...cmsRegionAttrs(cmsPreview, 'education:app', 'App')}>
        <div className="container">
          <motion.div
            className="edu-app-container"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
          >
            <motion.div className="edu-app-content" variants={fadeUp}>
              <span className="edu-section-label">{page.appLabel}</span>
              <h2 className="edu-section-title">{page.appTitle}</h2>
              <p className="edu-app-description">
                {page.appDescription}
              </p>
              <div className="edu-app-buttons">
                <button type="button" className="edu-app-btn ios" aria-label={`${page.appStoreSmall} ${page.appStoreName}`}>
                  <i className="fab fa-apple"></i>
                  <div>
                    <span>{page.appStoreSmall}</span>
                    <strong>{page.appStoreName}</strong>
                  </div>
                </button>
                <button type="button" className="edu-app-btn android" aria-label={`${page.playSmall} ${page.playName}`}>
                  <i className="fab fa-google-play"></i>
                  <div>
                    <span>{page.playSmall}</span>
                    <strong>{page.playName}</strong>
                  </div>
                </button>
              </div>
            </motion.div>
            <motion.div
              className="edu-app-mockup"
              variants={scaleIn}
            >
              <div className="edu-phone-frame">
                <img src={resolvedAppScreenshot} alt="Alrhma Academy App" className="edu-phone-screenshot" loading="lazy" decoding="async" />
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="edu-cta" {...cmsRegionAttrs(cmsPreview, 'education:cta', 'Call to action')}>
        <div className="edu-cta-container">
          <motion.h2
            className="edu-cta-title"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            {page.ctaTitle}
          </motion.h2>
          <motion.p
            className="edu-cta-description"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.1 }}
          >
            {page.ctaDescription}
          </motion.p>
          <motion.div
            className="edu-cta-buttons"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <Link href="/register" className="edu-cta-btn-primary">{page.ctaPrimary}</Link>
            <a href={`tel:${telDigits}`} className="edu-cta-btn-outline">
              <i className="fas fa-phone"></i>
              {page.ctaCall}
            </a>
          </motion.div>
        </div>
      </section>

      {/* Footer - Same as About page */}
      <footer className="about-footer" {...cmsRegionAttrs(cmsPreview, 'education:footer', 'Footer')}>
        <div className="container">
          <div className="about-footer-content">
            <div className="about-footer-brand">
              <div className="logo-icon">
                <i className="fas fa-mosque"></i>
              </div>
              <div className="logo-text">
                <span className="logo-name" style={{ color: 'var(--primary)' }}>{page.footerName}</span>
                <span className="logo-tagline" style={{ color: 'rgba(26,26,26,0.5)' }}>{page.footerTagline}</span>
              </div>
            </div>
            <p className="about-footer-copyright">
              © {new Date().getFullYear()} {page.footerCopyright}
            </p>
          </div>
        </div>
      </footer>
      {cmsPreview ? <CmsPreviewOverlay /> : null}
    </div>
  );
};

export default Education;

