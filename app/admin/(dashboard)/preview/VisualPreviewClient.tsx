'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { HERO_THEMES, HERO_THEME_META } from '@/lib/cmsTypes';
import { EditDrawer } from '../_components/EditDrawer';

/** Message shape posted from public page CMS overlays → admin iframe parent */
interface CmsRegionMessage {
  type: 'cms:edit';
  regionId: string;
  data: Record<string, unknown>;
  isCollection?: boolean;
}

interface CmsNavigateMessage {
  type: 'cms:navigate';
  path: string;
}

const PAGES = [
  { label: 'Home ( / )',        path: '/' },
  { label: 'Blessed Hour',     path: '/blessed-hour' },
  { label: 'Helping Those in Need', path: '/helping-those-in-need' },
  { label: 'Join Us for Salah', path: '/join-us-for-salah' },
  { label: 'Community',        path: '/community' },
  { label: 'About',            path: '/about' },
  { label: 'Education',        path: '/education' },
  { label: 'Imams',            path: '/imams' },
  { label: 'FAQ',              path: '/faq' },
  { label: 'Community Aid',    path: '/community-aid' },
  { label: 'Donate',           path: '/donate' },
];

const READING_PAGES = [
  { id: 'blessed-hour', path: '/blessed-hour', title: 'The Blessed Hour of the Night' },
  { id: 'helping-those-in-need', path: '/helping-those-in-need', title: 'Helping Those in Need' },
  { id: 'join-us-for-salah', path: '/join-us-for-salah', title: 'Join Us for Salah' },
];

