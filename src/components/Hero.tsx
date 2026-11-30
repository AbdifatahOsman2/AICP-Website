'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import { PrayerTimesBar } from './PrayerTimesBar';
import { JumuahBanner, MagneticButton } from './animations';
import { Announcement, FALLBACK_HOME, FALLBACK_SITE_SETTINGS, HomeContent, formatPhone, safeHref } from '../../lib/cmsTypes';
import { cmsRegionAttrs } from './cmsRegionAttrs';
import { AnnouncementDialog } from './AnnouncementDialog';

// Custom easing
const easeOutExpo: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface HeroSectionProps {
  heroTitle?: string;
  heroSubtitle?: string;
  khutbahTime?: string;
  heroImageUrl?: string;
  phoneNumber?: string;
  home?: HomeContent;
  cmsPreview?: boolean;
  featured?: Announcement | null;
}

export function HeroSection({
  heroTitle = FALLBACK_SITE_SETTINGS.heroTitle,
  heroSubtitle = FALLBACK_SITE_SETTINGS.heroSubtitle,
  khutbahTime = FALLBACK_SITE_SETTINGS.khutbahTime,
  heroImageUrl = FALLBACK_SITE_SETTINGS.heroImageUrl,
  phoneNumber = FALLBACK_SITE_SETTINGS.phoneNumber,
  home = FALLBACK_HOME,
  cmsPreview = false,
  featured = null,
}: HeroSectionProps) {
  const resolvedHeroImage = safeHref(heroImageUrl, FALLBACK_SITE_SETTINGS.heroImageUrl);
  const { tel, display } = formatPhone(phoneNumber);
  const mapsUrl = safeHref(home.heroMapsUrl, FALLBACK_HOME.heroMapsUrl);
  const featureKicker = featured?.category || 'Announcement';
  const [featureOpen, setFeatureOpen] = useState(false);
  const { scrollY } = useScroll();
  // Enhanced parallax with smoother, subtler motion
  const bgY = useTransform(scrollY, [0, 800], [0, 120]);
  const bgScale = useTransform(scrollY, [0, 800], [1, 1.1]);
  const contentOpacity = useTransform(scrollY, [0, 300], [1, 0]);
  const contentY = useTransform(scrollY, [0, 300], [0, 50]);

  return (
    <section
      className="hero"
      {...cmsRegionAttrs(cmsPreview, 'home:hero', 'Hero', {
        heroTitle,
        heroSubtitle,
        khutbahTime,
        phoneNumber,
        heroImageUrl,
        home: {
          heroEyebrow: home.heroEyebrow,
          heroVisitLabel: home.heroVisitLabel,
          heroMapsUrl: home.heroMapsUrl,
        },
      })}
    >
      {/* Jumu'ah Friday Banner */}
      <JumuahBanner khutbahTime={khutbahTime} />

      <motion.div
        className="hero-bg"
        style={{ y: bgY, scale: bgScale }}
      >
        <img
          src={resolvedHeroImage}
          alt="Masjid Al-Rahma Islamic Center of Phoenix"
        />
        <div className="hero-overlay"></div>
      </motion.div>

      <motion.div className="hero-content" style={{ opacity: contentOpacity, y: contentY }}>
        <motion.span
          className="accent-line"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1, delay: 0.5 }}
        >
          {home.heroEyebrow}
        </motion.span>

        <motion.h1
          className="hero-title"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, delay: 0.7, ease: easeOutExpo }}
        >
          {heroTitle}
        </motion.h1>

        <motion.p
          className="hero-subtitle"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, delay: 0.9, ease: easeOutExpo }}
        >
          {heroSubtitle}
        </motion.p>

        {featured && (
          <motion.button
            type="button"
            className="hero-feature"
            onClick={() => setFeatureOpen(true)}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 1, ease: easeOutExpo }}
          >
            {featured.imageUrl && (
              <img src={safeHref(featured.imageUrl, '/hero.webp')} alt="" />
            )}
            <span className="hero-feature-copy">
              <span className="hero-feature-kicker">
                {featured.icon && <i className={featured.icon} aria-hidden="true" />}
                {featureKicker}
              </span>
              <strong>{featured.title}</strong>
              {featured.description && <span className="hero-feature-text">{featured.description}</span>}
            </span>
          </motion.button>
        )}

        <HeroAnnouncementButton hasFeatured={Boolean(featured)} />

        <motion.div
          className="hero-buttons"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, delay: 1.1, ease: easeOutExpo }}
        >
          <MagneticButton className="magnetic-wrapper hide-mobile" strength={0.2} radius={80}>
            <motion.a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.15 }}
            >
              {home.heroVisitLabel}
              <i className="fas fa-map-marker-alt"></i>
            </motion.a>
          </MagneticButton>
          <MagneticButton className="magnetic-wrapper show-mobile-only" strength={0.2} radius={80}>
            <Link href="/prayer-times" className="btn btn-primary">
              Prayer Times
              <i className="fas fa-clock"></i>
            </Link>
          </MagneticButton>
          <MagneticButton className="magnetic-wrapper" strength={0.2} radius={80}>
            <motion.a
              href={`tel:${tel}`}
              className="btn btn-secondary"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.15 }}
            >
              <i className="fas fa-phone"></i>
              {display}
            </motion.a>
          </MagneticButton>
        </motion.div>

        <motion.div
          className="prayer-bar-wrapper"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, delay: 1.4, ease: easeOutExpo }}
        >
          <PrayerTimesBar variant="hero" />
        </motion.div>
      </motion.div>
      <AnnouncementDialog
        announcement={featureOpen ? featured ?? null : null}
        onClose={() => setFeatureOpen(false)}
      />
    </section>
  );
}

function HeroAnnouncementButton({ hasFeatured }: { hasFeatured: boolean }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const inEditor = window !== window.parent
      && new URLSearchParams(window.location.search).has('cms_preview');
    setVisible(inEditor);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      className="hero-add-announcement"
      onClick={event => {
        event.preventDefault();
        event.stopPropagation();
        window.parent.postMessage(
          { type: 'cms:edit', regionId: 'home:hero-announcement', data: {} },
          window.location.origin,
        );
      }}
    >
      <i className={hasFeatured ? 'fas fa-pen' : 'fas fa-plus'} aria-hidden="true" />
      {hasFeatured ? 'Change announcement' : 'Add announcement'}
    </button>
  );
}
