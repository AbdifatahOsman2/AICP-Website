'use client';

import React, { useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { SiteSettings } from '@/lib/cmsTypes';
import { Reading, readingPageImage, readingUsesFile } from '@/lib/readings';
import { ReadingPalette, paletteFromPixels } from '@/lib/readingPalette';
import { auth, storage } from '@/lib/firebaseClient';
import { fetchCmsCollection, saveCmsItem } from '@/app/admin/(dashboard)/_components/adminApi';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function colorsFromFile(file: File): Promise<ReadingPalette> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 48;
      canvas.height = 48;
      const context = canvas.getContext('2d', { willReadFrequently: true });
      if (!context) {
        URL.revokeObjectURL(url);
        reject(new Error('Could not read that image.'));
        return;
      }
      context.drawImage(image, 0, 0, 48, 48);
      const palette = paletteFromPixels(context.getImageData(0, 0, 48, 48).data);
      URL.revokeObjectURL(url);
      resolve(palette);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not read that image.'));
    };
    image.src = url;
  });
}

function applyPalette(palette: ReadingPalette | null) {
  const article = document.querySelector<HTMLElement>('article.reading');
  if (!article) return;
  const keys = ['--r-bg', '--r-text', '--r-heading', '--r-muted', '--r-accent', '--r-soft'] as const;
  if (!palette) {
    article.classList.remove('reading-from-image');
    keys.forEach(key => article.style.removeProperty(key));
    return;
  }
  article.classList.add('reading-from-image');
  article.style.setProperty('--r-bg', palette.background);
  article.style.setProperty('--r-text', palette.text);
  article.style.setProperty('--r-heading', palette.heading);
  article.style.setProperty('--r-muted', palette.muted);
  article.style.setProperty('--r-accent', palette.accent);
  article.style.setProperty('--r-soft', palette.soft);
}

