'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Stat } from '@/lib/cmsTypes';
import { deleteCmsItem, saveCmsItem } from '../_components/adminApi';
import { ConfirmDeleteButton } from '../_components/ConfirmDeleteButton';

const EMPTY_STAT: Omit<Stat, 'id'> = {
  value:  0,
  suffix: '',
  label:  '',
  order:  0,
};

export function StatsEditor({ initialItems }: { initialItems: Stat[] }) {
  const [items, setItems] = useState<Stat[]>(initialItems);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState<Omit<Stat, 'id'>>(EMPTY_STAT);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  function openNew() {
    setEditingId(null);
    setForm({ ...EMPTY_STAT, order: items.length });
    setIsFormOpen(true);
    setStatus(null);
  }

  function openEdit(item: Stat) {
    setEditingId(item.id);
    setForm({
      value:  item.value,
      suffix: item.suffix,
      label:  item.label,
      order:  item.order,
    });
    setIsFormOpen(true);
    setStatus(null);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form.label.trim()) {
      setStatus({ type: 'error', text: 'Label is required.' });
      return;
    }

    setSaving(true);
    setStatus(null);
    try {
      const saved = await saveCmsItem('stats', form, editingId ?? undefined);
      const nextItem: Stat = { id: saved.id, ...saved.data };
      setItems(prev => {
        const updated = editingId ? prev.map(x => (x.id === editingId ? nextItem : x)) : [...prev, nextItem];
        return [...updated].sort((a, b) => a.order - b.order);
      });
      setIsFormOpen(false);
      setEditingId(null);
      setStatus({ type: 'success', text: `Saved stat "${nextItem.label}".` });
    } catch (err: unknown) {
      setStatus({ type: 'error', text: err instanceof Error ? err.message : 'Save failed.' });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item: Stat) {
    setSaving(true);
    setStatus(null);
    try {
      await deleteCmsItem('stats', item.id);
      setItems(prev => prev.filter(x => x.id !== item.id));
      if (editingId === item.id) {
        setIsFormOpen(false);
        setEditingId(null);
      }
      setStatus({ type: 'success', text: `Deleted "${item.label}".` });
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
          <h1 className="admin-page-title">Community Stats</h1>
          <p className="admin-page-subtitle">Manage the animated counter cards displayed on the Homepage.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <Link href="/" target="_blank" className="admin-btn admin-btn-ghost">
            <i className="fas fa-eye" /> Preview Homepage
          </Link>
          <button type="button" className="admin-btn admin-btn-primary" onClick={openNew}>
            <i className="fas fa-plus" /> Add Stat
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
            <h2 className="admin-form-card-title">{editingId ? 'Edit Stat' : 'New Stat'}</h2>
            <button type="button" className="admin-btn admin-btn-ghost" onClick={() => setIsFormOpen(false)}>
              Close
            </button>
          </div>

          <div className="admin-form-row">
            <div className="admin-field">
              <label className="admin-label">Number *</label>
              <input
                type="number"
                min={0}
                className="admin-input"
                value={form.value}
                onChange={e => setForm({ ...form, value: Math.max(0, Number(e.target.value) || 0) })}
                required
              />
            </div>

            <div className="admin-field">
              <label className="admin-label">Suffix (optional)</label>
              <input
                className="admin-input"
                value={form.suffix}
                onChange={e => setForm({ ...form, suffix: e.target.value })}
                placeholder="e.g. + or %"
                maxLength={10}
              />
            </div>

            <div className="admin-field">
              <label className="admin-label">Label *</label>
              <input
                className="admin-input"
                value={form.label}
                onChange={e => setForm({ ...form, label: e.target.value })}
                placeholder="e.g. Community Members"
                required
              />
            </div>

            <div className="admin-field">
              <label className="admin-label">Order</label>
              <input
                type="number"
                className="admin-input"
                value={form.order}
                onChange={e => setForm({ ...form, order: Number(e.target.value) || 0 })}
              />
            </div>
          </div>

          <div className="admin-form-actions">
            <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>
              <i className={saving ? 'fas fa-spinner fa-spin' : 'fas fa-floppy-disk'} />
              {saving ? 'Saving…' : 'Save Stat'}
            </button>
            <button type="button" className="admin-btn admin-btn-ghost" onClick={() => setIsFormOpen(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="admin-panel">
        <div className="admin-panel-header">
          <span>All Stats ({items.length})</span>
        </div>

        <table className="admin-table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Label</th>
              <th>Display</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map(item => (
              <tr key={item.id}>
                <td>{item.order}</td>
                <td><strong>{item.label}</strong></td>
                <td>{item.value}{item.suffix}</td>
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
