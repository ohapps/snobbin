"use client";

import { useState } from "react";
import { Button, IconButton } from "@mui/material";
import ShareIcon from "@mui/icons-material/IosShare";
import type { SnobGroup } from "@/types/snobGroup";
import type { GroupShare } from "@/types/share";
import ShareGroupDialog from "./ShareGroupDialog";

const ShareGroupButton = ({
  group,
  share,
  isAdmin,
}: {
  group: SnobGroup;
  share: GroupShare | null;
  isAdmin: boolean;
}) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Phones: icon only, to keep the header to one row. */}
      <IconButton
        aria-label="Share group"
        onClick={() => setOpen(true)}
        sx={{ display: { xs: "inline-flex", sm: "none" } }}
      >
        <ShareIcon />
      </IconButton>
      <Button
        variant="outlined"
        size="small"
        startIcon={<ShareIcon />}
        onClick={() => setOpen(true)}
        sx={{
          display: { xs: "none", sm: "inline-flex" },
          textTransform: "none",
          height: 36,
        }}
      >
        Share
      </Button>
      <ShareGroupDialog
        group={group}
        share={share}
        isAdmin={isAdmin}
        open={open}
        onClose={() => setOpen(false)}
      />
    </>
  );
};

export default ShareGroupButton;
