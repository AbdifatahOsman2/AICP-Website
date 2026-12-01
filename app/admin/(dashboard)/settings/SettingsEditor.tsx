'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { FALLBACK_SITE_SETTINGS, HERO_THEMES, HERO_THEME_META, SiteSettings } from '@/lib/cmsTypes';
import { saveCmsItem } from '../_components/adminApi';
import { ImageUploadField } from '../_components/ImageUploadField';

const SITE_IMAGE_FIELDS: Array<{
  key: keyof Pick<
    SiteSettings,
    | 'heroImageUrl'
    | 'heroRamadanImageUrl'
    | 'heroEidImageUrl'
    | 'educationImageUrl'
    | 'plansImageUrl'
    | 'sideImageUrl'
    | 'insideImageUrl'
    | 'outsideCleaningImageUrl'
    | 'class1ImageUrl'
    | 'class2ImageUrl'
    | 'appScreenshotImageUrl'
  >;
  label: string;
  hint: string;
  storagePrefix: string;
  fallback: string;
}> = [
  ...HERO_THEMES.map(theme => {
    const meta = HERO_THEME_META[theme];
    return {
      key: meta.imageKey,
      label: meta.settingsLabel,
      hint: meta.hint,
      storagePrefix: meta.storagePrefix,
      fallback: FALLBACK_SITE_SETTINGS[meta.imageKey],
    };
  }),
  {
    key: 'educationImageUrl',
    label: 'Homepage Madrasah Section Photo',
    hint: 'Featured image in the Madrasah section on /',
    storagePrefix: 'site/education',
    fallback: FALLBACK_SITE_SETTINGS.educationImageUrl,
  },
  {
    key: 'plansImageUrl',
    label: 'Homepage Story Photo (Desktop)',
    hint: 'Architectural plans image on /',
    storagePrefix: 'site/plans',
    fallback: FALLBACK_SITE_SETTINGS.plansImageUrl,
  },
  {
    key: 'sideImageUrl',
    label: 'Campus / Side View Photo',
    hint: 'Shared on Homepage Story (Mobile) and /about hero',
    storagePrefix: 'site/side',
    fallback: FALLBACK_SITE_SETTINGS.sideImageUrl,
  },
  {
    key: 'insideImageUrl',
    label: 'Community Aid Hero Background',
    hint: 'Background photo on /community-aid',
    storagePrefix: 'site/inside',
    fallback: FALLBACK_SITE_SETTINGS.insideImageUrl,
  },
  {
    key: 'outsideCleaningImageUrl',
    label: 'Community Aid Feature Photo',
    hint: 'Volunteers photo on /community-aid',
    storagePrefix: 'site/outside-cleaning',
    fallback: FALLBACK_SITE_SETTINGS.outsideCleaningImageUrl,
  },
  {
    key: 'class2ImageUrl',
    label: 'Education Page Hero Photo',
    hint: 'Featured photo at top of /education',
    storagePrefix: 'site/class2',
    fallback: FALLBACK_SITE_SETTINGS.class2ImageUrl,
  },
  {
    key: 'class1ImageUrl',
    label: 'Education Page Schedule Photo',
    hint: 'Learning environment photo on /education',
    storagePrefix: 'site/class1',
    fallback: FALLBACK_SITE_SETTINGS.class1ImageUrl,
  },
  {
    key: 'appScreenshotImageUrl',
    label: 'Alrhma Academy App Mockup',
    hint: 'Phone mockup screenshot on /education',
    storagePrefix: 'site/app-screenshot',
    fallback: FALLBACK_SITE_SETTINGS.appScreenshotImageUrl,
  },
];

