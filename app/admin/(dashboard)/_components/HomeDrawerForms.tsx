'use client';

import React from 'react';
import {
  Announcement,
  AnnouncementAudience,
  CommunityPageContent,
  FALLBACK_COMMUNITY_PAGE,
  FALLBACK_HOME,
  FALLBACK_SITE_SETTINGS,
  HERO_THEMES,
  HERO_THEME_META,
  HomeContent,
  Stat,
  normalizeHeroTheme,
} from '@/lib/cmsTypes';
import { Reading } from '@/lib/readings';
import { FOOTER_COLUMNS, HEADER_NAV } from '@/lib/siteChrome';
import { IconPickerField } from './IconPickerField';
import { ImageUploadField } from './ImageUploadField';

const QUICK_LINKS = [
  { label: 'Community Page', value: '/community' },
  { label: 'Education', value: '/education' },
  { label: 'Student Registration', value: '/register' },
  { label: 'Volunteer Sign-up', value: '/volunteer' },
  { label: 'Blessed Hour', value: '/blessed-hour' },
  { label: 'Helping Those in Need', value: '/helping-those-in-need' },
  { label: 'Join Us for Salah', value: '/join-us-for-salah' },
  { label: 'Prayer Times', value: '/prayer-times' },
];

type FormState = Record<string, unknown>;
type SetForm = React.Dispatch<React.SetStateAction<FormState>>;

function homeOf(form: FormState): HomeContent {
  const raw = form.home;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ...FALLBACK_HOME };
  return { ...FALLBACK_HOME, ...(raw as HomeContent) };
}

function setHome(setForm: SetForm, key: keyof HomeContent, value: string) {
  setForm(prev => {
    const current = homeOf(prev);
    return { ...prev, home: { ...current, [key]: value } };
  });
}

function setHomeList(setForm: SetForm, key: keyof HomeContent, index: number, value: string) {
  setForm(prev => {
    const current = homeOf(prev);
    const existing = current[key];
    const list = Array.isArray(existing) ? [...existing] : [];
    list[index] = value;
    return { ...prev, home: { ...current, [key]: list } };
  });
}

function communityOf(form: FormState): CommunityPageContent {
  const raw = form.communityPage;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ...FALLBACK_COMMUNITY_PAGE };
  return { ...FALLBACK_COMMUNITY_PAGE, ...(raw as CommunityPageContent) };
}

function setCommunity(setForm: SetForm, key: keyof CommunityPageContent, value: string) {
  setForm(prev => {
    const current = communityOf(prev);
    return { ...prev, communityPage: { ...current, [key]: value } };
  });
}

function setField(setForm: SetForm, key: string, value: string) {
  setForm(prev => ({ ...prev, [key]: value }));
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="admin-field">
      <label className="admin-label">{label}</label>
      {children}
      {hint && <span className="admin-hint">{hint}</span>}
    </div>
  );
}

function TextInput({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
}) {
  return (
    <Field label={label} hint={hint}>
      <input className="admin-input" value={value} onChange={e => onChange(e.target.value)} />
    </Field>
  );
}

function Area({
  label,
  value,
  onChange,
  rows = 4,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
}) {
  return (
    <Field label={label}>
      <textarea className="admin-textarea" rows={rows} value={value} onChange={e => onChange(e.target.value)} />
    </Field>
  );
}

function Kicker({ children }: { children: React.ReactNode }) {
  return <div className="drawer-kicker">{children}</div>;
}

export function AnnouncementFields({
  form,
  setForm,
}: {
  form: FormState;
  setForm: SetForm;
}) {
  return (
    <AnnouncementBody
      value={form}
      onChange={patch => setForm(prev => ({ ...prev, ...patch }))}
    />
  );
}

