'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { DEFAULT_DONATION_URL, FALLBACK_HOME, HomeContent, safeDonationUrl } from '../../lib/cmsTypes';
import { HEADER_NAV } from '../../lib/siteChrome';
import { cmsRegionAttrs } from './cmsRegionAttrs';
import Image from 'next/image';

// Custom easing
const easeOutExpo: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function Header({
  donationUrl = DEFAULT_DONATION_URL,
  home = FALLBACK_HOME,
  cmsPreview = false,
}: {
  donationUrl?: string;
  home?: HomeContent;
  cmsPreview?: boolean;
}) {
  const safeDonate = safeDonationUrl(donationUrl);
  const navItems = HEADER_NAV.map((item, index) => ({
    ...item,
    label: home.headerNavLabels[index] || FALLBACK_HOME.headerNavLabels[index],
  }));
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const headerEditable = cmsPreview && pathname === '/';

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  return (
    <motion.header
      className={`header${isScrolled ? ' header-scrolled' : ''}${home.heroTheme === 'ramadan' || home.heroTheme === 'eid' ? ` header-theme-${home.heroTheme}` : ''}`}
      {...cmsRegionAttrs(headerEditable, 'home:header', 'Header', {
        donationUrl,
        home: {
          logoName: home.logoName,
          logoTagline: home.logoTagline,
          donateLabel: home.donateLabel,
          headerNavLabels: home.headerNavLabels,
        },
      }, 'below-start')}
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 1, ease: easeOutExpo, delay: 0.2 }}
    >
      <div className="header-container">
        <Link href="/" className="logo">
         <Image
  src="/aicp-logo.png"
  alt=""
  width={570}
  height={611}
  className="official-logo"
/>
          <div className="logo-text">
            <span className="logo-name">{home.logoName}</span>
            <span className="logo-tagline">{home.logoTagline}</span>
          </div>
        </Link>

        <nav className="nav-desktop">
          {navItems.map((item) =>
            item.isRoute ? (
              <motion.span key={item.href}>
                <Link href={item.href} className="nav-link">
                  <motion.span
                    whileHover={{ y: -2 }}
                    transition={{ duration: 0.3 }}
                    style={{ display: 'inline-block' }}
                  >
                    {item.label}
                  </motion.span>
                </Link>
              </motion.span>
            ) : (
              <motion.a
                key={item.href}
                href={item.href}
                whileHover={{ y: -2 }}
                transition={{ duration: 0.3 }}
              >
                {item.label}
              </motion.a>
            )
          )}
        </nav>

        <div className="header-actions">
          <a
            href={safeDonate}
            target="_blank"
            rel="noopener noreferrer"
            style={{ textDecoration: 'none' }}
          >
            <motion.div
              className="donate-btn"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.3 }}
            >
              <i className="fas fa-heart"></i>
              <span>{home.donateLabel}</span>
            </motion.div>
          </a>
          <button
            className="mobile-menu-btn hide-desktop"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            <i className={`fas ${mobileMenuOpen ? 'fa-times' : 'fa-bars'}`}></i>
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <motion.div
          className="mobile-menu glass"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.4 }}
        >
          <nav className="mobile-nav">
            {navItems.map((item) =>
              item.isRoute ? (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.label}
                </Link>
              ) : (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.label}
                </a>
              )
            )}
          </nav>
        </motion.div>
      )}
    </motion.header>
  );
}
