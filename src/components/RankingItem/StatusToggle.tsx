import { ToggleButton, ToggleButtonGroup } from "@mui/material";
import { SnobGroupSearchParams } from "@/types/snobGroup";

const statuses = [
  { value: "all", label: "All" },
  { value: "ranked", label: "Ranked" },
  { value: "pending", label: "Pending" },
];

/**
 * All / Ranked / Pending, one tap away. Same `status` query param the filter
 * menu used to own, so remembered filters keep working.
 */
const StatusToggle = ({
  updateQuery,
  searchParams,
}: {
  updateQuery: (newParams: Record<string, string>) => void;
  searchParams: SnobGroupSearchParams;
}) => {
  const status = searchParams.status ?? "all";

  return (
    <ToggleButtonGroup
      exclusive
      size="small"
      value={status}
      aria-label="Status"
      onChange={(_, value: string | null) => {
        if (value) updateQuery({ status: value, page: "1" });
      }}
      sx={{
        bgcolor: "#f3f8fc",
        borderRadius: 5,
        p: 0.375,
        gap: 0.5,
        "& .MuiToggleButton-root": {
          border: 0,
          borderRadius: "16px !important",
          textTransform: "none",
          fontSize: 14,
          px: 1.75,
          py: 0.5,
          color: "#455a64",
        },
        "& .MuiToggleButton-root.Mui-selected": {
          bgcolor: "common.white",
          color: "primary.dark",
          fontWeight: 500,
          boxShadow: "0 1px 2px rgba(0,0,0,0.15)",
        },
        "& .MuiToggleButton-root.Mui-selected:hover": {
          bgcolor: "common.white",
        },
      }}
    >
      {statuses.map(({ value, label }) => (
        <ToggleButton key={value} value={value}>
          {label}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
};

export default StatusToggle;
