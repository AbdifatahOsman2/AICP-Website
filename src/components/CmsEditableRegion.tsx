'use client';

import React, { useEffect, useState } from 'react';

interface CmsEditableRegionProps {
  regionId: string;
  /** Data that will be pre-filled in the drawer when this region is clicked */
  data?: Record<string, unknown>;
  children: React.ReactNode;
  /** Optional extra class(es) on the wrapper */
  className?: string;
}

/**
 * Wraps any public-page section with a click-to-edit overlay when
 * the page is loaded inside the admin visual preview (detected via
 * the ?cms_preview=1 query param).
 *
 * In normal (non-preview) mode it renders children as-is with zero overhead.
 */
export function CmsEditableRegion({
  regionId,
  data = {},
  children,
  className = '',
}: CmsEditableRegionProps) {
  const [isPreview, setIsPreview] = useState(false);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const inIframe = window !== window.parent;
    const hasParam = new URLSearchParams(window.location.search).has('cms_preview');
    setIsPreview(inIframe && hasParam);
  }, []);

  if (!isPreview) {
    return <>{children}</>;
  }

  function handleEditClick(e: React.MouseEvent) {
    e.stopPropagation();
    window.parent.postMessage(
      { type: 'cms:edit', regionId, data },
      window.location.origin,
    );
  }

  return (
    <div
      className={`cms-editable-region${hovered ? ' hovered' : ''}${className ? ' ' + className : ''}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ position: 'relative' }}
    >
      {children}
      <button
        type="button"
        className="cms-edit-btn"
        onClick={handleEditClick}
        title={`Edit: ${regionId}`}
      >
        <i className="fas fa-pen" />
        <span>Edit</span>
      </button>
    </div>
  );
}
