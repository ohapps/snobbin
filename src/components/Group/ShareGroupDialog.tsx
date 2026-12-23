"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import EmailIcon from "@mui/icons-material/Email";
import SendIcon from "@mui/icons-material/Send";
import { useSnackbar } from "notistack";
import { resetShareLink } from "@/server/actions/group/reset-share-link";
import { setGroupPublic } from "@/server/actions/group/set-group-public";
import { setGroupPublished } from "@/server/actions/group/set-group-published";
import type { GroupShare, GroupShareResponse } from "@/types/share";
import type { SnobGroup } from "@/types/snobGroup";
import { publicGroupPath } from "@/utils/public-group-path";

/** Actions that break links people may already have been sent. */
type Confirming = "reset" | "turnOff" | null;

const confirmText = {
  reset: "The current link will stop working for everyone who has it.",
  turnOff:
    "The link will stop working. Turning public access on again creates a new one.",
};

const ShareGroupDialog = ({
  group,
  share: serverShare,
  isAdmin,
  open,
  onClose,
}: {
  group: SnobGroup;
  share: GroupShare | null;
  isAdmin: boolean;
  open: boolean;
  onClose: () => void;
}) => {
  const router = useRouter();
  const { enqueueSnackbar } = useSnackbar();
  const [isPending, startTransition] = useTransition();
  const [share, setShare] = useState(serverShare);
  const [confirming, setConfirming] = useState<Confirming>(null);

  useEffect(() => setShare(serverShare), [serverShare]);

  // The dialog only opens after a click, so `window` is always there by then.
  const link =
    open && share
      ? `${window.location.origin}${publicGroupPath(share.token)}`
      : "";
  const canUseShareSheet = open && typeof navigator.share === "function";

  const close = () => {
    setConfirming(null);
    onClose();
  };

  const run = (
    action: () => Promise<GroupShareResponse>,
    successMessage: string,
  ) =>
    startTransition(async () => {
      const result = await action();
      setConfirming(null);
      if (!result.success) {
        enqueueSnackbar("Failed to update sharing", { variant: "error" });
        return;
      }
      setShare(result.share ?? null);
      enqueueSnackbar(successMessage, { variant: "success" });
      // Updates the "Public" label in the header.
      router.refresh();
    });

  const changePublic = (isPublic: boolean) => {
    const groupId = group.id;
    if (!groupId) return;
    run(
      () => setGroupPublic(groupId, isPublic),
      isPublic ? "Public link is on" : "Public link is off",
    );
  };

  const changePublished = (isPublished: boolean) => {
    const groupId = group.id;
    if (!groupId) return;
    run(
      () => setGroupPublished(groupId, isPublished),
      isPublished ? "Shown on Activity" : "Removed from Activity",
    );
  };

  const confirm = () => {
    const groupId = group.id;
    if (!groupId) return;
    if (confirming === "turnOff") changePublic(false);
    else run(() => resetShareLink(groupId), "New link created");
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(link);
      enqueueSnackbar("Link copied", { variant: "success" });
    } catch {
      // No clipboard access (e.g. plain http): the field is still selectable.
      enqueueSnackbar("Couldn't copy. Select the link and copy it instead.", {
        variant: "error",
      });
    }
  };

  const openShareSheet = async () => {
    try {
      await navigator.share({ title: group.name, url: link });
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      enqueueSnackbar("Couldn't open sharing. Copy the link instead.", {
        variant: "error",
      });
    }
  };

  const mailto = `mailto:?subject=${encodeURIComponent(
    `${group.name} on Snobbin`,
  )}&body=${encodeURIComponent(link)}`;

  return (
    <Dialog
      open={open}
      onClose={close}
      fullWidth
      maxWidth="xs"
      aria-labelledby="share-group-title"
    >
      <DialogTitle id="share-group-title">Share {group.name}</DialogTitle>
      <DialogContent>
        {isAdmin && (
          <FormControlLabel
            control={
              <Switch
                checked={Boolean(share)}
                disabled={isPending}
                onChange={(_, checked) =>
                  checked ? changePublic(true) : setConfirming("turnOff")
                }
              />
            }
            label="Anyone with the link can view"
          />
        )}
        <Typography variant="body2" color="text.secondary">
          Visitors don&apos;t need to log in. They can see and search the items,
          photos and overall ratings, but not who rated what, notes or members.
          They can&apos;t change anything.
        </Typography>
        {isAdmin && (
          <>
            <FormControlLabel
              sx={{ mt: 1.5 }}
              control={
                <Switch
                  checked={Boolean(share?.published)}
                  disabled={isPending}
                  onChange={(_, checked) => changePublished(checked)}
                />
              }
              label="Show on Activity"
            />
            <Typography variant="body2" color="text.secondary">
              Lists the group on the Activity page for everyone signed in to
              Snobbin.{!share && " This also turns on the public link."}
            </Typography>
          </>
        )}

        {share && (
          <Box sx={{ mt: 2.5 }}>
            <TextField
              label="Public link"
              value={link}
              fullWidth
              size="small"
              InputProps={{ readOnly: true }}
              onFocus={(event) => event.target.select()}
            />
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 1.5 }}>
              <Button
                variant="contained"
                startIcon={<ContentCopyIcon />}
                onClick={copyLink}
              >
                Copy link
              </Button>
              {canUseShareSheet ? (
                <Button
                  variant="outlined"
                  startIcon={<SendIcon />}
                  onClick={openShareSheet}
                >
                  Send
                </Button>
              ) : (
                <Button
                  variant="outlined"
                  startIcon={<EmailIcon />}
                  href={mailto}
                >
                  Email
                </Button>
              )}
              {isAdmin && (
                <Button
                  color="inherit"
                  disabled={isPending}
                  onClick={() => setConfirming("reset")}
                >
                  Reset link
                </Button>
              )}
            </Box>
          </Box>
        )}

        {confirming && (
          <Alert
            severity="warning"
            sx={{ mt: 2 }}
            action={
              <Box sx={{ display: "flex" }}>
                <Button
                  color="inherit"
                  size="small"
                  disabled={isPending}
                  onClick={() => setConfirming(null)}
                >
                  Cancel
                </Button>
                <Button
                  color="inherit"
                  size="small"
                  disabled={isPending}
                  onClick={confirm}
                >
                  {confirming === "reset" ? "Reset" : "Turn off"}
                </Button>
              </Box>
            }
          >
            {confirming === "turnOff" &&
              share?.published &&
              "The group will be removed from Activity. "}
            {confirmText[confirming]}
          </Alert>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={close}>Done</Button>
      </DialogActions>
    </Dialog>
  );
};

export default ShareGroupDialog;
