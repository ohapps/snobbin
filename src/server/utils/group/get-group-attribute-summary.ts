import { db } from "@/server/db";
import {
  rankingItemAttributesTable,
  rankingItemsTable,
} from "@/server/db/schema";
import { SnobGroup, SnobGroupAttributeSummary } from "@/types/snobGroup";
import { eq, count, sql } from "drizzle-orm";

export const getGroupAttributeSummary = async (
  group: SnobGroup,
): Promise<SnobGroupAttributeSummary[]> => {
  // Only items that met the group's rankings-required bar count toward the
  // rating stats, matching what the item list shows as "ranked".
  const rankedAverage = sql<
    string | null
  >`avg(case when ${rankingItemsTable.ranked} then ${rankingItemsTable.averageRanking} end)`;
  const rankedCount = sql<number>`count(case when ${rankingItemsTable.ranked} and ${rankingItemsTable.averageRanking} is not null then 1 end)`;

  const rows = await db
    .select({
      attributeId: rankingItemAttributesTable.attributeId,
      attributeValue: rankingItemAttributesTable.attributeValue,
      count: count(rankingItemAttributesTable.id).as("count"),
      rankedCount: rankedCount.mapWith(Number).as("ranked_count"),
      averageRanking: rankedAverage.as("average_ranking"),
    })
    .from(rankingItemsTable)
    .innerJoin(
      rankingItemAttributesTable,
      eq(rankingItemsTable.id, rankingItemAttributesTable.itemId),
    )
    .where(eq(rankingItemsTable.groupId, group.id ?? ""))
    .groupBy(
      rankingItemAttributesTable.attributeId,
      rankingItemAttributesTable.attributeValue,
    )
    .orderBy(
      rankingItemAttributesTable.attributeId,
      rankingItemAttributesTable.attributeValue,
    );

  return rows.map((row) => ({
    ...row,
    averageRanking:
      row.averageRanking === null ? null : parseFloat(row.averageRanking),
  }));
};
