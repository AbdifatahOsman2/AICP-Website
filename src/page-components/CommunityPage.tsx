'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { motion, Variants, useInView, AnimatePresence } from 'framer-motion';
import { StructuredData } from '../components/StructuredData';
import { AnnouncementDialog } from '../components/AnnouncementDialog';
import { CmsPreviewOverlay } from '../components/CmsPreviewOverlay';
import { cmsRegionAttrs } from '../components/cmsRegionAttrs';
import {
  Announcement,
  CommunityPageContent,
  FALLBACK_ANNOUNCEMENTS,
  FALLBACK_COMMUNITY_PAGE,
  safeHref,
} from '../../lib/cmsTypes';
import '../Community.css';

// Halved gallery selection (9 representative photos) — future Instagram feed will replace this
const galleryImages = [
  {
    id: 1,
    image: '/gallery/madrasah-graduation.jpg',
    title: 'Madrasah Students Celebration',
    description: 'Islamic school students proudly celebrating their milestones and achievement certificates.',
  },
  {
    id: 2,
    image: '/gallery/BBQ1.webp',
    title: 'Annual Community BBQ',
    description: 'Masjid volunteers and community members firing up the grill for the annual summer picnic.',
  },
  {
    id: 3,
    image: '/gallery/youth-brothers.jpg',
    title: 'Youth Brotherhood Gathering',
    description: 'Young men of our community united in brotherhood and faith at the masjid mihrab.',
  },
  {
    id: 4,
    image: '/gallery/community-gathering.jpg',
    title: 'Community Halaqah',
    description: 'Brothers and youth gathered in the prayer hall for evening remembrance, learning, and reflection.',
  },
  {
    id: 5,
    image: '/gallery/quranGrad.webp',
    title: 'Quran Memorization Graduation',
    description: 'Celebrating our dedicated youth upon completing blessed Quranic memorization milestones.',
  },
  {
    id: 6,
    image: '/gallery/sisters-awards.jpg',
    title: 'Sisters Program Recognition',
    description: 'Honoring our dedicated sisters and educators for their outstanding commitment to Islamic learning.',
  },
  {
    id: 7,
    image: '/gallery/volunteer-award.jpg',
    title: 'Volunteer Appreciation Ceremony',
    description: 'Recognizing selfless community volunteers whose hard work sustains our masjid operations.',
  },
  {
    id: 8,
    image: '/gallery/prayer-hall-lecture.jpg',
    title: 'Evening Community Lecture',
    description: 'A full prayer hall listening attentively to an inspirational spiritual reminder.',
  },
  {
    id: 9,
    image: '/gallery/youth-outdoors.jpg',
    title: 'Youth Sports & Outdoor Activities',
    description: 'Youth staying active, building camaraderie, and having fun together after prayers.',
  },
];

interface CommunityPageProps {
  announcements?: Announcement[];
  community?: CommunityPageContent;
  cmsPreview?: boolean;
}

