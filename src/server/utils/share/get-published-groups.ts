import { db } from "@/server/db";
import {
  snobGroupMembersTable,
  snobGroupSharesTable,
  snobGroupsTable,
} from "@/server/db/schema";
import { getCurrentUser } from "@/server/utils/user/get-current-user";
import type { PublishedGroup } from "@/types/share";
import { SnobGroupRole } from "@/types/snobGroup";
import { and, desc, eq, isNotNull, ne } from "drizzle-orm";
import { toPublishedGroup } from "./to-published-group";

const MAX_GROUPS = 20;

/** The most recently published groups, for any signed-in user. */
export const getPublishedGroups = async (): Promise<PublishedGroup[]> => {
  const snob = await getCurrentUser();

  const [groups, memberships] = await Promise.all([
    db
      .select({
        id: snobGroupsTable.id,
        name: snobGroupsTable.name,
        description: snobGroupsTable.description,
        pictureUrl: snobGroupsTable.pictureUrl,
        token: snobGroupSharesTable.token,
      })
      .from(snobGroupSharesTable)
      .innerJoin(
        snobGroupsTable,
        eq(snobGroupSharesTable.groupId, snobGroupsTable.id),
      )
      .where(
        and(
          isNotNull(snobGroupSharesTable.publishedAt),
          eq(snobGroupsTable.deleted, false),
        ),
      )
      .orderBy(desc(snobGroupSharesTable.publishedAt), snobGroupsTable.id)
      .limit(MAX_GROUPS),
    db
      .select({ groupId: snobGroupMembersTable.groupId })
      .from(snobGroupMembersTable)
      .where(
        and(
          eq(snobGroupMembersTable.snobId, snob.id),
          // Disabled members can't open the group page any more.
          ne(snobGroupMembersTable.role, SnobGroupRole.DISABLED),
        ),
      ),
  ]);

  const memberOf = new Set(memberships.map(({ groupId }) => groupId));
  return groups.map((group) => toPublishedGroup(group, memberOf.has(group.id)));
};
