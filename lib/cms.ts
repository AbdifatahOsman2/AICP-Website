import 'server-only';

import { unstable_cache } from 'next/cache';
import type { DocumentData } from 'firebase-admin/firestore';
import { getAdminDb, isFirebaseAdminConfigured } from './firebaseAdmin';
import {
  Announcement,
  AnnouncementAudience,
  FALLBACK_ANNOUNCEMENTS,
  FALLBACK_FAQ,
  FALLBACK_IMAMS,
  FALLBACK_PROGRAMS,
  FALLBACK_SITE_SETTINGS,
  FALLBACK_STATS,
  FaqItem,
  Imam,
  Program,
  SiteSettings,
  Stat,
  mergeAboutPage,
  mergeCommunityAidPage,
  mergeCommunityPage,
  mergeEducationPage,
  mergeHomeContent,
  mergeImamsPage,
  mergeReadings,
  safeDonationUrl,
  safeHref,
} from './cmsTypes';
import { isReadingAnnouncement } from './readings';

export * from './cmsTypes';

// ─── Normalizers (prevent incomplete Firestore docs from crashing UI) ────────

function normalizeAudience(value: unknown): AnnouncementAudience {
  if (value === 'Masjid' || value === 'Madrasah' || value === 'Community') {
    return value;
  }
  return 'Masjid';
}

function mapAnnouncement(id: string, d: DocumentData): Announcement {
  return {
    id,
    title:            typeof d.title === 'string' && d.title.trim() ? d.title : 'Announcement',
    audience:         normalizeAudience(d.audience),
    category:         typeof d.category === 'string' ? d.category : '',
    icon:             typeof d.icon === 'string' && d.icon.trim() ? d.icon : 'fas fa-bullhorn',
    date:             typeof d.date === 'string' ? d.date : '',
    description:      typeof d.description === 'string' ? d.description : '',
    imageUrl:         safeHref(typeof d.imageUrl === 'string' ? d.imageUrl : '', '/hero.webp'),
    imageStoragePath: typeof d.imageStoragePath === 'string' ? d.imageStoragePath : undefined,
    href:             safeHref(typeof d.href === 'string' ? d.href : '', '/community'),
    order:            typeof d.order === 'number' ? d.order : 0,
    published:        Boolean(d.published),
  };
}

function mapStat(id: string, d: DocumentData): Stat {
  return {
    id,
    value:  typeof d.value === 'number' && Number.isFinite(d.value) ? d.value : 0,
    suffix: typeof d.suffix === 'string' ? d.suffix : '',
    label:  typeof d.label === 'string' ? d.label : 'Metric',
    order:  typeof d.order === 'number' ? d.order : 0,
  };
}

function mapImam(id: string, d: DocumentData): Imam {
  return {
    id,
    name:             typeof d.name === 'string' && d.name.trim() ? d.name : 'Imam',
    title:            typeof d.title === 'string' ? d.title : '',
    imageUrl:         safeHref(typeof d.imageUrl === 'string' ? d.imageUrl : '', '/nga.webp'),
    imageStoragePath: typeof d.imageStoragePath === 'string' ? d.imageStoragePath : undefined,
    description:      typeof d.description === 'string' ? d.description : '',
    highlights:       Array.isArray(d.highlights) ? d.highlights.filter((x): x is string => typeof x === 'string') : [],
    order:            typeof d.order === 'number' ? d.order : 0,
    published:        Boolean(d.published),
  };
}

function mapProgram(id: string, d: DocumentData): Program {
  return {
    id,
    icon:        typeof d.icon === 'string' && d.icon.trim() ? d.icon : 'fas fa-mosque',
    title:       typeof d.title === 'string' && d.title.trim() ? d.title : 'Program',
    description: typeof d.description === 'string' ? d.description : '',
    ages:        typeof d.ages === 'string' ? d.ages : '',
    order:       typeof d.order === 'number' ? d.order : 0,
    published:   Boolean(d.published),
  };
}

