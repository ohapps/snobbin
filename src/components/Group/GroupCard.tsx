"use client";

import { AppRoutes } from "@/config/appRoutes";
import { AvatarGroup, Box, Chip, Paper, Typography } from "@mui/material";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import Link from "next/link";
import { SnobGroup, SnobGroupRole } from "@/types/snobGroup";
import useCurrentGroupMember from "@/hooks/useCurrentGroupMember";
import ProfileAvatar from "@/components/Profile/ProfileAvatar";
import { surfaceSx } from "@/components/Card/SectionCard";
import GroupAvatar from "./GroupAvatar";
import GroupCardMenu from "./GroupCardMenu";

/** Visible from the `sm` breakpoint up (cards); hidden in the phone list rows. */
const smUp = { display: { xs: "none", sm: "flex" } } as const;

interface Props {
  group: SnobGroup;
  /** Offline read-only mode: hide the edit/delete menu. */
  readOnly?: boolean;
}

/**
 * One group on the Groups page. A card on larger screens (description, what
 * the group ranks, who's in it); a slim tappable row on phones.
 */
const GroupCard = ({ group, readOnly = false }: Props) => {
  const groupMember = useCurrentGroupMember(group);
  const isAdmin = groupMember?.role === SnobGroupRole.ADMIN;
  const showMenu = !readOnly && isAdmin;
  const activeMembers = group.members.filter(
    (member) => member.role !== SnobGroupRole.DISABLED,
  );

  return (
    <Paper
      elevation={0}
      sx={{
        ...surfaceSx,
        position: "relative",
        height: "100%",
        transition: "box-shadow 150ms",
        "&:hover": { boxShadow: "0 3px 10px rgba(13,71,161,0.18)" },
      }}
    >
      <Box
        component={Link}
        href={`${AppRoutes.GROUPS}/${group.id}`}
        sx={{
          display: "flex",
          flexDirection: "column",
          height: "100%",
          boxSizing: "border-box",
          p: { xs: 1.5, sm: 2 },
          color: "inherit",
          textDecoration: "none",
          borderRadius: 2,
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.5,
            // Room for the absolutely-positioned admin menu on cards.
            pr: { xs: 0, sm: showMenu ? 4 : 0 },
          }}
        >
          <GroupAvatar group={group} size="regular" />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography noWrap sx={{ fontSize: 17, fontWeight: 500 }}>
              {group.name}
            </Typography>
            <Typography variant="body2" color="text.secondary" noWrap>
              {activeMembers.length}{" "}
              {activeMembers.length === 1 ? "member" : "members"}
              {isAdmin ? " · Admin" : ""}
            </Typography>
          </Box>
          <ChevronRightIcon
            aria-hidden="true"
            sx={{ display: { xs: "block", sm: "none" }, color: "#78909c" }}
          />
        </Box>

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            display: { xs: "none", sm: "-webkit-box" },
            WebkitLineClamp: 3,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            mt: 1.5,
          }}
        >
          {group.description}
        </Typography>

        {group.attributes.length > 0 && (
          <Box sx={{ ...smUp, flexWrap: "wrap", gap: 0.75, mt: 1.5 }}>
            {group.attributes.map((attribute) => (
              <Chip
                key={attribute.id}
                label={attribute.name}
                size="small"
                sx={{
                  height: 22,
                  fontSize: 12,
                  bgcolor: "#eef4f9",
                  color: "#37474f",
                }}
              />
            ))}
          </Box>
        )}

        {/* Pushes the member strip to the bottom so cards in a row line up. */}
        <Box sx={{ flex: 1 }} />
        <Box
          sx={{
            ...smUp,
            alignItems: "center",
            mt: 2,
            pt: 1.5,
            borderTop: "1px solid #edf3f8",
          }}
        >
          <AvatarGroup
            max={5}
            aria-label={`${activeMembers.length} members`}
            sx={{
              "& .MuiAvatar-root": { width: 28, height: 28, fontSize: 11 },
            }}
          >
            {activeMembers.map((member) => (
              <ProfileAvatar key={member.id} snob={member.snob} size="small" />
            ))}
          </AvatarGroup>
        </Box>
      </Box>

      {/* Outside the link so opening the menu doesn't navigate. Phones edit
          from the group page's header menu instead. */}
      {showMenu && (
        <Box sx={{ ...smUp, position: "absolute", top: 8, right: 4 }}>
          <GroupCardMenu group={group} />
        </Box>
      )}
    </Paper>
  );
};

export default GroupCard;
