"use client";

import Grid from "@mui/material/Grid2";
import { Paper, Typography } from "@mui/material";
import GroupsIcon from "@mui/icons-material/People";
import GroupCard from "./GroupCard";
import { NewGroupButton } from "./GroupToolbar";
import { surfaceSx } from "@/components/Card/SectionCard";
import { SnobGroup } from "@/types/snobGroup";

interface Props {
  groups: SnobGroup[];
  /** Offline read-only mode: hide per-group write actions. */
  readOnly?: boolean;
}

const GroupList = ({ groups, readOnly = false }: Props) => {
  if (groups.length === 0) {
    return (
      <Paper
        elevation={0}
        sx={{
          ...surfaceSx,
          p: 4,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 1,
          textAlign: "center",
        }}
      >
        <GroupsIcon sx={{ fontSize: 40, color: "primary.main" }} />
        <Typography component="h2" sx={{ fontSize: 18, fontWeight: 500 }}>
          No groups yet
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          Create a group to start ranking with friends, or accept an invite from
          the Activity page.
        </Typography>
        {!readOnly && <NewGroupButton />}
      </Paper>
    );
  }

  return (
    <Grid container spacing={{ xs: 1.5, sm: 2 }}>
      {groups.map((group) => (
        <Grid size={{ xs: 12, sm: 6, md: 4 }} key={group.id}>
          <GroupCard group={group} readOnly={readOnly} />
        </Grid>
      ))}
    </Grid>
  );
};

export default GroupList;
