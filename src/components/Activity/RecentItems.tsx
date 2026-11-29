"use client";

import { RecentRankingItem } from "@/types/rankings";
import { Box, Typography } from "@mui/material";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import Link from "next/link";
import { AppRoutes } from "@/config/appRoutes";
import SectionCard from "@/components/Card/SectionCard";

const DAY_MS = 24 * 60 * 60 * 1000;

/** "Today", "Yesterday", "3 days ago", else a short date. */
const formatAdded = (date: Date) => {
  const startOfDay = (d: Date) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((startOfDay(new Date()) - startOfDay(date)) / DAY_MS);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
};

const RecentItems = ({ recentItems }: { recentItems: RecentRankingItem[] }) => {
  return (
    <SectionCard title="Recently added">
      {recentItems.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          Nothing new yet. Items added to your groups will show up here.
        </Typography>
      ) : (
        <Box component="ul" sx={{ listStyle: "none", m: 0, mx: -2, p: 0 }}>
          {recentItems.map((item) => (
            <Box
              component="li"
              key={item.id}
              sx={{ borderTop: "1px solid #edf3f8" }}
            >
              <Box
                component={Link}
                href={`${AppRoutes.GROUPS}/${item.groupId}`}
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
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography noWrap sx={{ fontWeight: 500 }}>
                    {item.description}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" noWrap>
                    <Box component="span" sx={{ color: "primary.main" }}>
                      {item.groupName}
                    </Box>
                    {" · "}
                    {formatAdded(item.createdDate)}
                  </Typography>
                </Box>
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

export default RecentItems;
