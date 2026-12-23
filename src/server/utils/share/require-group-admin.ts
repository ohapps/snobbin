import { getGroupForUser } from "@/server/utils/group/get-group-for-user";
import { getCurrentUser } from "@/server/utils/user/get-current-user";
import { SnobGroupRole } from "@/types/snobGroup";

/** Throws unless the signed-in user is an admin of the group. */
export const requireGroupAdmin = async (groupId: string) => {
  const snob = await getCurrentUser();
  await getGroupForUser(groupId, snob.id, [SnobGroupRole.ADMIN]);
  return snob;
};
