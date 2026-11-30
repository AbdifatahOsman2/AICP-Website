'use client';

import React from 'react';
import {
  AboutPageContent,
  CommunityAidPageContent,
  EducationPageContent,
  FALLBACK_ABOUT_PAGE,
  FALLBACK_COMMUNITY_AID_PAGE,
  FALLBACK_EDUCATION_PAGE,
  FALLBACK_IMAMS_PAGE,
  FALLBACK_SITE_SETTINGS,
  Imam,
  ImamsPageContent,
  Program,
  ScheduleItem,
} from '@/lib/cmsTypes';
import { IconPickerField } from './IconPickerField';
import { ImageUploadField } from './ImageUploadField';

type FormState = Record<string, unknown>;
type SetForm = React.Dispatch<React.SetStateAction<FormState>>;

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
    <div className="admin-field">
      <label className="admin-label">{label}</label>
      <input className="admin-input" value={value} onChange={e => onChange(e.target.value)} />
      {hint ? <span className="admin-hint">{hint}</span> : null}
    </div>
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
    <div className="admin-field">
      <label className="admin-label">{label}</label>
      <textarea className="admin-textarea" rows={rows} value={value} onChange={e => onChange(e.target.value)} />
    </div>
  );
}

function Kicker({ children }: { children: React.ReactNode }) {
  return <div className="drawer-kicker">{children}</div>;
}

