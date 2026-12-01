'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Announcement } from '../../lib/cmsTypes';
import { isCmsPreviewFrame } from './cmsPreviewMode';

function formatKhutbah(raw: string): string {
  const match = raw.trim().match(/(\d{1,2})\s*[:;.\s]\s*(\d{2})\s*(am|pm)?/i);
  if (!match) return raw.trim();
  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (!Number.isFinite(hours) || !Number.isFinite(minutes) || minutes > 59 || hours > 23) {
    return raw.trim();
  }
  const suffix = match[3]?.toUpperCase();
  if (suffix === 'PM' && hours < 12) hours += 12;
  if (suffix === 'AM' && hours === 12) hours = 0;
  const period = hours >= 12 ? 'PM' : 'AM';
  const hours12 = hours % 12 || 12;
  return `${hours12}:${String(minutes).padStart(2, '0')} ${period}`;
}

export function HomeNoticeStrip({
  featured,
  khutbahTime,
  friday,
  theme = 'default',
  onOpenAnnouncement,
}: {
  featured?: Announcement | null;
  khutbahTime: string;
  friday: boolean;
  theme?: 'default' | 'ramadan' | 'eid';
  onOpenAnnouncement: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setEditing(isCmsPreviewFrame());
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const showAnnouncement = Boolean(featured);

  function openEditor(event: React.MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    window.parent.postMessage(
      { type: 'cms:edit', regionId: 'home:hero-announcement', data: {} },
      window.location.origin,
    );
  }

  if (!friday && !showAnnouncement) {
    if (!editing) return null;
    return (
      <button type="button" className="home-notice-add" onClick={openEditor}>
        <i className="fas fa-plus" aria-hidden="true" />
        Add announcement
      </button>
    );
  }

  return (
    <div
      className={`home-notice${scrolled ? ' home-notice-scrolled' : ''}${theme === 'ramadan' || theme === 'eid' ? ` home-notice-theme-${theme}` : ''}`}
      role="region"
      aria-label="Notices"
    >
      {friday && (
        <Link href="/prayer-times" className="home-notice-jumuah">
          <i className="fas fa-mosque" aria-hidden="true" />
          <span>Jumu'ah</span>
          <span className="home-notice-time">Khutbah at {formatKhutbah(khutbahTime)}</span>
        </Link>
      )}
      {friday && showAnnouncement && <span className="home-notice-divider" aria-hidden="true" />}
      {showAnnouncement && featured && (
        <button type="button" className="home-notice-announcement" onClick={onOpenAnnouncement}>
          <span className="home-notice-kicker">Announcement</span>
          <strong>{featured.title}</strong>
          <i className="fas fa-chevron-right home-notice-chevron" aria-hidden="true" />
        </button>
      )}
      {editing && (
        <button type="button" className="home-notice-edit" onClick={openEditor}>
          <i className={showAnnouncement ? 'fas fa-pen' : 'fas fa-plus'} aria-hidden="true" />
          {showAnnouncement ? 'Change' : 'Add announcement'}
        </button>
      )}
    </div>
  );
}
