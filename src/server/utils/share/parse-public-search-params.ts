import { RankingItemSoryBy } from "@/types/rankings";
import type { SnobGroupSearchParams } from "@/types/snobGroup";

const MAX_KEYWORD_LENGTH = 100;
const MAX_ATTRIBUTE_VALUE_LENGTH = 500;
const MAX_PAGE = 100_000;

const STATUSES = ["all", "ranked", "pending"];
const SORTS: string[] = Object.values(RankingItemSoryBy);

/** First value of a possibly repeated param, without NULs (Postgres rejects them). */
const first = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value)?.replace(/\0/g, "");

/**
 * Cleans the query string of a public page. Anyone can put anything in it, so
 * values that would make the database error or work hard are dropped.
 */
export const parsePublicSearchParams = (
  params: Record<string, string | string[] | undefined>,
  attributeIds: string[],
): {
  /** Cleaned params, for the search, sort and filter controls. */
  searchParams: SnobGroupSearchParams;
  page: number;
  attributeFilters: Record<string, string>;
} => {
  const rawPage = first(params.page) ?? "";
  const page = /^\d{1,9}$/.test(rawPage)
    ? Math.min(Math.max(Number(rawPage), 1), MAX_PAGE)
    : 1;
  const sortBy = first(params.sortBy);
  const status = first(params.status);

  const searchParams: SnobGroupSearchParams = {
    page: String(page),
    keyword: first(params.keyword)?.slice(0, MAX_KEYWORD_LENGTH),
    sortBy: sortBy && SORTS.includes(sortBy) ? sortBy : undefined,
    status: status && STATUSES.includes(status) ? status : undefined,
  };

  const attributeFilters: Record<string, string> = {};
  attributeIds.forEach((id) => {
    const value = first(params[`attr_${id}`]);
    if (value && value.length <= MAX_ATTRIBUTE_VALUE_LENGTH) {
      attributeFilters[id] = value;
      searchParams[`attr_${id}`] = value;
    }
  });

  return { searchParams, page, attributeFilters };
};
