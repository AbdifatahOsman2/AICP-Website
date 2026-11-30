import type { Metadata } from 'next';
import { ReadingArticle } from '@/components/ReadingArticle';
import { getSiteSettings } from '@/lib/cms';
import { readingById } from '@/lib/readings';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'The Blessed Hour of the Night',
  description: 'Discover the profound blessings of the last third of the night — when Allah descends and answers every sincere dua.',
};

export default async function BlessedHourPage() {
  const settings = await getSiteSettings();
  return <ReadingArticle reading={readingById(settings.readings, 'blessed-hour')} cmsPreview />;
}
