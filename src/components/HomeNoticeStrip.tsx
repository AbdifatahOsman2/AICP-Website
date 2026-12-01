'use client';

import React, { useEffect, useState } from 'react';
import { Announcement, formatKhutbah } from '../../lib/cmsTypes';
import { isCmsPreviewFrame } from './cmsPreviewMode';

export function HomeNoticeStrip({
  featured,
  khutbahTime,
  friday,
  fridayOverride = false,
  theme = 'default',
  onOpenAnnouncement,
  onOpenJummah,
}: {
  featured?: Announcement | null;
  khutbahTime: string;
  friday: boolean;
  fridayOverride?: boolean;
  theme?: 'default' | 'ramadan' | 'eid';
  onOpenAnnouncement: () => void;
  onOpenJummah: () => void;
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

  const showFriday = friday || fridayOverride;
  const showAnnouncement = Boolean(featured) && !fridayOverride;

  function openEditor(event: React.MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    window.parent.postMessage(
      { type: 'cms:edit', regionId: 'home:hero-announcement', data: {} },
      window.location.origin,
    );
  }

  if (!showFriday && !showAnnouncement) {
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
      {showFriday && (
        <button type="button" className="home-notice-jumuah" onClick={onOpenJummah}>
          <i className="fas fa-mosque" aria-hidden="true" />
          <span>Jummah Prayer</span>
          <span className="home-notice-time">Khutbah at {formatKhutbah(khutbahTime)}</span>
          <i className="fas fa-chevron-right home-notice-chevron" aria-hidden="true" />
        </button>
      )}
      {showFriday && showAnnouncement && <span className="home-notice-divider" aria-hidden="true" />}
      {showAnnouncement && featured && (
        <button type="button" className="home-notice-announcement" onClick={onOpenAnnouncement}>
          <span className="home-notice-kicker">Announcement</span>
          <strong>{featured.title}</strong>
          <i className="fas fa-chevron-right home-notice-chevron" aria-hidden="true" />
        </button>
      )}
      {editing && (
        <button type="button" className="home-notice-edit" onClick={openEditor}>
          <i className={showAnnouncement || fridayOverride ? 'fas fa-pen' : 'fas fa-plus'} aria-hidden="true" />
          {showAnnouncement || fridayOverride ? 'Change' : 'Add announcement'}
        </button>
      )}
    </div>
  );
}
