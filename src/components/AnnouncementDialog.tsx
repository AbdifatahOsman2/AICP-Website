'use client';

import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { Announcement, safeHref } from '../../lib/cmsTypes';
import '../announcement-dialog.css';

export function AnnouncementDialog({
  announcement,
  onClose,
}: {
  announcement: Announcement | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!announcement) return;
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
  }, [announcement, onClose]);

  if (!announcement || typeof document === 'undefined') return null;

  const image = safeHref(announcement.imageUrl, '');
  const more = safeHref(announcement.href, '');
  const showMore = more
    && more !== '/community'
    && more !== '/community#announcements';

  return createPortal(
    <div className="announcement-dialog-backdrop" onClick={onClose}>
      <div
        className="announcement-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="announcement-dialog-title"
        onClick={event => event.stopPropagation()}
      >
        <button type="button" className="announcement-dialog-close" onClick={onClose} aria-label="Close">
          <i className="fas fa-xmark" />
        </button>
        {image ? <img src={image} alt={announcement.title} /> : null}
        <div className="announcement-dialog-copy">
          {announcement.date ? <span className="announcement-dialog-date">{announcement.date}</span> : null}
          <h2 id="announcement-dialog-title">{announcement.title}</h2>
          {announcement.description ? <p>{announcement.description}</p> : null}
          <div className="announcement-dialog-links">
            <Link href="/community#announcements" onClick={onClose}>
              See all announcements
            </Link>
            {showMore ? (
              more.startsWith('http') ? (
                <a href={more} target="_blank" rel="noopener noreferrer">Learn more</a>
              ) : (
                <Link href={more} onClick={onClose}>Learn more</Link>
              )
            ) : null}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
