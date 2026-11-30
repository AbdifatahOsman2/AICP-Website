'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { FaqItem } from '@/lib/cmsTypes';
import { deleteCmsItem, saveCmsItem } from '../_components/adminApi';
import { ConfirmDeleteButton } from '../_components/ConfirmDeleteButton';

const EMPTY_FAQ: Omit<FaqItem, 'id'> = {
  category:  'Community Updates',
  question:  '',
  answer:    '',
  order:     0,
  published: false,
};

const FAQ_CATEGORIES = [
  'Community Updates',
  'Prayer & Masjid Access',
  'Education & Madrasah',
  'Community Aid & Zakat',
  'Events & Programs',
  'General',
];

export function FaqEditor({ initialItems }: { initialItems: FaqItem[] }) {
  const [items, setItems] = useState<FaqItem[]>(initialItems);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState<Omit<FaqItem, 'id'>>(EMPTY_FAQ);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  function openNew() {
    setEditingId(null);
    setForm({ ...EMPTY_FAQ, order: items.length });
    setIsFormOpen(true);
    setStatus(null);
  }

  function openEdit(item: FaqItem) {
    setEditingId(item.id);
    setForm({
      category:  item.category || 'Community Updates',
      question:  item.question,
      answer:    item.answer,
      order:     item.order,
      published: item.published,
    });
    setIsFormOpen(true);
    setStatus(null);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form.question.trim() || !form.answer.trim()) {
      setStatus({ type: 'error', text: 'Both question and answer are required.' });
      return;
    }

    setSaving(true);
    setStatus(null);
    try {
      const saved = await saveCmsItem('faqItems', form, editingId ?? undefined);
      const nextItem: FaqItem = { id: saved.id, ...saved.data };
      setItems(prev => {
        const updated = editingId ? prev.map(x => (x.id === editingId ? nextItem : x)) : [...prev, nextItem];
        return [...updated].sort((a, b) => a.order - b.order);
      });
      setIsFormOpen(false);
      setEditingId(null);
      setStatus({ type: 'success', text: `Saved FAQ "${nextItem.question}".` });
    } catch (err: unknown) {
      setStatus({ type: 'error', text: err instanceof Error ? err.message : 'Save failed.' });
    } finally {
      setSaving(false);
    }
  }

  async function handleTogglePublish(item: FaqItem) {
    setSaving(true);
    setStatus(null);
    try {
      const updated = { ...item, published: !item.published };
      const { id: _id, ...payload } = updated;
      await saveCmsItem('faqItems', payload, item.id);
      setItems(prev => prev.map(x => (x.id === item.id ? updated : x)));
      setStatus({ type: 'success', text: `FAQ is now ${updated.published ? 'Published' : 'Draft'}.` });
    } catch (err: unknown) {
      setStatus({ type: 'error', text: err instanceof Error ? err.message : 'Update failed.' });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item: FaqItem) {
    setSaving(true);
    setStatus(null);
    try {
      await deleteCmsItem('faqItems', item.id);
      setItems(prev => prev.filter(x => x.id !== item.id));
      if (editingId === item.id) {
        setIsFormOpen(false);
        setEditingId(null);
      }
      setStatus({ type: 'success', text: 'Deleted FAQ item.' });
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
          <h1 className="admin-page-title">FAQ Items</h1>
          <p className="admin-page-subtitle">Add or edit questions shown on /faq.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <Link href="/faq" target="_blank" className="admin-btn admin-btn-ghost">
            <i className="fas fa-eye" /> Preview /faq
          </Link>
          <button type="button" className="admin-btn admin-btn-primary" onClick={openNew}>
            <i className="fas fa-plus" /> Add Question
          </button>
        </div>
      </div>

      <div className="dashboard-info" style={{ marginBottom: '1.25rem' }}>
        <i className="fas fa-circle-info" />
        <span>
          When fewer than 10 published CMS questions exist, they appear right at the top of{' '}
          <code>/faq</code> alongside the built-in 123-question catalog so existing answers are preserved.
        </span>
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
            <h2 className="admin-form-card-title">{editingId ? 'Edit Question' : 'New Question'}</h2>
            <button type="button" className="admin-btn admin-btn-ghost" onClick={() => setIsFormOpen(false)}>
              Close
            </button>
          </div>

          <div className="admin-form-row">
            <div className="admin-field">
              <label className="admin-label">Category</label>
              <select
                className="admin-select"
                value={FAQ_CATEGORIES.includes(form.category) ? form.category : 'General'}
                onChange={e => setForm({ ...form, category: e.target.value })}
              >
                {FAQ_CATEGORIES.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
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

          <div className="admin-field">
            <label className="admin-label">Question *</label>
            <input
              className="admin-input"
              value={form.question}
              onChange={e => setForm({ ...form, question: e.target.value })}
              placeholder="e.g. What time does weekend Madrasah start?"
              required
            />
          </div>

          <div className="admin-field">
            <label className="admin-label">Answer *</label>
            <textarea
              className="admin-textarea"
              value={form.answer}
              onChange={e => setForm({ ...form, answer: e.target.value })}
              placeholder="Write a clear, helpful answer…"
              required
            />
          </div>

          <label className="admin-checkbox-row">
            <input
              type="checkbox"
              checked={form.published}
              onChange={e => setForm({ ...form, published: e.target.checked })}
            />
            <span>Published (visible on /faq)</span>
          </label>

          <div className="admin-form-actions">
            <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>
              <i className={saving ? 'fas fa-spinner fa-spin' : 'fas fa-floppy-disk'} />
              {saving ? 'Saving…' : 'Save FAQ'}
            </button>
            <button type="button" className="admin-btn admin-btn-ghost" onClick={() => setIsFormOpen(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="admin-panel">
        <div className="admin-panel-header">
          <span>CMS Questions ({items.length})</span>
        </div>

        <table className="admin-table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Question</th>
              <th>Category</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map(item => (
              <tr key={item.id}>
                <td>{item.order}</td>
                <td><strong>{item.question}</strong></td>
                <td>{item.category}</td>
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