function AnnouncementBody({
  value,
  onChange,
}: {
  value: FormState;
  onChange: (patch: FormState) => void;
}) {
  const audience = (value.audience === 'Madrasah' || value.audience === 'Community' || value.audience === 'Masjid')
    ? value.audience
    : 'Masjid';

  return (
    <>
      <TextInput label="Title" value={String(value.title ?? '')} onChange={title => onChange({ title })} />
      <TextInput
        label="Schedule / Date"
        hint="Shown on the card badge. Example: Every Night"
        value={String(value.date ?? '')}
        onChange={date => onChange({ date })}
      />
      <Area
        label="Description"
        value={String(value.description ?? '')}
        onChange={description => onChange({ description })}
        rows={3}
      />
      <ImageUploadField
        label="Card Image"
        hint="Photo on the homepage announcement card."
        value={String(value.imageUrl ?? '/hero.webp')}
        storagePathPrefix={`announcements/${String(value.id ?? 'new').replace(/[^\w-]/g, '')}`}
        fallbackPath="/hero.webp"
        onChange={(imageUrl, imageStoragePath) =>
          onChange({ imageUrl, imageStoragePath: imageStoragePath ?? String(value.imageStoragePath ?? '') })
        }
      />
      <IconPickerField
        label="Icon"
        value={String(value.icon ?? 'fas fa-bullhorn')}
        onChange={icon => onChange({ icon })}
      />
      <Field label="Audience">
        <select
          className="admin-select"
          value={audience}
          onChange={e => onChange({ audience: e.target.value as AnnouncementAudience })}
        >
          <option value="Masjid">Masjid</option>
          <option value="Madrasah">Madrasah</option>
          <option value="Community">Community</option>
        </select>
      </Field>
      <TextInput label="Category" value={String(value.category ?? '')} onChange={category => onChange({ category })} />
      <Field label="Destination Link" hint="Where the card goes when opened.">
        <input
          className="admin-input"
          value={String(value.href ?? '/community')}
          onChange={e => onChange({ href: e.target.value })}
        />
        <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginTop: '0.35rem' }}>
          {QUICK_LINKS.map(link => (
            <button
              key={link.value}
              type="button"
              className="admin-btn admin-btn-ghost"
              style={{ fontSize: '0.7rem', padding: '0.25rem 0.5rem' }}
              onClick={() => onChange({ href: link.value })}
            >
              {link.label}
            </button>
          ))}
        </div>
      </Field>
      <Field label="Published">
        <label className="admin-toggle-label">
          <input
            type="checkbox"
            className="admin-toggle"
            checked={Boolean(value.published)}
            onChange={e => onChange({ published: e.target.checked })}
          />
          <span>{value.published ? 'Visible on the live site' : 'Hidden draft'}</span>
        </label>
      </Field>
    </>
  );
}

function UpdatesFields({ form, setForm }: { form: FormState; setForm: SetForm }) {
  const home = homeOf(form);
  return (
    <>
      <p className="admin-hint">This section always shows the three readings. A card edits only the homepage card. Open the reading page to change its photo, colors, and text. Announcements are managed from the Announcements page.</p>
      <TextInput label="Section Title" value={home.updatesTitle} onChange={v => setHome(setForm, 'updatesTitle', v)} />
      <Area label="Section Subtitle" value={home.updatesSubtitle} onChange={v => setHome(setForm, 'updatesSubtitle', v)} rows={3} />
    </>
  );
}

function readingOf(form: FormState): Reading | null {
  const raw = form.reading;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  return raw as Reading;
}

function setReading(setForm: SetForm, patch: Partial<Reading>) {
  setForm(prev => {
    const current = readingOf(prev);
    if (!current) return prev;
    return { ...prev, reading: { ...current, ...patch } };
  });
}

export function ReadingCardFields({
  form,
  setForm,
  onOpenPage,
}: {
  form: FormState;
  setForm: SetForm;
  onOpenPage?: (path: string) => void;
}) {
  const reading = readingOf(form);
  if (!reading) return <p className="admin-hint">This reading could not be loaded.</p>;

  return (
    <>
      <p className="admin-hint">These fields are only the homepage card. The page text, photo, and colors are edited from the popup on the reading page.</p>
      <TextInput label="Title" value={reading.title} onChange={title => setReading(setForm, { title })} />
      <TextInput label="Card label" value={reading.dateLabel} onChange={dateLabel => setReading(setForm, { dateLabel })} />
      <TextInput label="Tag" value={reading.tag} onChange={tag => setReading(setForm, { tag })} />
      <Area label="Card description" value={reading.description} onChange={description => setReading(setForm, { description })} rows={3} />
      <ImageUploadField
        label="Card image"
        value={reading.imageUrl}
        storagePathPrefix={`readings/${reading.id}/card`}
        fallbackPath={reading.imageUrl}
        onChange={imageUrl => setReading(setForm, { imageUrl })}
      />
      <button
        type="button"
        className="admin-btn admin-btn-primary"
        style={{ width: '100%', justifyContent: 'center' }}
        onClick={() => onOpenPage?.(reading.href)}
      >
        <i className="fas fa-pen" />
        Open this page
      </button>
    </>
  );
}

