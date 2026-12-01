import type { Metadata } from 'next';
import {
    Header,
    HeroSection,
    QuoteSection,
    StatsSection,
    MadrasahSection,
    StorySection,
    UpdatesSection,
    ConnectSection,
    NewsletterSection,
    Footer,
    StructuredData,
    CmsPreviewOverlay,
} from '@/components';
import { getAnnouncements, getSiteSettings, getStats } from '@/lib/cms';

export const revalidate = 60;

export const metadata: Metadata = {
    description:
        "Al Rahma Islamic Center of Phoenix (AICP) — Your local masjid offering daily prayers, Jumu'ah, Islamic education, Arabic classes, Quran studies, and community programs. Located at 2916 E McDowell Rd, Phoenix, AZ 85008.",
    keywords:
        'islamic center phoenix, masjid phoenix az, mosque near me phoenix, prayer times phoenix, jummah prayer phoenix, islamic school phoenix, arabic classes phoenix, al rahma phoenix, muslim community phoenix',
    alternates: { canonical: 'https://masjidal-rahma.com/' },
};

export default async function HomePage() {
    const [settings, announcements, stats] = await Promise.all([
        getSiteSettings(),
        getAnnouncements(),
        getStats(),
    ]);

    const featuredAnnouncement =
        settings.home.heroFeatureMode === 'existing' || settings.home.heroFeatureMode === 'create'
            ? announcements.find(item => item.id === settings.home.heroAnnouncementId) ?? null
            : null;

    return (
        <div className="app" style={{ position: 'relative' }}>
            <StructuredData breadcrumbs={[{ name: 'Home', url: '/' }]} />
            <Header donationUrl={settings.donationUrl} home={settings.home} cmsPreview />
            <HeroSection
                heroTitle={settings.heroTitle}
                heroSubtitle={settings.heroSubtitle}
                khutbahTime={settings.khutbahTime}
                heroImageUrl={settings.heroImageUrl}
                heroRamadanImageUrl={settings.heroRamadanImageUrl}
                heroEidImageUrl={settings.heroEidImageUrl}
                phoneNumber={settings.phoneNumber}
                address={settings.address}
                home={settings.home}
                featured={featuredAnnouncement}
                cmsPreview
            />
            <QuoteSection home={settings.home} cmsPreview />
            <StatsSection stats={stats} cmsPreview />
            <MadrasahSection imageUrl={settings.educationImageUrl} home={settings.home} cmsPreview />
            <StorySection
                plansImageUrl={settings.plansImageUrl}
                sideImageUrl={settings.sideImageUrl}
                home={settings.home}
                cmsPreview
            />
            <UpdatesSection readings={settings.readings} home={settings.home} cmsPreview />
            <ConnectSection
                phoneNumber={settings.phoneNumber}
                address={settings.address}
                home={settings.home}
                cmsPreview
            />
            <NewsletterSection home={settings.home} cmsPreview />
            <Footer
                address={settings.address}
                phoneNumber={settings.phoneNumber}
                home={settings.home}
                cmsPreview
            />
            <CmsPreviewOverlay />
        </div>
    );
}
