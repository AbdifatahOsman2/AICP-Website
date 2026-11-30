'use client';

import React, { useEffect, useState } from 'react';
import { Reading } from '@/lib/readings';

export function ReadingPageEditor({ reading }: { reading: Reading }) {
  const [Popup, setPopup] = useState<React.ComponentType<{ reading: Reading }> | null>(null);

  useEffect(() => {
    const inEditor = window !== window.parent
      && new URLSearchParams(window.location.search).has('cms_preview');
    if (!inEditor) return;
    let cancelled = false;
    import('./ReadingPagePopup').then(mod => {
      if (!cancelled) setPopup(() => mod.ReadingPagePopup);
    }).catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  if (!Popup) return null;
  return <Popup reading={reading} />;
}
