import {
  getCurrentUser,
  redirectIfNoSession,
} from "@/server/utils/user/get-current-user";
import ProfilePageClient from "@/components/Profile/ProfilePageClient";
import OfflineDataSettings from "@/components/Profile/OfflineDataSettings";
import { OFFLINE_ENABLED } from "@/config/offline";
import type { Snob } from "@/types/snob";
import { Box, Typography } from "@mui/material";

const Page = async () => {
  let snob: Snob | null = null;

  try {
    snob = await getCurrentUser();
  } catch (error) {
    // An expired session means log in again, not the offline fallback.
    redirectIfNoSession(error);
    // Offline: render the cached profile read-only instead of erroring.
    if (!OFFLINE_ENABLED) throw error;
  }

  return (
    <Box
      sx={{
        maxWidth: 600,
        mx: "auto",
        display: "flex",
        flexDirection: "column",
        gap: { xs: 1.5, sm: 2 },
      }}
    >
      <Typography
        component="h1"
        sx={{ fontSize: { xs: 22, sm: 26 }, fontWeight: 500 }}
      >
        Profile
      </Typography>
      <ProfilePageClient serverSnob={snob} />
      <OfflineDataSettings />
    </Box>
  );
};

export default Page;
