'use client';

import React, { useState } from 'react';
import { seedCmsDefaults } from './adminApi';

export function SeedButton() {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  async function handleSeed() {
    setLoading(true);
    setStatus(null);
    try {
      const res = await seedCmsDefaults(false);
      const seeded = res.seededCollections.length > 0 ? res.seededCollections.join(', ') : 'none (already populated)';
      setStatus({
        type: 'success',
        text: `Seed complete. Populated: ${seeded}. Refreshing page…`,
      });
      setTimeout(() => window.location.reload(), 900);
    } catch (err: unknown) {
      setStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Seed failed.',
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ marginTop: '1.25rem' }}>
      <button
        type="button"
        className="admin-btn admin-btn-primary"
        onClick={handleSeed}
        disabled={loading}
      >
        <i className={loading ? 'fas fa-spinner fa-spin' : 'fas fa-database'} />
        {loading ? 'Importing Built-In Content…' : 'Initialize Firestore with Built-In Content'}
      </button>

      {status && (
        <div
          className={`admin-alert ${status.type === 'success' ? 'admin-alert-success' : 'admin-alert-error'}`}
          style={{ marginTop: '0.85rem', marginBottom: 0 }}
        >
          <i className={`fas ${status.type === 'success' ? 'fa-circle-check' : 'fa-circle-exclamation'}`} />
          <span>{status.text}</span>
        </div>
      )}
    </div>
  );
}
