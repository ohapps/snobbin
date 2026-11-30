"use server";

import { snobGroupInvitesTable } from "@/server/db/schema";
import { eq, and, inArray } from "drizzle-orm";
import { db } from "@/server/db";
import { ActionResponse } from "@/types/actions";
import { generateNewId } from "@/utils/generate-new-id";
import {
  CreateSnobGroupInvite,
  CreateSnobGroupInviteSchema,
  GroupInviteStatus,
} from "@/types/snobGroup";
import { getGroupForCurrentUser } from "@/server/utils/group/get-group-for-current-user";
import { logAndReturnError } from "@/server/utils/log-and-return-error";
import { sendEmail } from "@/server/email/email";

export const sendGroupInvite = async (
  invite: CreateSnobGroupInvite,
): Promise<ActionResponse> => {
  try {
    const validatedData = CreateSnobGroupInviteSchema.safeParse(invite);

    if (!validatedData.success) {
      console.error("send group invite validation error", validatedData.error);
      return { success: false, message: "error parsing group invite data" };
    }

    await getGroupForCurrentUser(invite.groupId);

    // Invites are looked up by lowercase email, so store them that way too.
    const email = invite.email.toLowerCase();

    const invites = await db
      .select()
      .from(snobGroupInvitesTable)
      .where(
        and(
          eq(snobGroupInvitesTable.groupId, invite.groupId),
          eq(snobGroupInvitesTable.email, email),
          inArray(snobGroupInvitesTable.status, [
            GroupInviteStatus.PENDING,
            GroupInviteStatus.ACCEPTED,
          ]),
        ),
      );

    if (invites.length > 0) {
      return {
        success: false,
        message: "group member with that email already exists",
      };
    }

    const inviteId = generateNewId();

    await db.insert(snobGroupInvitesTable).values({
      id: inviteId,
      groupId: invite.groupId,
      email,
      status: GroupInviteStatus.PENDING,
    });

    const acceptLink = `${process.env.AUTH0_BASE_URL}/activity`;

    try {
      await sendEmail({
        to: invite.email,
        subject: "You have been invited to join a group on Snobbin",
        text: `You have been invited to join a group on Snobbin. Click the link below to accept the invite:\n\n${acceptLink}`,
        html: `<p>You have been invited to join a group on Snobbin. Click the link below to accept the invite:</p>
               <p><a href="${acceptLink}">Accept Invite</a></p>`,
      });
    } catch (emailError) {
      // Don't leave a pending invite behind if the email never went out,
      // otherwise retrying reports that the member already exists.
      try {
        await db
          .delete(snobGroupInvitesTable)
          .where(eq(snobGroupInvitesTable.id, inviteId));
      } catch (rollbackError) {
        console.error(
          "error removing invite after failed email",
          rollbackError,
        );
      }
      throw emailError;
    }

    return { success: true };
  } catch (error) {
    return logAndReturnError("error sending group invite", error);
  }
};
