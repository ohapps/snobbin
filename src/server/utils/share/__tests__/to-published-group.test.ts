import { describe, expect, it } from "vitest";
import { toPublishedGroup } from "../to-published-group";

const group = {
  id: "g1",
  name: "Pizza",
  description: "Best pizza",
  pictureUrl: null,
  token: "AbCdEfGhIjKlMnOpQrStUv",
  createdBy: "auth0|secret",
};

describe("toPublishedGroup", () => {
  it("sends members to the group page", () => {
    expect(toPublishedGroup(group, true)).toEqual({
      name: "Pizza",
      description: "Best pizza",
      pictureUrl: null,
      href: "/groups/g1",
      isMember: true,
    });
  });

  it("sends everyone else to the public page, with no other fields", () => {
    expect(toPublishedGroup(group, false)).toEqual({
      name: "Pizza",
      description: "Best pizza",
      pictureUrl: null,
      href: "/p/AbCdEfGhIjKlMnOpQrStUv",
      isMember: false,
    });
  });
});
