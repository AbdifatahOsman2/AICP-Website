'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Announcement, Imam, Program, SiteSettings, Stat } from '@/lib/cmsTypes';
import { deleteCmsItem, fetchCmsCollection, saveCmsItem } from './adminApi';
import { ImageUploadField } from './ImageUploadField';
import { parseRegionId, readingEditTarget } from './CmsRegionMap';
import { FALLBACK_SITE_SETTINGS, HERO_THEME_META } from '@/lib/cmsTypes';
import {
  AnnouncementFields,
  CommunityRegionFields,
  HeroThemeFields,
  HomeRegionFields,
  ReadingCardFields,
} from './HomeDrawerForms';
import { PageRegionFields } from './PageDrawerForms';

interface DrawerProps {
  regionId: string | null;
  initialData: Record<string, unknown> | null;
  onClose: () => void;
  onSaved: () => void;
  onOpenPage?: (path: string) => void;
}

async function syncItems(
  collection: 'announcements' | 'stats' | 'imams' | 'programs',
  original: Array<{ id: string }>,
  next: readonly object[],
) {
  const normalized = next.map((item, index): Record<string, unknown> => ({
    ...(item as Record<string, unknown>),
    order: index,
  }));
  const kept = new Set(
    normalized
      .map(item => String(item.id ?? ''))
      .filter(id => id && !id.startsWith('new:')),
  );

  for (const item of original) {
    if (item.id && !item.id.startsWith('new:') && !kept.has(item.id)) {
      await deleteCmsItem(collection, item.id);
    }
  }

  for (const item of normalized) {
    const id = String(item.id ?? '');
    const data = { ...item };
    delete data.id;
    if (!id || id.startsWith('new:')) {
      await saveCmsItem(collection, data);
    } else {
      await saveCmsItem(collection, data, id);
    }
  }
}

async function saveHeroFeature(form: Record<string, unknown>) {
  const settings: Record<string, unknown> = { ...form };
  delete settings.items;
  delete settings.announcementChoices;
  const draft = settings.heroDraft && typeof settings.heroDraft === 'object'
    ? { ...(settings.heroDraft as Record<string, unknown>) }
    : {};
  delete settings.heroDraft;

  const home: Record<string, unknown> = settings.home && typeof settings.home === 'object'
    ? { ...(settings.home as Record<string, unknown>) }
    : {};
  const mode = String(home.heroFeatureMode ?? 'none');

  if (mode === 'none') {
    home.heroAnnouncementId = '';
  } else if (mode === 'friday') {
    // Keep heroAnnouncementId intact so switching back to an announcement preserves the choice.
  } else if (mode === 'existing') {
    if (!String(home.heroAnnouncementId ?? '').trim()) {
      throw new Error('Choose an announcement to feature on the hero.');
    }
  } else if (mode === 'create') {
    if (!String(draft.title ?? '').trim()) {
      throw new Error('The theme announcement needs a title.');
    }
    const id = String(draft.id ?? '');
    delete draft.id;
    const saved = await saveCmsItem(
      'announcements',
      draft,
      id && !id.startsWith('new:') ? id : undefined,
    );
    home.heroAnnouncementId = saved.id;
    home.heroFeatureMode = 'create';
  }

  settings.home = home;
  await saveCmsItem('siteSettings', settings, 'main');
}

