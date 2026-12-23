"use server";

import { db } from "@/server/db";
import { snobGroupSharesTable } from "@/server/db/schema";
import { logAndReturnError } from "@/server/utils/log-and-return-error";
import { generateShareToken } from "@/server/utils/share/generate-share-token";
import { getGroupShare } from "@/server/utils/share/get-group-share";
import { requireGroupAdmin } from "@/server/utils/share/require-group-admin";
import type { GroupShareResponse } from "@/types/share";
import { eq, sql } from "drizzle-orm";

/**
 * Lists a group on the Activity page, or removes it. Publishing a private
 * group also makes it public; unpublishing leaves its link working.
 */
export const setGroupPublished = async (
  groupId: string,
  isPublished: boolean,
): Promise<GroupShareResponse> => {
  try {
    const snob = await requireGroupAdmin(groupId);
    const now = new Date();

    if (isPublished) {
      await db
        .insert(snobGroupSharesTable)
        .values({
          groupId,
          token: generateShareToken(),
          publishedAt: now,
          createdBy: snob.id,
        })
        .onConflictDoUpdate({
          target: snobGroupSharesTable.groupId,
          // Publishing twice keeps the original date.
          set: {
            publishedAt: sql`coalesce(${snobGroupSharesTable.publishedAt}, excluded.published_at)`,
            updatedDate: now,
          },
        });
    } else {
      await db
        .update(snobGroupSharesTable)
        .set({ publishedAt: null, updatedDate: now })
        .where(eq(snobGroupSharesTable.groupId, groupId));
    }

    return { success: true, share: await getGroupShare(groupId) };
  } catch (error) {
    return logAndReturnError("failed to publish group", error);
  }
};
