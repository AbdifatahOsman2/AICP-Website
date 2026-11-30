'use client';

import React from 'react';
import { motion, useInView } from 'framer-motion';
import Link from 'next/link';
import { FALLBACK_HOME, FALLBACK_SITE_SETTINGS, HomeContent, formatPhone, safeHref } from '../../lib/cmsTypes';
import { FOOTER_COLUMNS, SOCIAL_LINKS } from '../../lib/siteChrome';
import { cmsRegionAttrs } from './cmsRegionAttrs';

const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

export function Footer({
  address = FALLBACK_SITE_SETTINGS.address,
  phoneNumber = FALLBACK_SITE_SETTINGS.phoneNumber,
  home = FALLBACK_HOME,
  cmsPreview = false,
}: {
  address?: string;
  phoneNumber?: string;
  home?: HomeContent;
  cmsPreview?: boolean;
} = {}) {
  const ref = React.useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });
  const { tel, display } = formatPhone(phoneNumber);

  return (
    <motion.footer
      className="footer"
      ref={ref}
      {...cmsRegionAttrs(cmsPreview, 'home:footer', 'Footer', {
        address,
        phoneNumber,
        home: {
          footerLogoName: home.footerLogoName,
          footerTagline: home.footerTagline,
          footerDiscoverTitle: home.footerDiscoverTitle,
          footerCommunityTitle: home.footerCommunityTitle,
          footerResourcesTitle: home.footerResourcesTitle,
          footerDiscoverLabels: home.footerDiscoverLabels,
          footerCommunityLabels: home.footerCommunityLabels,
          footerResourcesLabels: home.footerResourcesLabels,
          footerCopyrightName: home.footerCopyrightName,
          footerCredit: home.footerCredit,
          footerAidLabel: home.footerAidLabel,
          umrahUrl: home.umrahUrl,
          facebookUrl: home.facebookUrl,
          instagramUrl: home.instagramUrl,
          youtubeUrl: home.youtubeUrl,
        },
      })}
      initial={{ opacity: 0 }}
      animate={isInView ? { opacity: 1 } : {}}
      transition={{ duration: 1 }}
    >
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link href="/" className="logo footer-logo" onClick={scrollToTop}>
              <div className="logo-icon">
                <i className="fas fa-mosque"></i>
              </div>
              <div className="logo-text">
                <span className="logo-name">{home.footerLogoName}</span>
                <span className="logo-tagline">{home.footerTagline}</span>
              </div>
            </Link>
            <address className="footer-address">
              {address || FALLBACK_SITE_SETTINGS.address}
            </address>
            <a href={`tel:${tel}`} className="footer-phone">
              {display}
            </a>
            <div className="footer-social">
              {SOCIAL_LINKS.map((social) => (
                <motion.a
                  key={social.icon}
                  href={safeHref(home[social.urlKey], FALLBACK_HOME[social.urlKey])}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  whileHover={{ scale: 1.2, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                >
                  <i className={`fab fa-${social.icon}`}></i>
                </motion.a>
              ))}
            </div>
          </div>

          {FOOTER_COLUMNS.map(column => (
            <div className="footer-links-column" key={column.labelsKey}>
              <h5 className="footer-links-title">{home[column.titleKey]}</h5>
              {column.links.map((link, index) => {
                const label = home[column.labelsKey][index] || FALLBACK_HOME[column.labelsKey][index];
                const href = link.urlKey
                  ? safeHref(home[link.urlKey], link.href)
                  : link.href;
                if (link.isRoute) {
                  return (
                    <motion.span key={href}>
                      <Link href={href} className="footer-link" onClick={scrollToTop}>
                        <motion.span
                          whileHover={{ x: 4, color: '#083475' }}
                          transition={{ duration: 0.3 }}
                          style={{ display: 'inline-block' }}
                        >
                          {label}
                        </motion.span>
                      </Link>
                    </motion.span>
                  );
                }
                return (
                  <motion.a
                    key={href}
                    href={href}
                    target={link.external ? '_blank' : undefined}
                    rel={link.external ? 'noopener noreferrer' : undefined}
                    className="footer-link"
                    whileHover={{ x: 4, color: '#083475' }}
                    transition={{ duration: 0.3 }}
                  >
                    {label}
                  </motion.a>
                );
              })}
            </div>
          ))}
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} {home.footerCopyrightName}. All rights reserved.</p>
          <Link href="/community-aid" className="footer-aid-link" onClick={scrollToTop}>
            {home.footerAidLabel}
          </Link>
          <div className="footer-bottom-links">
            <span>{home.footerCredit}</span>
          </div>
        </div>
      </div>
    </motion.footer>
  );
}