function newStat(order: number): Stat {
  return { id: `new:${Math.random().toString(36).slice(2, 10)}`, value: 0, suffix: '', label: '', order };
}

function ItemToolbar({
  title,
  index,
  total,
  onMove,
  onRemove,
}: {
  title: string;
  index: number;
  total: number;
  onMove: (direction: -1 | 1) => void;
  onRemove: () => void;
}) {
  return (
    <div className="drawer-card-toolbar">
      <strong>{title || 'Untitled'}</strong>
      <div className="drawer-inline-actions">
        <button type="button" className="drawer-icon-btn" disabled={index === 0} onClick={() => onMove(-1)} title="Move up">
          <i className="fas fa-chevron-up" />
        </button>
        <button type="button" className="drawer-icon-btn" disabled={index === total - 1} onClick={() => onMove(1)} title="Move down">
          <i className="fas fa-chevron-down" />
        </button>
        <button type="button" className="drawer-icon-btn" onClick={onRemove} title="Remove">
          <i className="fas fa-trash" />
        </button>
      </div>
    </div>
  );
}

function themePreset(theme: string) {
  if (theme === 'ramadan') {
    return { icon: 'fas fa-moon', category: 'Ramadan', audience: 'Masjid' };
  }
  if (theme === 'eid') {
    return { icon: 'fas fa-star-and-crescent', category: 'Eid', audience: 'Community' };
  }
  return { icon: 'fas fa-bullhorn', category: '', audience: 'Masjid' };
}

export function HeroThemeFields({ form, setForm }: { form: FormState; setForm: SetForm }) {
  const theme = normalizeHeroTheme(homeOf(form).heroTheme);
  const meta = HERO_THEME_META[theme];

  return (
    <>
      <Kicker>Theme &amp; hero image</Kicker>
      <p className="admin-hint">
        Switches the navigation bar colors and hero background together. Everyday is navy and gold, Ramadan is midnight and gold, and Eid is emerald and gold.
      </p>
      <div className="theme-choice-row">
        {HERO_THEMES.map(value => (
          <button
            key={value}
            type="button"
            className={`theme-choice theme-choice-sm${theme === value ? ' active' : ''}`}
            onClick={() => setForm(prev => ({
              ...prev,
              home: { ...homeOf(prev), heroTheme: value },
            }))}
          >
            <span className={`theme-swatch theme-swatch-${value}`} aria-hidden="true" />
            {HERO_THEME_META[value].label}
          </button>
        ))}
      </div>
      <ImageUploadField
        key={meta.imageKey}
        label={meta.imageLabel}
        hint={meta.hint}
        value={String(form[meta.imageKey] ?? FALLBACK_SITE_SETTINGS[meta.imageKey])}
        storagePathPrefix={meta.storagePrefix}
        fallbackPath={FALLBACK_SITE_SETTINGS[meta.imageKey]}
        onChange={url => setField(setForm, meta.imageKey, url)}
      />
    </>
  );
}