export function SettingsEditor({
  initialSettings,
}: {
  initialSettings: SiteSettings;
}) {
  const [form, setForm] = useState<SiteSettings>(initialSettings);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    try {
      const saved = await saveCmsItem('siteSettings', form, 'main');
      setForm(saved.data);
      setStatus({
        type: 'success',
        text: 'Site settings and images saved! Changes are now live.',
      });
    } catch (err: unknown) {
      setStatus({ type: 'error', text: err instanceof Error ? err.message : 'Save failed.' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Site Settings &amp; Photos</h1>
          <p className="admin-page-subtitle">
            Edit general text, donation destination URL, and every non-gallery photo via Firebase Storage.
          </p>
        </div>
        <Link href="/" target="_blank" className="admin-btn admin-btn-ghost">
          <i className="fas fa-eye" /> View Public Site
        </Link>
      </div>

      {status && (
        <div className={`admin-alert ${status.type === 'success' ? 'admin-alert-success' : 'admin-alert-error'}`}>
          <i className={`fas ${status.type === 'success' ? 'fa-circle-check' : 'fa-circle-exclamation'}`} />
          <span>{status.text}</span>
        </div>
      )}

      <form onSubmit={handleSave}>
        <div className="admin-form-card">
          <div className="admin-form-card-header">
            <h2 className="admin-form-card-title">General Content &amp; Donation Link</h2>
          </div>

          <div className="admin-form-row">
            <div className="admin-field">
              <label className="admin-label">Homepage Hero Title</label>
              <input
                className="admin-input"
                value={form.heroTitle}
                onChange={e => setForm({ ...form, heroTitle: e.target.value })}
                required
              />
            </div>

            <div className="admin-field">
              <label className="admin-label">Jumu&apos;ah Khutbah Time</label>
              <input
                className="admin-input"
                value={form.khutbahTime}
                onChange={e => setForm({ ...form, khutbahTime: e.target.value })}
                placeholder="12:30"
              />
            </div>
          </div>

          <div className="admin-field">
            <label className="admin-label">Homepage Hero Subtitle</label>
            <input
              className="admin-input"
              value={form.heroSubtitle}
              onChange={e => setForm({ ...form, heroSubtitle: e.target.value })}
            />
          </div>

          <div className="admin-form-row">
            <div className="admin-field">
              <label className="admin-label">Phone Number</label>
              <input
                className="admin-input"
                value={form.phoneNumber}
                onChange={e => setForm({ ...form, phoneNumber: e.target.value })}
              />
            </div>

            <div className="admin-field">
              <label className="admin-label">Street Address</label>
              <input
                className="admin-input"
                value={form.address}
                onChange={e => setForm({ ...form, address: e.target.value })}
              />
            </div>
          </div>

          <div className="admin-field">
            <label className="admin-label">Donation Platform URL (HTTPS only)</label>
            <input
              type="url"
              className="admin-input"
              value={form.donationUrl}
              onChange={e => setForm({ ...form, donationUrl: e.target.value })}
              placeholder="https://donation.masjidal.com/Al-Rahma/campaign/"
            />
            <span className="admin-hint">
              Donations stay completely isolated on the external provider. Non-HTTPS URLs fall back automatically to the verified Masjidal link.
            </span>
          </div>
        </div>

        <div className="admin-form-card">
          <div className="admin-form-card-header">
            <h2 className="admin-form-card-title">Site Images (Firebase Storage)</h2>
            <span className="admin-hint">Community gallery images are excluded (reserved for Instagram).</span>
          </div>

          <div className="settings-images-grid">
            {SITE_IMAGE_FIELDS.map(field => (
              <ImageUploadField
                key={field.key}
                label={field.label}
                hint={field.hint}
                value={form[field.key]}
                storagePathPrefix={field.storagePrefix}
                fallbackPath={field.fallback}
                onChange={nextUrl => setForm(prev => ({ ...prev, [field.key]: nextUrl }))}
              />
            ))}
          </div>

          <div className="admin-form-actions">
            <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>
              <i className={saving ? 'fas fa-spinner fa-spin' : 'fas fa-floppy-disk'} />
              {saving ? 'Saving Settings…' : 'Save All Settings & Photos'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
