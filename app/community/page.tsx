import type { Metadata } from 'next';
import CommunityPage from '@/page-components/CommunityPage';
import { getAnnouncements, getSiteSettings } from '@/lib/cms';

export const revalidate = 60;

export const metadata: Metadata = {
    title: 'AICP Announcements & Community Events',
    description:
        "Stay updated with AICP announcements, community events, Quran graduations, and gatherings at Al Rahma Islamic Center Phoenix.",
    keywords:
        'aicp announcements, islamic community events phoenix, masjid announcements phoenix az, muslim gatherings phoenix, community bbq mosque, quran graduation phoenix',
    alternates: { canonical: 'https://masjidal-rahma.com/community' },
};

export default async function Page() {
    const [announcements, settings] = await Promise.all([
        getAnnouncements(),
        getSiteSettings(),
    ]);
    return (
        <CommunityPage
            announcements={announcements}
            community={settings.communityPage}
            cmsPreview
        />
    );
}