function HeroAnnouncementFields({ form, setForm }: { form: FormState; setForm: SetForm }) {
  const home = homeOf(form);
  const choices = (Array.isArray(form.announcementChoices) ? form.announcementChoices : []) as Array<{
    id: string;
    title: string;
    published?: boolean;
  }>;
  const draft = (form.heroDraft && typeof form.heroDraft === 'object'
    ? form.heroDraft
    : {}) as Record<string, unknown>;
  const mode = home.heroFeatureMode;
  const theme = home.heroTheme;

  function setDraft(patch: Record<string, unknown>) {
    setForm(prev => ({
      ...prev,
      heroDraft: {
        ...(prev.heroDraft && typeof prev.heroDraft === 'object' ? prev.heroDraft as Record<string, unknown> : {}),
        ...patch,
      },
    }));
  }

  function chooseMode(nextMode: HomeContent['heroFeatureMode']) {
    setForm(prev => {
      const current = homeOf(prev);
      const preset = themePreset(current.heroTheme);
      const next: FormState = { ...prev, home: { ...current, heroFeatureMode: nextMode } };
      if (nextMode === 'create' && current.heroFeatureMode !== 'create') {
        next.heroDraft = {
          title: '',
          date: '',
          description: '',
          imageUrl: '/hero.webp',
          imageStoragePath: '',
          href: '/community',
          published: true,
          order: 0,
          ...preset,
        };
      }
      if (nextMode === 'none') {
        next.home = { ...current, heroFeatureMode: nextMode, heroAnnouncementId: '' };
      }
      return next;
    });
  }

  const themeLabel = theme === 'ramadan' ? 'Ramadan' : theme === 'eid' ? 'Eid' : 'new';

  return (
    <>
      <p className="admin-hint">
        Feature one announcement between the subtitle and the Visit Us button. A new one is saved with your other announcements and shows on the live hero once it is published.
      </p>
      <Field label="What should the hero feature?">
        <select
          className="admin-select"
          value={mode}
          onChange={e => chooseMode(e.target.value as HomeContent['heroFeatureMode'])}
        >
          <option value="none">Nothing on the hero</option>
          <option value="existing">An announcement I already created</option>
          <option value="create">Create a {themeLabel} announcement</option>
          <option value="friday">Jummah Prayer (Friday banner)</option>
        </select>
      </Field>

      {mode === 'friday' && (
        <p className="admin-hint">
          Temporarily displays the <strong>Jummah Prayer</strong> banner on the homepage strip instead of an announcement, with a pop-up showing the masjid address, Khutbah time, and Friday parking &amp; etiquette guidelines. Switch back anytime without losing your saved announcements.
        </p>
      )}

      {mode === 'existing' && (
        <Field label="Announcement" hint="Only published announcements appear on the live hero.">
          <select
            className="admin-select"
            value={home.heroAnnouncementId}
            onChange={e => setHome(setForm, 'heroAnnouncementId', e.target.value)}
          >
            <option value="">Select an announcement</option>
            {choices.map(choice => (
              <option key={choice.id} value={choice.id}>
                {choice.title}{choice.published ? '' : ' (draft)'}
              </option>
            ))}
          </select>
        </Field>
      )}

      {mode === 'create' && (
        <>
          <p className="admin-hint">
            This is saved as a real announcement, featured on the hero, and listed with the others when it is published.
          </p>
          <TextInput label="Title" value={String(draft.title ?? '')} onChange={title => setDraft({ title })} />
          <TextInput label="Date label" value={String(draft.date ?? '')} onChange={date => setDraft({ date })} />
          <Area label="Description" value={String(draft.description ?? '')} onChange={description => setDraft({ description })} rows={3} />
          <ImageUploadField
            label="Announcement image"
            value={String(draft.imageUrl ?? '/hero.webp')}
            storagePathPrefix="announcements/hero-theme"
            fallbackPath="/hero.webp"
            onChange={(imageUrl, imageStoragePath) => setDraft({
              imageUrl,
              imageStoragePath: imageStoragePath ?? String(draft.imageStoragePath ?? ''),
            })}
          />
          <TextInput label="Link" value={String(draft.href ?? '/community')} onChange={href => setDraft({ href })} />
          <Field label="Published">
            <label className="admin-toggle-label">
              <input
                type="checkbox"
                className="admin-toggle"
                checked={draft.published !== false}
                onChange={e => setDraft({ published: e.target.checked })}
              />
              <span>{draft.published !== false ? 'Visible on the live hero' : 'Hidden until published'}</span>
            </label>
          </Field>
        </>
      )}
    </>
  );
}

