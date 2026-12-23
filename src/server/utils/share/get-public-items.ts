import { db } from "@/server/db";
import { rankingItemAttributesTable } from "@/server/db/schema";
import { ItemQuery, queryItems } from "@/server/utils/items/query-items";
import type { PaginatedResults } from "@/types/rankings";
import { inArray } from "drizzle-orm";
import { toPublicItem } from "./to-public-group";

/**
 * A page of items for a public group: overall ratings only. Individual
 * rankings are never queried here, so they can't reach the browser.
 */
export const getPublicItems = async (
  groupId: string,
  query: Omit<ItemQuery, "ignorePendingAverages">,
): Promise<PaginatedResults> => {
  const { items, total, pageSize } = await queryItems(groupId, {
    ...query,
    ignorePendingAverages: true,
  });

  const attributes = items.length
    ? await db
        .select()
        .from(rankingItemAttributesTable)
        .where(
          inArray(
            rankingItemAttributesTable.itemId,
            items.map((item) => item.id),
          ),
        )
    : [];

  return {
    items: items.map((item) =>
      toPublicItem(
        item,
        attributes.filter((attribute) => attribute.itemId === item.id),
      ),
    ),
    total,
    pageSize,
  };
};
