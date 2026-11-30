import { redirect } from 'next/navigation';
import { getSiteSettings, safeDonationUrl } from '@/lib/cms';

// Always read fresh redirect settings on demand while preserving the isolated external donation flow.
export const dynamic = 'force-dynamic';

export default async function Page() {
    const settings = await getSiteSettings();
    redirect(safeDonationUrl(settings.donationUrl));
}
