import { AppRoutes } from "@/config/appRoutes";
import type { PublishedGroup } from "@/types/share";
import { publicGroupPath } from "@/utils/public-group-path";

/** Listed field by field, for the same reason as `to-public-group.ts`. */
export const toPublishedGroup = (
  group: {
    id: string;
    name: string;
    description: string;
    pictureUrl: string | null;
    token: string;
  },
  isMember: boolean,
): PublishedGroup => ({
  name: group.name,
  description: group.description,
  pictureUrl: group.pictureUrl,
  href: isMember
    ? `${AppRoutes.GROUPS}/${group.id}`
    : publicGroupPath(group.token),
  isMember,
});
