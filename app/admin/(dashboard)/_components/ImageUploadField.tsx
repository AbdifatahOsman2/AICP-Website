'use client';

import React, { useEffect, useRef, useState } from 'react';

const MAX_FILE_BYTES = 5 * 1024 * 1024;

interface ImageUploadFieldProps {
  label: string;
  hint?: string;
  value: string;
  storagePathPrefix: string;
  onChange: (nextUrl: string, nextStoragePath?: string) => void;
  fallbackPath?: string;
}

export function ImageUploadField({
  label,
  hint,
  value,
  storagePathPrefix,
  onChange,
  fallbackPath,
}: ImageUploadFieldProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const requestRef = useRef<XMLHttpRequest | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState('');

  useEffect(() => () => requestRef.current?.abort(), []);

  function handleFileSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadError('');

    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a valid image file (.jpg, .png, .webp, .gif).');
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      setUploadError('Image is larger than 5 MB. Please compress or resize it before uploading.');
      return;
    }

    requestRef.current?.abort();
    const body = new FormData();
    body.append('file', file);
    body.append('prefix', storagePathPrefix);

    const xhr = new XMLHttpRequest();
    requestRef.current = xhr;
    xhr.open('POST', '/api/admin/upload');
    xhr.withCredentials = true;
    xhr.timeout = 60000;
    setProgress(0);

    xhr.upload.onprogress = event => {
      if (!event.lengthComputable || event.total === 0) return;
      setProgress(Math.min(100, Math.round((event.loaded / event.total) * 100)));
    };

    xhr.onerror = () => {
      setProgress(null);
      setUploadError('Upload failed. Existing image was kept.');
    };

    xhr.ontimeout = () => {
      setProgress(null);
      setUploadError('Upload timed out. Existing image was kept.');
    };

    xhr.onabort = () => {
      setProgress(null);
    };

    xhr.onload = () => {
      setProgress(null);
      let payload: { url?: string; path?: string; error?: string } = {};
      try {
        payload = JSON.parse(xhr.responseText) as { url?: string; path?: string; error?: string };
      } catch {
        payload = {};
      }
      if (xhr.status === 401) {
        setUploadError(payload.error || 'Sign in again before uploading a photo.');
        return;
      }
      if (xhr.status < 200 || xhr.status >= 300 || !payload.url) {
        setUploadError(payload.error || 'Upload failed. Existing image was kept.');
        return;
      }
      onChange(payload.url, payload.path);
    };

    xhr.send(body);
  }

  return (
    <div className="admin-field">
      <label className="admin-label">{label}</label>
      <div className="image-upload-box">
        <div className="image-upload-preview">
          {value ? (
            <img src={value} alt={label} />
          ) : (
            <i className="fas fa-image" />
          )}
        </div>

        <div className="image-upload-controls">
          <div className="image-upload-buttons">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              style={{ display: 'none' }}
              onChange={handleFileSelected}
            />
            <button
              type="button"
              className="admin-btn admin-btn-primary"
              disabled={progress !== null}
              onClick={() => fileInputRef.current?.click()}
            >
              <i className="fas fa-cloud-arrow-up" />
              {progress !== null ? `Uploading ${progress}%…` : 'Upload New Photo'}
            </button>

            {fallbackPath && value !== fallbackPath && (
              <button
                type="button"
                className="admin-btn admin-btn-ghost"
                onClick={() => onChange(fallbackPath, '')}
              >
                Reset Default
              </button>
            )}
          </div>

          {progress !== null && (
            <div className="upload-progress-track">
              <div className="upload-progress-bar" style={{ width: `${Math.max(progress, 8)}%` }} />
            </div>
          )}

          <input
            type="text"
            className="admin-input"
            value={value}
            onChange={e => onChange(e.target.value)}
            placeholder="/hero.webp or https://firebasestorage..."
          />

          {uploadError && (
            <span className="admin-hint" style={{ color: '#f08a92' }}>
              {uploadError}
            </span>
          )}

          {hint && <span className="admin-hint">{hint}</span>}
        </div>
      </div>
    </div>
  );
}
