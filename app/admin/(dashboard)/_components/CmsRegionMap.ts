/**
 * Maps a region ID string to its CMS collection + field info.
 * regionId format:
 *   "hero"             → siteSettings fields (heroTitle, heroSubtitle)
 *   "settings:phone"   → siteSettings.phoneNumber
 *   "announcement:ID"  → announcements doc with given ID
 *   "stat:ID"          → stats doc
 *   "imam:ID"          → imams doc
 *   "program:ID"       → programs doc
 *   "faq:ID"           → faqItems doc
 *   "image:fieldKey"   → siteSettings image field
 *   "home:hero"        → homepage section (copy + images on siteSettings.home)
 */
export type RegionKind =
  | 'hero'
  | 'settings'
  | 'announcement'
  | 'stat'
  | 'imam'
  | 'program'
  | 'faq'
  | 'image'
  | 'home'
  | 'community'
  | 'education'
  | 'about'
  | 'imams'
  | 'aid'
  | 'reading'
  | 'reading-page';

export interface ParsedRegion {
  kind: RegionKind;
  id: string | null;      // doc ID for collections, field key for settings
  label: string;
}

export function parseRegionId(regionId: string): ParsedRegion {
  const [kind, ...rest] = regionId.split(':');
  const id = rest.join(':') || null;
  const labelMap: Record<string, string> = {
    hero:         'Hero Section',
    settings:     'Site Settings',
    announcement: 'Announcement',
    stat:         'Stat Card',
    imam:         'Imam Profile',
    program:      'Education Program',
    faq:          'FAQ Item',
    image:        'Site Image',
    home:         'Homepage',
    community:    'Community page',
    education:    'Education page',
    about:        'About page',
    imams:        'Imams page',
    aid:          'Community Aid page',
    reading:      'Reading',
    'reading-page': 'Reading page',
  };
  const readingLabels: Record<string, string> = {
    'blessed-hour': 'The Blessed Hour of the Night',
    'helping-those-in-need': 'Helping Those in Need',
    'join-us-for-salah': 'Join Us for Salah',
  };
  const homeLabels: Record<string, string> = {
    header:     'Header',
    hero:       'Hero',
    'hero-announcement': 'Add announcement',
    quote:      'Quote',
    stats:      'Stats',
    madrasah:   'Madrasah',
    story:      'Our Story',
    updates:    'Readings',
    connect:    'Connect With Us',
    newsletter: 'Newsletter',
    footer:     'Footer',
  };
  const communityLabels: Record<string, string> = {
    nav:           'Page navigation',
    announcements: 'Announcements heading',
    gallery:       'Gallery heading',
    connect:       'Stay connected',
    footer:        'Page footer',
  };
  const sectionLabels: Record<string, string> = {
    nav: 'Page navigation',
    hero: 'Hero',
    programs: 'Programs',
    features: 'Features',
    schedule: 'Schedule',
    app: 'App',
    cta: 'Call to action',
    footer: 'Page footer',
    story: 'Our story',
    list: 'Imams',
    stats: 'Impact numbers',
    featured: 'Together we serve',
    opportunities: 'Volunteer opportunities',
  };
  return {
    kind: kind as RegionKind,
    id,
    label: kind === 'reading'
      ? (readingLabels[id ?? ''] ?? 'Reading')
      : kind === 'reading-page'
        ? readingPageLabel(id, readingLabels)
        : kind === 'home'
          ? (homeLabels[id ?? ''] ?? 'Homepage')
          : kind === 'community'
            ? (communityLabels[id ?? ''] ?? 'Community page')
            : kind === 'education' || kind === 'about' || kind === 'imams' || kind === 'aid'
              ? (sectionLabels[id ?? ''] ?? labelMap[kind] ?? kind)
              : (labelMap[kind] ?? kind),
  };
}

export interface ReadingEditTarget {
  slug: string;
  part: 'card' | 'hero' | 'block' | 'source';
  index: number;
}

/** Homepage cards use reading:{id}. The page itself uses reading-page:{id}:hero|source|block:{n}. */
export function readingEditTarget(regionId: string): ReadingEditTarget | null {
  const parsed = parseRegionId(regionId);
  if (parsed.kind === 'reading' && parsed.id && !parsed.id.includes(':')) {
    return { slug: parsed.id, part: 'card', index: 0 };
  }
  if (parsed.kind !== 'reading-page' || !parsed.id) return null;
  const [slug, part, indexRaw] = parsed.id.split(':');
  if (!slug) return null;
  if (part === 'hero') return { slug, part: 'hero', index: 0 };
  if (part === 'source') return { slug, part: 'source', index: 0 };
  if (part === 'block') {
    const index = Number(indexRaw);
    return { slug, part: 'block', index: Number.isInteger(index) && index >= 0 ? index : 0 };
  }
  return null;
}

function readingPageLabel(id: string | null, names: Record<string, string>): string {
  if (!id) return 'Reading page';
  const [slug, part, indexRaw] = id.split(':');
  const name = names[slug] ?? 'Reading';
  if (part === 'hero') return `${name} — page`;
  if (part === 'source') return `${name} — file`;
  if (part === 'block') return `${name} — section ${Number(indexRaw) + 1}`;
  return name;
}
