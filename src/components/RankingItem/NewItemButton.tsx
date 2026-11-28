import { selectedRankingItem } from "@/atoms/app";
import { defaultNewRankingItem } from "@/types/rankings";
import { Box, Button } from "@mui/material";
import { useAtom } from "jotai";
import AddIcon from "@mui/icons-material/Add";

/**
 * "New item" in the list toolbar. On phones it shrinks to a round "+" in the
 * same row as search, rather than floating over the list where it covered the
 * score badges.
 */
const NewItemButton = () => {
  const [, setSelectedRankingItem] = useAtom(selectedRankingItem);

  const newItem = () => {
    setSelectedRankingItem(defaultNewRankingItem);
  };

  return (
    <Button
      variant="contained"
      disableElevation
      aria-label="New item"
      onClick={newItem}
      sx={{
        height: 40,
        minWidth: 40,
        px: { xs: 0, sm: 2 },
        width: { xs: 40, sm: "auto" },
        borderRadius: 5,
        textTransform: "none",
        whiteSpace: "nowrap",
        flex: "none",
      }}
    >
      <AddIcon sx={{ mr: { xs: 0, sm: 1 } }} />
      <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>
        New item
      </Box>
    </Button>
  );
};

export default NewItemButton;
