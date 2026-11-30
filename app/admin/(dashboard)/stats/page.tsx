import { getAdminStats } from '@/lib/cms';
import { StatsEditor } from './StatsEditor';

export const dynamic = 'force-dynamic';

export default async function StatsAdminPage() {
  const items = await getAdminStats();
  return <StatsEditor initialItems={items} />;
}
