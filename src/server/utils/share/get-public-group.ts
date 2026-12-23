import { db } from "@/server/db";
import { snobGroupSharesTable, snobGroupsTable } from "@/server/db/schema";
import { getGroupAttributes } from "@/server/utils/group/get-group-attributes";
import type { SnobGroup } from "@/types/snobGroup";
import { and, eq } from "drizzle-orm";
import { isShareToken } from "./generate-share-token";
import { toPublicGroup } from "./to-public-group";

/**
 * The group behind a public link, with only its public fields. Null when the
 * link is unknown, reset or turned off, or the group was deleted.
 */
export const getPublicGroup = async (
  token: string,
): Promise<SnobGroup | null> => {
  if (!isShareToken(token)) return null;

  const [row] = await db
    .select({ group: snobGroupsTable })
    .from(snobGroupSharesTable)
    .innerJoin(
      snobGroupsTable,
      eq(snobGroupSharesTable.groupId, snobGroupsTable.id),
    )
    .where(
      and(
        eq(snobGroupSharesTable.token, token),
        eq(snobGroupsTable.deleted, false),
      ),
    );
  if (!row) return null;

  return toPublicGroup(row.group, await getGroupAttributes(row.group));
};