const CommunityPage: React.FC<CommunityPageProps> = ({
  announcements = FALLBACK_ANNOUNCEMENTS,
  community = FALLBACK_COMMUNITY_PAGE,
  cmsPreview = false,
}) => {
  const [activeLightboxIndex, setActiveLightboxIndex] = useState<number | null>(null);
  const [openAnnouncement, setOpenAnnouncement] = useState<Announcement | null>(null);

  const announcementsRef = React.useRef(null);
  const galleryRef = React.useRef(null);
  const announcementsInView = useInView(announcementsRef, { once: true, margin: '-60px' });
  const galleryInView = useInView(galleryRef, { once: true, margin: '-100px' });

  const openLightbox = (index: number) => {
    setActiveLightboxIndex(index);
  };

  const closeLightbox = useCallback(() => {
    setActiveLightboxIndex(null);
  }, []);

  const nextImage = useCallback(() => {
    if (activeLightboxIndex !== null) {
      setActiveLightboxIndex(prev => (prev! + 1) % galleryImages.length);
    }
  }, [activeLightboxIndex]);

  const prevImage = useCallback(() => {
    if (activeLightboxIndex !== null) {
      setActiveLightboxIndex(prev => (prev! - 1 + galleryImages.length) % galleryImages.length);
    }
  }, [activeLightboxIndex]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activeLightboxIndex === null) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') nextImage();
      if (e.key === 'ArrowLeft') prevImage();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeLightboxIndex, closeLightbox, nextImage, prevImage]);

  const fadeUp: Variants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] },
    },
  };

  const staggerContainer: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.06, delayChildren: 0.1 },
    },
  };

  const cardVariants: Variants = {
    hidden: { opacity: 0, y: 20, scale: 0.97 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] },
    },
  };

  return (
    <div className="community-page">
      <StructuredData
        breadcrumbs={[
          { name: 'Home', url: '/' },
          { name: 'Community', url: '/community' },
        ]}
      />

      {/* Navigation Header */}
      <motion.header
        className="about-header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        {...cmsRegionAttrs(cmsPreview, 'community:nav', 'Navigation', { community }, 'below-start')}
      >
        <div className="about-nav-container">
          <Link href="/" className="about-back-link">
            <i className="fas fa-arrow-left"></i>
            <span>{community.backLabel}</span>
          </Link>
          <nav className="about-nav-links">
            <Link href="/about" className="about-nav-link">{community.navAbout}</Link>
            <Link href="/education" className="about-nav-link">{community.navEducation}</Link>
            <Link href="/community" className="about-nav-link active">{community.navCommunity}</Link>
            <Link href="/prayer-times" className="about-nav-link">{community.navPrayer}</Link>
          </nav>
        </div>
      </motion.header>

      <section className="community-announcements" id="announcements" ref={announcementsRef}>
        <div className="announcements-container">
          <motion.div
            className="announcements-header"
            initial="hidden"
            animate={announcementsInView ? 'visible' : 'hidden'}
            variants={staggerContainer}
          >
            <motion.div
              className="announcements-heading-group"
              variants={fadeUp}
              {...cmsRegionAttrs(cmsPreview, 'community:announcements', 'Announcements', { community })}
            >
              <span className="community-label" style={{ marginBottom: '8px' }}>
                {community.updatesLabel}
              </span>
              <h2 className="announcements-section-title">
                {community.updatesTitle}
              </h2>
              <p className="announcements-section-subtitle">
                {community.updatesSubtitle}
              </p>
            </motion.div>
          </motion.div>

          {announcements.length === 0 ? (
            <div className="announcements-empty">
              No active announcements right now. Check back soon.
            </div>
          ) : (
            <motion.div
              className="announcements-grid"
              initial="hidden"
              animate={announcementsInView ? 'visible' : 'hidden'}
              variants={staggerContainer}
            >
              {announcements.map(item => {
                const image = safeHref(item.imageUrl, '');

                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    className="announcement-box"
                    variants={cardVariants}
                    onClick={() => setOpenAnnouncement(item)}
                  >
                    {image ? (
                      <img className="announcement-box-image" src={image} alt="" />
                    ) : (
                      <span className="announcement-box-fallback" aria-hidden="true" />
                    )}
                    <span className="announcement-box-copy">
                      {item.date ? (
                        <span className="announcement-date-pill">
                          <i className="far fa-clock" aria-hidden="true"></i>
                          {item.date}
                        </span>
                      ) : null}
                      <h3 className="announcement-box-title">{item.title}</h3>
                      {item.description ? (
                        <p className="announcement-box-description">{item.description}</p>
                      ) : null}
                    </span>
                  </motion.button>
                );
              })}
            </motion.div>
          )}
        </div>
      </section>

      {/* Gallery Section (Full-width responsive grid of 9 featured photos) */}
      <section className="gallery-section" ref={galleryRef}>
        <div
          className="gallery-section-header"
          {...cmsRegionAttrs(cmsPreview, 'community:gallery', 'Gallery', { community })}
        >
          <span className="community-label" style={{ marginBottom: '8px' }}>
            {community.galleryLabel}
          </span>
          <h2 className="gallery-section-title">{community.galleryTitle}</h2>
          <p className="gallery-section-subtitle">
            {community.gallerySubtitle}
          </p>
        </div>

        <motion.div
          className="gallery-grid"
          initial="hidden"
          animate={galleryInView ? 'visible' : 'hidden'}
          variants={staggerContainer}
        >
          {galleryImages.map((image, index) => (
            <motion.div
              key={image.id}
              className="gallery-item"
              variants={cardVariants}
              whileHover={{ y: -6 }}
              transition={{ duration: 0.3 }}
              onClick={() => openLightbox(index)}
            >
              <div className="gallery-image-wrapper">
                <img
                  src={image.image}
                  alt={image.title}
                  className="gallery-image"
                  loading="lazy"
                  decoding="async"
                />
              </div>

              <div className="gallery-zoom-icon">
                <i className="fas fa-expand"></i>
              </div>

              <div className="gallery-overlay">
                <div className="gallery-caption">
                  <h4>{image.title}</h4>
                  <p>{image.description}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          className="gallery-cta"
          initial={{ opacity: 0, y: 20 }}
          animate={galleryInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <a
            href={safeHref(community.instagramUrl, FALLBACK_COMMUNITY_PAGE.instagramUrl)}
            target="_blank"
            rel="noopener noreferrer"
            className="gallery-btn"
          >
            <i className="fab fa-instagram"></i>
            <span>{community.galleryButton}</span>
            <i className="fas fa-arrow-right"></i>
          </a>
        </motion.div>
      </section>

      {/* Interactive Lightbox Modal */}
      <AnimatePresence>
        {activeLightboxIndex !== null && galleryImages[activeLightboxIndex] && (
          <motion.div
            className="gallery-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeLightbox}
          >
            <button
              className="lightbox-close-btn"
              onClick={closeLightbox}
              aria-label="Close modal"
            >
              <i className="fas fa-times"></i>
            </button>

            <button
              className="lightbox-nav-btn prev"
              onClick={e => {
                e.stopPropagation();
                prevImage();
              }}
              aria-label="Previous image"
            >
              <i className="fas fa-chevron-left"></i>
            </button>

            <button
              className="lightbox-nav-btn next"
              onClick={e => {
                e.stopPropagation();
                nextImage();
              }}
              aria-label="Next image"
            >
              <i className="fas fa-chevron-right"></i>
            </button>

            <motion.div
              className="lightbox-content"
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={{ duration: 0.3 }}
              onClick={e => e.stopPropagation()}
            >
              <div className="lightbox-image-wrapper">
                <img
                  src={galleryImages[activeLightboxIndex].image}
                  alt={galleryImages[activeLightboxIndex].title}
                  className="lightbox-image"
                />
              </div>

              <div className="lightbox-info">
                <div className="lightbox-header-line">
                  <span className="lightbox-counter">
                    {activeLightboxIndex + 1} of {galleryImages.length}
                  </span>
                </div>
                <h3 className="lightbox-title">
                  {galleryImages[activeLightboxIndex].title}
                </h3>
                <p className="lightbox-description">
                  {galleryImages[activeLightboxIndex].description}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Upcoming Events & Social Connections Section */}
      <section
        className="community-events"
        {...cmsRegionAttrs(cmsPreview, 'community:connect', 'Stay connected', { community })}
      >
        <div className="container">
          <motion.div
            className="events-header"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
          >
            <motion.span className="community-label" variants={fadeUp}>
              {community.connectLabel}
            </motion.span>
            <motion.h2 className="events-title" variants={fadeUp}>
              {community.connectTitle}
            </motion.h2>
            <motion.p className="events-subtitle" variants={fadeUp}>
              {community.connectSubtitle}
            </motion.p>
          </motion.div>

          <motion.div
            className="social-links"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
          >
            <motion.a
              href={safeHref(community.facebookUrl, FALLBACK_COMMUNITY_PAGE.facebookUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="social-card"
              variants={fadeUp}
              whileHover={{ y: -8 }}
              transition={{ duration: 0.3 }}
            >
              <div className="social-icon facebook">
                <i className="fab fa-facebook-f"></i>
              </div>
              <h4>{community.facebookTitle}</h4>
              <p>{community.facebookBody}</p>
            </motion.a>

            <motion.a
              href={safeHref(community.instagramUrl, FALLBACK_COMMUNITY_PAGE.instagramUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="social-card"
              variants={fadeUp}
              whileHover={{ y: -8 }}
              transition={{ duration: 0.3 }}
            >
              <div className="social-icon instagram">
                <i className="fab fa-instagram"></i>
              </div>
              <h4>{community.instagramTitle}</h4>
              <p>{community.instagramBody}</p>
            </motion.a>

            <motion.a
              href={safeHref(community.youtubeUrl, FALLBACK_COMMUNITY_PAGE.youtubeUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="social-card"
              variants={fadeUp}
              whileHover={{ y: -8 }}
              transition={{ duration: 0.3 }}
            >
              <div className="social-icon youtube">
                <i className="fab fa-youtube"></i>
              </div>
              <h4>{community.youtubeTitle}</h4>
              <p>{community.youtubeBody}</p>
            </motion.a>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer
        className="about-footer"
        {...cmsRegionAttrs(cmsPreview, 'community:footer', 'Footer', { community })}
      >
        <div className="container">
          <div className="about-footer-content">
            <div className="about-footer-brand">
              <div className="logo-icon">
                <i className="fas fa-mosque"></i>
              </div>
              <div className="logo-text">
                <span className="logo-name" style={{ color: 'var(--primary)' }}>{community.footerName}</span>
                <span className="logo-tagline" style={{ color: 'rgba(26,26,26,0.5)' }}>{community.footerTagline}</span>
              </div>
            </div>
            <div className="about-footer-note">
              <Link href="/community-aid" className="about-footer-aid">{community.footerAidLabel}</Link>
              <p className="about-footer-copyright">
                © {new Date().getFullYear()} {community.footerCopyright}. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </footer>
      <AnnouncementDialog announcement={openAnnouncement} onClose={() => setOpenAnnouncement(null)} />
      {cmsPreview ? <CmsPreviewOverlay /> : null}
    </div>
  );
};

export default CommunityPage;
