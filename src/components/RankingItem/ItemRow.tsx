"use client";

import { useState } from "react";
import {
  Box,
  ButtonBase,
  Chip,
  Collapse,
  Rating,
  Typography,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { CldImage } from "next-cloudinary";
import { SnobGroup, SnobGroupRole } from "@/types/snobGroup";
import { RankingItem } from "@/types/rankings";
import { getImageOrPlaceholder } from "@/types/image";
import useCurrentGroupMember from "@/hooks/useCurrentGroupMember";
import ImagePreview from "../Image/ImagePreview";
import ItemRankings from "./ItemRankings";
import ItemCardMenu from "./ItemCardMenu";

// Orange is reserved for "your turn" (unranked by you); blue for scores.
const YOUR_TURN = "#b35c00";
const ROW_ACTIVE_BG = "#f7fbfe";

const formatScore = (value: number | string | null) =>
  value == null ? null : Number(value).toFixed(1);

/**
 * One leaderboard row. Collapsed it shows what you need to compare items at a
 * glance; expanded it shows the photo, details, your ranking and everyone
 * else's (the old card's Rankings accordion, now one click away).
 */
const ItemRow = ({
  group,
  item,
  rank,
  showRankColumn,
  readOnly = false,
  publicView = false,
}: {
  group: SnobGroup;
  item: RankingItem;
  rank?: number;
  showRankColumn: boolean;
  /** Offline read-only mode: no edit/copy/delete menu or ranking form. */
  readOnly?: boolean;
  /**
   * Shared group seen by a visitor: overall rating only. `item.rankings` and
   * `group.members` are empty then, so nothing derived from them is shown.
   */
  publicView?: boolean;
}) => {
  const [expanded, setExpanded] = useState(false);
  const groupMember = useCurrentGroupMember(group);
  const canEdit =
    groupMember?.role === SnobGroupRole.ADMIN ||
    groupMember?.snob?.id === item.createdBy;

  const myRanking = item.rankings.find(
    (ranking) => ranking.groupMemberId === groupMember?.id,
  );
  const activeMembers = group.members.filter(
    (member) => member.role !== SnobGroupRole.DISABLED,
  ).length;
  const score = formatScore(item.averageRanking);
  const image = getImageOrPlaceholder(item);
  const detailsId = `item-details-${item.id}`;

  const attributes = group.attributes
    .map((attribute) => ({
      id: attribute.id,
      name: attribute.name,
      value:
        item.attributes?.find((attr) => attr.attributeId === attribute.id)
          ?.attributeValue ?? "",
    }))
    .filter((attribute) => attribute.value);

  // Your own score is in the expanded view; the row only flags items you
  // still need to rank.
  const notRankedByYou = !publicView && !myRanking && (
    <Box component="span" sx={{ color: YOUR_TURN, fontWeight: 500 }}>
      Not ranked by you
    </Box>
  );

  return (
    <Box component="li" sx={{ borderBottom: "1px solid #edf3f8" }}>
      <ButtonBase
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
        aria-controls={detailsId}
        sx={{
          width: "100%",
          justifyContent: "flex-start",
          textAlign: "left",
          px: 2,
          py: 1.5,
          gap: { xs: 1.25, sm: 1.75 },
          bgcolor: expanded ? ROW_ACTIVE_BG : "transparent",
          "&:hover": { bgcolor: ROW_ACTIVE_BG },
        }}
      >
        {showRankColumn && (
          <Box
            component="span"
            aria-label={rank ? `Rank ${rank}` : "Unranked"}
            sx={{
              width: 28,
              flex: "none",
              textAlign: "center",
              fontWeight: 700,
              fontSize: 15,
              color: rank && rank <= 3 ? "#e65100" : "#546e7a",
            }}
          >
            {rank ?? "–"}
          </Box>
        )}
        <CldImage
          width="56"
          height="56"
          crop="fill"
          src={image.publicId}
          alt=""
          crossOrigin="anonymous"
          style={{ borderRadius: 8, flex: "none", objectFit: "cover" }}
        />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography noWrap sx={{ fontWeight: 500 }}>
            {item.description}
          </Typography>
          {attributes.length > 0 && (
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75, mt: 0.5 }}>
              {attributes.map((attribute) => (
                <Chip
                  key={attribute.id}
                  label={attribute.value}
                  title={attribute.name}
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
          {/* Phones drop the stars column; keep "your turn" visible. */}
          {notRankedByYou && (
            <Typography
              variant="caption"
              sx={{ display: { xs: "block", sm: "none" }, mt: 0.5 }}
            >
              {notRankedByYou}
            </Typography>
          )}
        </Box>
        <Box
          sx={{
            display: { xs: "none", sm: "flex" },
            flexDirection: "column",
            alignItems: "flex-end",
            gap: 0.5,
            flex: "none",
          }}
        >
          {item.ranked && score && (
            <Rating
              value={Number(score)}
              precision={group.increments}
              max={group.maxRanking}
              readOnly
              size="small"
            />
          )}
          {!publicView && (
            <Typography variant="caption" color="text.secondary">
              {notRankedByYou}
              {notRankedByYou && " · "}
              {item.rankings.length} of {activeMembers} ranked
            </Typography>
          )}
        </Box>
        <Box
          component="span"
          aria-label={
            item.ranked && score ? `Average ${score}` : "Rank pending"
          }
          sx={{
            minWidth: 52,
            height: 40,
            px: 0.5,
            borderRadius: 2,
            flex: "none",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 18,
            fontWeight: 700,
            bgcolor: item.ranked && score ? "primary.main" : "#eceff1",
            color: item.ranked && score ? "common.white" : "#546e7a",
          }}
        >
          {item.ranked && score ? score : "–"}
        </Box>
        <ExpandMoreIcon
          aria-hidden="true"
          sx={{
            color: "#78909c",
            flex: "none",
            transition: "transform 150ms",
            transform: expanded ? "rotate(180deg)" : "none",
          }}
        />
      </ButtonBase>

      <Collapse in={expanded} unmountOnExit>
        <Box
          id={detailsId}
          sx={{
            px: 2,
            pt: 1,
            pb: 2,
            bgcolor: ROW_ACTIVE_BG,
            display: "flex",
            flexWrap: "wrap",
            gap: 2,
          }}
        >
          <Box sx={{ flex: "0 0 auto", mx: { xs: "auto", sm: 0 } }}>
            <ImagePreview image={image} />
          </Box>
          <Box sx={{ flex: "1 1 320px", minWidth: 0 }}>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
              }}
            >
              <Box
                component="dl"
                sx={{
                  m: 0,
                  display: "grid",
                  gridTemplateColumns: "max-content 1fr",
                  columnGap: 2,
                  rowGap: 0.5,
                  fontSize: 14,
                  "& dt": { color: "text.secondary" },
                  "& dd": { m: 0 },
                }}
              >
                {group.attributes.map((attribute) => (
                  <Box key={attribute.id} sx={{ display: "contents" }}>
                    <dt>{attribute.name}</dt>
                    <dd>
                      {attributes.find((attr) => attr.id === attribute.id)
                        ?.value || "—"}
                    </dd>
                  </Box>
                ))}
                <dt>Added</dt>
                <dd>{item.createdDate?.toLocaleDateString() ?? "—"}</dd>
              </Box>
              {!readOnly && <ItemCardMenu item={item} canEdit={canEdit} />}
            </Box>
            {!publicView && (
              <Box
                sx={{
                  mt: 2,
                  p: 2,
                  bgcolor: "common.white",
                  borderRadius: 2,
                  border: "1px solid #e3edf5",
                }}
              >
                <ItemRankings group={group} item={item} readOnly={readOnly} />
              </Box>
            )}
          </Box>
        </Box>
      </Collapse>
    </Box>
  );
};

export default ItemRow;
