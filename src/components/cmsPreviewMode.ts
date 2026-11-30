const PREVIEW_FLAG = 'aicp-cms-preview';

function inPreviewFrame(): boolean {
  return window.parent !== window;
}

export function isCmsPreviewFrame(): boolean {
  if (!inPreviewFrame()) return false;
  const hasParam = new URLSearchParams(window.location.search).get('cms_preview') === '1';
  if (hasParam) {
    try {
      sessionStorage.setItem(PREVIEW_FLAG, '1');
    } catch {
      /* storage can be unavailable */
    }
    return true;
  }
  try {
    return sessionStorage.getItem(PREVIEW_FLAG) === '1';
  } catch {
    return false;
  }
}

export function withCmsPreview(href: string): string | null {
  let url: URL;
  try {
    url = new URL(href, window.location.href);
  } catch {
    return null;
  }
  if (url.origin !== window.location.origin) return null;
  if (url.searchParams.get('cms_preview') === '1') return null;
  url.searchParams.set('cms_preview', '1');
  return `${url.pathname}${url.search}${url.hash}`;
}

export function keepCmsPreviewOnClicks() {
  function onClick(event: MouseEvent) {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const anchor = (event.target as Element | null)?.closest?.('a');
    if (!anchor) return;
    if (anchor.target === '_blank' || anchor.hasAttribute('download')) return;
    const href = anchor.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return;
    const next = withCmsPreview(href);
    if (!next) return;
    event.preventDefault();
    event.stopPropagation();
    window.location.assign(next);
  }

  document.addEventListener('click', onClick, true);
  return () => document.removeEventListener('click', onClick, true);
}
