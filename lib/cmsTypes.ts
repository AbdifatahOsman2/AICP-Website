import defaults from './cmsDefaults.json';
import { FALLBACK_READINGS, Reading, mergeReadings } from './readings';

// Shared client- and server-safe CMS types, fallbacks, icon presets, and URL sanitizers.

export type AnnouncementAudience = 'Masjid' | 'Madrasah' | 'Community';

export interface Announcement {
  id:                string;
  title:             string;
  audience:          AnnouncementAudience;
  category:          string;
  icon:              string;
  date:              string;
  description:       string;
  imageUrl:          string;
  imageStoragePath?: string;
  href:              string;
  order:             number;
  published:         boolean;
}

export interface Stat {
  id:     string;
  value:  number;
  suffix: string;
  label:  string;
  order:  number;
}

export interface Imam {
  id:                string;
  name:              string;
  title:             string;
  imageUrl:          string;
  imageStoragePath?: string;
  description:       string;
  highlights:        string[];
  order:             number;
  published:         boolean;
}

export interface Program {
  id:          string;
  icon:        string;
  title:       string;
  description: string;
  ages:        string;
  order:       number;
  published:   boolean;
}

export interface FaqItem {
  id:        string;
  category:  string;
  question:  string;
  answer:    string;
  order:     number;
  published: boolean;
}

export type HeroTheme = 'default' | 'ramadan' | 'eid';
export type HeroFeatureMode = 'none' | 'existing' | 'create';

export interface HomeContent {
  logoName: string;
  logoTagline: string;
  donateLabel: string;
  headerNavLabels: string[];

  heroEyebrow: string;
  heroVisitLabel: string;
  heroMapsUrl: string;
  heroTheme: HeroTheme;
  heroFeatureMode: HeroFeatureMode;
  heroAnnouncementId: string;

  quoteText: string;
  quoteAttribution: string;
  quoteDescription: string;

  madrasahBadge: string;
  madrasahEyebrow: string;
  madrasahTitle: string;
  madrasahDescription: string;
  madrasahLearnLabel: string;
  madrasahEnrollLabel: string;

  storyEyebrow: string;
  storyTitle: string;
  storyDescription: string;
  storyButtonLabel: string;
  storyPlansBadge: string;
  storySideBadge: string;

  updatesTitle: string;
  updatesSubtitle: string;
  updatesViewAllLabel: string;
  updatesCardKicker: string;

  connectTitle: string;
  connectSubtitle: string;
  connectCallTitle: string;
  connectCallBody: string;
  connectVisitTitle: string;
  connectVisitBody: string;
  connectVisitButton: string;
  connectMapsUrl: string;
  connectFormTitle: string;
  connectFormBody: string;
  connectSubmitLabel: string;

  newsletterTitle: string;
  newsletterSubtitle: string;
  newsletterPlaceholder: string;
  newsletterButton: string;

  footerLogoName: string;
  footerTagline: string;
  footerDiscoverTitle: string;
  footerCommunityTitle: string;
  footerResourcesTitle: string;
  footerDiscoverLabels: string[];
  footerCommunityLabels: string[];
  footerResourcesLabels: string[];
  footerCopyrightName: string;
  footerCredit: string;
  footerAidLabel: string;

  umrahUrl: string;
  facebookUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
}

export interface CommunityPageContent {
  backLabel: string;
  navAbout: string;
  navEducation: string;
  navCommunity: string;
  navPrayer: string;
  updatesLabel: string;
  updatesTitle: string;
  updatesSubtitle: string;
  galleryLabel: string;
  galleryTitle: string;
  gallerySubtitle: string;
  galleryButton: string;
  connectLabel: string;
  connectTitle: string;
  connectSubtitle: string;
  facebookTitle: string;
  facebookBody: string;
  facebookUrl: string;
  instagramTitle: string;
  instagramBody: string;
  instagramUrl: string;
  youtubeTitle: string;
  youtubeBody: string;
  youtubeUrl: string;
  footerName: string;
  footerTagline: string;
  footerCopyright: string;
  footerAidLabel: string;
}

export interface SiteSettings {
  heroTitle:               string;
  heroSubtitle:            string;
  khutbahTime:             string;
  donationUrl:             string;
  phoneNumber:             string;
  address:                 string;
  heroImageUrl:            string;
  educationImageUrl:       string;
  plansImageUrl:           string;
  sideImageUrl:            string;
  insideImageUrl:          string;
  outsideCleaningImageUrl: string;
  class1ImageUrl:          string;
  class2ImageUrl:          string;
  appScreenshotImageUrl:   string;
  home:                    HomeContent;
  communityPage:           CommunityPageContent;
  readings:                Reading[];
}

export interface IconPreset {
  value: string;
  label: string;
}

export const ICON_PRESETS: IconPreset[] = [
  { value: 'fas fa-mosque',             label: 'Masjid' },
  { value: 'fas fa-moon',               label: 'Night / Crescent' },
  { value: 'fas fa-graduation-cap',     label: 'Madrasah' },
  { value: 'fas fa-book-open',          label: 'Quran / Study' },
  { value: 'fas fa-quran',              label: 'Hifz' },
  { value: 'fas fa-language',           label: 'Arabic' },
  { value: 'fas fa-hand-holding-heart', label: 'Charity / Aid' },
  { value: 'fas fa-calendar-check',     label: 'Event' },
  { value: 'fas fa-users',              label: 'Youth / Community' },
  { value: 'fas fa-bullhorn',           label: 'Announcement' },
  { value: 'fas fa-star-and-crescent',  label: 'Islamic Holiday' },
  { value: 'fas fa-utensils',           label: 'Community Meal' },
];

