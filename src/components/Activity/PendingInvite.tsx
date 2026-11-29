import { Box, Button, Typography } from "@mui/material";
import AcceptIcon from "@mui/icons-material/Check";
import MailIcon from "@mui/icons-material/MailOutline";
import { useSnackbar } from "notistack";
import { SnobGroupInvite } from "@/types/snobGroup";
import { useTransition } from "react";
import { acceptGroupInvite } from "@/server/actions/group/accept-group-invite";
import { declineGroupInvite } from "@/server/actions/group/decline-group-invite";

const pillSx = {
  height: 36,
  borderRadius: 5,
  textTransform: "none",
  whiteSpace: "nowrap",
} as const;

const PendingInvite = ({
  invite,
  readOnly = false,
}: {
  invite: SnobGroupInvite;
  readOnly?: boolean;
}) => {
  const [loading, startTransition] = useTransition();
  const { enqueueSnackbar } = useSnackbar();

  const acceptInvite = () => {
    startTransition(async () => {
      const results = await acceptGroupInvite(invite.id);
      if (results.success) {
        enqueueSnackbar("Invite accepted successfully", {
          variant: "success",
        });
      } else {
        enqueueSnackbar("Failed to accept invite", { variant: "error" });
      }
    });
  };

  const declineInvite = () => {
    startTransition(async () => {
      const results = await declineGroupInvite(invite.id);
      if (results.success) {
        enqueueSnackbar("Invite declined successfully", {
          variant: "success",
        });
      } else {
        enqueueSnackbar("Failed to decline invite", { variant: "error" });
      }
    });
  };

  return (
    <Box
      component="li"
      sx={{
        display: "flex",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 1,
        p: 1.5,
        borderRadius: 2,
        border: "1px solid #ffe0b2",
        bgcolor: "#fff8ef",
      }}
    >
      <MailIcon sx={{ color: "secondary.main", flex: "none" }} />
      <Box sx={{ flex: "1 1 140px", minWidth: 0 }}>
        <Typography noWrap sx={{ fontWeight: 500 }}>
          {invite.groupName}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          You&apos;re invited to join
        </Typography>
      </Box>
      {/* Accept/decline are server actions; unavailable offline. */}
      {!readOnly && (
        <Box sx={{ display: "flex", gap: 1, ml: "auto" }}>
          <Button
            color="inherit"
            disabled={loading}
            onClick={declineInvite}
            sx={{ ...pillSx, color: "text.secondary" }}
          >
            Decline
          </Button>
          <Button
            variant="contained"
            disableElevation
            startIcon={<AcceptIcon />}
            disabled={loading}
            onClick={acceptInvite}
            sx={pillSx}
          >
            Join
          </Button>
        </Box>
      )}
    </Box>
  );
};

export default PendingInvite;
