import type { Metadata } from 'next';
import { ReadingArticle } from '@/components/ReadingArticle';
import { getSiteSettings } from '@/lib/cms';
import { readingById } from '@/lib/readings';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Join Us for Salah',
  description: 'Salah is the pillar of the deen. Come pray with the community at Al Rahma Islamic Center — five times a day.',
};

export default async function JoinUsForSalahPage() {
  const settings = await getSiteSettings();
  return <ReadingArticle reading={readingById(settings.readings, 'join-us-for-salah')} cmsPreview />;
}
