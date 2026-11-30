import { getAdminFaqItems } from '@/lib/cms';
import { FaqEditor } from './FaqEditor';

export const dynamic = 'force-dynamic';

export default async function FaqAdminPage() {
  const items = await getAdminFaqItems();
  return <FaqEditor initialItems={items} />;
}