async function loadRegion(regionId: string): Promise<{
  form: Record<string, unknown>;
  originalItems: Array<{ id: string }>;
}> {
  const region = parseRegionId(regionId);

  if (region.kind === 'announcement' && region.id) {
    const items = await fetchCmsCollection<Announcement[]>('announcements');
    const found = items.find(item => item.id === region.id);
    return { form: { ...(found ?? {}) }, originalItems: items };
  }

  if (region.kind === 'home' && region.id === 'stats') {
    const items = await fetchCmsCollection<Stat[]>('stats');
    return { form: { items }, originalItems: items };
  }

  if (region.kind === 'home' && region.id === 'hero-announcement') {
    const [settings, announcements] = await Promise.all([
      fetchCmsCollection<SiteSettings>('siteSettings'),
      fetchCmsCollection<Announcement[]>('announcements'),
    ]);
    const linked = announcements.find(item => item.id === settings.home.heroAnnouncementId);
    const theme = settings.home.heroTheme;
    const heroDraft = settings.home.heroFeatureMode === 'create' && linked
      ? linked
      : {
          title: '',
          date: '',
          description: '',
          imageUrl: '/hero.webp',
          imageStoragePath: '',
          href: '/community',
          published: true,
          order: announcements.length,
          icon: theme === 'eid' ? 'fas fa-star-and-crescent' : theme === 'ramadan' ? 'fas fa-moon' : 'fas fa-bullhorn',
          category: theme === 'eid' ? 'Eid' : theme === 'ramadan' ? 'Ramadan' : '',
          audience: theme === 'eid' ? 'Community' : 'Masjid',
        };
    return {
      form: {
        ...settings,
        announcementChoices: announcements.map(item => ({
          id: item.id,
          title: item.title,
          published: item.published,
        })),
        heroDraft,
      },
      originalItems: [],
    };
  }

  const readingTarget = readingEditTarget(regionId);
  if (readingTarget) {
    const settings = await fetchCmsCollection<SiteSettings>('siteSettings');
    const reading = settings.readings.find(item => item.id === readingTarget.slug) ?? settings.readings[0];
    return { form: { ...settings, reading }, originalItems: [] };
  }

  if (region.kind === 'education' && region.id === 'programs') {
    const [settings, items] = await Promise.all([
      fetchCmsCollection<SiteSettings>('siteSettings'),
      fetchCmsCollection<Program[]>('programs'),
    ]);
    return { form: { ...settings, items }, originalItems: items };
  }

  if (region.kind === 'imams' && region.id === 'list') {
    const [settings, items] = await Promise.all([
      fetchCmsCollection<SiteSettings>('siteSettings'),
      fetchCmsCollection<Imam[]>('imams'),
    ]);
    return { form: { ...settings, items }, originalItems: items };
  }

  if (
    region.kind === 'home' ||
    region.kind === 'community' ||
    region.kind === 'education' ||
    region.kind === 'about' ||
    region.kind === 'imams' ||
    region.kind === 'aid' ||
    region.kind === 'hero' ||
    region.kind === 'settings' ||
    region.kind === 'image'
  ) {
    const settings = await fetchCmsCollection<SiteSettings>('siteSettings');
    return { form: { ...settings }, originalItems: [] };
  }

  return { form: {}, originalItems: [] };
}