export function CommunityRegionFields({
  section,
  form,
  setForm,
}: {
  section: string;
  form: FormState;
  setForm: SetForm;
}) {
  const page = communityOf(form);

  if (section === 'nav') {
    return (
      <>
        <TextInput label="Back link" value={page.backLabel} onChange={v => setCommunity(setForm, 'backLabel', v)} />
        <TextInput label="About" value={page.navAbout} onChange={v => setCommunity(setForm, 'navAbout', v)} />
        <TextInput label="Education" value={page.navEducation} onChange={v => setCommunity(setForm, 'navEducation', v)} />
        <TextInput label="Community" value={page.navCommunity} onChange={v => setCommunity(setForm, 'navCommunity', v)} />
        <TextInput label="Prayer Times" value={page.navPrayer} onChange={v => setCommunity(setForm, 'navPrayer', v)} />
      </>
    );
  }

  if (section === 'announcements') {
    return (
      <>
        <p className="admin-hint">This is the heading above the announcement cards. The cards themselves are created on the Announcements page.</p>
        <TextInput label="Label" value={page.updatesLabel} onChange={v => setCommunity(setForm, 'updatesLabel', v)} />
        <TextInput label="Title" value={page.updatesTitle} onChange={v => setCommunity(setForm, 'updatesTitle', v)} />
        <Area label="Subtitle" value={page.updatesSubtitle} onChange={v => setCommunity(setForm, 'updatesSubtitle', v)} rows={3} />
      </>
    );
  }

  if (section === 'gallery') {
    return (
      <>
        <p className="admin-hint">The photos in this gallery stay as they are. They will come from Instagram.</p>
        <TextInput label="Label" value={page.galleryLabel} onChange={v => setCommunity(setForm, 'galleryLabel', v)} />
        <TextInput label="Title" value={page.galleryTitle} onChange={v => setCommunity(setForm, 'galleryTitle', v)} />
        <Area label="Subtitle" value={page.gallerySubtitle} onChange={v => setCommunity(setForm, 'gallerySubtitle', v)} rows={3} />
        <TextInput label="Instagram button" value={page.galleryButton} onChange={v => setCommunity(setForm, 'galleryButton', v)} />
        <TextInput label="Instagram URL" value={page.instagramUrl} onChange={v => setCommunity(setForm, 'instagramUrl', v)} />
      </>
    );
  }

  if (section === 'connect') {
    return (
      <>
        <TextInput label="Label" value={page.connectLabel} onChange={v => setCommunity(setForm, 'connectLabel', v)} />
        <TextInput label="Title" value={page.connectTitle} onChange={v => setCommunity(setForm, 'connectTitle', v)} />
        <Area label="Subtitle" value={page.connectSubtitle} onChange={v => setCommunity(setForm, 'connectSubtitle', v)} rows={3} />
        <Kicker>Facebook</Kicker>
        <TextInput label="Title" value={page.facebookTitle} onChange={v => setCommunity(setForm, 'facebookTitle', v)} />
        <Area label="Text" value={page.facebookBody} onChange={v => setCommunity(setForm, 'facebookBody', v)} rows={2} />
        <TextInput label="URL" value={page.facebookUrl} onChange={v => setCommunity(setForm, 'facebookUrl', v)} />
        <Kicker>Instagram</Kicker>
        <TextInput label="Title" value={page.instagramTitle} onChange={v => setCommunity(setForm, 'instagramTitle', v)} />
        <Area label="Text" value={page.instagramBody} onChange={v => setCommunity(setForm, 'instagramBody', v)} rows={2} />
        <Kicker>YouTube</Kicker>
        <TextInput label="Title" value={page.youtubeTitle} onChange={v => setCommunity(setForm, 'youtubeTitle', v)} />
        <Area label="Text" value={page.youtubeBody} onChange={v => setCommunity(setForm, 'youtubeBody', v)} rows={2} />
        <TextInput label="URL" value={page.youtubeUrl} onChange={v => setCommunity(setForm, 'youtubeUrl', v)} />
      </>
    );
  }

  if (section === 'footer') {
    return (
      <>
        <TextInput label="Name" value={page.footerName} onChange={v => setCommunity(setForm, 'footerName', v)} />
        <TextInput label="Tagline" value={page.footerTagline} onChange={v => setCommunity(setForm, 'footerTagline', v)} />
        <TextInput label="Copyright name" value={page.footerCopyright} onChange={v => setCommunity(setForm, 'footerCopyright', v)} />
        <TextInput label="Community Aid link" value={page.footerAidLabel} onChange={v => setCommunity(setForm, 'footerAidLabel', v)} />
      </>
    );
  }

  return <p className="admin-hint">This section does not have editable fields yet.</p>;
}

