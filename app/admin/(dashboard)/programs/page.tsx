import { getAdminPrograms } from '@/lib/cms';
import { ProgramsEditor } from './ProgramsEditor';

export const dynamic = 'force-dynamic';

export default async function ProgramsAdminPage() {
  const items = await getAdminPrograms();
  return <ProgramsEditor initialItems={items} />;
}
