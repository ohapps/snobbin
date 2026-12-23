import type { ActionResponse } from "./actions";

/** A group's public access, as shown to its members. */
export interface GroupShare {
  /** Secret part of the public link. */
  token: string;
  /** Also listed on the Activity page. */
  published: boolean;
}

export interface GroupShareResponse extends ActionResponse {
  /** The state after the change; null when the group is private. */
  share?: GroupShare | null;
}

/** A group listed on the Activity page. */
export interface PublishedGroup {
  name: string;
  description: string;
  pictureUrl: string | null;
  /** The group page for its members, the public page for everyone else. */
  href: string;
  isMember: boolean;
}