export default function VisualPreviewClient() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [activePage, setActivePage] = useState('/');
  const [framePath, setFramePath] = useState('/');
  const [iframeKey, setIframeKey] = useState(0); // bump to reload iframe
  const [loading, setLoading] = useState(true);
  const [activeRegion, setActiveRegion] = useState<string | null>(null);
  const [regionData, setRegionData] = useState<Record<string, unknown> | null>(null);
  const [previewMode, setPreviewMode] = useState(true); // true = preview with overlays, false = form-list

  /* ── Handle messages from iframe ── */
  const router = useRouter();
  useEffect(() => {
    const COLLECTION_ROUTES: Record<string, string> = {
      'announcement:*': '/admin/announcements',
      'stat:*':         '/admin/stats',
      'imam:*':         '/admin/imams',
      'program:*':      '/admin/programs',
      'faq:*':          '/admin/faq',
    };
    function onMessage(evt: MessageEvent) {
      if (evt.origin !== window.location.origin) return;
      const data = evt.data as CmsRegionMessage | CmsNavigateMessage;
      if (data?.type === 'cms:navigate' && typeof data.path === 'string' && data.path.startsWith('/')) {
        setActivePage(data.path);
        return;
      }
      const msg = data as CmsRegionMessage;
      if (msg?.type !== 'cms:edit') return;

      if (msg.regionId.startsWith('reading-page:')) return;
      if (msg.regionId === 'announcement:*' || msg.regionId === 'home:updates') {
        setActiveRegion('home:updates');
        setRegionData(msg.data ?? {});
        return;
      }
      if (msg.regionId === 'stat:*' || msg.regionId === 'home:stats') {
        setActiveRegion('home:stats');
        setRegionData(msg.data ?? {});
        return;
      }
      if (msg.isCollection && COLLECTION_ROUTES[msg.regionId]) {
        router.push(COLLECTION_ROUTES[msg.regionId]);
        return;
      }
      setActiveRegion(msg.regionId);
      setRegionData(msg.data ?? {});
    }
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [router]);

  /* ── Reload iframe after save ── */
  const handleSaved = useCallback(() => {
    setLoading(true);
    const frame = iframeRef.current?.contentWindow;
    if (frame) {
      frame.location.reload();
      return;
    }
    setIframeKey(k => k + 1);
  }, []);

  /* ── Build iframe src with preview flag ── */
  const iframeSrc = `${framePath}${framePath.includes('?') ? '&' : '?'}cms_preview=1`;
  const pageChoices = PAGES.some(page => page.path === activePage)
    ? PAGES
    : [...PAGES, { label: activePage, path: activePage }];

  function loadFrame(path: string) {
    setActivePage(path);
    setFramePath(path);
    setLoading(true);
    setIframeKey(k => k + 1);
  }

  function handlePageChange(e: React.ChangeEvent<HTMLSelectElement>) {
    loadFrame(e.target.value);
  }

  function reload() {
    setLoading(true);
    const frame = iframeRef.current?.contentWindow;
    if (frame) {
      frame.location.reload();
      return;
    }
    setIframeKey(k => k + 1);
  }

  function syncFramePage() {
    setLoading(false);
    try {
      const path = iframeRef.current?.contentWindow?.location.pathname || '';
      if (path.startsWith('/')) setActivePage(current => (current === path ? current : path));
    } catch {
      /* the preview stays on the last page the editor opened */
    }
  }

  function openPage(path: string) {
    setActiveRegion(null);
    setPreviewMode(true);
    loadFrame(path);
  }

  return (
    <div className="visual-editor-shell">
      {/* ── Top toolbar ── */}
      <div className="visual-editor-toolbar">
        <div className="visual-editor-toolbar-left">
          <i className="fas fa-eye visual-editor-mark" style={{ color: '#6a8fff' }} />
          <span className="visual-editor-label">Visual Editor</span>
          <span className="visual-editor-sep" />

          {/* Page selector */}
          <div className="visual-editor-page-select-wrap">
            <i className="fas fa-file-lines" />
            <select
              className="visual-editor-page-select"
              value={activePage}
              onChange={handlePageChange}
            >
              {pageChoices.map(p => (
                <option key={p.path} value={p.path}>{p.label}</option>
              ))}
            </select>
            <i className="fas fa-chevron-down" style={{ fontSize: '0.7rem', pointerEvents: 'none' }} />
          </div>
        </div>

        <div className="visual-editor-toolbar-right">
          <div className="visual-editor-mode-toggle">
            <button
              type="button"
              className={`mode-toggle-btn${previewMode ? ' active' : ''}`}
              onClick={() => setPreviewMode(true)}
            >
              <i className="fas fa-eye" /> Preview
            </button>
            <button
              type="button"
              className={`mode-toggle-btn${!previewMode ? ' active' : ''}`}
              onClick={() => setPreviewMode(false)}
            >
              <i className="fas fa-list" /> List
            </button>
          </div>

          <button
            type="button"
            className="admin-btn admin-btn-ghost visual-editor-reload"
            onClick={reload}
            title="Reload preview"
          >
            <i className="fas fa-rotate-right" />
          </button>

          <a
            href={activePage}
            target="_blank"
            rel="noopener noreferrer"
            className="admin-btn admin-btn-ghost"
            title="Open in new tab"
          >
            <i className="fas fa-arrow-up-right-from-square" />
          </a>
        </div>
      </div>

      {/* ── Main area ── */}
      {previewMode ? (
        <div className="visual-editor-preview-area">
          {/* Device frame */}
          <div className="visual-editor-frame-wrap">
            {loading && (
              <div className="visual-editor-loading">
                <i className="fas fa-spinner fa-spin" />
                <span>Loading preview…</span>
              </div>
            )}
            <iframe
              key={iframeKey}
              ref={iframeRef}
              src={iframeSrc}
              className="visual-editor-iframe"
              title="Site preview"
              onLoad={syncFramePage}
              sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
            />
          </div>

          {/* Instructions banner if no region selected */}
          {!activeRegion && (
            <div className="visual-editor-hint-bar">
              <i className="fas fa-arrow-pointer" />
              <span>Tap <strong>Edit</strong> on a section to change its text and photos.</span>
            </div>
          )}
        </div>
      ) : (
        <div className="visual-editor-list-mode">
          <p className="admin-page-subtitle" style={{ marginBottom: '1.5rem' }}>
            Click any region below to edit its content. Switch to <strong>Preview</strong> mode to click directly on the live page.
          </p>
          <RegionList
            activePage={activePage}
            onSelect={(id, data) => { setActiveRegion(id); setRegionData(data); }}
          />
        </div>
      )}

      {/* ── Slide-in drawer ── */}
      <EditDrawer
        regionId={activeRegion}
        initialData={regionData}
        onClose={() => setActiveRegion(null)}
        onSaved={handleSaved}
        onOpenPage={openPage}
      />
    </div>
  );
}

