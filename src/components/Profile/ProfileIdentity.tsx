import { Box, Chip, Typography } from "@mui/material";
import StarIcon from "@mui/icons-material/Star";
import type { Snob } from "@/types/snob";
import ProfileAvatar from "./ProfileAvatar";

/**
 * Photo, name, email and Premium badge in one row. Shared by the editable
 * form and the read-only offline view so both look the same.
 */
const ProfileIdentity = ({
  snob,
  pictureUrl,
  action,
}: {
  snob: Snob;
  /** Freshly uploaded photo, shown before it's saved. */
  pictureUrl?: string;
  /** E.g. the "Change photo" button. */
  action?: React.ReactNode;
}) => {
  const name = [snob.firstName, snob.lastName].filter(Boolean).join(" ");

  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
      <ProfileAvatar snob={snob} imaageOverrideUrl={pictureUrl} size="medium" />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Box
          sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 0 }}
        >
          <Typography noWrap sx={{ fontSize: 18, fontWeight: 500 }}>
            {name || "No name yet"}
          </Typography>
          {snob.isPremium && (
            <Chip
              icon={<StarIcon sx={{ fontSize: 14 }} />}
              label="Premium"
              size="small"
              sx={{
                height: 22,
                fontSize: 12,
                flex: "none",
                bgcolor: "#fff3e0",
                color: "#e65100",
                fontWeight: 500,
                "& .MuiChip-icon": { color: "#e65100" },
              }}
            />
          )}
        </Box>
        <Typography variant="body2" color="text.secondary" noWrap>
          {snob.email}
        </Typography>
        {action && <Box sx={{ mt: 1 }}>{action}</Box>}
      </Box>
    </Box>
  );
};

export default ProfileIdentity;
