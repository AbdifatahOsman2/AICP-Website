import { getAdminAnnouncements } from '@/lib/cms';
import { AnnouncementsEditor } from './announcements/AnnouncementsEditor';

export const dynamic = 'force-dynamic';

export default async function AdminDashboard() {
  const items = await getAdminAnnouncements();
  return (
    <AnnouncementsEditor
      initialItems={items}
      title="Announcements"
      subtitle="Create, edit, and remove announcements. Published items appear on the community page and can be featured on the home page. The three homepage readings are edited from the visual editor."
    />
  );
}