export const DEFAULT_DONATION_URL = defaults.siteSettings.donationUrl;

/**
 * Ensures links saved by editors are safe relative paths or http/https URLs (blocks javascript:, data:, etc.).
 */
export function safeHref(url?: string, fallback = '/'): string {
  if (!url || typeof url !== 'string') return fallback;
  const trimmed = url.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return fallback;
  }
  return fallback;
}

/**
 * Strictly validates external donation URLs (HTTPS only) to keep donation redirects secure.
 */
export function safeDonationUrl(url?: string): string {
  if (!url || typeof url !== 'string') return DEFAULT_DONATION_URL;
  const trimmed = url.trim();
  if (!trimmed) return DEFAULT_DONATION_URL;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    return DEFAULT_DONATION_URL;
  }
  return DEFAULT_DONATION_URL;
}

export const FALLBACK_ANNOUNCEMENTS: Announcement[] = defaults.announcements as Announcement[];
export const FALLBACK_STATS: Stat[] = defaults.stats as Stat[];
export const FALLBACK_IMAMS: Imam[] = defaults.imams as Imam[];
export const FALLBACK_PROGRAMS: Program[] = defaults.programs as Program[];
export const FALLBACK_FAQ: FaqItem[] = defaults.faqItems as FaqItem[];
export const FALLBACK_SITE_SETTINGS: SiteSettings = {
  ...(defaults.siteSettings as Omit<SiteSettings, 'readings'>),
  readings: FALLBACK_READINGS,
};
export { mergeReadings };
export type { Reading };
export const FALLBACK_HOME: HomeContent = FALLBACK_SITE_SETTINGS.home;
export const FALLBACK_COMMUNITY_PAGE: CommunityPageContent = FALLBACK_SITE_SETTINGS.communityPage;

const COMMUNITY_URL_KEYS = new Set<keyof CommunityPageContent>([
  'facebookUrl',
  'instagramUrl',
  'youtubeUrl',
]);

/** Fills any missing community-page copy from the built-in defaults. */
export function mergeCommunityPage(raw: unknown): CommunityPageContent {
  const src = asRecord(raw);
  const next = { ...FALLBACK_COMMUNITY_PAGE };
  (Object.keys(FALLBACK_COMMUNITY_PAGE) as Array<keyof CommunityPageContent>).forEach(key => {
    if (!Object.prototype.hasOwnProperty.call(src, key) || typeof src[key] !== 'string') return;
    const text = src[key].trim().slice(0, 2000);
    const fallback = FALLBACK_COMMUNITY_PAGE[key];
    next[key] = text ? (COMMUNITY_URL_KEYS.has(key) ? safeHref(text, fallback) : text) : fallback;
  });
  return next;
}

const HOME_URL_KEYS = new Set<keyof HomeContent>([
  'heroMapsUrl',
  'connectMapsUrl',
  'umrahUrl',
  'facebookUrl',
  'instagramUrl',
  'youtubeUrl',
]);

function asRecord(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return value as Record<string, unknown>;
}

function mergeLabelList(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value)) return [...fallback];
  return fallback.map((item, index) => {
    const raw = value[index];
    if (typeof raw !== 'string') return item;
    const text = raw.trim().slice(0, 80);
    return text || item;
  });
}

/** Fills any missing homepage copy from the built-in defaults. Blank labels fall back so navigation never renders empty. */
export function mergeHomeContent(raw: unknown): HomeContent {
  const src = asRecord(raw);
  const next = { ...FALLBACK_HOME };

  (Object.keys(FALLBACK_HOME) as Array<keyof HomeContent>).forEach(key => {
    const fallback = FALLBACK_HOME[key];
    if (Array.isArray(fallback)) {
      next[key] = mergeLabelList(src[key], fallback) as never;
      return;
    }
    if (!Object.prototype.hasOwnProperty.call(src, key)) return;
    const value = src[key];
    if (typeof value !== 'string') return;
    const text = value.trim().slice(0, 4000);
    next[key] = (HOME_URL_KEYS.has(key) ? safeHref(text, fallback) : text) as never;
  });

  if (next.heroTheme !== 'ramadan' && next.heroTheme !== 'eid') next.heroTheme = 'default';
  if (next.heroFeatureMode !== 'existing' && next.heroFeatureMode !== 'create') next.heroFeatureMode = 'none';
  if (next.updatesTitle === 'Community & Programs') next.updatesTitle = 'Readings';
  if (next.updatesSubtitle === 'Stay connected with our community events, prayers, and announcements.') {
    next.updatesSubtitle = 'Three reflections for the community — the night, those in need, and the prayer.';
  }

  return next;
}

export function formatPhone(phoneNumber?: string): { tel: string; display: string } {
  const fallbackRaw = '+16025748750';
  const source = (phoneNumber || '').trim() || fallbackRaw;
  const tel = source.replace(/[^\d+]/g, '') || fallbackRaw;
  const display = source === fallbackRaw ? '(602) 574-8750' : source;
  return { tel, display };
}
