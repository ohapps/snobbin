import { RankingItemSoryBy } from "@/types/rankings";
import { Box, Button, ListItemIcon, Menu, MenuItem } from "@mui/material";
import { useEffect, useState } from "react";
import SwapVertIcon from "@mui/icons-material/SwapVert";
import CheckIcon from "@mui/icons-material/Check";
import { SnobGroupSearchParams } from "@/types/snobGroup";

export const sortLabels: Record<RankingItemSoryBy, string> = {
  [RankingItemSoryBy.RANKING]: "Highest rated",
  [RankingItemSoryBy.MOST_RECENT]: "Most recent",
  [RankingItemSoryBy.DESCRIPTION]: "Name",
};

const sortOptions = [
  RankingItemSoryBy.RANKING,
  RankingItemSoryBy.MOST_RECENT,
  RankingItemSoryBy.DESCRIPTION,
];

export const pillButtonSx = {
  height: 40,
  borderRadius: 5,
  textTransform: "none",
  color: "#37474f",
  borderColor: "#c9dcea",
  fontWeight: 400,
  whiteSpace: "nowrap",
} as const;

const SortByMenu = ({
  updateQuery,
  searchParams,
}: {
  updateQuery: (newParams: Record<string, string>) => void;
  searchParams: SnobGroupSearchParams;
}) => {
  const current = (searchParams.sortBy ??
    RankingItemSoryBy.MOST_RECENT) as RankingItemSoryBy;
  const [sortBy, setSortBy] = useState(current);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  // Follow changes made elsewhere (back/forward, offline local params).
  useEffect(() => setSortBy(current), [current]);

  const handleSelect = (option: RankingItemSoryBy) => {
    setSortBy(option);
    setAnchorEl(null);
    updateQuery({ sortBy: option });
  };

  return (
    <>
      <Button
        id="sort-by-button"
        variant="outlined"
        aria-label={`Sort: ${sortLabels[sortBy] ?? sortBy}`}
        aria-controls={open ? "sort-by-menu" : undefined}
        aria-haspopup="true"
        aria-expanded={open ? "true" : undefined}
        onClick={(event) => setAnchorEl(event.currentTarget)}
        sx={{
          ...pillButtonSx,
          // Phones: icon only, so search, sort and "+" share one row.
          minWidth: 40,
          px: { xs: 0, sm: 1.5 },
          width: { xs: 40, sm: "auto" },
          flex: "none",
        }}
      >
        <SwapVertIcon fontSize="small" sx={{ mr: { xs: 0, sm: 1 } }} />
        <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>
          {sortLabels[sortBy] ?? sortBy}
        </Box>
      </Button>
      <Menu
        id="sort-by-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={() => setAnchorEl(null)}
        MenuListProps={{ "aria-labelledby": "sort-by-button" }}
      >
        {sortOptions.map((option) => (
          <MenuItem
            key={option}
            selected={sortBy === option}
            onClick={() => handleSelect(option)}
          >
            <ListItemIcon>
              {sortBy === option && <CheckIcon fontSize="small" />}
            </ListItemIcon>
            {sortLabels[option]}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};

export default SortByMenu;
