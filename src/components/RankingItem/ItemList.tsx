"use client";

import { PaginatedResults, RankingItemSoryBy } from "@/types/rankings";
import {
  SnobGroup,
  SnobGroupAttributeSummary,
  SnobGroupSearchParams,
} from "@/types/snobGroup";
import { Box, Paper, Typography } from "@mui/material";
import SearchBox from "./SearchBox";
import ItemListPage from "./ItemListPage";
import { PagingNavigation } from "./PagingNavigation";
import SortByMenu from "./SortByMenu";
import NewItemButton from "./NewItemButton";
import StatusToggle from "./StatusToggle";
import { formatNumber } from "@/utils/format-number";
import { useUpdateQueryParams } from "@/hooks/useUpdateQueryParams";
import { useTransition } from "react";
import LoadingPage from "../Page/LoadingPage";
import FilterByMenu from "./FilterByMenu";
import { surfaceSx } from "@/components/Card/SectionCard";

const dividerBorder = "1px solid #e3edf5";

const ItemList = ({
  group,
  paginatedResults,
  attributeSummary,
  searchParams,
  readOnly = false,
  publicView = false,
  onUpdateQuery,
}: {
  group: SnobGroup;
  paginatedResults: PaginatedResults;
  attributeSummary: SnobGroupAttributeSummary[];
  searchParams: SnobGroupSearchParams;
  readOnly?: boolean;
  /** Shared group seen by a visitor: overall ratings only. */
  publicView?: boolean;
  /**
   * Offline override: when present, query changes are handled locally instead of
   * via a router navigation (which needs the server). See GroupPageClient.
   */
  onUpdateQuery?: (newParams: Record<string, string>) => void;
}) => {
  const updateQueryParams = useUpdateQueryParams();
  const [loading, startTransition] = useTransition();

  const updateQuery = (newParams: Record<string, string>) => {
    if (onUpdateQuery) {
      onUpdateQuery(newParams);
      return;
    }
    startTransition(() => {
      updateQueryParams(newParams);
    });
  };

  // Rank numbers only mean something on the "Highest rated" sort.
  const page = parseInt(searchParams.page ?? "1", 10) || 1;
  const rankOffset =
    searchParams.sortBy === RankingItemSoryBy.RANKING
      ? (page - 1) * paginatedResults.pageSize
      : undefined;

  return (
    <Paper elevation={0} sx={{ ...surfaceSx, overflow: "hidden" }}>
      <Box
        sx={{
          p: { xs: 1.5, sm: 2 },
          display: "flex",
          flexWrap: "wrap",
          gap: 1.25,
          alignItems: "center",
          borderBottom: dividerBorder,
        }}
      >
        <Box sx={{ flex: { xs: "1 1 140px", sm: "1 1 240px" }, minWidth: 0 }}>
          <SearchBox updateQuery={updateQuery} searchParams={searchParams} />
        </Box>
        <SortByMenu updateQuery={updateQuery} searchParams={searchParams} />
        {!readOnly && <NewItemButton />}
      </Box>
      <Box
        sx={{
          px: { xs: 1.5, sm: 2 },
          py: 1.25,
          display: "flex",
          flexWrap: "wrap",
          gap: 1,
          alignItems: "center",
          borderBottom: dividerBorder,
        }}
      >
        <StatusToggle updateQuery={updateQuery} searchParams={searchParams} />
        {group.attributes.length > 0 && (
          <FilterByMenu
            group={group}
            attributeSummary={attributeSummary}
            updateQuery={updateQuery}
            searchParams={searchParams}
          />
        )}
        <Typography variant="body2" color="text.secondary" sx={{ ml: "auto" }}>
          {formatNumber(paginatedResults.total)}{" "}
          {paginatedResults.total === 1 ? "item" : "items"}
        </Typography>
      </Box>
      {loading ? (
        <LoadingPage fullHeight={false} />
      ) : (
        <ItemListPage
          group={group}
          items={paginatedResults.items}
          rankOffset={rankOffset}
          readOnly={readOnly}
          publicView={publicView}
        />
      )}
      <PagingNavigation
        paginatedResults={paginatedResults}
        updateQuery={updateQuery}
        searchParams={searchParams}
      />
    </Paper>
  );
};

export default ItemList;
