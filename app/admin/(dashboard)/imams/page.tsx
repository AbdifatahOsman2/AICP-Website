import { getAdminImams } from '@/lib/cms';
import { ImamsEditor } from './ImamsEditor';

export const dynamic = 'force-dynamic';

export default async function ImamsAdminPage() {
  const items = await getAdminImams();
  return <ImamsEditor initialItems={items} />;
}
