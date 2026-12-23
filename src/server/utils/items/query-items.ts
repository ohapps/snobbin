import { db } from "@/server/db";
import { eq, and, ilike, SQL, sql, asc, desc, or, exists } from "drizzle-orm";
import {
  rankingItemAttributesTable,
  rankingItemsTable,
} from "@/server/db/schema";
import { RankingItemSoryBy } from "@/types/rankings";

export interface ItemQuery {
  page: number;
  keyword?: string;
  sortBy?: string;
  status?: string;
  attributeFilters?: Record<string, string>;
  /**
   * Sort items still short of the group's required rankings as unrated.
   * Without this their order would hint at an average that isn't shown.
   */
  ignorePendingAverages?: boolean;
}

const getSortBy = (sortBy?: string, ignorePendingAverages = false): SQL => {
  switch (sortBy) {
    case RankingItemSoryBy.DESCRIPTION:
      return asc(rankingItemsTable.description);
    case RankingItemSoryBy.RANKING:
      // Postgres sorts NULLs first in DESC order; unranked items belong at the
      // bottom of a leaderboard (matching the offline sort in dexie-repositories).
      return ignorePendingAverages
        ? sql`case when ${rankingItemsTable.ranked} then ${rankingItemsTable.averageRanking} end desc nulls last`
        : sql`${rankingItemsTable.averageRanking} desc nulls last`;
    default:
      return desc(rankingItemsTable.createdDate);
  }
};

/**
 * One page of a group's items: search, filters, sort and paging. Does not
 * check access or load rankings; callers do both.
 */
export const queryItems = async (
  groupId: string,
  {
    page,
    keyword,
    sortBy,
    status,
    attributeFilters,
    ignorePendingAverages,
  }: ItemQuery,
) => {
  const pageSize = 20;
  const filters: SQL[] = [eq(rankingItemsTable.groupId, groupId)];

  if (keyword) {
    const keywordFilter = or(
      ilike(rankingItemsTable.description, `%${keyword}%`),
      ilike(rankingItemAttributesTable.attributeValue, `%${keyword}%`),
    );
    if (keywordFilter) {
      filters.push(keywordFilter);
    }
  }

  if (status && status !== "all") {
    filters.push(eq(rankingItemsTable.ranked, status === "ranked"));
  }

  if (attributeFilters) {
    Object.entries(attributeFilters).forEach(
      ([attributeId, attributeValue]) => {
        if (attributeValue && attributeValue !== "all") {
          filters.push(
            exists(
              db
                .select()
                .from(rankingItemAttributesTable)
                .where(
                  and(
                    eq(rankingItemAttributesTable.itemId, rankingItemsTable.id),
                    eq(rankingItemAttributesTable.attributeId, attributeId),
                    eq(
                      rankingItemAttributesTable.attributeValue,
                      attributeValue,
                    ),
                  ),
                ),
            ),
          );
        }
      },
    );
  }

  const [{ count }] = await db
    .select({ count: sql<number>`count(distinct(ranking_items.id))` })
    .from(rankingItemsTable)
    .leftJoin(
      rankingItemAttributesTable,
      eq(rankingItemsTable.id, rankingItemAttributesTable.itemId),
    )
    .where(and(...filters));

  const offset = (page - 1) * pageSize;
  const items = await db
    .select({
      id: rankingItemsTable.id,
      groupId: rankingItemsTable.groupId,
      description: rankingItemsTable.description,
      ranked: rankingItemsTable.ranked,
      averageRanking: rankingItemsTable.averageRanking,
      imageId: rankingItemsTable.imageId,
      imageUrl: rankingItemsTable.imageUrl,
      createdDate: rankingItemsTable.createdDate,
      createdBy: rankingItemsTable.createdBy,
    })
    .from(rankingItemsTable)
    .leftJoin(
      rankingItemAttributesTable,
      eq(rankingItemsTable.id, rankingItemAttributesTable.itemId),
    )
    .where(and(...filters))
    .limit(pageSize)
    .orderBy(
      getSortBy(sortBy, ignorePendingAverages),
      asc(rankingItemsTable.id),
    )
    .groupBy(
      rankingItemsTable.id,
      rankingItemsTable.groupId,
      rankingItemsTable.description,
      rankingItemsTable.ranked,
      rankingItemsTable.averageRanking,
      rankingItemsTable.imageId,
      rankingItemsTable.imageUrl,
      rankingItemsTable.createdDate,
      rankingItemsTable.createdBy,
    )
    .offset(offset);

  return { items, total: count, pageSize };
};
