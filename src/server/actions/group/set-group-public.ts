"use server";

import { db } from "@/server/db";
import { snobGroupSharesTable } from "@/server/db/schema";
import { logAndReturnError } from "@/server/utils/log-and-return-error";
import { generateShareToken } from "@/server/utils/share/generate-share-token";
import { getGroupShare } from "@/server/utils/share/get-group-share";
import { requireGroupAdmin } from "@/server/utils/share/require-group-admin";
import type { GroupShareResponse } from "@/types/share";
import { eq } from "drizzle-orm";

/**
 * Turns link access on or off. Turning it off also unpublishes the group, and
 * turning it on again creates a new link.
 */
export const setGroupPublic = async (
  groupId: string,
  isPublic: boolean,
): Promise<GroupShareResponse> => {
  try {
    const snob = await requireGroupAdmin(groupId);

    if (!isPublic) {
      await db
        .delete(snobGroupSharesTable)
        .where(eq(snobGroupSharesTable.groupId, groupId));
      return { success: true, share: null };
    }

    // Already public: keep the link that people may have been sent.
    await db
      .insert(snobGroupSharesTable)
      .values({ groupId, token: generateShareToken(), createdBy: snob.id })
      .onConflictDoNothing({ target: snobGroupSharesTable.groupId });

    return { success: true, share: await getGroupShare(groupId) };
  } catch (error) {
    return logAndReturnError("failed to change public access", error);
  }
};
