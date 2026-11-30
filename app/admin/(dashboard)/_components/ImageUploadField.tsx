'use client';

import React, { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import { auth, storage } from '@/lib/firebaseClient';

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB (matches storage.rules)

interface ImageUploadFieldProps {
  label: string;
  hint?: string;
  value: string;
  storagePathPrefix: string; // e.g. "site/hero" or "announcements/item-1"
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
  const [progress, setProgress] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState('');
  const [hasClientAuth, setHasClientAuth] = useState<boolean>(Boolean(auth.currentUser));

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, user => {
      setHasClientAuth(Boolean(user));
    });
    return unsub;
  }, []);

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

    if (!auth.currentUser) {
      setUploadError('Firebase uploader session is not active in this browser tab. Log out and sign back in via your secret login URL to upload files.');
      return;
    }

    const ext = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'webp';
    const safePrefix = storagePathPrefix.replace(/[^a-zA-Z0-9/_-]/g, '-');
    const objectPath = `${safePrefix}-${Date.now()}.${ext}`;
    const storageRef = ref(storage, objectPath);

    setProgress(0);
    const task = uploadBytesResumable(storageRef, file, {
      contentType: file.type,
      cacheControl: 'public, max-age=31536000',
    });

    task.on(
      'state_changed',
      snapshot => {
        const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
        setProgress(pct);
      },
      err => {
        setProgress(null);
        setUploadError(err.message || 'Upload failed. Existing image was kept.');
      },
      async () => {
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          setProgress(null);
          onChange(url, objectPath);
        } catch {
          setProgress(null);
          setUploadError('Uploaded file, but failed to retrieve download URL.');
        }
      }
    );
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
              <div className="upload-progress-bar" style={{ width: `${progress}%` }} />
            </div>
          )}

          <input
            type="text"
            className="admin-input"
            value={value}
            onChange={e => onChange(e.target.value)}
            placeholder="/hero.webp or https://firebasestorage..."
          />

          {!hasClientAuth && (
            <span className="admin-hint" style={{ color: '#f3c677' }}>
              Note: Re-sign in via your secret login URL if uploading new files to Firebase Storage fails.
            </span>
          )}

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
