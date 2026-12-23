"use client";

import { Box, Paper, Typography } from "@mui/material";
import Grid from "@mui/material/Grid2";
import { surfaceSx } from "@/components/Card/SectionCard";
import GroupAttributeSummary from "@/components/Group/GroupAttributeSummary";
import GroupAvatar from "@/components/Group/GroupAvatar";
import GroupDescription from "@/components/Group/GroupDescription";
import ItemList from "@/components/RankingItem/ItemList";
import type { PaginatedResults } from "@/types/rankings";
import type {
  SnobGroup,
  SnobGroupAttributeSummary,
  SnobGroupSearchParams,
} from "@/types/snobGroup";

/** A shared group as visitors see it: items and overall ratings, read-only. */
const PublicGroupView = ({
  group,
  paginatedResults,
  attributeSummary,
  searchParams,
}: {
  group: SnobGroup;
  paginatedResults: PaginatedResults;
  attributeSummary: SnobGroupAttributeSummary[];
  searchParams: SnobGroupSearchParams;
}) => {
  return (
    <>
      <Paper
        elevation={0}
        sx={{
          ...surfaceSx,
          mb: { xs: 1.5, sm: 2.5 },
          p: { xs: 1.5, sm: 2.5 },
          display: "flex",
          alignItems: "center",
          gap: 2,
        }}
      >
        <GroupAvatar group={group} size="medium" />
        <Box sx={{ minWidth: 0 }}>
          <Typography
            component="h1"
            sx={{
              fontSize: { xs: 20, sm: 26 },
              fontWeight: 500,
              lineHeight: 1.2,
              overflowWrap: "anywhere",
            }}
          >
            {group.name}
          </Typography>
          <Typography variant="body2" color="text.secondary" component="div">
            <GroupDescription
              description={group.description}
              expanded={false}
            />
          </Typography>
        </Box>
      </Paper>
      <Grid container spacing={2.5} alignItems="flex-start">
        <Grid size={{ xs: 12, md: group.attributes.length > 0 ? 8 : 12 }}>
          <ItemList
            group={group}
            paginatedResults={paginatedResults}
            attributeSummary={attributeSummary}
            searchParams={searchParams}
            readOnly
            publicView
          />
        </Grid>
        {group.attributes.length > 0 && (
          <Grid size={{ xs: 12, md: 4 }}>
            <GroupAttributeSummary
              group={group}
              attributeSummary={attributeSummary}
            />
          </Grid>
        )}
      </Grid>
    </>
  );
};

export default PublicGroupView;
