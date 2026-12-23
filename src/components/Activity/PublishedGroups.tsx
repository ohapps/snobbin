"use client";

import { Box, Chip, Typography } from "@mui/material";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import SectionCard from "@/components/Card/SectionCard";
import GroupAvatar from "@/components/Group/GroupAvatar";
import type { PublishedGroup } from "@/types/share";

/** Groups their admins chose to list for everyone on Snobbin. */
const PublishedGroups = ({ groups }: { groups: PublishedGroup[] }) => {
  return (
    <SectionCard title="Public groups">
      {groups.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          No public groups yet. To add one of yours, open it, choose Share and
          turn on &quot;Show on Activity&quot;.
        </Typography>
      ) : (
        <Box component="ul" sx={{ listStyle: "none", m: 0, mx: -2, p: 0 }}>
          {groups.map((group) => (
            <Box
              component="li"
              key={group.href}
              sx={{ borderTop: "1px solid #edf3f8" }}
            >
              {/* A plain link, not next/link: public pages must start with a
                  full page load so Sentry's session replay stays off there. */}
              <Box
                component="a"
                href={group.href}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  px: 2,
                  py: 1.25,
                  color: "inherit",
                  textDecoration: "none",
                  "&:hover": { bgcolor: "#f7fbfe" },
                }}
              >
                <GroupAvatar group={group} size="regular" />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography noWrap sx={{ fontWeight: 500 }}>
                    {group.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" noWrap>
                    {group.description}
                  </Typography>
                </Box>
                {group.isMember && (
                  <Chip label="Member" size="small" variant="outlined" />
                )}
                <ChevronRightIcon
                  aria-hidden="true"
                  sx={{ color: "#78909c", flex: "none" }}
                />
              </Box>
            </Box>
          ))}
        </Box>
      )}
    </SectionCard>
  );
};

export default PublishedGroups;