function mapFaqItem(id: string, d: DocumentData): FaqItem {
  return {
    id,
    category:  typeof d.category === 'string' && d.category.trim() ? d.category : 'General',
    question:  typeof d.question === 'string' && d.question.trim() ? d.question : 'Question',
    answer:    typeof d.answer === 'string' ? d.answer : '',
    order:     typeof d.order === 'number' ? d.order : 0,
    published: Boolean(d.published),
  };
}

function mapSiteSettings(d: DocumentData): SiteSettings {
  return {
    heroTitle:               typeof d.heroTitle === 'string' && d.heroTitle.trim() ? d.heroTitle : FALLBACK_SITE_SETTINGS.heroTitle,
    heroSubtitle:            typeof d.heroSubtitle === 'string' && d.heroSubtitle.trim() ? d.heroSubtitle : FALLBACK_SITE_SETTINGS.heroSubtitle,
    khutbahTime:             typeof d.khutbahTime === 'string' && d.khutbahTime.trim() ? d.khutbahTime : FALLBACK_SITE_SETTINGS.khutbahTime,
    donationUrl:             safeDonationUrl(typeof d.donationUrl === 'string' ? d.donationUrl : undefined),
    phoneNumber:             typeof d.phoneNumber === 'string' && d.phoneNumber.trim() ? d.phoneNumber : FALLBACK_SITE_SETTINGS.phoneNumber,
    address:                 typeof d.address === 'string' && d.address.trim() ? d.address : FALLBACK_SITE_SETTINGS.address,
    heroImageUrl:            safeHref(typeof d.heroImageUrl === 'string' ? d.heroImageUrl : '', FALLBACK_SITE_SETTINGS.heroImageUrl),
    heroRamadanImageUrl:     safeHref(typeof d.heroRamadanImageUrl === 'string' ? d.heroRamadanImageUrl : '', FALLBACK_SITE_SETTINGS.heroRamadanImageUrl),
    heroEidImageUrl:         safeHref(typeof d.heroEidImageUrl === 'string' ? d.heroEidImageUrl : '', FALLBACK_SITE_SETTINGS.heroEidImageUrl),
    educationImageUrl:       safeHref(typeof d.educationImageUrl === 'string' ? d.educationImageUrl : '', FALLBACK_SITE_SETTINGS.educationImageUrl),
    plansImageUrl:           safeHref(typeof d.plansImageUrl === 'string' ? d.plansImageUrl : '', FALLBACK_SITE_SETTINGS.plansImageUrl),
    sideImageUrl:            safeHref(typeof d.sideImageUrl === 'string' ? d.sideImageUrl : '', FALLBACK_SITE_SETTINGS.sideImageUrl),
    insideImageUrl:          safeHref(typeof d.insideImageUrl === 'string' ? d.insideImageUrl : '', FALLBACK_SITE_SETTINGS.insideImageUrl),
    outsideCleaningImageUrl: safeHref(typeof d.outsideCleaningImageUrl === 'string' ? d.outsideCleaningImageUrl : '', FALLBACK_SITE_SETTINGS.outsideCleaningImageUrl),
    class1ImageUrl:          safeHref(typeof d.class1ImageUrl === 'string' ? d.class1ImageUrl : '', FALLBACK_SITE_SETTINGS.class1ImageUrl),
    class2ImageUrl:          safeHref(typeof d.class2ImageUrl === 'string' ? d.class2ImageUrl : '', FALLBACK_SITE_SETTINGS.class2ImageUrl),
    appScreenshotImageUrl:   safeHref(typeof d.appScreenshotImageUrl === 'string' ? d.appScreenshotImageUrl : '', FALLBACK_SITE_SETTINGS.appScreenshotImageUrl),
    home:                    mergeHomeContent(d.home),
    communityPage:           mergeCommunityPage(d.communityPage),
    educationPage:           mergeEducationPage(d.educationPage),
    aboutPage:               mergeAboutPage(d.aboutPage),
    imamsPage:               mergeImamsPage(d.imamsPage),
    communityAidPage:        mergeCommunityAidPage(d.communityAidPage),
    readings:                mergeReadings(d.readings),
  };
}

function asPageRecord(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return value as Record<string, unknown>;
}