export function HomeRegionFields({
  section,
  form,
  setForm,
}: {
  section: string;
  form: FormState;
  setForm: SetForm;
}) {
  const home = homeOf(form);

  if (section === 'header') {
    return (
      <>
        <TextInput label="Logo Name" value={home.logoName} onChange={v => setHome(setForm, 'logoName', v)} />
        <TextInput label="Tagline" value={home.logoTagline} onChange={v => setHome(setForm, 'logoTagline', v)} />
        <Kicker>Navigation labels</Kicker>
        {HEADER_NAV.map((item, index) => (
          <TextInput
            key={item.href}
            label={`Nav ${index + 1}`}
            hint={item.href}
            value={home.headerNavLabels[index] ?? ''}
            onChange={v => setHomeList(setForm, 'headerNavLabels', index, v)}
          />
        ))}
        <TextInput label="Donate Button" value={home.donateLabel} onChange={v => setHome(setForm, 'donateLabel', v)} />
        <TextInput
          label="Donation URL"
          hint="Must be HTTPS. Opens the external donation page."
          value={String(form.donationUrl ?? '')}
          onChange={v => setField(setForm, 'donationUrl', v)}
        />
      </>
    );
  }

  if (section === 'hero') {
    return (
      <>
        <HeroThemeFields form={form} setForm={setForm} />
        <TextInput label="Eyebrow" value={home.heroEyebrow} onChange={v => setHome(setForm, 'heroEyebrow', v)} />
        <TextInput label="Title" value={String(form.heroTitle ?? '')} onChange={v => setField(setForm, 'heroTitle', v)} />
        <Area label="Subtitle" value={String(form.heroSubtitle ?? '')} onChange={v => setField(setForm, 'heroSubtitle', v)} rows={3} />
        <TextInput label="Visit Button" value={home.heroVisitLabel} onChange={v => setHome(setForm, 'heroVisitLabel', v)} />
        <TextInput
          label="Visit Map Link"
          value={home.heroMapsUrl}
          onChange={v => setHome(setForm, 'heroMapsUrl', v)}
        />
        <TextInput
          label="Phone Number"
          hint="Shown on the hero button, the contact section, and the footer."
          value={String(form.phoneNumber ?? '')}
          onChange={v => setField(setForm, 'phoneNumber', v)}
        />
        <TextInput
          label="Jumu'ah Khutbah Time"
          hint="24-hour time, for example 12:30"
          value={String(form.khutbahTime ?? '')}
          onChange={v => setField(setForm, 'khutbahTime', v)}
        />
      </>
    );
  }

  if (section === 'hero-announcement') {
    return <HeroAnnouncementFields form={form} setForm={setForm} />;
  }

  if (section === 'quote') {
    return (
      <>
        <Area label="Quote" value={home.quoteText} onChange={v => setHome(setForm, 'quoteText', v)} rows={4} />
        <TextInput label="Attribution" value={home.quoteAttribution} onChange={v => setHome(setForm, 'quoteAttribution', v)} />
        <Area label="Description" value={home.quoteDescription} onChange={v => setHome(setForm, 'quoteDescription', v)} />
      </>
    );
  }

  if (section === 'stats') {
    const items = (Array.isArray(form.items) ? form.items : []) as Stat[];
    const update = (next: Stat[]) => setForm(prev => ({ ...prev, items: next }));
    return (
      <>
        <p className="admin-hint">Add, edit, reorder, or remove the numbers under the quote. Save to publish the list.</p>
        {items.map((item, index) => (
          <div className="drawer-card" key={item.id || index}>
            <ItemToolbar
              title={item.label}
              index={index}
              total={items.length}
              onMove={direction => {
                const next = [...items];
                const target = index + direction;
                if (target < 0 || target >= next.length) return;
                const [moved] = next.splice(index, 1);
                next.splice(target, 0, moved);
                update(next);
              }}
              onRemove={() => update(items.filter((_, i) => i !== index))}
            />
            <TextInput
              label="Label"
              value={item.label}
              onChange={label => update(items.map((row, i) => (i === index ? { ...row, label } : row)))}
            />
            <TextInput
              label="Number"
              value={String(item.value ?? 0)}
              onChange={raw => update(items.map((row, i) => (i === index ? { ...row, value: Number(raw) || 0 } : row)))}
            />
            <TextInput
              label="Suffix"
              hint="Optional, for example +"
              value={item.suffix ?? ''}
              onChange={suffix => update(items.map((row, i) => (i === index ? { ...row, suffix } : row)))}
            />
          </div>
        ))}
        <button type="button" className="admin-btn admin-btn-ghost drawer-add-btn" onClick={() => update([...items, newStat(items.length)])}>
          <i className="fas fa-plus" /> Add Stat
        </button>
      </>
    );
  }

  if (section === 'madrasah') {
    return (
      <>
        <ImageUploadField
          label="Section Photo"
          value={String(form.educationImageUrl ?? FALLBACK_SITE_SETTINGS.educationImageUrl)}
          storagePathPrefix="site/education"
          fallbackPath={FALLBACK_SITE_SETTINGS.educationImageUrl}
          onChange={url => setField(setForm, 'educationImageUrl', url)}
        />
        <TextInput label="Photo Badge" value={home.madrasahBadge} onChange={v => setHome(setForm, 'madrasahBadge', v)} />
        <TextInput label="Eyebrow" value={home.madrasahEyebrow} onChange={v => setHome(setForm, 'madrasahEyebrow', v)} />
        <TextInput label="Title" value={home.madrasahTitle} onChange={v => setHome(setForm, 'madrasahTitle', v)} />
        <Area label="Description" value={home.madrasahDescription} onChange={v => setHome(setForm, 'madrasahDescription', v)} />
        <TextInput label="Primary Button" value={home.madrasahLearnLabel} onChange={v => setHome(setForm, 'madrasahLearnLabel', v)} />
        <TextInput label="Secondary Button" value={home.madrasahEnrollLabel} onChange={v => setHome(setForm, 'madrasahEnrollLabel', v)} />
      </>
    );
  }

  if (section === 'story') {
    return (
      <>
        <TextInput label="Eyebrow" value={home.storyEyebrow} onChange={v => setHome(setForm, 'storyEyebrow', v)} />
        <TextInput label="Title" value={home.storyTitle} onChange={v => setHome(setForm, 'storyTitle', v)} />
        <Area label="Description" value={home.storyDescription} onChange={v => setHome(setForm, 'storyDescription', v)} rows={6} />
        <TextInput label="Button" value={home.storyButtonLabel} onChange={v => setHome(setForm, 'storyButtonLabel', v)} />
        <ImageUploadField
          label="Desktop Photo"
          hint="Shown on larger screens."
          value={String(form.plansImageUrl ?? FALLBACK_SITE_SETTINGS.plansImageUrl)}
          storagePathPrefix="site/plans"
          fallbackPath={FALLBACK_SITE_SETTINGS.plansImageUrl}
          onChange={url => setField(setForm, 'plansImageUrl', url)}
        />
        <TextInput label="Desktop Photo Badge" value={home.storyPlansBadge} onChange={v => setHome(setForm, 'storyPlansBadge', v)} />
        <ImageUploadField
          label="Mobile Photo"
          hint="Shown on small screens."
          value={String(form.sideImageUrl ?? FALLBACK_SITE_SETTINGS.sideImageUrl)}
          storagePathPrefix="site/side"
          fallbackPath={FALLBACK_SITE_SETTINGS.sideImageUrl}
          onChange={url => setField(setForm, 'sideImageUrl', url)}
        />
        <TextInput label="Mobile Photo Badge" value={home.storySideBadge} onChange={v => setHome(setForm, 'storySideBadge', v)} />
      </>
    );
  }

  if (section === 'updates') {
    return <UpdatesFields form={form} setForm={setForm} />;
  }

  if (section === 'connect') {
    return (
      <>
        <TextInput label="Section Title" value={home.connectTitle} onChange={v => setHome(setForm, 'connectTitle', v)} />
        <Area label="Section Subtitle" value={home.connectSubtitle} onChange={v => setHome(setForm, 'connectSubtitle', v)} rows={3} />
        <Kicker>Call card</Kicker>
        <TextInput label="Title" value={home.connectCallTitle} onChange={v => setHome(setForm, 'connectCallTitle', v)} />
        <Area label="Description" value={home.connectCallBody} onChange={v => setHome(setForm, 'connectCallBody', v)} rows={3} />
        <TextInput
          label="Phone Number"
          value={String(form.phoneNumber ?? '')}
          onChange={v => setField(setForm, 'phoneNumber', v)}
        />
        <Kicker>Visit card</Kicker>
        <TextInput label="Title" value={home.connectVisitTitle} onChange={v => setHome(setForm, 'connectVisitTitle', v)} />
        <Area label="Address on the card" value={home.connectVisitBody} onChange={v => setHome(setForm, 'connectVisitBody', v)} rows={2} />
        <TextInput label="Button" value={home.connectVisitButton} onChange={v => setHome(setForm, 'connectVisitButton', v)} />
        <TextInput label="Directions Link" value={home.connectMapsUrl} onChange={v => setHome(setForm, 'connectMapsUrl', v)} />
        <TextInput
          label="Footer Address"
          hint="Also used in the footer."
          value={String(form.address ?? '')}
          onChange={v => setField(setForm, 'address', v)}
        />
        <Kicker>Message form</Kicker>
        <TextInput label="Form Title" value={home.connectFormTitle} onChange={v => setHome(setForm, 'connectFormTitle', v)} />
        <Area label="Form Introduction" value={home.connectFormBody} onChange={v => setHome(setForm, 'connectFormBody', v)} rows={3} />
        <TextInput label="Submit Button" value={home.connectSubmitLabel} onChange={v => setHome(setForm, 'connectSubmitLabel', v)} />
      </>
    );
  }

  if (section === 'newsletter') {
    return (
      <>
        <TextInput label="Title" value={home.newsletterTitle} onChange={v => setHome(setForm, 'newsletterTitle', v)} />
        <Area label="Subtitle" value={home.newsletterSubtitle} onChange={v => setHome(setForm, 'newsletterSubtitle', v)} rows={3} />
        <TextInput label="Email Placeholder" value={home.newsletterPlaceholder} onChange={v => setHome(setForm, 'newsletterPlaceholder', v)} />
        <TextInput label="Button" value={home.newsletterButton} onChange={v => setHome(setForm, 'newsletterButton', v)} />
      </>
    );
  }

  if (section === 'footer') {
    return (
      <>
        <TextInput label="Logo Name" value={home.footerLogoName} onChange={v => setHome(setForm, 'footerLogoName', v)} />
        <TextInput label="Tagline" value={home.footerTagline} onChange={v => setHome(setForm, 'footerTagline', v)} />
        <TextInput label="Address" value={String(form.address ?? '')} onChange={v => setField(setForm, 'address', v)} />
        <TextInput label="Phone Number" value={String(form.phoneNumber ?? '')} onChange={v => setField(setForm, 'phoneNumber', v)} />
        <Kicker>Social links</Kicker>
        <TextInput label="Facebook URL" value={home.facebookUrl} onChange={v => setHome(setForm, 'facebookUrl', v)} />
        <TextInput label="Instagram URL" value={home.instagramUrl} onChange={v => setHome(setForm, 'instagramUrl', v)} />
        <TextInput label="YouTube URL" value={home.youtubeUrl} onChange={v => setHome(setForm, 'youtubeUrl', v)} />
        <TextInput label="Umrah Trip URL" value={home.umrahUrl} onChange={v => setHome(setForm, 'umrahUrl', v)} />
        {FOOTER_COLUMNS.map(column => (
          <React.Fragment key={column.labelsKey}>
            <Kicker>{home[column.titleKey]}</Kicker>
            <TextInput
              label="Column Title"
              value={home[column.titleKey]}
              onChange={v => setHome(setForm, column.titleKey, v)}
            />
            {column.links.map((link, index) => (
              <TextInput
                key={`${column.labelsKey}-${link.href}`}
                label={`Link ${index + 1}`}
                hint={link.urlKey ? 'Label only. The URL is edited above.' : link.href}
                value={(home[column.labelsKey][index] ?? '')}
                onChange={v => setHomeList(setForm, column.labelsKey, index, v)}
              />
            ))}
          </React.Fragment>
        ))}
        <TextInput label="Copyright Name" value={home.footerCopyrightName} onChange={v => setHome(setForm, 'footerCopyrightName', v)} />
        <TextInput label="Credit Line" value={home.footerCredit} onChange={v => setHome(setForm, 'footerCredit', v)} />
      </>
    );
  }

  return <p className="admin-hint">This section does not have editable fields yet.</p>;
}
