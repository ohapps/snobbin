import { db } from "@/server/db";
import { SelectSnobGroupShare, snobGroupSharesTable } from "@/server/db/schema";
import { GroupShare } from "@/types/share";
import { eq } from "drizzle-orm";

export const toGroupShare = (row: SelectSnobGroupShare): GroupShare => ({
  token: row.token,
  published: row.publishedAt !== null,
});

/**
 * A group's share state, or null when it is private. The token opens the
 * group to anyone, so callers must first check that the user is a member.
 */
export const getGroupShare = async (
  groupId: string,
): Promise<GroupShare | null> => {
  const [row] = await db
    .select()
    .from(snobGroupSharesTable)
    .where(eq(snobGroupSharesTable.groupId, groupId));
  return row ? toGroupShare(row) : null;
};