export function EditDrawer({ regionId, initialData, onClose, onSaved, onOpenPage }: DrawerProps) {
  const [form, setForm] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);
  const [ready, setReady] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const originalItemsRef = useRef<Array<{ id: string }>>([]);

  useEffect(() => {
    if (!regionId) return;
    let cancelled = false;
    setReady(false);
    setStatus(null);
    setConfirmDelete(false);

    (async () => {
      try {
        const loaded = await loadRegion(regionId);
        if (cancelled) return;
        const fetched = loaded.form;
        const hasFetched = Object.keys(fetched).length > 0;
        setForm(hasFetched ? fetched : (initialData ?? {}));
        originalItemsRef.current = loaded.originalItems;
      } catch (err: unknown) {
        if (cancelled) return;
        setForm(initialData ?? {});
        setStatus({
          type: 'error',
          text: err instanceof Error ? err.message : 'Could not load this section.',
        });
      } finally {
        if (!cancelled) setReady(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [regionId, initialData]);

  const region = regionId ? parseRegionId(regionId) : null;

  const finishSaved = useCallback((message: string) => {
    setStatus({ type: 'success', text: message });
    setTimeout(() => {
      onSaved();
      onClose();
    }, 700);
  }, [onSaved, onClose]);

  const handleSave = useCallback(async () => {
    if (!region) return;
    setSaving(true);
    setStatus(null);
    try {
      if (region.kind === 'announcement' && region.id) {
        if (!String(form.title ?? '').trim()) throw new Error('Title is required.');
        const data = { ...form };
        delete data.id;
        await saveCmsItem(
          'announcements',
          data,
          region.id.startsWith('new:') ? undefined : region.id,
        );
      } else if (region.kind === 'home' && region.id === 'stats') {
        const items = Array.isArray(form.items) ? (form.items as Array<Record<string, unknown>>) : [];
        if (items.some(item => !String(item.label ?? '').trim())) {
          throw new Error('Every stat needs a label.');
        }
        await syncItems('stats', originalItemsRef.current, items);
      } else if (region.kind === 'home' && region.id === 'hero-announcement') {
        await saveHeroFeature(form);
      } else if (readingEditTarget(regionId ?? '')) {
        const edited = form.reading;
        if (!edited || typeof edited !== 'object') throw new Error('This reading could not be loaded.');
        const slug = readingEditTarget(regionId ?? '')?.slug;
        const readings = Array.isArray(form.readings) ? [...form.readings as object[]] : [];
        const index = readings.findIndex(item => item && typeof item === 'object' && (item as { id?: string }).id === slug);
        if (index < 0) throw new Error('This reading could not be saved.');
        readings[index] = edited;
        const settings: Record<string, unknown> = { ...form, readings };
        delete settings.reading;
        delete settings.items;
        await saveCmsItem('siteSettings', settings, 'main');
      } else if (region.kind === 'education' && region.id === 'programs') {
        const items = Array.isArray(form.items) ? (form.items as Array<Record<string, unknown>>) : [];
        if (items.some(item => !String(item.title ?? '').trim())) {
          throw new Error('Every program needs a title.');
        }
        await syncItems('programs', originalItemsRef.current, items);
        const settings = { ...form };
        delete settings.items;
        await saveCmsItem('siteSettings', settings, 'main');
      } else if (region.kind === 'imams' && region.id === 'list') {
        const items = Array.isArray(form.items) ? (form.items as Array<Record<string, unknown>>) : [];
        if (items.some(item => !String(item.name ?? '').trim())) {
          throw new Error('Every imam needs a name.');
        }
        await syncItems('imams', originalItemsRef.current, items);
        const settings = { ...form };
        delete settings.items;
        await saveCmsItem('siteSettings', settings, 'main');
      } else if (
        region.kind === 'home' ||
        region.kind === 'community' ||
        region.kind === 'education' ||
        region.kind === 'about' ||
        region.kind === 'imams' ||
        region.kind === 'aid' ||
        region.kind === 'hero' ||
        region.kind === 'settings' ||
        region.kind === 'image'
      ) {
        const settings = { ...form };
        delete settings.items;
        await saveCmsItem('siteSettings', settings, 'main');
      } else if (region.kind === 'faq') {
        const question = String(form.question ?? '').trim();
        const answer = String(form.answer ?? '').trim();
        if (!question || !answer) throw new Error('Both question and answer are required.');
        const id = region.id && !region.id.startsWith('new:') ? region.id : undefined;
        await saveCmsItem('faqItems', {
          category: String(form.category ?? 'General').trim() || 'General',
          question,
          answer,
          order: Number(form.order ?? 0),
          published: true,
        }, id);
      } else {
        const collection =
          region.kind === 'stat'
            ? 'stats'
            : region.kind === 'imam'
            ? 'imams'
            : 'programs';
        await saveCmsItem(collection, form, region.id ?? undefined);
      }

      finishSaved('Saved! Changes are live.');
    } catch (err: unknown) {
      setStatus({ type: 'error', text: err instanceof Error ? err.message : 'Save failed.' });
    } finally {
      setSaving(false);
    }
  }, [region, form, finishSaved]);

  const handleDelete = useCallback(async () => {
    if (!region?.id) return;
    if (region.kind !== 'announcement' && region.kind !== 'faq') return;
    setSaving(true);
    setStatus(null);
    try {
      if (region.kind === 'announcement') {
        const items = await fetchCmsCollection<Announcement[]>('announcements');
        await syncItems(
          'announcements',
          items,
          items.filter(item => item.id !== region.id),
        );
        finishSaved('Announcement deleted.');
        return;
      }

      if (form.builtin === true) {
        const question = String(form.question ?? '').trim();
        const answer = String(form.answer ?? '').trim();
        if (!question || !answer) throw new Error('This question could not be removed.');
        await saveCmsItem('faqItems', {
          category: String(form.category ?? 'General').trim() || 'General',
          question,
          answer,
          order: Number(form.order ?? 0),
          published: false,
        }, region.id);
      } else {
        await deleteCmsItem('faqItems', region.id);
      }
      finishSaved('Question deleted.');
    } catch (err: unknown) {
      setStatus({ type: 'error', text: err instanceof Error ? err.message : 'Delete failed.' });
      setSaving(false);
    }
  }, [region, form, finishSaved]);

  if (!regionId || !region) return null;

  const isPopup = region.kind === 'home' && region.id === 'hero-announcement';

  return (
    <>
      {/* Backdrop */}
      <div className="drawer-backdrop" onClick={onClose} />

      {/* Drawer panel */}
      <aside className={`edit-drawer${isPopup ? ' is-popup' : ''}`}>
        {/* Header */}
        <div className="drawer-header">
          <div className="drawer-header-left">
            <i className={getRegionIcon(region.kind)} />
            <div>
              <div className="drawer-title">
                {region.kind === 'faq' && region.id?.startsWith('new:') ? 'New question' : region.label}
              </div>
              {region.kind === 'faq' && !region.id?.startsWith('new:') && (
                <div className="drawer-subtitle">{String(form.category || 'Question')}</div>
              )}
              {region.kind !== 'faq' && region.id && !isPopup && <div className="drawer-subtitle">{region.id}</div>}
            </div>
          </div>
          <button className="drawer-close" onClick={onClose} title="Close">
            <i className="fas fa-xmark" />
          </button>
        </div>

        {/* Body */}
        <div className="drawer-body">
          {status && (
            <div className={`admin-alert ${status.type === 'success' ? 'admin-alert-success' : 'admin-alert-error'}`}>
              <i className={`fas ${status.type === 'success' ? 'fa-circle-check' : 'fa-circle-exclamation'}`} />
              <span>{status.text}</span>
            </div>
          )}

          {!ready && (
            <p className="admin-hint"><i className="fas fa-spinner fa-spin" /> Loading fields…</p>
          )}

          {ready && region.kind === 'home' && (
            <HomeRegionFields section={region.id ?? ''} form={form} setForm={setForm} />
          )}
          {ready && region.kind === 'community' && (
            <CommunityRegionFields section={region.id ?? ''} form={form} setForm={setForm} />
          )}
          {ready && (region.kind === 'education' || region.kind === 'about' || region.kind === 'imams' || region.kind === 'aid') && (
            <PageRegionFields kind={region.kind} section={region.id ?? ''} form={form} setForm={setForm} />
          )}
          {ready && readingEditTarget(regionId ?? '')?.part === 'card' && (
            <ReadingCardFields form={form} setForm={setForm} onOpenPage={onOpenPage} />
          )}
          {ready && region.kind === 'hero' && <HeroFields form={form} setForm={setForm} />}
          {ready && region.kind === 'settings' && <SettingsFields form={form} setForm={setForm} fieldKey={region.id ?? ''} />}
          {ready && region.kind === 'image' && <ImageField form={form} setForm={setForm} fieldKey={region.id ?? ''} />}
          {ready && region.kind === 'announcement' && <AnnouncementFields form={form} setForm={setForm} />}
          {ready && region.kind === 'stat' && <StatFields form={form} setForm={setForm} />}
          {ready && region.kind === 'imam' && <ImamFields form={form} setForm={setForm} />}
          {ready && region.kind === 'program' && <ProgramFields form={form} setForm={setForm} />}
          {ready && region.kind === 'faq' && <FaqFields form={form} setForm={setForm} />}
        </div>

        <div className="drawer-footer">
          {((region.kind === 'announcement' && region.id) || (region.kind === 'faq' && region.id && !region.id.startsWith('new:'))) && (
            confirmDelete ? (
              <button type="button" className="admin-btn admin-btn-danger" onClick={handleDelete} disabled={saving || !ready}>
                Confirm Delete
              </button>
            ) : (
              <button type="button" className="admin-btn admin-btn-danger" onClick={() => setConfirmDelete(true)} disabled={saving || !ready}>
                <i className="fas fa-trash" /> Delete
              </button>
            )
          )}
          <span className="drawer-footer-spacer" />
          <button className="admin-btn admin-btn-ghost" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button className="admin-btn admin-btn-primary" onClick={handleSave} disabled={saving || !ready}>
            <i className={saving ? 'fas fa-spinner fa-spin' : 'fas fa-floppy-disk'} />
            {saving ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </aside>
    </>
  );
}

/* ── Field subcomponents ── */

function F({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="admin-field">
      <label className="admin-label">{label}</label>
      {children}
      {hint && <span className="admin-hint">{hint}</span>}
    </div>
  );
}

function inp(form: Record<string, unknown>, setForm: React.Dispatch<React.SetStateAction<Record<string, unknown>>>, key: string) {
  return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(prev => ({ ...prev, [key]: e.target.value }));
}

function HeroFields({ form, setForm }: { form: Record<string, unknown>; setForm: React.Dispatch<React.SetStateAction<Record<string, unknown>>> }) {
  return (
    <>
      <HeroThemeFields form={form} setForm={setForm} />
      <F label="Hero Title">
        <input className="admin-input" value={String(form.heroTitle ?? '')} onChange={inp(form, setForm, 'heroTitle')} />
      </F>
      <F label="Hero Subtitle">
        <input className="admin-input" value={String(form.heroSubtitle ?? '')} onChange={inp(form, setForm, 'heroSubtitle')} />
      </F>
      <F label="Jumu'ah Khutbah Time" hint="24-hour time, for example 12:30">
        <input className="admin-input" value={String(form.khutbahTime ?? '')} onChange={inp(form, setForm, 'khutbahTime')} />
      </F>
    </>
  );
}

function SettingsFields({ form, setForm, fieldKey }: { form: Record<string, unknown>; setForm: React.Dispatch<React.SetStateAction<Record<string, unknown>>>; fieldKey: string }) {
  if (fieldKey === 'phone') {
    return (
      <F label="Phone Number">
        <input className="admin-input" value={String(form.phoneNumber ?? '')} onChange={inp(form, setForm, 'phoneNumber')} />
      </F>
    );
  }
  if (fieldKey === 'address') {
    return (
      <F label="Street Address">
        <input className="admin-input" value={String(form.address ?? '')} onChange={inp(form, setForm, 'address')} />
      </F>
    );
  }
  if (fieldKey === 'donation') {
    return (
      <F label="Donation Platform URL" hint="Must be HTTPS">
        <input type="url" className="admin-input" value={String(form.donationUrl ?? '')} onChange={inp(form, setForm, 'donationUrl')} />
      </F>
    );
  }
  return <HeroFields form={form} setForm={setForm} />;
}

const IMAGE_LABELS: Record<string, { label: string; storagePrefix: string }> = {
  heroImageUrl:            { label: HERO_THEME_META.default.imageLabel, storagePrefix: HERO_THEME_META.default.storagePrefix },
  heroRamadanImageUrl:     { label: HERO_THEME_META.ramadan.imageLabel, storagePrefix: HERO_THEME_META.ramadan.storagePrefix },
  heroEidImageUrl:         { label: HERO_THEME_META.eid.imageLabel,     storagePrefix: HERO_THEME_META.eid.storagePrefix },
  educationImageUrl:       { label: 'Madrasah Section Photo',   storagePrefix: 'site/education' },
  plansImageUrl:           { label: 'Story Photo (Desktop)',    storagePrefix: 'site/plans' },
  sideImageUrl:            { label: 'Campus / Side View',       storagePrefix: 'site/side' },
  insideImageUrl:          { label: 'Community Aid Hero',       storagePrefix: 'site/inside' },
  outsideCleaningImageUrl: { label: 'Community Aid Photo',      storagePrefix: 'site/outside-cleaning' },
  class2ImageUrl:          { label: 'Education Hero Photo',     storagePrefix: 'site/class2' },
  class1ImageUrl:          { label: 'Education Schedule Photo', storagePrefix: 'site/class1' },
  appScreenshotImageUrl:   { label: 'App Mockup',               storagePrefix: 'site/app-screenshot' },
};

function ImageField({ form, setForm, fieldKey }: { form: Record<string, unknown>; setForm: React.Dispatch<React.SetStateAction<Record<string, unknown>>>; fieldKey: string }) {
  const info = IMAGE_LABELS[fieldKey] ?? { label: fieldKey, storagePrefix: 'site/misc' };
  const fallback = ((FALLBACK_SITE_SETTINGS as unknown) as Record<string, unknown>)[fieldKey] as string ?? '';
  return (
    <F label={info.label}>
      <ImageUploadField
        label={info.label}
        value={String(form[fieldKey] ?? fallback)}
        storagePathPrefix={info.storagePrefix}
        fallbackPath={fallback}
        onChange={url => setForm(prev => ({ ...prev, [fieldKey]: url }))}
      />
    </F>
  );
}

function StatFields({ form, setForm }: { form: Record<string, unknown>; setForm: React.Dispatch<React.SetStateAction<Record<string, unknown>>> }) {
  return (
    <>
      <F label="Label">
        <input className="admin-input" value={String(form.label ?? '')} onChange={inp(form, setForm, 'label')} />
      </F>
      <F label="Value" hint="e.g. 500+">
        <input className="admin-input" value={String(form.value ?? '')} onChange={inp(form, setForm, 'value')} />
      </F>
      <F label="Description">
        <input className="admin-input" value={String(form.description ?? '')} onChange={inp(form, setForm, 'description')} />
      </F>
    </>
  );
}

function ImamFields({ form, setForm }: { form: Record<string, unknown>; setForm: React.Dispatch<React.SetStateAction<Record<string, unknown>>> }) {
  return (
    <>
      <F label="Name">
        <input className="admin-input" value={String(form.name ?? '')} onChange={inp(form, setForm, 'name')} />
      </F>
      <F label="Title">
        <input className="admin-input" value={String(form.title ?? '')} onChange={inp(form, setForm, 'title')} />
      </F>
      <F label="Bio">
        <textarea className="admin-textarea" rows={4} value={String(form.bio ?? '')} onChange={inp(form, setForm, 'bio')} />
      </F>
      <F label="Photo">
        <ImageUploadField
          label="Imam Photo"
          value={String(form.imageUrl ?? '')}
          storagePathPrefix="imams"
          fallbackPath="/hero.webp"
          onChange={url => setForm(prev => ({ ...prev, imageUrl: url }))}
        />
      </F>
    </>
  );
}

function ProgramFields({ form, setForm }: { form: Record<string, unknown>; setForm: React.Dispatch<React.SetStateAction<Record<string, unknown>>> }) {
  return (
    <>
      <F label="Program Name">
        <input className="admin-input" value={String(form.name ?? '')} onChange={inp(form, setForm, 'name')} />
      </F>
      <F label="Description">
        <textarea className="admin-textarea" rows={3} value={String(form.description ?? '')} onChange={inp(form, setForm, 'description')} />
      </F>
      <F label="Schedule / Days">
        <input className="admin-input" value={String(form.schedule ?? '')} onChange={inp(form, setForm, 'schedule')} />
      </F>
      <F label="Age Range">
        <input className="admin-input" value={String(form.ageRange ?? '')} onChange={inp(form, setForm, 'ageRange')} />
      </F>
    </>
  );
}

function FaqFields({ form, setForm }: { form: Record<string, unknown>; setForm: React.Dispatch<React.SetStateAction<Record<string, unknown>>> }) {
  return (
    <>
      <F label="Category">
        <input className="admin-input" value={String(form.category ?? '')} readOnly />
      </F>
      <F label="Question">
        <input className="admin-input" value={String(form.question ?? '')} onChange={inp(form, setForm, 'question')} />
      </F>
      <F label="Answer" hint="A link already in an answer can stay written as HTML.">
        <textarea className="admin-textarea" rows={8} value={String(form.answer ?? '')} onChange={inp(form, setForm, 'answer')} />
      </F>
    </>
  );
}

function getRegionIcon(kind: string) {
  const map: Record<string, string> = {
    hero:         'fas fa-image',
    settings:     'fas fa-gear',
    announcement: 'fas fa-bullhorn',
    stat:         'fas fa-chart-bar',
    imam:         'fas fa-user-tie',
    program:      'fas fa-graduation-cap',
    faq:          'fas fa-circle-question',
    image:        'fas fa-photo-film',
    home:         'fas fa-house',
    community:    'fas fa-users',
    education:    'fas fa-graduation-cap',
    about:        'fas fa-info-circle',
    imams:        'fas fa-user-tie',
    aid:          'fas fa-hand-holding-heart',
    reading:      'fas fa-book-open',
    'reading-page': 'fas fa-book-open',
  };
  return map[kind] ?? 'fas fa-pen';
}
