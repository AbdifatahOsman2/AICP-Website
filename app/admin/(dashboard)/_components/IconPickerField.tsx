'use client';

import React from 'react';
import { ICON_PRESETS } from '@/lib/cmsTypes';

export function IconPickerField({
  label = 'Icon',
  value,
  onChange,
}: {
  label?: string;
  value: string;
  onChange: (iconClass: string) => void;
}) {
  return (
    <div className="admin-field">
      <label className="admin-label">{label}</label>
      <div className="icon-picker-grid">
        {ICON_PRESETS.map(preset => {
          const selected = value === preset.value;
          return (
            <button
              key={preset.value}
              type="button"
              className={`icon-picker-item ${selected ? 'selected' : ''}`}
              onClick={() => onChange(preset.value)}
            >
              <i className={preset.value} aria-hidden="true" />
              <span>{preset.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