const SITE_TEXT_LIMITS = {
  heroTitle: 140,
  heroSubtitle: 300,
  khutbahTime: 40,
  phoneNumber: 40,
  address: 200,
} as const;

const SITE_IMAGE_KEYS = [
  'heroImageUrl',
  'heroRamadanImageUrl',
  'heroEidImageUrl',
  'educationImageUrl',
  'plansImageUrl',
  'sideImageUrl',
  'insideImageUrl',
  'outsideCleaningImageUrl',
  'class1ImageUrl',
  'class2ImageUrl',
  'appScreenshotImageUrl',
] as const satisfies ReadonlyArray<keyof SiteSettings>;

/**
 * Merges a partial site-settings payload onto the saved document.
 * Keys that are omitted stay as they are, so editing one homepage section cannot wipe the others.
 */
export function mergeSiteSettings(
  prev: DocumentData | undefined,
  raw: Record<string, unknown>,
): SiteSettings {
  const base = mapSiteSettings(prev ?? {});
  const next: SiteSettings = { ...base };

  (Object.keys(SITE_TEXT_LIMITS) as Array<keyof typeof SITE_TEXT_LIMITS>).forEach(key => {
    if (!(key in raw) || typeof raw[key] !== 'string') return;
    const value = raw[key].trim().slice(0, SITE_TEXT_LIMITS[key]);
    next[key] = value || base[key];
  });

  if ('donationUrl' in raw && typeof raw.donationUrl === 'string') {
    next.donationUrl = safeDonationUrl(raw.donationUrl.trim());
  }

  SITE_IMAGE_KEYS.forEach(key => {
    if (!(key in raw) || typeof raw[key] !== 'string') return;
    next[key] = safeHref(raw[key].trim(), base[key] || FALLBACK_SITE_SETTINGS[key]);
  });

  if ('home' in raw) {
    const incoming =
      raw.home && typeof raw.home === 'object' && !Array.isArray(raw.home)
        ? (raw.home as Record<string, unknown>)
        : {};
    next.home = mergeHomeContent({ ...base.home, ...incoming });
  }

  if ('communityPage' in raw) {
    const incoming =
      raw.communityPage && typeof raw.communityPage === 'object' && !Array.isArray(raw.communityPage)
        ? (raw.communityPage as Record<string, unknown>)
        : {};
    next.communityPage = mergeCommunityPage({ ...base.communityPage, ...incoming });
  }

  if ('educationPage' in raw) {
    next.educationPage = mergeEducationPage({ ...base.educationPage, ...asPageRecord(raw.educationPage) });
  }
  if ('aboutPage' in raw) {
    next.aboutPage = mergeAboutPage({ ...base.aboutPage, ...asPageRecord(raw.aboutPage) });
  }
  if ('imamsPage' in raw) {
    next.imamsPage = mergeImamsPage({ ...base.imamsPage, ...asPageRecord(raw.imamsPage) });
  }
  if ('communityAidPage' in raw) {
    next.communityAidPage = mergeCommunityAidPage({ ...base.communityAidPage, ...asPageRecord(raw.communityAidPage) });
  }

  if ('readings' in raw) {
    next.readings = mergeReadings(raw.readings);
  }

  return next;
}

// ─── Generic Firestore collection reader (avoids composite index pitfalls) ────

async function readOrderedCollection<T extends { order: number }>(
  collectionName: string,
  mapper: (id: string, data: DocumentData) => T,
  fallback: T[],
  publishedOnly: boolean
): Promise<T[]> {
  if (!isFirebaseAdminConfigured()) return fallback;

  try {
    const snap = await getAdminDb().collection(collectionName).orderBy('order').get();
    if (snap.empty) return fallback;

    const mapped = snap.docs.map(doc => mapper(doc.id, doc.data()));
    if (!publishedOnly) return mapped;

    const published = mapped.filter(item => (item as { published?: boolean }).published !== false);
    return published.length > 0 ? published : [];
  } catch {
    return fallback;
  }
}

// ─── Public cached fetchers (60s ISR + tag 'cms') ───────────────────────────

