import { getAdminSiteSettings } from '@/lib/cms';
import { SettingsEditor } from './SettingsEditor';

export const dynamic = 'force-dynamic';

export default async function SettingsAdminPage() {
  const settings = await getAdminSiteSettings();
  return <SettingsEditor initialSettings={settings} />;
}
