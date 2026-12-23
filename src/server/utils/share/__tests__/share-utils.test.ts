import { describe, expect, it, vi } from "vitest";

vi.mock("@/server/db", () => ({ db: {} }));

import { generateShareToken, isShareToken } from "../generate-share-token";
import { parsePublicSearchParams } from "../parse-public-search-params";
import { toPublicGroup, toPublicItem } from "../to-public-group";

const attributeId = "11111111-1111-4111-8111-111111111111";

describe("share tokens", () => {
  it("generates unique tokens in the accepted format", () => {
    const tokens = Array.from({ length: 50 }, generateShareToken);
    expect(tokens.every(isShareToken)).toBe(true);
    expect(new Set(tokens).size).toBe(50);
  });

  it("rejects anything else", () => {
    expect(isShareToken("")).toBe(false);
    expect(isShareToken("short")).toBe(false);
    expect(isShareToken(`${"a".repeat(21)}'`)).toBe(false);
    expect(isShareToken("a".repeat(23))).toBe(false);
  });
});

describe("public data", () => {
  // Extra fields stand in for anything added to the tables later.
  const group = {
    id: "g1",
    name: "Pizza",
    description: "Best pizza",
    minRanking: "1",
    maxRanking: "5",
    increments: "0.5",
    rankIcon: "star",
    rankingsRequired: "2",
    deleted: false,
    pictureUrl: null,
    ownerEmail: "secret@example.com",
  };
  const item = {
    id: "i1",
    groupId: "g1",
    description: "Margherita",
    ranked: true,
    averageRanking: "4.5",
    imageId: null,
    imageUrl: null,
    createdDate: new Date(0),
    createdBy: "auth0|secret",
    rankings: [{ notes: "secret" }],
  };

  it("sends only the listed group fields", () => {
    const result = toPublicGroup(group, [{ id: attributeId, name: "Style" }]);
    expect(Object.keys(result).sort()).toEqual([
      "attributes",
      "description",
      "id",
      "increments",
      "invites",
      "maxRanking",
      "members",
      "minRanking",
      "name",
      "pictureUrl",
      "rankIcon",
      "rankingsRequired",
    ]);
    expect(result.members).toEqual([]);
    expect(result.invites).toEqual([]);
    expect(JSON.stringify(result)).not.toContain("secret");
  });

  it("sends only the listed item fields", () => {
    const result = toPublicItem(item, []);
    expect(Object.keys(result).sort()).toEqual([
      "attributes",
      "averageRanking",
      "createdDate",
      "description",
      "groupId",
      "id",
      "imageId",
      "imageUrl",
      "ranked",
      "rankings",
    ]);
    expect(result.averageRanking).toBe(4.5);
    expect(result.rankings).toEqual([]);
    expect(JSON.stringify(result)).not.toContain("secret");
  });

  it("withholds the average until enough people have rated", () => {
    expect(
      toPublicItem({ ...item, ranked: false }, []).averageRanking,
    ).toBeNull();
  });
});

describe("parsePublicSearchParams", () => {
  const parse = (params: Record<string, string | string[] | undefined>) =>
    parsePublicSearchParams(params, [attributeId]);

  it("keeps valid values", () => {
    const result = parse({
      page: "3",
      keyword: "thin ",
      sortBy: "RANKING",
      status: "ranked",
      [`attr_${attributeId}`]: "NY",
    });
    expect(result.page).toBe(3);
    expect(result.attributeFilters).toEqual({ [attributeId]: "NY" });
    expect(result.searchParams).toEqual({
      page: "3",
      keyword: "thin ",
      sortBy: "RANKING",
      status: "ranked",
      [`attr_${attributeId}`]: "NY",
    });
  });

  it.each(["-1", "0", "abc", "1.5", "", "99999999999999999999"])(
    "falls back to page 1 for %j",
    (page) => expect(parse({ page }).page).toBe(1),
  );

  it("drops unknown sorts, statuses and attribute ids", () => {
    const result = parse({
      sortBy: "DROP",
      status: "x",
      "attr_not-a-uuid": "a",
    });
    expect(result.searchParams.sortBy).toBeUndefined();
    expect(result.searchParams.status).toBeUndefined();
    expect(result.attributeFilters).toEqual({});
  });

  it("takes the first of repeated params, caps length and strips NULs", () => {
    expect(parse({ keyword: ["a\0b", "c"] }).searchParams.keyword).toBe("ab");
    expect(
      parse({ keyword: "x".repeat(500) }).searchParams.keyword,
    ).toHaveLength(100);
  });
});
