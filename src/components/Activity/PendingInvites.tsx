"use client";

import { SnobGroupInvite } from "@/types/snobGroup";
import { Box, Typography } from "@mui/material";
import PendingInvite from "./PendingInvite";
import SectionCard from "@/components/Card/SectionCard";

const PendingInvites = ({
  invites,
  readOnly = false,
}: {
  invites: SnobGroupInvite[];
  /** Offline: invites can be viewed but not accepted/declined. */
  readOnly?: boolean;
}) => {
  return (
    <SectionCard
      title="Invites"
      action={
        invites.length > 0 && (
          <Typography variant="body2" color="text.secondary">
            {invites.length} pending
          </Typography>
        )
      }
    >
      {invites.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          No pending invites.
        </Typography>
      ) : (
        <Box
          component="ul"
          sx={{
            listStyle: "none",
            m: 0,
            p: 0,
            display: "flex",
            flexDirection: "column",
            gap: 1,
          }}
        >
          {invites.map((invite) => (
            <PendingInvite
              key={invite.id}
              invite={invite}
              readOnly={readOnly}
            />
          ))}
        </Box>
      )}
    </SectionCard>
  );
};

export default PendingInvites;
