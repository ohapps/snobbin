import { RankingItem } from "@/types/rankings";
import { SnobGroup } from "@/types/snobGroup";
import { Box, Typography } from "@mui/material";
import ItemRow from "./ItemRow";

const ItemListPage = ({
  group,
  items,
  rankOffset,
  readOnly = false,
  publicView = false,
}: {
  group: SnobGroup;
  items: RankingItem[];
  /** When set (Highest rated sort), rows show their position: offset + index + 1. */
  rankOffset?: number;
  /** Offline read-only mode: hide per-item write actions. */
  readOnly?: boolean;
  /** Shared group seen by a visitor: overall ratings only. */
  publicView?: boolean;
}) => {
  if (items.length === 0) {
    return (
      <Box sx={{ p: 4, textAlign: "center" }}>
        <Typography color="text.secondary">No items to show.</Typography>
      </Box>
    );
  }

  return (
    <Box component="ol" sx={{ listStyle: "none", m: 0, p: 0 }}>
      {items.map((item, index) => (
        <ItemRow
          key={item.id}
          group={group}
          item={item}
          rank={
            rankOffset !== undefined && item.averageRanking != null
              ? rankOffset + index + 1
              : undefined
          }
          showRankColumn={rankOffset !== undefined}
          readOnly={readOnly}
          publicView={publicView}
        />
      ))}
    </Box>
  );
};

export default ItemListPage;