/* ── List mode region picker ── */
function RegionList({
  activePage,
  onSelect,
}: {
  activePage: string;
  onSelect: (id: string, data: Record<string, unknown>) => void;
}) {
  const homeGroup = {
    label: 'Homepage',
    items: [
      { id: 'home:header', icon: 'fas fa-window-maximize', title: 'Header', data: {} },
      { id: 'home:hero', icon: 'fas fa-image', title: 'Hero — text, image, and nav theme', data: {} },
      { id: 'home:hero-announcement', icon: 'fas fa-bullhorn', title: 'Hero announcement — attach, create, or Friday banner', data: {} },
      { id: 'home:quote', icon: 'fas fa-quote-left', title: 'Quote', data: {} },
      { id: 'home:stats', icon: 'fas fa-chart-bar', title: 'Stats — add, edit, remove', data: {} },
      { id: 'home:madrasah', icon: 'fas fa-graduation-cap', title: 'Madrasah — text and photo', data: {} },
      { id: 'home:story', icon: 'fas fa-book-open', title: 'Our Story — text and photos', data: {} },
      { id: 'home:updates', icon: 'fas fa-book-open', title: 'Readings — section title', data: {} },
      { id: 'reading:blessed-hour', icon: 'fas fa-moon', title: 'Blessed Hour — homepage card', data: {} },
      { id: 'reading:helping-those-in-need', icon: 'fas fa-hand-holding-heart', title: 'Helping Those in Need — homepage card', data: {} },
      { id: 'reading:join-us-for-salah', icon: 'fas fa-mosque', title: 'Join Us for Salah — homepage card', data: {} },
      { id: 'home:connect', icon: 'fas fa-phone', title: 'Connect With Us', data: {} },
      { id: 'home:newsletter', icon: 'fas fa-envelope', title: 'Newsletter', data: {} },
      { id: 'home:footer', icon: 'fas fa-copyright', title: 'Footer', data: {} },
    ],
  };

  const otherGroups: Array<{ label: string; items: Array<{ id: string; icon: string; title: string; data: Record<string, unknown> }> }> = [
    {
      label: 'Site Settings & Hero',
      items: [
        { id: 'hero', icon: 'fas fa-image', title: 'Hero Title & Subtitle', data: {} },
        { id: 'settings:phone', icon: 'fas fa-phone', title: 'Phone Number', data: {} },
        { id: 'settings:address', icon: 'fas fa-location-dot', title: 'Street Address', data: {} },
        { id: 'settings:donation', icon: 'fas fa-hand-holding-dollar', title: 'Donation URL', data: {} },
      ],
    },
    {
      label: 'Site Images',
      items: [
        ...HERO_THEMES.map(theme => ({
          id: `image:${HERO_THEME_META[theme].imageKey}`,
          icon: 'fas fa-photo-film',
          title: HERO_THEME_META[theme].imageLabel,
          data: {},
        })),
        { id: 'image:educationImageUrl',       icon: 'fas fa-photo-film', title: 'Madrasah Section Photo',   data: {} },
        { id: 'image:plansImageUrl',           icon: 'fas fa-photo-film', title: 'Story Photo (Desktop)',    data: {} },
        { id: 'image:sideImageUrl',            icon: 'fas fa-photo-film', title: 'Campus / Side View',       data: {} },
        { id: 'image:insideImageUrl',          icon: 'fas fa-photo-film', title: 'Community Aid Hero',       data: {} },
        { id: 'image:outsideCleaningImageUrl', icon: 'fas fa-photo-film', title: 'Community Aid Photo',      data: {} },
        { id: 'image:class2ImageUrl',          icon: 'fas fa-photo-film', title: 'Education Hero Photo',     data: {} },
        { id: 'image:class1ImageUrl',          icon: 'fas fa-photo-film', title: 'Education Schedule Photo', data: {} },
        { id: 'image:appScreenshotImageUrl',   icon: 'fas fa-photo-film', title: 'App Mockup',               data: {} },
      ],
    },
  ];
  const readingPage = READING_PAGES.find(page => page.path === activePage);
  const communityGroup = {
    label: 'Community page',
    items: [
      { id: 'community:announcements', icon: 'fas fa-bullhorn', title: 'Announcements heading', data: {} },
      { id: 'community:gallery', icon: 'fas fa-images', title: 'Gallery heading and Instagram link', data: {} },
      { id: 'community:connect', icon: 'fas fa-share-nodes', title: 'Stay connected', data: {} },
      { id: 'community:footer', icon: 'fas fa-copyright', title: 'Footer', data: {} },
    ],
  };
  const educationGroup = {
    label: 'Education page',
    items: [
      { id: 'education:hero', icon: 'fas fa-image', title: 'Hero — text and photo', data: {} },
      { id: 'education:programs', icon: 'fas fa-graduation-cap', title: 'Programs — add, edit, remove', data: {} },
      { id: 'education:features', icon: 'fas fa-star', title: 'Why choose us', data: {} },
      { id: 'education:schedule', icon: 'fas fa-clock', title: 'Schedule — text, times, and photo', data: {} },
      { id: 'education:app', icon: 'fas fa-mobile-screen', title: 'App section', data: {} },
      { id: 'education:cta', icon: 'fas fa-phone', title: 'Call to action', data: {} },
      { id: 'education:footer', icon: 'fas fa-copyright', title: 'Footer', data: {} },
    ],
  };
  const aboutGroup = {
    label: 'About page',
    items: [
      { id: 'about:hero', icon: 'fas fa-image', title: 'Hero — text and photo', data: {} },
      { id: 'about:story', icon: 'fas fa-book-open', title: 'Our story', data: {} },
      { id: 'about:features', icon: 'fas fa-star', title: 'Features — add, edit, remove', data: {} },
      { id: 'about:footer', icon: 'fas fa-copyright', title: 'Footer', data: {} },
    ],
  };
  const imamsGroup = {
    label: 'Imams page',
    items: [
      { id: 'imams:hero', icon: 'fas fa-heading', title: 'Hero', data: {} },
      { id: 'imams:list', icon: 'fas fa-user-tie', title: 'Imams — add, edit, remove', data: {} },
      { id: 'imams:cta', icon: 'fas fa-phone', title: 'Call to action', data: {} },
      { id: 'imams:footer', icon: 'fas fa-copyright', title: 'Footer', data: {} },
    ],
  };
  const aidGroup = {
    label: 'Community Aid page',
    items: [
      { id: 'aid:hero', icon: 'fas fa-image', title: 'Hero — text and photo', data: {} },
      { id: 'aid:stats', icon: 'fas fa-chart-bar', title: 'Impact numbers', data: {} },
      { id: 'aid:featured', icon: 'fas fa-image', title: 'Together we serve', data: {} },
      { id: 'aid:opportunities', icon: 'fas fa-hand-holding-heart', title: 'Volunteer opportunities', data: {} },
      { id: 'aid:cta', icon: 'fas fa-user-plus', title: 'Call to action', data: {} },
      { id: 'aid:footer', icon: 'fas fa-copyright', title: 'Footer', data: {} },
    ],
  };
  const pageGroups: Record<string, typeof educationGroup[]> = {
    '/education': [educationGroup],
    '/about': [aboutGroup],
    '/imams': [imamsGroup],
    '/community-aid': [aidGroup],
  };
  const groups = activePage === '/'
    ? [homeGroup]
    : activePage === '/community'
      ? [communityGroup]
    : pageGroups[activePage]
      ? pageGroups[activePage]
      : readingPage || activePage === '/faq'
        ? []
        : otherGroups;

  return (
    <div className="region-list">
      {groups.map(g => (
        <div key={g.label} className="region-list-group">
          <div className="region-list-group-label">{g.label}</div>
          {g.items.map(item => (
            <button
              key={item.id}
              type="button"
              className="region-list-item"
              onClick={() => onSelect(item.id, item.data)}
            >
              <i className={item.icon} />
              <span>{item.title}</span>
              <i className="fas fa-pen-to-square region-list-edit-icon" />
            </button>
          ))}
        </div>
      ))}
      <p className="admin-hint" style={{ marginTop: '1rem' }}>
        {readingPage
          ? 'Switch to Preview and use Edit page on the article. That popup sets the photo, and the page colors follow the photo.'
          : activePage === '/faq'
            ? 'Switch to Preview. Edit sits on each question, and the plus under a category adds a question and answer there.'
          : activePage === '/community'
            ? 'Announcement cards are managed on the Announcements page. Gallery photos stay in place for Instagram.'
            : pageGroups[activePage]
              ? 'Each section opens in the drawer. Lists can be added, reordered, and removed.'
              : 'Homepage sections open in the drawer, including photos and add or remove for stats and announcements.'}
      </p>
    </div>
  );
}
