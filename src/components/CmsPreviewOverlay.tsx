'use client';

/**
 * When a public page is loaded inside the admin visual editor (?cms_preview=1),
 * this draws an Edit button on every element marked with data-cms-region.
 * Outside that preview it renders nothing.
 */
import React, { useEffect, useState } from 'react';
import '@/src/cms-preview.css';
import { isCmsPreviewFrame, keepCmsPreviewOnClicks } from './cmsPreviewMode';

interface OverlayBox {
  top: number;
  left: number;
  width: number;
  regionId: string;
  label: string;
  data: Record<string, unknown>;
  place: string;
}

export function CmsPreviewOverlay() {
  const [isPreview, setIsPreview] = useState(false);

  useEffect(() => {
    if (!isCmsPreviewFrame()) return;
    setIsPreview(true);
    document.documentElement.classList.add('cms-preview');
    const stopClicks = keepCmsPreviewOnClicks();
    window.parent.postMessage(
      { type: 'cms:navigate', path: window.location.pathname },
      window.location.origin,
    );
    return () => {
      stopClicks();
      document.documentElement.classList.remove('cms-preview');
    };
  }, []);

  if (!isPreview) return null;
  return <PreviewOverlayActive />;
}

const PLACE_CLASS: Record<string, string> = {
  'below-start': ' is-below-start',
  'below-end': ' is-below-end',
};

function PreviewOverlayActive() {
  const [overlays, setOverlays] = useState<OverlayBox[]>([]);

  useEffect(() => {
    function computeOverlays() {
      const nodes = document.querySelectorAll<HTMLElement>('[data-cms-region]');
      const result: OverlayBox[] = [];
      nodes.forEach(el => {
        const rect = el.getBoundingClientRect();
        if (rect.width < 8 || rect.height < 8) return;
        let data: Record<string, unknown> = {};
        const raw = el.getAttribute('data-cms-payload');
        if (raw) {
          try {
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
              data = parsed as Record<string, unknown>;
            }
          } catch {
            data = {};
          }
        }
        result.push({
          top: rect.top + window.scrollY,
          left: rect.left + window.scrollX,
          width: rect.width,
          regionId: el.getAttribute('data-cms-region') || '',
          label: el.getAttribute('data-cms-label') || 'Edit',
          data,
          place: el.getAttribute('data-cms-edit-place') || '',
        });
      });
      setOverlays(result);
    }

    computeOverlays();
    const observer = new ResizeObserver(computeOverlays);
    observer.observe(document.body);
    window.addEventListener('scroll', computeOverlays, { passive: true });
    window.addEventListener('load', computeOverlays);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', computeOverlays);
      window.removeEventListener('load', computeOverlays);
    };
  }, []);

  function handleEdit(box: OverlayBox, event: React.MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    window.parent.postMessage(
      { type: 'cms:edit', regionId: box.regionId, data: box.data },
      window.location.origin,
    );
  }

  return (
    <>
      {overlays.map(box => (
        <div
          key={box.regionId}
          style={{
            position: 'absolute',
            top: box.top,
            left: box.left,
            width: box.width,
            pointerEvents: 'none',
            zIndex: 9000,
          }}
        >
          <button
            type="button"
            className={`cms-section-edit-btn${PLACE_CLASS[box.place] ?? ''}`}
            style={{ pointerEvents: 'all' }}
            onClick={event => handleEdit(box, event)}
          >
            <i className="fas fa-pen" />
            Edit {box.label}
          </button>
        </div>
      ))}
    </>
  );
}
