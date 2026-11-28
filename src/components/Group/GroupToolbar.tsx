"use client";

import { Box, Button, Typography } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { useAtom } from "jotai";
import { selectedSnobGroup } from "@/atoms/app";
import { newSnobGroup } from "@/types/snobGroup";

/** Opens the group drawer with a blank group. */
export const NewGroupButton = () => {
  const [, setSelectedSnobGroup] = useAtom(selectedSnobGroup);

  return (
    <Button
      variant="contained"
      disableElevation
      startIcon={<AddIcon />}
      onClick={() => setSelectedSnobGroup(newSnobGroup)}
      sx={{
        height: 40,
        borderRadius: 5,
        textTransform: "none",
        whiteSpace: "nowrap",
      }}
    >
      New group
    </Button>
  );
};

const GroupToolbar = ({
  count,
  readOnly = false,
}: {
  count?: number;
  readOnly?: boolean;
}) => {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 2,
        mb: { xs: 1.5, sm: 2.5 },
      }}
    >
      <Box sx={{ display: "flex", alignItems: "baseline", gap: 1 }}>
        <Typography
          component="h1"
          sx={{ fontSize: { xs: 22, sm: 26 }, fontWeight: 500 }}
        >
          Your groups
        </Typography>
        {count !== undefined && count > 0 && (
          <Typography color="text.secondary">{count}</Typography>
        )}
      </Box>
      {/* Offline the app is read-only, so group creation is unavailable. */}
      {!readOnly && <NewGroupButton />}
    </Box>
  );
};

export default GroupToolbar;
