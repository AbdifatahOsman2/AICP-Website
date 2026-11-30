'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Imam } from '@/lib/cmsTypes';
import { deleteCmsItem, saveCmsItem } from '../_components/adminApi';
import { ImageUploadField } from '../_components/ImageUploadField';
import { ConfirmDeleteButton } from '../_components/ConfirmDeleteButton';

const EMPTY_IMAM: Omit<Imam, 'id'> = {
  name:             '',
  title:            '',
  imageUrl:         '/nga.webp',
  imageStoragePath: '',
  description:      '',
  highlights:       [''],
  order:            0,
  published:        false,
};

export function ImamsEditor({ initialItems }: { initialItems: Imam[] }) {
  const [items, setItems] = useState<Imam[]>(initialItems);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState<Omit<Imam, 'id'>>(EMPTY_IMAM);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  function openNew() {
    setEditingId(null);
    setForm({ ...EMPTY_IMAM, order: items.length });
    setIsFormOpen(true);
    setStatus(null);
  }

  function openEdit(item: Imam) {
    setEditingId(item.id);
    setForm({
      name:             item.name,
      title:            item.title,
      imageUrl:         item.imageUrl || '/nga.webp',
      imageStoragePath: item.imageStoragePath ?? '',
      description:      item.description,
      highlights:       item.highlights.length > 0 ? item.highlights : [''],
      order:            item.order,
      published:        item.published,
    });
    setIsFormOpen(true);
    setStatus(null);
  }

  function updateHighlight(index: number, val: string) {
    const next = [...form.highlights];
    next[index] = val;
    setForm({ ...form, highlights: next });
  }

  function removeHighlight(index: number) {
    const next = form.highlights.filter((_, i) => i !== index);
    setForm({ ...form, highlights: next.length > 0 ? next : [''] });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) {
      setStatus({ type: 'error', text: 'Name is required.' });
      return;
    }

    setSaving(true);
    setStatus(null);
    try {
      const payload = {
        ...form,
        highlights: form.highlights.map(h => h.trim()).filter(Boolean),
      };
      const saved = await saveCmsItem('imams', payload, editingId ?? undefined);
      const nextItem: Imam = { id: saved.id, ...saved.data };
      setItems(prev => {
        const updated = editingId ? prev.map(x => (x.id === editingId ? nextItem : x)) : [...prev, nextItem];
        return [...updated].sort((a, b) => a.order - b.order);
      });
      setIsFormOpen(false);
      setEditingId(null);
      setStatus({ type: 'success', text: `Saved "${nextItem.name}".` });
    } catch (err: unknown) {
      setStatus({ type: 'error', text: err instanceof Error ? err.message : 'Save failed.' });
    } finally {
      setSaving(false);
    }
  }

  async function handleTogglePublish(item: Imam) {
    setSaving(true);
    setStatus(null);
    try {
      const updated = { ...item, published: !item.published };
      const { id: _id, ...payload } = updated;
      await saveCmsItem('imams', payload, item.id);
      setItems(prev => prev.map(x => (x.id === item.id ? updated : x)));
      setStatus({ type: 'success', text: `"${item.name}" is now ${updated.published ? 'Published' : 'Draft'}.` });
    } catch (err: unknown) {
      setStatus({ type: 'error', text: err instanceof Error ? err.message : 'Update failed.' });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item: Imam) {
    setSaving(true);
    setStatus(null);
    try {
      await deleteCmsItem('imams', item.id);
      setItems(prev => prev.filter(x => x.id !== item.id));
      if (editingId === item.id) {
        setIsFormOpen(false);
        setEditingId(null);
      }
      setStatus({ type: 'success', text: `Deleted "${item.name}".` });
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
          <h1 className="admin-page-title">Imams &amp; Scholars</h1>
          <p className="admin-page-subtitle">Manage spiritual leadership profiles displayed on /imams.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <Link href="/imams" target="_blank" className="admin-btn admin-btn-ghost">
            <i className="fas fa-eye" /> Preview /imams
          </Link>
          <button type="button" className="admin-btn admin-btn-primary" onClick={openNew}>
            <i className="fas fa-plus" /> Add Imam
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
            <h2 className="admin-form-card-title">{editingId ? 'Edit Imam Profile' : 'Add Imam Profile'}</h2>
            <button type="button" className="admin-btn admin-btn-ghost" onClick={() => setIsFormOpen(false)}>
              Close
            </button>
          </div>

          <div className="admin-form-row">
            <div className="admin-field">
              <label className="admin-label">Name *</label>
              <input
                className="admin-input"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Sheikh Nageya"
                required
              />
            </div>

            <div className="admin-field">
              <label className="admin-label">Role / Title</label>
              <input
                className="admin-input"
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Senior Imam"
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

          <ImageUploadField
            label="Portrait Photo"
            value={form.imageUrl}
            storagePathPrefix={`imams/${editingId ?? 'imam'}`}
            fallbackPath="/nga.webp"
            onChange={(imageUrl, imageStoragePath) =>
              setForm({
                ...form,
                imageUrl,
                imageStoragePath: imageStoragePath ?? form.imageStoragePath,
              })
            }
          />

          <div className="admin-field">
            <label className="admin-label">Biography</label>
            <textarea
              className="admin-textarea"
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              placeholder="Write a biography paragraph…"
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Key Highlights</label>
            <div className="highlights-editor">
              {form.highlights.map((h, i) => (
                <div key={i} className="highlight-row">
                  <input
                    className="admin-input"
                    value={h}
                    onChange={e => updateHighlight(i, e.target.value)}
                    placeholder={`Highlight ${i + 1}`}
                  />
                  <button
                    type="button"
                    className="admin-btn admin-btn-ghost"
                    onClick={() => removeHighlight(i)}
                    title="Remove row"
                  >
                    <i className="fas fa-xmark" />
                  </button>
                </div>
              ))}
              <div>
                <button
                  type="button"
                  className="admin-btn admin-btn-ghost"
                  onClick={() => setForm({ ...form, highlights: [...form.highlights, ''] })}
                >
                  <i className="fas fa-plus" /> Add Highlight
                </button>
              </div>
            </div>
          </div>

          <label className="admin-checkbox-row">
            <input
              type="checkbox"
              checked={form.published}
              onChange={e => setForm({ ...form, published: e.target.checked })}
            />
            <span>Published (visible on /imams)</span>
          </label>

          <div className="admin-form-actions">
            <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>
              <i className={saving ? 'fas fa-spinner fa-spin' : 'fas fa-floppy-disk'} />
              {saving ? 'Saving…' : 'Save Profile'}
            </button>
            <button type="button" className="admin-btn admin-btn-ghost" onClick={() => setIsFormOpen(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="admin-panel">
        <div className="admin-panel-header">
          <span>All Imams ({items.length})</span>
        </div>

        <table className="admin-table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Name</th>
              <th>Title</th>
              <th>Highlights</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map(item => (
              <tr key={item.id}>
                <td>{item.order}</td>
                <td><strong>{item.name}</strong></td>
                <td>{item.title || '—'}</td>
                <td>{item.highlights.length} items</td>
                <td>
                  <button
                    type="button"
                    className={`admin-badge ${item.published ? 'admin-badge-green' : 'admin-badge-gray'}`}
                    style={{ border: 'none', cursor: 'pointer' }}
                    disabled={saving}
                    onClick={() => handleTogglePublish(item)}
                  >
                    {item.published ? 'Published' : 'Draft'}
                  </button>
                </td>
                <td>
                  <div className="admin-actions-cell">
                    <button type="button" className="admin-btn admin-btn-ghost" onClick={() => openEdit(item)}>
                      <i className="fas fa-pen" /> Edit
                    </button>
                    <ConfirmDeleteButton disabled={saving} onConfirm={() => handleDelete(item)} />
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
