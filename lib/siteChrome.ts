// Fixed routes for header and footer links. Labels and a few external URLs
// live in HomeContent so editors can change the words without breaking navigation.

export interface ChromeLink {
  href: string;
  isRoute: boolean;
  external?: boolean;
  /** HomeContent key that overrides href when set. */
  urlKey?: 'umrahUrl' | 'youtubeUrl';
}

export const HEADER_NAV: ChromeLink[] = [
  { href: '/about', isRoute: true },
  { href: '/prayer-times', isRoute: true },
  { href: '/education', isRoute: true },
  { href: '/community', isRoute: true },
  { href: '/#contact', isRoute: true },
];

export const FOOTER_COLUMNS: Array<{
  titleKey: 'footerDiscoverTitle' | 'footerCommunityTitle' | 'footerResourcesTitle';
  labelsKey: 'footerDiscoverLabels' | 'footerCommunityLabels' | 'footerResourcesLabels';
  links: ChromeLink[];
}> = [
  {
    titleKey: 'footerDiscoverTitle',
    labelsKey: 'footerDiscoverLabels',
    links: [
      { href: '/about', isRoute: true },
      { href: '/imams', isRoute: true },
      { href: '/islamic-calendar', isRoute: true },
      {
        href: 'https://docs.google.com/forms/d/e/1FAIpQLSdRfwkyqlCYwuPavmeUS35uBj3znP2MRIokkkRK_Xa3jIDM2w/viewform?pli=1',
        isRoute: false,
        external: true,
        urlKey: 'umrahUrl',
      },
    ],
  },
  {
    titleKey: 'footerCommunityTitle',
    labelsKey: 'footerCommunityLabels',
    links: [
      { href: '/prayer-times', isRoute: true },
      { href: '/community', isRoute: true },
      {
        href: 'https://www.youtube.com/channel/UCZhSVWVHK0vfxZOOKWA_-ZQ',
        isRoute: false,
        external: true,
        urlKey: 'youtubeUrl',
      },
      { href: '/#contact', isRoute: true },
    ],
  },
  {
    titleKey: 'footerResourcesTitle',
    labelsKey: 'footerResourcesLabels',
    links: [
      { href: '/prayer-times', isRoute: true },
      { href: '/education', isRoute: true },
      { href: '/community-aid', isRoute: true },
      { href: '/faq', isRoute: true },
    ],
  },
];

export const SOCIAL_LINKS: Array<{
  icon: string;
  label: string;
  urlKey: 'facebookUrl' | 'instagramUrl' | 'youtubeUrl';
}> = [
  { icon: 'facebook-f', label: 'Facebook', urlKey: 'facebookUrl' },
  { icon: 'instagram', label: 'Instagram', urlKey: 'instagramUrl' },
  { icon: 'youtube', label: 'YouTube', urlKey: 'youtubeUrl' },
];
