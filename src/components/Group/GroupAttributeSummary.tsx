"use client";

import { useEffect, useState } from "react";
import {
  Box,
  Button,
  LinearProgress,
  MenuItem,
  Rating,
  TextField,
  Typography,
} from "@mui/material";
import {
  SnobGroup,
  SnobGroupAttribute,
  SnobGroupAttributeSummary,
} from "@/types/snobGroup";
import SectionCard from "@/components/Card/SectionCard";

/** Rows shown per attribute before "Show more". */
const COLLAPSED_COUNT = 5;
/** Rows shown per attribute once expanded. */
const EXPANDED_COUNT = 25;

/** Choices for how many ranked items a value needs to appear in Highest rated. */
const MIN_RANKED_OPTIONS = [1, 2, 3, 5, 10];
const DEFAULT_MIN_RANKED = 3;
const minRankedKey = (groupId?: string) =>
  `snobbin:stats-min-ranked:${groupId ?? "unknown"}`;

/** Per-group minimum, remembered in this browser. */
const useMinRanked = (groupId?: string) => {
  const [minRanked, setMinRanked] = useState(DEFAULT_MIN_RANKED);
  useEffect(() => {
    try {
      const stored = Number(localStorage.getItem(minRankedKey(groupId)));
      setMinRanked(
        MIN_RANKED_OPTIONS.includes(stored) ? stored : DEFAULT_MIN_RANKED,
      );
    } catch {
      // Storage unavailable (private mode etc.): keep the default.
    }
  }, [groupId]);
  const update = (value: number) => {
    setMinRanked(value);
    try {
      localStorage.setItem(minRankedKey(groupId), String(value));
    } catch {
      // Ignore: the choice just won't persist.
    }
  };
  return [minRanked, update] as const;
};

type Row = SnobGroupAttributeSummary;

const byCount = (a: Row, b: Row) =>
  b.count - a.count || a.attributeValue.localeCompare(b.attributeValue);

const byRating = (a: Row, b: Row) =>
  (b.averageRanking ?? 0) - (a.averageRanking ?? 0) ||
  b.rankedCount - a.rankedCount ||
  a.attributeValue.localeCompare(b.attributeValue);

const formatAverage = (value: number) => value.toFixed(2).replace(/\.?0+$/, "");

const AttributeHeading = ({ children }: { children: React.ReactNode }) => (
  <Typography
    component="h3"
    variant="overline"
    color="text.secondary"
    sx={{ display: "block", lineHeight: 2 }}
  >
    {children}
  </Typography>
);

/** One attribute's rows, with a toggle when there are more than fit. */
const AttributeRows = ({
  attribute,
  rows,
  emptyText,
  renderRow,
}: {
  attribute: SnobGroupAttribute;
  rows: Row[];
  emptyText: string;
  renderRow: (row: Row, rows: Row[]) => React.ReactNode;
}) => {
  const [expanded, setExpanded] = useState(false);
  const visible = rows.slice(0, expanded ? EXPANDED_COUNT : COLLAPSED_COUNT);

  return (
    <Box sx={{ "& + &": { mt: 2 } }}>
      <AttributeHeading>{attribute.name}</AttributeHeading>
      {rows.length === 0 && (
        <Typography variant="body2" color="text.secondary">
          {emptyText}
        </Typography>
      )}
      {visible.map((row) => (
        <Box key={row.attributeValue} sx={{ py: 0.5 }}>
          {renderRow(row, rows)}
        </Box>
      ))}
      {expanded && rows.length > EXPANDED_COUNT && (
        <Typography variant="body2" color="text.secondary" sx={{ pt: 0.5 }}>
          {rows.length - EXPANDED_COUNT} more not shown
        </Typography>
      )}
      {rows.length > COLLAPSED_COUNT && (
        <Button
          size="small"
          onClick={() => setExpanded((e) => !e)}
          aria-expanded={expanded}
          sx={{ mt: 0.5, px: 0.5, minWidth: 0 }}
        >
          {expanded
            ? "Show less"
            : `Show more (${Math.min(rows.length, EXPANDED_COUNT) - COLLAPSED_COUNT})`}
        </Button>
      )}
    </Box>
  );
};

const GroupAttributeSummary = ({
  group,
  attributeSummary,
}: {
  group: SnobGroup;
  attributeSummary: SnobGroupAttributeSummary[];
}) => {
  const rowsFor = (attributeId: string) =>
    attributeSummary.filter(
      (row) => row.attributeId === attributeId && Boolean(row.attributeValue),
    );

  const [minRanked, setMinRanked] = useMinRanked(group.id);

  if (group.attributes.length === 0) return null;

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
      <SectionCard
        title="Highest rated"
        action={
          <TextField
            select
            size="small"
            label="Min. ranked"
            value={minRanked}
            onChange={(e) => setMinRanked(Number(e.target.value))}
            sx={{ minWidth: 110 }}
          >
            {MIN_RANKED_OPTIONS.map((n) => (
              <MenuItem key={n} value={n}>
                {n === 1 ? "Any" : `${n}+ items`}
              </MenuItem>
            ))}
          </TextField>
        }
      >
        {group.attributes.map((attribute) => (
          <AttributeRows
            key={attribute.id}
            attribute={attribute}
            rows={rowsFor(attribute.id)
              .filter(
                (row) =>
                  row.averageRanking !== null && row.rankedCount >= minRanked,
              )
              .sort(byRating)}
            emptyText={
              minRanked > 1
                ? `No values with ${minRanked}+ ranked items yet.`
                : "No ranked items yet."
            }
            renderRow={(row) => (
              <>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 1,
                    fontSize: 14,
                  }}
                >
                  <span>{row.attributeValue}</span>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ whiteSpace: "nowrap" }}
                  >
                    {row.rankedCount} ranked
                  </Typography>
                </Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Rating
                    size="small"
                    value={row.averageRanking}
                    precision={group.increments || 0.5}
                    max={group.maxRanking}
                    readOnly
                  />
                  <Typography variant="body2" color="text.secondary">
                    {formatAverage(row.averageRanking ?? 0)} avg
                  </Typography>
                </Box>
              </>
            )}
          />
        ))}
      </SectionCard>

      <SectionCard title="Most common">
        {group.attributes.map((attribute) => (
          <AttributeRows
            key={attribute.id}
            attribute={attribute}
            rows={rowsFor(attribute.id).sort(byCount)}
            emptyText="No values yet."
            renderRow={(row, rows) => {
              const max = rows[0]?.count ?? 0;
              return (
                <>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 1,
                      fontSize: 14,
                    }}
                  >
                    <span>{row.attributeValue}</span>
                    <Typography variant="body2" color="text.secondary">
                      {row.count} {row.count === 1 ? "item" : "items"}
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={max ? (row.count / max) * 100 : 0}
                    aria-hidden="true"
                    sx={{
                      height: 6,
                      borderRadius: 3,
                      mt: 0.5,
                      bgcolor: "#e3edf5",
                    }}
                  />
                </>
              );
            }}
          />
        ))}
      </SectionCard>
    </Box>
  );
};

export default GroupAttributeSummary;
