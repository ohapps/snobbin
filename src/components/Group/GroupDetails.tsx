"use client";

import { useEffect, useState } from "react";
import { useMediaQuery, useTheme } from "@mui/material";
import Grid from "@mui/material/Grid2";
import { useUser } from "@auth0/nextjs-auth0/client";
import { PaginatedResults } from "@/types/rankings";
import {
  SnobGroup,
  SnobGroupAttributeSummary,
  SnobGroupSearchParams,
} from "@/types/snobGroup";
import type { GroupShare } from "@/types/share";
import ItemList from "@/components/RankingItem/ItemList";
import { useGroupEvents } from "@/hooks/useGroupEvents";
import GroupHeader, { GroupTab } from "./GroupHeader";
import GroupMembers from "./GroupMembers";
import GroupInvites from "./GroupInvites";
import GroupAttributeSummary from "./GroupAttributeSummary";
import GroupDescription from "./GroupDescription";
import SectionCard from "@/components/Card/SectionCard";

interface Props {
  group: SnobGroup;
  paginatedResults: PaginatedResults;
  attributeSummary: SnobGroupAttributeSummary[];
  share?: GroupShare | null;
  searchParams: SnobGroupSearchParams;
  /** When true, write affordances are hidden (offline read-only mode). */
  readOnly?: boolean;
  /** Offline override for query changes (see ItemList). */
  onUpdateQuery?: (newParams: Record<string, string>) => void;
}

const GroupDetails = ({
  group,
  paginatedResults,
  attributeSummary,
  share,
  searchParams,
  readOnly = false,
  onUpdateQuery,
}: Props) => {
  const { user } = useUser();
  const [tab, setTab] = useState<GroupTab>("items");
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up("md"));

  // The Stats tab is hidden on desktop (stats sit beside the list there), so
  // leave it if the window grows past the breakpoint.
  useEffect(() => {
    if (isDesktop && tab === "stats") setTab("items");
  }, [isDesktop, tab]);

  useGroupEvents({
    groupId: readOnly ? undefined : group.id,
    currentUserId: user?.sub,
  });

  return (
    <>
      <GroupHeader
        group={group}
        share={share}
        tab={tab}
        onTabChange={setTab}
        readOnly={readOnly}
      />
      {tab === "items" ? (
        <Grid container spacing={2.5} alignItems="flex-start">
          <Grid size={{ xs: 12, md: 8 }}>
            <ItemList
              group={group}
              paginatedResults={paginatedResults}
              attributeSummary={attributeSummary}
              searchParams={searchParams}
              readOnly={readOnly}
              onUpdateQuery={onUpdateQuery}
            />
          </Grid>
          {/* Below md the summary has its own Stats tab instead. */}
          <Grid size={{ md: 4 }} sx={{ display: { xs: "none", md: "block" } }}>
            <GroupAttributeSummary
              group={group}
              attributeSummary={attributeSummary}
            />
          </Grid>
        </Grid>
      ) : tab === "stats" ? (
        <GroupAttributeSummary
          group={group}
          attributeSummary={attributeSummary}
        />
      ) : (
        <Grid container spacing={2.5} alignItems="flex-start">
          {/* Phones hide the description in the slim header; show it here. */}
          <Grid size={{ xs: 12 }} sx={{ display: { xs: "block", sm: "none" } }}>
            <SectionCard title="About">
              <GroupDescription description={group.description} expanded />
            </SectionCard>
          </Grid>
          <Grid size={{ xs: 12, md: 7 }}>
            <GroupMembers group={group} readOnly={readOnly} />
          </Grid>
          <Grid size={{ xs: 12, md: 5 }}>
            <GroupInvites group={group} readOnly={readOnly} />
          </Grid>
        </Grid>
      )}
    </>
  );
};

export default GroupDetails;
