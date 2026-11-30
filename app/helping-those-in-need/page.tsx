import type { Metadata } from 'next';
import { ReadingArticle } from '@/components/ReadingArticle';
import { getSiteSettings } from '@/lib/cms';
import { readingById } from '@/lib/readings';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Helping Those in Need',
  description: 'Islam calls us to give — of our time, wealth, and knowledge. A reflection from Al Rahma Islamic Center.',
};

export default async function HelpingThoseInNeedPage() {
  const settings = await getSiteSettings();
  return <ReadingArticle reading={readingById(settings.readings, 'helping-those-in-need')} cmsPreview />;
}
