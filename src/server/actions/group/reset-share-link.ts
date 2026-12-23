"use server";

import { db } from "@/server/db";
import { snobGroupSharesTable } from "@/server/db/schema";
import { logAndReturnError } from "@/server/utils/log-and-return-error";
import { generateShareToken } from "@/server/utils/share/generate-share-token";
import { toGroupShare } from "@/server/utils/share/get-group-share";
import { requireGroupAdmin } from "@/server/utils/share/require-group-admin";
import type { GroupShareResponse } from "@/types/share";
import { eq } from "drizzle-orm";

/** Replaces a public group's link, so the old one stops working. */
export const resetShareLink = async (
  groupId: string,
): Promise<GroupShareResponse> => {
  try {
    await requireGroupAdmin(groupId);

    const [row] = await db
      .update(snobGroupSharesTable)
      .set({ token: generateShareToken(), updatedDate: new Date() })
      .where(eq(snobGroupSharesTable.groupId, groupId))
      .returning();
    if (!row) throw new Error("Group is not public");

    return { success: true, share: toGroupShare(row) };
  } catch (error) {
    return logAndReturnError("failed to reset link", error);
  }
};
