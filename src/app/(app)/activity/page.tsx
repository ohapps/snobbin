import ActivityPageClient from "@/components/Activity/ActivityPageClient";
import { getPendingInvites } from "@/server/utils/group/get-pending-invites";
import { getRecentItems } from "@/server/utils/items/get-recent-items";
import { getPublishedGroups } from "@/server/utils/share/get-published-groups";
import { OFFLINE_ENABLED } from "@/config/offline";
import type { RecentRankingItem } from "@/types/rankings";
import type { PublishedGroup } from "@/types/share";
import type { SnobGroupInvite } from "@/types/snobGroup";
import { redirectIfNoSession } from "@/server/utils/user/get-current-user";

const Page = async () => {
  let serverData: {
    invites: SnobGroupInvite[];
    recentItems: RecentRankingItem[];
    publishedGroups: PublishedGroup[];
  } | null = null;

  try {
    const [invites, recentItems, publishedGroups] = await Promise.all([
      getPendingInvites(),
      getRecentItems(),
      getPublishedGroups(),
    ]);
    serverData = { invites, recentItems, publishedGroups };
  } catch (error) {
    // An expired session means log in again, not the offline fallback.
    redirectIfNoSession(error);
    // Offline: render from the local mirror instead of erroring.
    if (!OFFLINE_ENABLED) throw error;
  }

  return <ActivityPageClient serverData={serverData} />;
};

export default Page;
