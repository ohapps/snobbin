import { PaginatedResults } from "@/types/rankings";
import { getRankings } from "./get-rankings";
import { getRankingAttributes } from "./get-ranking-attributes";
import { queryItems } from "./query-items";

export const getItems = async (
  groupId: string,
  page: number,
  keyword?: string,
  sortBy?: string,
  status?: string,
  attributeFilters?: Record<string, string>,
): Promise<PaginatedResults> => {
  const { items, total, pageSize } = await queryItems(groupId, {
    page,
    keyword,
    sortBy,
    status,
    attributeFilters,
  });

  return {
    items: await Promise.all(
      items.map(async (item) => ({
        id: item.id,
        groupId: item.groupId,
        description: item.description,
        ranked: item.ranked,
        averageRanking: item.averageRanking
          ? parseFloat(item.averageRanking)
          : null,
        imageId: item.imageId,
        imageUrl: item.imageUrl,
        rankings: await getRankings(item.id),
        attributes: await getRankingAttributes(item.id),
        createdDate: item.createdDate,
        createdBy: item.createdBy,
      })),
    ),
    total,
    pageSize,
  };
};
