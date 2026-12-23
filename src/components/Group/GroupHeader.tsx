"use client";

import {
  AvatarGroup,
  Box,
  Button,
  Chip,
  Paper,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import { SnobGroup, SnobGroupRole } from "@/types/snobGroup";
import type { GroupShare } from "@/types/share";
import useCurrentGroupMember from "@/hooks/useCurrentGroupMember";
import ProfileAvatar from "@/components/Profile/ProfileAvatar";
import { surfaceSx } from "@/components/Card/SectionCard";
import GroupAvatar from "./GroupAvatar";
import GroupCardMenu from "./GroupCardMenu";
import GroupDescription from "./GroupDescription";
import ShareGroupButton from "./ShareGroupButton";

export type GroupTab = "items" | "members" | "stats";

/** Shown from the `sm` breakpoint up; hidden on phones to keep the header compact. */
const smUp = { display: { xs: "none", sm: "flex" } } as const;

/**
 * Top of the group page: who the group is, who's in it, and the
 * Items / Members tabs.
 *
 * On phones it collapses to one slim row (avatar, name, menu) plus the tabs so
 * search and the item list start near the top of the screen. The description
 * moves to the Members tab, and inviting lives there too.
 */
const GroupHeader = ({
  group,
  share = null,
  tab,
  onTabChange,
  readOnly = false,
}: {
  group: SnobGroup;
  /** Public link, or null when the group is private. */
  share?: GroupShare | null;
  tab: GroupTab;
  onTabChange: (tab: GroupTab) => void;
  readOnly?: boolean;
}) => {
  const groupMember = useCurrentGroupMember(group);
  const isAdmin = groupMember?.role === SnobGroupRole.ADMIN;
  const activeMembers = group.members.filter(
    (member) => member.role !== SnobGroupRole.DISABLED,
  );

  return (
    <Paper
      elevation={0}
      sx={{ ...surfaceSx, mb: { xs: 1.5, sm: 2.5 }, overflow: "hidden" }}
    >
      <Box
        sx={{
          display: "flex",
          flexWrap: { xs: "nowrap", sm: "wrap" },
          alignItems: "center",
          gap: { xs: 1.25, sm: 2 },
          px: { xs: 1.5, sm: 2.5 },
          pt: { xs: 1.25, sm: 2.5 },
        }}
      >
        <Box sx={{ display: { xs: "flex", sm: "none" } }}>
          <GroupAvatar group={group} size="small" />
        </Box>
        <Box sx={smUp}>
          <GroupAvatar group={group} size="medium" />
        </Box>
        <Box sx={{ flex: { xs: "1 1 auto", sm: "1 1 200px" }, minWidth: 0 }}>
          <Typography
            component="h1"
            noWrap
            sx={{
              fontSize: { xs: 18, sm: 26 },
              fontWeight: 500,
              lineHeight: 1.2,
              whiteSpace: { sm: "normal" },
            }}
          >
            {group.name}
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            component="div"
            sx={{ display: { xs: "none", sm: "block" } }}
          >
            <GroupDescription
              description={group.description}
              expanded={false}
            />
          </Typography>
        </Box>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: { xs: 0.5, sm: 1.5 },
          }}
        >
          {share && (
            <Chip
              label="Public"
              size="small"
              color="primary"
              variant="outlined"
            />
          )}
          <AvatarGroup
            max={5}
            aria-label={`${activeMembers.length} members`}
            sx={{
              ...smUp,
              "& .MuiAvatar-root": { width: 32, height: 32, fontSize: 12 },
            }}
          >
            {activeMembers.map((member) => (
              <ProfileAvatar key={member.id} snob={member.snob} size="small" />
            ))}
          </AvatarGroup>
          {!readOnly && (
            <Button
              variant="outlined"
              size="small"
              startIcon={<PersonAddIcon />}
              onClick={() => onTabChange("members")}
              sx={{ ...smUp, textTransform: "none", height: 36 }}
            >
              Invite
            </Button>
          )}
          {/* Admins can share any group; members, once it is public. */}
          {!readOnly && (isAdmin || share) && (
            <ShareGroupButton group={group} share={share} isAdmin={isAdmin} />
          )}
          {!readOnly && isAdmin && <GroupCardMenu group={group} />}
        </Box>
      </Box>
      <Tabs
        value={tab}
        onChange={(_, value: GroupTab) => onTabChange(value)}
        aria-label="Group sections"
        sx={{
          px: { xs: 0.5, sm: 1.5 },
          mt: { xs: 0.25, sm: 1 },
          minHeight: { xs: 40, sm: 48 },
          "& .MuiTab-root": {
            textTransform: "none",
            fontSize: 15,
            minHeight: { xs: 40, sm: 48 },
            py: { xs: 1, sm: 1.5 },
          },
        }}
      >
        <Tab label="Items" value="items" />
        <Tab label={`Members (${activeMembers.length})`} value="members" />
        {/* Desktop shows stats beside the item list, so the tab is only
            needed below md. */}
        {group.attributes.length > 0 && (
          <Tab
            label="Stats"
            value="stats"
            sx={{ display: { xs: "inline-flex", md: "none" } }}
          />
        )}
      </Tabs>
    </Paper>
  );
};

export default GroupHeader;
