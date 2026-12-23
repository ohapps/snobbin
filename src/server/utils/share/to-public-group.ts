import type { SelectSnobGroup } from "@/server/db/schema";
import type { RankingItem, RankingItemAttribute } from "@/types/rankings";
import type { SnobGroup, SnobGroupAttribute } from "@/types/snobGroup";
import type { queryItems } from "@/server/utils/items/query-items";

/*
 * Everything a logged-out visitor receives is built here, field by field.
 * Never spread a database row or a member-facing model into these objects:
 * a column added later would become public without anyone deciding so.
 *
 * `members`, `invites` and `rankings` are always empty. They exist only so
 * the member components can be reused.
 */

export const toPublicGroup = (
  group: SelectSnobGroup,
  attributes: SnobGroupAttribute[],
): SnobGroup => ({
  id: group.id,
  name: group.name,
  description: group.description,
  pictureUrl: group.pictureUrl,
  minRanking: Number(group.minRanking),
  maxRanking: Number(group.maxRanking),
  increments: Number(group.increments),
  rankIcon: group.rankIcon,
  rankingsRequired: Number(group.rankingsRequired),
  attributes: attributes.map(({ id, name }) => ({ id, name })),
  members: [],
  invites: [],
});

type ItemRow = Awaited<ReturnType<typeof queryItems>>["items"][number];

export const toPublicItem = (
  item: ItemRow,
  attributes: RankingItemAttribute[],
): RankingItem => ({
  id: item.id,
  groupId: item.groupId,
  description: item.description,
  ranked: item.ranked,
  // Until enough people have rated it, members see "pending", not a score.
  averageRanking:
    item.ranked && item.averageRanking ? parseFloat(item.averageRanking) : null,
  imageId: item.imageId,
  imageUrl: item.imageUrl,
  createdDate: item.createdDate,
  attributes: attributes.map(({ id, attributeId, attributeValue }) => ({
    id,
    attributeId,
    attributeValue,
  })),
  rankings: [],
});