export const getAnnouncements = unstable_cache(
  async (): Promise<Announcement[]> =>
    (await readOrderedCollection('announcements', mapAnnouncement, FALLBACK_ANNOUNCEMENTS, true))
      .filter(item => !isReadingAnnouncement(item)),
  ['cms-announcements'],
  { revalidate: 60, tags: ['cms'] }
);

export const getStats = unstable_cache(
  async (): Promise<Stat[]> =>
    readOrderedCollection('stats', mapStat, FALLBACK_STATS, false),
  ['cms-stats'],
  { revalidate: 60, tags: ['cms'] }
);

export const getImams = unstable_cache(
  async (): Promise<Imam[]> =>
    readOrderedCollection('imams', mapImam, FALLBACK_IMAMS, true),
  ['cms-imams'],
  { revalidate: 60, tags: ['cms'] }
);

export const getPrograms = unstable_cache(
  async (): Promise<Program[]> =>
    readOrderedCollection('programs', mapProgram, FALLBACK_PROGRAMS, true),
  ['cms-programs'],
  { revalidate: 60, tags: ['cms'] }
);

/**
 * Saved FAQ edits, added questions, and removed built-in questions.
 * Unpublished docs stay in the list so a removed built-in question stays removed.
 * An empty collection means the page shows its built-in catalog unchanged.
 */
export const getFaqCatalogItems = unstable_cache(
  async (): Promise<FaqItem[]> => {
    if (!isFirebaseAdminConfigured()) return [];
    try {
      const snap = await getAdminDb().collection('faqItems').orderBy('order').get();
      if (snap.empty) return [];
      return snap.docs.map(doc => mapFaqItem(doc.id, doc.data()));
    } catch {
      return [];
    }
  },
  ['cms-faq-catalog'],
  { revalidate: 60, tags: ['cms'] }
);

export const getFaqItems = unstable_cache(
  async (): Promise<FaqItem[]> =>
    readOrderedCollection('faqItems', mapFaqItem, FALLBACK_FAQ, true),
  ['cms-faq-list'],
  { revalidate: 60, tags: ['cms'] }
);

export const getSiteSettings = unstable_cache(
  async (): Promise<SiteSettings> => {
    if (!isFirebaseAdminConfigured()) return FALLBACK_SITE_SETTINGS;
    try {
      const doc = await getAdminDb().collection('siteSettings').doc('main').get();
      if (!doc.exists) return FALLBACK_SITE_SETTINGS;
      return mapSiteSettings(doc.data()!);
    } catch {
      return FALLBACK_SITE_SETTINGS;
    }
  },
  ['cms-site-settings'],
  { revalidate: 60, tags: ['cms'] }
);

// ─── Uncached Admin fetchers (include drafts, always fresh) ──────────────────

export async function getAdminAnnouncements(): Promise<Announcement[]> {
  const items = await readOrderedCollection('announcements', mapAnnouncement, FALLBACK_ANNOUNCEMENTS, false);
  return items.filter(item => !isReadingAnnouncement(item));
}

export async function getAdminImams(): Promise<Imam[]> {
  return readOrderedCollection('imams', mapImam, FALLBACK_IMAMS, false);
}

export async function getAdminPrograms(): Promise<Program[]> {
  return readOrderedCollection('programs', mapProgram, FALLBACK_PROGRAMS, false);
}

export async function getAdminFaqItems(): Promise<FaqItem[]> {
  return readOrderedCollection('faqItems', mapFaqItem, FALLBACK_FAQ, false);
}

export async function getAdminStats(): Promise<Stat[]> {
  return readOrderedCollection('stats', mapStat, FALLBACK_STATS, false);
}

export async function getAdminSiteSettings(): Promise<SiteSettings> {
  if (!isFirebaseAdminConfigured()) return FALLBACK_SITE_SETTINGS;
  try {
    const doc = await getAdminDb().collection('siteSettings').doc('main').get();
    if (!doc.exists) return FALLBACK_SITE_SETTINGS;
    return mapSiteSettings(doc.data()!);
  } catch {
    return FALLBACK_SITE_SETTINGS;
  }
}