export function ReadingPagePopup({ reading }: { reading: Reading }) {
  const [visible, setVisible] = useState(false);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(reading.title);
  const [tag, setTag] = useState(reading.tag);
  const [subtitle, setSubtitle] = useState(reading.subtitle);
  const [text, setText] = useState(readingUsesFile(reading) ? reading.bodyText || '' : '');
  const [fileName, setFileName] = useState(reading.bodyFileName || '');
  const [replaceText, setReplaceText] = useState(readingUsesFile(reading));
  const [imageUrl, setImageUrl] = useState((reading.heroImageUrl || '').trim());
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [palette, setPalette] = useState<ReadingPalette | null>(reading.palette ?? null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [signedIn, setSignedIn] = useState(Boolean(auth.currentUser));

  useEffect(() => {
    const inEditor = window !== window.parent
      && new URLSearchParams(window.location.search).has('cms_preview');
    setVisible(inEditor);
  }, []);

  useEffect(() => onAuthStateChanged(auth, user => setSignedIn(Boolean(user))), []);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  if (!visible) return null;

  function close() {
    applyPalette(reading.palette ?? null);
    setOpen(false);
  }

  async function chooseImage(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Choose an image.');
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setError('That image is larger than 5 MB.');
      return;
    }
    setError('');
    setImageFile(file);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    try {
      const next = await colorsFromFile(file);
      setPalette(next);
      applyPalette(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not read colors from that image.');
    }
  }

  function chooseTextFile(file: File | undefined) {
    if (!file) return;
    const name = file.name || 'page.txt';
    const allowed = /\.(md|markdown|txt|text)$/i.test(name) || file.type.startsWith('text/');
    if (!allowed) {
      setError('Choose a markdown or text file.');
      return;
    }
    if (file.size > 120_000) {
      setError('That file is too large. Keep it under 120 KB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const value = String(reader.result ?? '').replace(/^\uFEFF/, '').slice(0, 100_000);
      if (!value.trim()) {
        setError('That file is empty.');
        return;
      }
      setText(value);
      setFileName(name.slice(0, 180));
      setReplaceText(true);
      setError('');
    };
    reader.onerror = () => setError('Could not read that file.');
    reader.readAsText(file);
  }

  function restoreOriginalPhoto() {
    setImageFile(null);
    setImageUrl('');
    setPalette(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl('');
    applyPalette(null);
  }

  async function save() {
    setSaving(true);
    setError('');
    try {
      let nextImage = imageUrl;
      if (imageFile) {
        if (!auth.currentUser) {
          throw new Error('Sign in again from the admin login page before uploading a photo.');
        }
        const ext = imageFile.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'webp';
        const objectPath = `readings/${reading.id}/page-${Date.now()}.${ext}`;
        const stored = ref(storage, objectPath);
        await uploadBytes(stored, imageFile, { contentType: imageFile.type, cacheControl: 'public, max-age=31536000' });
        nextImage = await getDownloadURL(stored);
      }
      const settings = await fetchCmsCollection<SiteSettings>('siteSettings');
      const readings = settings.readings.map(item => {
        if (item.id !== reading.id) return item;
        return {
          ...item,
          title: title.trim() || item.title,
          tag: tag.trim() || item.tag,
          subtitle: subtitle.trim() || item.subtitle,
          heroImageUrl: nextImage,
          palette,
          bodyText: text,
          bodyFileName: fileName,
          bodyMode: replaceText && text.trim() ? 'file' : 'blocks',
        };
      });
      await saveCmsItem('siteSettings', { ...settings, readings }, 'main');
      window.location.reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save this page.');
      setSaving(false);
    }
  }

  const shownImage = previewUrl || imageUrl || readingPageImage(reading);

  return (
    <>
      <button type="button" className="reading-edit-open" onClick={() => setOpen(true)}>
        <i className="fas fa-pen" aria-hidden="true" />
        Edit page
      </button>
      {open ? (
        <div className="reading-edit-backdrop" onClick={close}>
          <div
            className="reading-edit-popup"
            role="dialog"
            aria-modal="true"
            aria-labelledby="reading-edit-title"
            onClick={event => event.stopPropagation()}
          >
            <div className="reading-edit-head">
              <h2 id="reading-edit-title">Edit this page</h2>
              <button type="button" className="reading-edit-close" onClick={close} aria-label="Close">
                <i className="fas fa-xmark" />
              </button>
            </div>
            <p className="reading-edit-note">
              Add one photo. The background, text, and accents on this page follow the colors in that photo.
            </p>

            <div className="reading-edit-photo">
              <img src={shownImage} alt="" />
            </div>
            <label className="reading-edit-label">
              Page photo
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={event => {
                  const file = event.target.files?.[0];
                  event.target.value = '';
                  void chooseImage(file);
                }}
              />
            </label>
            <button type="button" className="reading-edit-text-btn" onClick={restoreOriginalPhoto}>
              Use the original photo and colors
            </button>
            {palette ? (
              <div className="reading-edit-swatches" aria-label="Colors from the photo">
                <span style={{ background: palette.background }} />
                <span style={{ background: palette.accent }} />
                <span style={{ background: palette.heading }} />
                <span style={{ background: palette.text }} />
              </div>
            ) : null}
            {!signedIn ? (
              <p className="reading-edit-error">Sign in again from the admin login page before uploading a photo.</p>
            ) : null}

            <label className="reading-edit-label">
              Title
              <input value={title} onChange={event => setTitle(event.target.value)} />
            </label>
            <label className="reading-edit-label">
              Tag
              <input value={tag} onChange={event => setTag(event.target.value)} />
            </label>
            <label className="reading-edit-label">
              Subtitle
              <textarea rows={2} value={subtitle} onChange={event => setSubtitle(event.target.value)} />
            </label>

            <label className="reading-edit-check">
              <input
                type="checkbox"
                checked={replaceText}
                onChange={event => setReplaceText(event.target.checked)}
              />
              Replace the written sections with text
            </label>
            {replaceText ? (
              <>
                <label className="reading-edit-label">
                  Markdown or text file
                  <input
                    type="file"
                    accept=".md,.markdown,.txt,.text,text/plain,text/markdown"
                    onChange={event => {
                      const file = event.target.files?.[0];
                      event.target.value = '';
                      chooseTextFile(file);
                    }}
                  />
                </label>
                <label className="reading-edit-label">
                  Page text
                  <textarea rows={8} value={text} onChange={event => setText(event.target.value)} />
                </label>
              </>
            ) : (
              <p className="reading-edit-note">The page keeps its current sections. Check the box to replace them with a file or text.</p>
            )}

            {error ? <p className="reading-edit-error">{error}</p> : null}
            <div className="reading-edit-actions">
              <button type="button" className="reading-edit-save" disabled={saving} onClick={() => void save()}>
                {saving ? 'Saving…' : 'Save'}
              </button>
              <button type="button" className="reading-edit-cancel" disabled={saving} onClick={close}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
