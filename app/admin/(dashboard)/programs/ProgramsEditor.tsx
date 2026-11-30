'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Program } from '@/lib/cmsTypes';
import { deleteCmsItem, saveCmsItem } from '../_components/adminApi';
import { IconPickerField } from '../_components/IconPickerField';
import { ConfirmDeleteButton } from '../_components/ConfirmDeleteButton';

const EMPTY_PROGRAM: Omit<Program, 'id'> = {
  icon:        'fas fa-mosque',
  title:       '',
  description: '',
  ages:        '',
  order:       0,
  published:   false,
};

export function ProgramsEditor({ initialItems }: { initialItems: Program[] }) {
  const [items, setItems] = useState<Program[]>(initialItems);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState<Omit<Program, 'id'>>(EMPTY_PROGRAM);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  function openNew() {
    setEditingId(null);
    setForm({ ...EMPTY_PROGRAM, order: items.length });
    setIsFormOpen(true);
    setStatus(null);
  }

  function openEdit(item: Program) {
    setEditingId(item.id);
    setForm({
      icon:        item.icon || 'fas fa-mosque',
      title:       item.title,
      description: item.description,
      ages:        item.ages,
      order:       item.order,
      published:   item.published,
    });
    setIsFormOpen(true);
    setStatus(null);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) {
      setStatus({ type: 'error', text: 'Program title is required.' });
      return;
    }

    setSaving(true);
    setStatus(null);
    try {
      const saved = await saveCmsItem('programs', form, editingId ?? undefined);
      const nextItem: Program = { id: saved.id, ...saved.data };
      setItems(prev => {
        const updated = editingId ? prev.map(x => (x.id === editingId ? nextItem : x)) : [...prev, nextItem];
        return [...updated].sort((a, b) => a.order - b.order);
      });
      setIsFormOpen(false);
      setEditingId(null);
      setStatus({ type: 'success', text: `Saved "${nextItem.title}".` });
    } catch (err: unknown) {
      setStatus({ type: 'error', text: err instanceof Error ? err.message : 'Save failed.' });
    } finally {
      setSaving(false);
    }
  }

  async function handleTogglePublish(item: Program) {
    setSaving(true);
    setStatus(null);
    try {
      const updated = { ...item, published: !item.published };
      const { id: _id, ...payload } = updated;
      await saveCmsItem('programs', payload, item.id);
      setItems(prev => prev.map(x => (x.id === item.id ? updated : x)));
      setStatus({ type: 'success', text: `"${item.title}" is now ${updated.published ? 'Published' : 'Draft'}.` });
    } catch (err: unknown) {
      setStatus({ type: 'error', text: err instanceof Error ? err.message : 'Update failed.' });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item: Program) {
    setSaving(true);
    setStatus(null);
    try {
      await deleteCmsItem('programs', item.id);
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
          <h1 className="admin-page-title">Education Programs</h1>
          <p className="admin-page-subtitle">Manage Madrasah classes and programs shown on /education.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <Link href="/education" target="_blank" className="admin-btn admin-btn-ghost">
            <i className="fas fa-eye" /> Preview /education
          </Link>
          <button type="button" className="admin-btn admin-btn-primary" onClick={openNew}>
            <i className="fas fa-plus" /> Add Program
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
            <h2 className="admin-form-card-title">{editingId ? 'Edit Program' : 'New Program'}</h2>
            <button type="button" className="admin-btn admin-btn-ghost" onClick={() => setIsFormOpen(false)}>
              Close
            </button>
          </div>

          <div className="admin-form-row">
            <div className="admin-field">
              <label className="admin-label">Program Title *</label>
              <input
                className="admin-input"
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Quran Memorization"
                required
              />
            </div>

            <div className="admin-field">
              <label className="admin-label">Age Group</label>
              <input
                className="admin-input"
                value={form.ages}
                onChange={e => setForm({ ...form, ages: e.target.value })}
                placeholder="e.g. Ages 5-18 or All Ages"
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

          <IconPickerField value={form.icon} onChange={icon => setForm({ ...form, icon })} />

          <div className="admin-field">
            <label className="admin-label">Description</label>
            <textarea
              className="admin-textarea"
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              placeholder="Describe curriculum, goals, and schedule…"
            />
          </div>

          <label className="admin-checkbox-row">
            <input
              type="checkbox"
              checked={form.published}
              onChange={e => setForm({ ...form, published: e.target.checked })}
            />
            <span>Published (visible on /education)</span>
          </label>

          <div className="admin-form-actions">
            <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>
              <i className={saving ? 'fas fa-spinner fa-spin' : 'fas fa-floppy-disk'} />
              {saving ? 'Saving…' : 'Save Program'}
            </button>
            <button type="button" className="admin-btn admin-btn-ghost" onClick={() => setIsFormOpen(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="admin-panel">
        <div className="admin-panel-header">
          <span>All Programs ({items.length})</span>
        </div>

        <table className="admin-table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Program</th>
              <th>Ages</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map(item => (
              <tr key={item.id}>
                <td>{item.order}</td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <i className={item.icon || 'fas fa-mosque'} style={{ color: '#6a8fff' }} />
                    <strong>{item.title}</strong>
                  </div>
                </td>
                <td>{item.ages || '—'}</td>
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
