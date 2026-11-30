'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Announcement } from '@/lib/cmsTypes';
import { deleteCmsItem, saveCmsItem } from '../_components/adminApi';
import { ImageUploadField } from '../_components/ImageUploadField';
import { IconPickerField } from '../_components/IconPickerField';
import { ConfirmDeleteButton } from '../_components/ConfirmDeleteButton';

const EMPTY_FORM: Omit<Announcement, 'id'> = {
  title:            '',
  audience:         'Masjid',
  category:         '',
  icon:             'fas fa-bullhorn',
  date:             '',
  description:      '',
  imageUrl:         '/hero.webp',
  imageStoragePath: '',
  href:             '/community',
  order:            0,
  published:        false,
};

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

export function AnnouncementsEditor({
  initialItems,
  title = 'AICP Announcements',
  subtitle = 'Published announcements appear on the community page.',
}: {
  initialItems: Announcement[];
  title?: string;
  subtitle?: string;
}) {
  const [items, setItems] = useState<Announcement[]>(initialItems);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState<Omit<Announcement, 'id'>>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  function openNew() {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, order: items.length });
    setIsFormOpen(true);
    setStatus(null);
  }

  function openEdit(item: Announcement) {
    setEditingId(item.id);
    setForm({
      title:            item.title,
      audience:         item.audience,
      category:         item.category,
      icon:             item.icon || 'fas fa-bullhorn',
      date:             item.date,
      description:      item.description,
      imageUrl:         item.imageUrl || '/hero.webp',
      imageStoragePath: item.imageStoragePath ?? '',
      href:             item.href || '/community',
      order:            item.order,
      published:        item.published,
    });
    setIsFormOpen(true);
    setStatus(null);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) {
      setStatus({ type: 'error', text: 'Title is required.' });
      return;
    }

    setSaving(true);
    setStatus(null);
    try {
      const saved = await saveCmsItem('announcements', form, editingId ?? undefined);
      const nextItem: Announcement = { id: saved.id, ...saved.data };
      setItems(prev => {
        const filtered = editingId ? prev.map(x => (x.id === editingId ? nextItem : x)) : [...prev, nextItem];
        return [...filtered].sort((a, b) => a.order - b.order);
      });
      setIsFormOpen(false);
      setEditingId(null);
      setStatus({ type: 'success', text: `Saved "${nextItem.title}" and updated the live site.` });
    } catch (err: unknown) {
      setStatus({ type: 'error', text: err instanceof Error ? err.message : 'Save failed.' });
    } finally {
      setSaving(false);
    }
  }

  async function handleTogglePublish(item: Announcement) {
    setSaving(true);
    setStatus(null);
    try {
      const updated = { ...item, published: !item.published };
      const { id: _id, ...payload } = updated;
      await saveCmsItem('announcements', payload, item.id);
      setItems(prev => prev.map(x => (x.id === item.id ? updated : x)));
      setStatus({
        type: 'success',
        text: `"${item.title}" is now ${updated.published ? 'Published' : 'Hidden (Draft)'}.`,
      });
    } catch (err: unknown) {
      setStatus({ type: 'error', text: err instanceof Error ? err.message : 'Update failed.' });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item: Announcement) {
    setSaving(true);
    setStatus(null);
    try {
      await deleteCmsItem('announcements', item.id);
      setItems(prev => prev.filter(x => x.id !== item.id));
      if (editingId === item.id) {
        setIsFormOpen(false);
        setEditingId(null);
      }
      setStatus({ type: 'success', text: `Deleted "${item.title}".` });
    } catch (err: unknown) {
      setStatus({ type: 'error', text: err instanceof Error ? err.message : 'Delete failed.' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">{title}</h1>
          <p className="admin-page-subtitle">{subtitle}</p>
        </div>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <Link href="/" target="_blank" className="admin-btn admin-btn-ghost">
            <i className="fas fa-eye" /> Preview Home
          </Link>
          <Link href="/community" target="_blank" className="admin-btn admin-btn-ghost">
            <i className="fas fa-eye" /> Preview /community
          </Link>
          <button type="button" className="admin-btn admin-btn-primary" onClick={openNew}>
            <i className="fas fa-plus" /> New Announcement
          </button>
        </div>
      </div>

      {status && (
        <div className={`admin-alert ${status.type === 'success' ? 'admin-alert-success' : 'admin-alert-error'}`}>
          <i className={`fas ${status.type === 'success' ? 'fa-circle-check' : 'fa-circle-exclamation'}`} />
          <span>{status.text}</span>
        </div>
      )}

      {isFormOpen && (
        <form onSubmit={handleSave} className="admin-form-card">
          <div className="admin-form-card-header">
            <h2 className="admin-form-card-title">
              {editingId ? 'Edit Announcement' : 'New Announcement'}
            </h2>
            <button
              type="button"
              className="admin-btn admin-btn-ghost"
              onClick={() => setIsFormOpen(false)}
            >
              Close
            </button>
          </div>

          <div className="admin-form-row">
            <div className="admin-field">
              <label className="admin-label">Title *</label>
              <input
                className="admin-input"
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Weekend Program Enrollment"
                maxLength={140}
                required
              />
            </div>

            <div className="admin-field">
              <label className="admin-label">Schedule / Date Label</label>
              <input
                className="admin-input"
                value={form.date}
                onChange={e => setForm({ ...form, date: e.target.value })}
                placeholder="e.g. Every Friday, Sat & Sun 10 AM"
                maxLength={60}
              />
            </div>

            <div className="admin-field">
              <label className="admin-label">Display Order</label>
              <input
                type="number"
                className="admin-input"
                value={form.order}
                onChange={e => setForm({ ...form, order: Number(e.target.value) || 0 })}
              />
            </div>
          </div>

          <IconPickerField
            label="Box Icon (shown on the AICP Announcements box & Homepage badge)"
            value={form.icon}
            onChange={icon => setForm({ ...form, icon })}
          />

          <div className="admin-field">
            <label className="admin-label">Description</label>
            <textarea
              className="admin-textarea"
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              placeholder="Write a clear announcement for the community…"
              maxLength={1000}
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Destination Link</label>
            <input
              className="admin-input"
              value={form.href}
              onChange={e => setForm({ ...form, href: e.target.value })}
              placeholder="/community or https://..."
            />
            <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginTop: '0.35rem' }}>
              {QUICK_LINKS.map(q => (
                <button
                  key={q.value}
                  type="button"
                  className="admin-btn admin-btn-ghost"
                  style={{ fontSize: '0.7rem', padding: '0.25rem 0.5rem' }}
                  onClick={() => setForm({ ...form, href: q.value })}
                >
                  {q.label}
                </button>
              ))}
            </div>
          </div>

          <ImageUploadField
            label="Homepage Card Image (optional for Community page boxes)"
            hint="Used on the Homepage Community & Programs cards."
            value={form.imageUrl}
            storagePathPrefix={`announcements/${editingId ?? 'new'}`}
            fallbackPath="/hero.webp"
            onChange={(imageUrl, imageStoragePath) =>
              setForm({
                ...form,
                imageUrl,
                imageStoragePath: imageStoragePath ?? form.imageStoragePath,
              })
            }
          />

          <label className="admin-checkbox-row">
            <input
              type="checkbox"
              checked={form.published}
              onChange={e => setForm({ ...form, published: e.target.checked })}
            />
            <span>Published (visible on the live website)</span>
          </label>

          <div className="admin-form-actions">
            <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>
              <i className={saving ? 'fas fa-spinner fa-spin' : 'fas fa-floppy-disk'} />
              {saving ? 'Saving…' : 'Save Announcement'}
            </button>
            <button
              type="button"
              className="admin-btn admin-btn-ghost"
              onClick={() => setIsFormOpen(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="admin-panel">
        <div className="admin-panel-header">
          <span>All Announcements ({items.length})</span>
          <span className="admin-hint">Lower order numbers appear first.</span>
        </div>

        <table className="admin-table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Announcement</th>
              <th>Schedule</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map(item => (
              <tr key={item.id}>
                <td>{item.order}</td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <i className={item.icon || 'fas fa-bullhorn'} style={{ color: '#6a8fff', width: 18, textAlign: 'center' }} />
                    <strong>{item.title}</strong>
                  </div>
                </td>
                <td>{item.date || '—'}</td>
                <td>
                  <button
                    type="button"
                    className={`admin-badge ${item.published ? 'admin-badge-green' : 'admin-badge-gray'}`}
                    style={{ border: 'none', cursor: 'pointer' }}
                    disabled={saving}
                    onClick={() => handleTogglePublish(item)}
                    title="Click to toggle Published / Draft"
                  >
                    {item.published ? 'Published' : 'Draft'}
                  </button>
                </td>
                <td>
                  <div className="admin-actions-cell">
                    <button
                      type="button"
                      className="admin-btn admin-btn-ghost"
                      disabled={saving}
                      onClick={() => openEdit(item)}
                    >
                      <i className="fas fa-pen" /> Edit
                    </button>
                    <ConfirmDeleteButton
                      disabled={saving}
                      onConfirm={() => handleDelete(item)}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
