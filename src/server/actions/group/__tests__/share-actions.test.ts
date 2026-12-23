import { beforeEach, describe, expect, it, vi } from "vitest";
import { AccessDeniedError } from "@/types/errors";
import { SnobGroupRole } from "@/types/snobGroup";

const { db, getCurrentUser, getGroupForUser } = vi.hoisted(() => ({
  db: { select: vi.fn(), insert: vi.fn(), update: vi.fn(), delete: vi.fn() },
  getCurrentUser: vi.fn(),
  getGroupForUser: vi.fn(),
}));

vi.mock("@/server/db", () => ({ db }));
vi.mock("@/server/utils/user/get-current-user", () => ({ getCurrentUser }));
vi.mock("@/server/utils/group/get-group-for-user", () => ({ getGroupForUser }));

import { resetShareLink } from "../reset-share-link";
import { setGroupPublic } from "../set-group-public";
import { setGroupPublished } from "../set-group-published";

const actions: [string, () => Promise<{ success: boolean }>][] = [
  ["turn on", () => setGroupPublic("g1", true)],
  ["turn off", () => setGroupPublic("g1", false)],
  ["reset", () => resetShareLink("g1")],
  ["publish", () => setGroupPublished("g1", true)],
  ["unpublish", () => setGroupPublished("g1", false)],
];

const expectNoWrites = () => {
  expect(db.insert).not.toHaveBeenCalled();
  expect(db.update).not.toHaveBeenCalled();
  expect(db.delete).not.toHaveBeenCalled();
};

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  getCurrentUser.mockResolvedValue({ id: "u1" });
});

describe("sharing actions", () => {
  // Members, disabled members and outsiders all fail getGroupForUser when only
  // the admin role is accepted, which is what this asserts.
  it.each(actions)("%s: refuses anyone who isn't an admin", async (_, act) => {
    getGroupForUser.mockRejectedValue(new AccessDeniedError("no"));
    expect((await act()).success).toBe(false);
    expect(getGroupForUser).toHaveBeenCalledWith("g1", "u1", [
      SnobGroupRole.ADMIN,
    ]);
    expectNoWrites();
  });

  it.each(actions)("%s: refuses logged-out callers", async (_, act) => {
    getCurrentUser.mockRejectedValue(new Error("No session"));
    expect((await act()).success).toBe(false);
    expectNoWrites();
  });

  it("turning off removes the share", async () => {
    db.delete.mockReturnValue({ where: vi.fn().mockResolvedValue(undefined) });
    expect(await setGroupPublic("g1", false)).toEqual({
      success: true,
      share: null,
    });
  });

  it("resetting fails for a private group", async () => {
    const returning = vi.fn().mockResolvedValue([]);
    db.update.mockReturnValue({
      set: () => ({ where: () => ({ returning }) }),
    });
    expect((await resetShareLink("g1")).success).toBe(false);
  });
});
