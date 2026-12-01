'use client';

import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { FALLBACK_HOME, FALLBACK_SITE_SETTINGS, formatKhutbah, safeHref } from '../../lib/cmsTypes';
import '../announcement-dialog.css';

interface JummahRule {
  emoji: string;
  title: string;
  detail: string;
}

const JUMMAH_RULES: JummahRule[] = [
  {
    emoji: '➡️',
    title: 'Exit Right Only',
    detail: 'When leaving the masjid parking lot, exit by turning right onto McDowell Rd to keep traffic moving and avoid blocking others.',
  },
  {
    emoji: '🏫',
    title: 'Overflow School Parking',
    detail: 'If the masjid block is full, please park at the nearby school lot rather than double-parking or blocking neighboring driveways.',
  },
  {
    emoji: '⏰',
    title: 'Arrive Early',
    detail: 'Plan to arrive before the Khutbah begins so you have plenty of time to park safely, make wudu, and settle in calmly.',
  },
  {
    emoji: '🤫',
    title: 'Silence During the Khutbah',
    detail: 'Please silence your phone and refrain from speaking once the Khutbah starts so everyone can listen attentively.',
  },
  {
    emoji: '👟',
    title: 'Keep Walkways & Racks Neat',
    detail: 'Place shoes on the racks and keep entrances, hallways, and emergency exits clear for elders, sisters, and families.',
  },
  {
    emoji: '🤝',
    title: 'Fill the Front Rows',
    detail: 'Move forward to close gaps in the prayer rows without stepping over brothers or sisters who are already seated.',
  },
];

/** Pop-up showing Jummah Prayer time, masjid address, and Friday parking/etiquette rules. */
export function JummahDialog({
  open,
  onClose,
  khutbahTime = FALLBACK_SITE_SETTINGS.khutbahTime,
  address = FALLBACK_SITE_SETTINGS.address,
  mapsUrl = FALLBACK_HOME.heroMapsUrl,
}: {
  open: boolean;
  onClose: () => void;
  khutbahTime?: string;
  address?: string;
  mapsUrl?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  const safeMaps = safeHref(mapsUrl, FALLBACK_HOME.heroMapsUrl);
  const formattedTime = formatKhutbah(khutbahTime);

  return createPortal(
    <div className="announcement-dialog-backdrop" onClick={onClose}>
      <div
        className="announcement-dialog jummah-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="jummah-dialog-title"
        onClick={event => event.stopPropagation()}
      >
        <button type="button" className="announcement-dialog-close" onClick={onClose} aria-label="Close">
          <i className="fas fa-xmark" />
        </button>

        <div className="jummah-dialog-header">
          <div className="jummah-dialog-badges">
            <span className="jummah-dialog-badge">
              <span aria-hidden="true">🕌</span> Friday Congregation
            </span>
            {formattedTime ? (
              <span className="jummah-dialog-time">Khutbah at {formattedTime}</span>
            ) : null}
          </div>
          <h2 id="jummah-dialog-title">Jummah Prayer</h2>
          <p className="jummah-dialog-subtitle">
            Please review our parking and masjid guidelines before joining us for Friday prayer.
          </p>
        </div>

        <a
          href={safeMaps}
          target="_blank"
          rel="noopener noreferrer"
          className="jummah-dialog-address"
        >
          <span className="jummah-dialog-address-icon" aria-hidden="true">📍</span>
          <span className="jummah-dialog-address-copy">
            <strong>Al-Rahma Islamic Center of Phoenix</strong>
            <span>{address}</span>
          </span>
          <span className="jummah-dialog-address-action">
            Directions <i className="fas fa-arrow-up-right-from-square" aria-hidden="true" />
          </span>
        </a>

        <div className="jummah-dialog-rules-section">
          <span className="jummah-dialog-rules-label">Friday Parking &amp; Masjid Guidelines</span>
          <ul className="jummah-dialog-rules">
            {JUMMAH_RULES.map(rule => (
              <li key={rule.title} className="jummah-dialog-rule">
                <span className="jummah-dialog-rule-icon" aria-hidden="true">{rule.emoji}</span>
                <div className="jummah-dialog-rule-copy">
                  <strong>{rule.title}</strong>
                  <span>{rule.detail}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="announcement-dialog-links jummah-dialog-footer">
          <a href={safeMaps} target="_blank" rel="noopener noreferrer">
            <i className="fas fa-map-location-dot" aria-hidden="true" /> Open in Google Maps
          </a>
          <Link href="/prayer-times" onClick={onClose}>
            <i className="fas fa-clock" aria-hidden="true" /> View Prayer Times
          </Link>
        </div>
      </div>
    </div>,
    document.body,
  );
}
