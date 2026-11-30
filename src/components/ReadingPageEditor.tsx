'use client';

import React, { useEffect, useState } from 'react';
import { Reading } from '@/lib/readings';
import { isCmsPreviewFrame } from './cmsPreviewMode';

export function ReadingPageEditor({ reading }: { reading: Reading }) {
  const [Popup, setPopup] = useState<React.ComponentType<{ reading: Reading }> | null>(null);

  useEffect(() => {
    if (!isCmsPreviewFrame()) return;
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