function Toolbar({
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

function moveItem<T>(items: T[], index: number, direction: -1 | 1): T[] {
  const next = [...items];
  const target = index + direction;
  if (target < 0 || target >= next.length) return items;
  const [moved] = next.splice(index, 1);
  next.splice(target, 0, moved);
  return next;
}

function newId() {
  return `new:${Math.random().toString(36).slice(2, 10)}`;
}

function pageOf<T>(form: FormState, key: string, fallback: T): T {
  const raw = form[key];
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return fallback;
  return { ...fallback, ...(raw as T) };
}

function setPage<T>(setForm: SetForm, key: string, fallback: T, patch: Partial<T>) {
  setForm(prev => ({ ...prev, [key]: { ...pageOf(prev, key, fallback), ...patch } }));
}

function setImage(setForm: SetForm, key: string, value: string) {
  setForm(prev => ({ ...prev, [key]: value }));
}

function FooterFields({
  page,
  onChange,
}: {
  page: { footerName: string; footerTagline: string; footerCopyright: string };
  onChange: (patch: Partial<typeof page>) => void;
}) {
  return (
    <>
      <TextInput label="Name" value={page.footerName} onChange={footerName => onChange({ footerName })} />
      <TextInput label="Tagline" value={page.footerTagline} onChange={footerTagline => onChange({ footerTagline })} />
      <TextInput label="Copyright name" value={page.footerCopyright} onChange={footerCopyright => onChange({ footerCopyright })} />
    </>
  );
}

function EducationFields({ section, form, setForm }: { section: string; form: FormState; setForm: SetForm }) {
  const page = pageOf(form, 'educationPage', FALLBACK_EDUCATION_PAGE);
  const patch = (next: Partial<EducationPageContent>) => setPage(setForm, 'educationPage', FALLBACK_EDUCATION_PAGE, next);

  if (section === 'hero') {
    return (
      <>
        <TextInput label="Label" value={page.heroLabel} onChange={heroLabel => patch({ heroLabel })} />
        <TextInput label="Title" value={page.heroTitle} onChange={heroTitle => patch({ heroTitle })} />
        <TextInput label="Italic line" value={page.heroTitleItalic} onChange={heroTitleItalic => patch({ heroTitleItalic })} />
        <ImageUploadField
          label="Photo"
          value={String(form.class2ImageUrl ?? FALLBACK_SITE_SETTINGS.class2ImageUrl)}
          storagePathPrefix="site/class2"
          fallbackPath={FALLBACK_SITE_SETTINGS.class2ImageUrl}
          onChange={url => setImage(setForm, 'class2ImageUrl', url)}
        />
        <TextInput label="Photo title" value={page.heroImageTitle} onChange={heroImageTitle => patch({ heroImageTitle })} />
        <TextInput label="Photo subtitle" value={page.heroImageSubtitle} onChange={heroImageSubtitle => patch({ heroImageSubtitle })} />
      </>
    );
  }
  if (section === 'programs') {
    const items = (Array.isArray(form.items) ? form.items : []) as Program[];
    const update = (next: Program[]) => setForm(prev => ({ ...prev, items: next }));
    return (
      <>
        <TextInput label="Label" value={page.programsLabel} onChange={programsLabel => patch({ programsLabel })} />
        <TextInput label="Title" value={page.programsTitle} onChange={programsTitle => patch({ programsTitle })} />
        <Area label="Description" value={page.programsDescription} onChange={programsDescription => patch({ programsDescription })} rows={3} />
        <Kicker>Program cards</Kicker>
        {items.map((item, index) => (
          <div className="drawer-card" key={item.id || index}>
            <Toolbar
              title={item.title}
              index={index}
              total={items.length}
              onMove={direction => update(moveItem(items, index, direction))}
              onRemove={() => update(items.filter((_, i) => i !== index))}
            />
            <TextInput label="Title" value={item.title} onChange={title => update(items.map((row, i) => (i === index ? { ...row, title } : row)))} />
            <Area label="Description" value={item.description} onChange={description => update(items.map((row, i) => (i === index ? { ...row, description } : row)))} rows={3} />
            <TextInput label="Ages" value={item.ages} onChange={ages => update(items.map((row, i) => (i === index ? { ...row, ages } : row)))} />
            <IconPickerField label="Icon" value={item.icon || 'fas fa-mosque'} onChange={icon => update(items.map((row, i) => (i === index ? { ...row, icon } : row)))} />
            <label className="admin-label">
              <input
                type="checkbox"
                checked={item.published !== false}
                onChange={e => update(items.map((row, i) => (i === index ? { ...row, published: e.target.checked } : row)))}
              />{' '}
              Published
            </label>
          </div>
        ))}
        <button
          type="button"
          className="admin-btn admin-btn-ghost drawer-add-btn"
          onClick={() => update([...items, { id: newId(), icon: 'fas fa-mosque', title: '', description: '', ages: '', order: items.length, published: true }])}
        >
          <i className="fas fa-plus" /> Add program
        </button>
      </>
    );
  }
  if (section === 'features') {
    return (
      <>
        <TextInput label="Label" value={page.featuresLabel} onChange={featuresLabel => patch({ featuresLabel })} />
        <TextInput label="Title" value={page.featuresTitle} onChange={featuresTitle => patch({ featuresTitle })} />
        <Area label="Description" value={page.featuresDescription} onChange={featuresDescription => patch({ featuresDescription })} rows={3} />
        <CardList
          items={page.features}
          onChange={features => patch({ features })}
          blank={{ icon: 'fas fa-star', title: '', description: '' }}
          addLabel="Add feature"
          render={(item, update) => (
            <>
              <TextInput label="Title" value={item.title} onChange={title => update({ title })} />
              <Area label="Description" value={item.description} onChange={description => update({ description })} rows={3} />
              <IconPickerField label="Icon" value={item.icon || 'fas fa-star'} onChange={icon => update({ icon })} />
            </>
          )}
        />
      </>
    );
  }
  if (section === 'schedule') {
    return (
      <>
        <TextInput label="Label" value={page.scheduleLabel} onChange={scheduleLabel => patch({ scheduleLabel })} />
        <TextInput label="Title" value={page.scheduleTitle} onChange={scheduleTitle => patch({ scheduleTitle })} />
        <Area label="Description" value={page.scheduleDescription} onChange={scheduleDescription => patch({ scheduleDescription })} rows={3} />
        <TextInput label="Button" value={page.scheduleButton} onChange={scheduleButton => patch({ scheduleButton })} />
        <ImageUploadField
          label="Photo"
          value={String(form.class1ImageUrl ?? FALLBACK_SITE_SETTINGS.class1ImageUrl)}
          storagePathPrefix="site/class1"
          fallbackPath={FALLBACK_SITE_SETTINGS.class1ImageUrl}
          onChange={url => setImage(setForm, 'class1ImageUrl', url)}
        />
        <ScheduleList items={page.scheduleItems} onChange={scheduleItems => patch({ scheduleItems })} />
      </>
    );
  }
  if (section === 'app') {
    return (
      <>
        <TextInput label="Label" value={page.appLabel} onChange={appLabel => patch({ appLabel })} />
        <TextInput label="Title" value={page.appTitle} onChange={appTitle => patch({ appTitle })} />
        <Area label="Description" value={page.appDescription} onChange={appDescription => patch({ appDescription })} rows={3} />
        <TextInput label="App Store small line" value={page.appStoreSmall} onChange={appStoreSmall => patch({ appStoreSmall })} />
        <TextInput label="App Store name" value={page.appStoreName} onChange={appStoreName => patch({ appStoreName })} />
        <TextInput label="Google Play small line" value={page.playSmall} onChange={playSmall => patch({ playSmall })} />
        <TextInput label="Google Play name" value={page.playName} onChange={playName => patch({ playName })} />
        <ImageUploadField
          label="App screenshot"
          value={String(form.appScreenshotImageUrl ?? FALLBACK_SITE_SETTINGS.appScreenshotImageUrl)}
          storagePathPrefix="site/app-screenshot"
          fallbackPath={FALLBACK_SITE_SETTINGS.appScreenshotImageUrl}
          onChange={url => setImage(setForm, 'appScreenshotImageUrl', url)}
        />
      </>
    );
  }
  if (section === 'cta') {
    return (
      <>
        <TextInput label="Title" value={page.ctaTitle} onChange={ctaTitle => patch({ ctaTitle })} />
        <Area label="Description" value={page.ctaDescription} onChange={ctaDescription => patch({ ctaDescription })} rows={3} />
        <TextInput label="Register button" value={page.ctaPrimary} onChange={ctaPrimary => patch({ ctaPrimary })} />
        <TextInput label="Call button" value={page.ctaCall} onChange={ctaCall => patch({ ctaCall })} />
        <TextInput label="Phone number" value={String(form.phoneNumber ?? '')} onChange={value => setImage(setForm, 'phoneNumber', value)} />
      </>
    );
  }
  if (section === 'footer') return <FooterFields page={page} onChange={patch} />;
  return null;
}

function AboutFields({ section, form, setForm }: { section: string; form: FormState; setForm: SetForm }) {
  const page = pageOf(form, 'aboutPage', FALLBACK_ABOUT_PAGE);
  const patch = (next: Partial<AboutPageContent>) => setPage(setForm, 'aboutPage', FALLBACK_ABOUT_PAGE, next);
  if (section === 'hero') {
    return (
      <>
        <TextInput label="Label" value={page.heroLabel} onChange={heroLabel => patch({ heroLabel })} />
        <TextInput label="Title" value={page.heroTitle} onChange={heroTitle => patch({ heroTitle })} />
        <TextInput label="Italic line" value={page.heroTitleItalic} onChange={heroTitleItalic => patch({ heroTitleItalic })} />
        <ImageUploadField
          label="Photo"
          hint="This photo is also used as the homepage story image on small screens."
          value={String(form.sideImageUrl ?? FALLBACK_SITE_SETTINGS.sideImageUrl)}
          storagePathPrefix="site/side"
          fallbackPath={FALLBACK_SITE_SETTINGS.sideImageUrl}
          onChange={url => setImage(setForm, 'sideImageUrl', url)}
        />
        <TextInput label="Photo title" value={page.heroImageTitle} onChange={heroImageTitle => patch({ heroImageTitle })} />
        <TextInput label="Photo subtitle" value={page.heroImageSubtitle} onChange={heroImageSubtitle => patch({ heroImageSubtitle })} />
      </>
    );
  }
  if (section === 'story') {
    return (
      <>
        <TextInput label="Title" value={page.storyTitle} onChange={storyTitle => patch({ storyTitle })} />
        <Area label="First paragraph" value={page.storyParagraph1} onChange={storyParagraph1 => patch({ storyParagraph1 })} rows={5} />
        <Area label="Second paragraph" value={page.storyParagraph2} onChange={storyParagraph2 => patch({ storyParagraph2 })} rows={5} />
        <TextInput label="Link" value={page.storyLink} onChange={storyLink => patch({ storyLink })} />
      </>
    );
  }
  if (section === 'features') {
    return (
      <CardList
        items={page.features}
        onChange={features => patch({ features })}
        blank={{ icon: 'fas fa-star', title: '', description: '' }}
        addLabel="Add feature"
        render={(item, update) => (
          <>
            <TextInput label="Title" value={item.title} onChange={title => update({ title })} />
            <Area label="Description" value={item.description} onChange={description => update({ description })} rows={4} />
            <IconPickerField label="Icon" value={item.icon || 'fas fa-star'} onChange={icon => update({ icon })} />
          </>
        )}
      />
    );
  }
  if (section === 'footer') return <FooterFields page={page} onChange={patch} />;
  return null;
}

function ImamsFields({ section, form, setForm }: { section: string; form: FormState; setForm: SetForm }) {
  const page = pageOf(form, 'imamsPage', FALLBACK_IMAMS_PAGE);
  const patch = (next: Partial<ImamsPageContent>) => setPage(setForm, 'imamsPage', FALLBACK_IMAMS_PAGE, next);
  if (section === 'hero') {
    return (
      <>
        <TextInput label="Label" value={page.heroLabel} onChange={heroLabel => patch({ heroLabel })} />
        <TextInput label="Title" value={page.heroTitle} onChange={heroTitle => patch({ heroTitle })} />
        <Area label="Subtitle" value={page.heroSubtitle} onChange={heroSubtitle => patch({ heroSubtitle })} rows={3} />
      </>
    );
  }
  if (section === 'list') {
    const items = (Array.isArray(form.items) ? form.items : []) as Imam[];
    const update = (next: Imam[]) => setForm(prev => ({ ...prev, items: next }));
    return (
      <>
        <p className="admin-hint">The first imam is shown with the senior badge. Add, reorder, or remove profiles here.</p>
        {items.map((item, index) => (
          <div className="drawer-card" key={item.id || index}>
            <Toolbar
              title={item.name}
              index={index}
              total={items.length}
              onMove={direction => update(moveItem(items, index, direction))}
              onRemove={() => update(items.filter((_, i) => i !== index))}
            />
            <TextInput label="Name" value={item.name} onChange={name => update(items.map((row, i) => (i === index ? { ...row, name } : row)))} />
            <TextInput label="Title" value={item.title} onChange={title => update(items.map((row, i) => (i === index ? { ...row, title } : row)))} />
            <Area label="Description" value={item.description} onChange={description => update(items.map((row, i) => (i === index ? { ...row, description } : row)))} rows={4} />
            <Area
              label="Highlights"
              value={(item.highlights ?? []).join('\n')}
              onChange={value => update(items.map((row, i) => (i === index ? { ...row, highlights: value.split('\n') } : row)))}
              rows={4}
            />
            <ImageUploadField
              label="Photo"
              value={item.imageUrl || '/nga.webp'}
              storagePathPrefix={`imams/${String(item.id || 'new').replace(/[^\w-]/g, '')}`}
              fallbackPath="/nga.webp"
              onChange={(imageUrl, imageStoragePath) => update(items.map((row, i) => (
                i === index ? { ...row, imageUrl, imageStoragePath: imageStoragePath ?? row.imageStoragePath } : row
              )))}
            />
            <label className="admin-label">
              <input
                type="checkbox"
                checked={item.published !== false}
                onChange={e => update(items.map((row, i) => (i === index ? { ...row, published: e.target.checked } : row)))}
              />{' '}
              Published
            </label>
          </div>
        ))}
        <button
          type="button"
          className="admin-btn admin-btn-ghost drawer-add-btn"
          onClick={() => update([...items, {
            id: newId(),
            name: '',
            title: '',
            imageUrl: '/nga.webp',
            description: '',
            highlights: [],
            order: items.length,
            published: true,
          }])}
        >
          <i className="fas fa-plus" /> Add imam
        </button>
      </>
    );
  }
  if (section === 'cta') {
    return (
      <>
        <TextInput label="Title" value={page.ctaTitle} onChange={ctaTitle => patch({ ctaTitle })} />
        <Area label="Description" value={page.ctaDescription} onChange={ctaDescription => patch({ ctaDescription })} rows={3} />
        <TextInput label="Button" value={page.ctaButton} onChange={ctaButton => patch({ ctaButton })} />
        <TextInput label="Phone number" value={String(form.phoneNumber ?? '')} onChange={value => setImage(setForm, 'phoneNumber', value)} />
      </>
    );
  }
  if (section === 'footer') return <FooterFields page={page} onChange={patch} />;
  return null;
}

function AidFields({ section, form, setForm }: { section: string; form: FormState; setForm: SetForm }) {
  const page = pageOf(form, 'communityAidPage', FALLBACK_COMMUNITY_AID_PAGE);
  const patch = (next: Partial<CommunityAidPageContent>) => setPage(setForm, 'communityAidPage', FALLBACK_COMMUNITY_AID_PAGE, next);
  if (section === 'hero') {
    return (
      <>
        <TextInput label="Label" value={page.heroLabel} onChange={heroLabel => patch({ heroLabel })} />
        <TextInput label="Title" value={page.heroTitle} onChange={heroTitle => patch({ heroTitle })} />
        <Area label="Subtitle" value={page.heroSubtitle} onChange={heroSubtitle => patch({ heroSubtitle })} rows={3} />
        <TextInput label="Button" value={page.heroButton} onChange={heroButton => patch({ heroButton })} />
        <ImageUploadField
          label="Background photo"
          value={String(form.insideImageUrl ?? FALLBACK_SITE_SETTINGS.insideImageUrl)}
          storagePathPrefix="site/inside"
          fallbackPath={FALLBACK_SITE_SETTINGS.insideImageUrl}
          onChange={url => setImage(setForm, 'insideImageUrl', url)}
        />
      </>
    );
  }
  if (section === 'stats') {
    return (
      <CardList
        items={page.stats}
        onChange={stats => patch({ stats })}
        blank={{ number: '', label: '' }}
        addLabel="Add number"
        render={(item, update) => (
          <>
            <TextInput label="Number" value={item.number} onChange={number => update({ number })} />
            <TextInput label="Label" value={item.label} onChange={label => update({ label })} />
          </>
        )}
      />
    );
  }
  if (section === 'featured') {
    return (
      <>
        <ImageUploadField
          label="Photo"
          value={String(form.outsideCleaningImageUrl ?? FALLBACK_SITE_SETTINGS.outsideCleaningImageUrl)}
          storagePathPrefix="site/outside-cleaning"
          fallbackPath={FALLBACK_SITE_SETTINGS.outsideCleaningImageUrl}
          onChange={url => setImage(setForm, 'outsideCleaningImageUrl', url)}
        />
        <TextInput label="Title" value={page.featuredTitle} onChange={featuredTitle => patch({ featuredTitle })} />
        <Area label="First paragraph" value={page.featuredParagraph1} onChange={featuredParagraph1 => patch({ featuredParagraph1 })} rows={4} />
        <Area label="Second paragraph" value={page.featuredParagraph2} onChange={featuredParagraph2 => patch({ featuredParagraph2 })} rows={4} />
        <Area label="Quote" value={page.featuredQuote} onChange={featuredQuote => patch({ featuredQuote })} rows={3} />
        <TextInput label="Citation" value={page.featuredCite} onChange={featuredCite => patch({ featuredCite })} />
      </>
    );
  }
  if (section === 'opportunities') {
    return (
      <>
        <TextInput label="Title" value={page.opportunitiesTitle} onChange={opportunitiesTitle => patch({ opportunitiesTitle })} />
        <Area label="Description" value={page.opportunitiesDescription} onChange={opportunitiesDescription => patch({ opportunitiesDescription })} rows={2} />
        <CardList
          items={page.opportunities}
          onChange={opportunities => patch({ opportunities })}
          blank={{ icon: 'fas fa-hand-holding-heart', category: '', title: '', description: '', commitment: '' }}
          addLabel="Add opportunity"
          render={(item, update) => (
            <>
              <TextInput label="Category" value={item.category} onChange={category => update({ category })} />
              <TextInput label="Title" value={item.title} onChange={title => update({ title })} />
              <Area label="Description" value={item.description} onChange={description => update({ description })} rows={3} />
              <TextInput label="Time commitment" value={item.commitment} onChange={commitment => update({ commitment })} />
              <IconPickerField label="Icon" value={item.icon || 'fas fa-hand-holding-heart'} onChange={icon => update({ icon })} />
            </>
          )}
        />
      </>
    );
  }
  if (section === 'cta') {
    return (
      <>
        <TextInput label="Title" value={page.ctaTitle} onChange={ctaTitle => patch({ ctaTitle })} />
        <Area label="Description" value={page.ctaDescription} onChange={ctaDescription => patch({ ctaDescription })} rows={2} />
        <TextInput label="Button" value={page.ctaButton} onChange={ctaButton => patch({ ctaButton })} />
      </>
    );
  }
  if (section === 'footer') return <FooterFields page={page} onChange={patch} />;
  return null;
}

function CardList<T extends { title?: string; label?: string; number?: string }>({
  items,
  onChange,
  blank,
  addLabel,
  render,
}: {
  items: T[];
  onChange: (next: T[]) => void;
  blank: T;
  addLabel: string;
  render: (item: T, update: (patch: Partial<T>) => void) => React.ReactNode;
}) {
  const list = Array.isArray(items) ? items : [];
  return (
    <>
      {list.map((item, index) => (
        <div className="drawer-card" key={index}>
          <Toolbar
            title={item.title || item.label || item.number || ''}
            index={index}
            total={list.length}
            onMove={direction => onChange(moveItem(list, index, direction))}
            onRemove={() => onChange(list.filter((_, i) => i !== index))}
          />
          {render(item, patch => onChange(list.map((row, i) => (i === index ? { ...row, ...patch } : row))))}
        </div>
      ))}
      <button type="button" className="admin-btn admin-btn-ghost drawer-add-btn" onClick={() => onChange([...list, { ...blank }])}>
        <i className="fas fa-plus" /> {addLabel}
      </button>
    </>
  );
}

function ScheduleList({ items, onChange }: { items: ScheduleItem[]; onChange: (next: ScheduleItem[]) => void }) {
  const list = Array.isArray(items) ? items : [];
  return (
    <>
      <Kicker>Times</Kicker>
      {list.map((item, index) => (
        <div className="drawer-card" key={index}>
          <Toolbar
            title={item.title}
            index={index}
            total={list.length}
            onMove={direction => onChange(moveItem(list, index, direction))}
            onRemove={() => onChange(list.filter((_, i) => i !== index))}
          />
          <TextInput label="Title" value={item.title} onChange={title => onChange(list.map((row, i) => (i === index ? { ...row, title } : row)))} />
          <TextInput label="Time" value={item.detail} onChange={detail => onChange(list.map((row, i) => (i === index ? { ...row, detail } : row)))} />
          <IconPickerField label="Icon" value={item.icon || 'fas fa-clock'} onChange={icon => onChange(list.map((row, i) => (i === index ? { ...row, icon } : row)))} />
        </div>
      ))}
      <button
        type="button"
        className="admin-btn admin-btn-ghost drawer-add-btn"
        onClick={() => onChange([...list, { icon: 'fas fa-clock', title: '', detail: '' }])}
      >
        <i className="fas fa-plus" /> Add time
      </button>
    </>
  );
}

export function PageRegionFields({
  kind,
  section,
  form,
  setForm,
}: {
  kind: 'education' | 'about' | 'imams' | 'aid';
  section: string;
  form: FormState;
  setForm: SetForm;
}) {
  if (kind === 'education') return <EducationFields section={section} form={form} setForm={setForm} />;
  if (kind === 'about') return <AboutFields section={section} form={form} setForm={setForm} />;
  if (kind === 'imams') return <ImamsFields section={section} form={form} setForm={setForm} />;
  return <AidFields section={section} form={form} setForm={setForm} />;
}
