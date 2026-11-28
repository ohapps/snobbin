"use client";

import { useEffect, useState } from "react";
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Typography,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/DeleteOutline";
import SectionCard from "@/components/Card/SectionCard";
import { useSnackbar } from "notistack";
import { OFFLINE_ENABLED } from "@/config/offline";
import { clearOfflineData } from "@/data/local/clear";
import {
  getAllGroupSyncStatesDexie,
  getLocalGroupsDexie,
} from "@/data/local/dexie-repositories";
import { formatBytes, formatRelativeTime } from "@/utils/format-offline";
import { useConnectivity } from "@/hooks/useConnectivity";
import { useOfflineIdentity } from "@/hooks/useOfflineIdentity";

/** Error names meaning on-device storage itself is unavailable. */
const STORAGE_UNAVAILABLE_ERRORS = new Set([
  "MissingAPIError",
  "SecurityError",
  "InvalidStateError",
]);

/** One label/value line in the summary list. */
const Stat = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <Box sx={{ display: "contents" }}>
    <dt>{label}</dt>
    <dd>{value}</dd>
  </Box>
);

const OfflineDataSettings = () => {
  const { online } = useConnectivity();
  const sub = useOfflineIdentity();
  const { enqueueSnackbar } = useSnackbar();
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [usageBytes, setUsageBytes] = useState<number | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [syncStates, setSyncStates] = useState<
    Array<{
      groupId: string;
      name: string;
      lastSyncedAt: string | null;
      complete: boolean;
      totalItems: number | null;
    }>
  >([]);

  useEffect(() => {
    if (!OFFLINE_ENABLED || typeof navigator === "undefined") return;
    let cancelled = false;

    const load = async () => {
      try {
        if (navigator.storage?.estimate) {
          const estimate = await navigator.storage.estimate();
          if (!cancelled) setUsageBytes(estimate.usage ?? 0);
        }
      } catch {
        // Best effort.
      }

      try {
        const [states, groups] = await Promise.all([
          getAllGroupSyncStatesDexie(),
          getLocalGroupsDexie(),
        ]);
        const names = new Map(groups.map((group) => [group.id, group.name]));
        if (!cancelled) {
          setLoadError(null);
          // Only list groups the user can actually see; orphaned sync rows
          // (deleted/left groups) are pruned on the next bootstrap.
          setSyncStates(
            states
              .filter((state) => names.has(state.groupId))
              .map((state) => ({
                groupId: state.groupId,
                name: names.get(state.groupId)!,
                lastSyncedAt: state.lastSyncedAt,
                complete: state.complete,
                totalItems: state.totalItems,
              })),
          );
        }
      } catch (err) {
        // No mirror yet, or the local database could not be opened.
        if (!cancelled) {
          const msg = err instanceof Error ? err.message : String(err);
          const name = err instanceof Error ? err.name : "";
          // Dexie raises MissingAPIError when IndexedDB is absent; browsers
          // raise SecurityError/InvalidStateError when storage is blocked
          // (e.g. some private-browsing modes or disabled site data).
          setLoadError(
            STORAGE_UNAVAILABLE_ERRORS.has(name)
              ? "Offline storage is not available in this browser (IndexedDB is missing or blocked)."
              : msg,
          );
        }
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [sub, online]);

  if (!OFFLINE_ENABLED) return null;

  const handleClear = async () => {
    setClearing(true);
    try {
      await clearOfflineData();
      setShowClearConfirm(false);
      setUsageBytes(0);
      setSyncStates([]);
      enqueueSnackbar("Offline data cleared", { variant: "success" });
      // A hard refresh will re-bootstrap the current user on next online load.
      window.location.reload();
    } catch (err) {
      enqueueSnackbar(
        err instanceof Error ? err.message : "Failed to clear offline data",
        { variant: "error" },
      );
    } finally {
      setClearing(false);
    }
  };

  const lastSynced = syncStates
    .map((s) => s.lastSyncedAt)
    .filter(Boolean)
    .sort()
    .at(-1);

  return (
    <>
      <SectionCard title="Offline data">
        <Box
          component="dl"
          sx={{
            m: 0,
            display: "grid",
            gridTemplateColumns: "1fr auto",
            rowGap: 0.75,
            fontSize: 14,
            "& dt": { color: "text.secondary" },
            "& dd": { m: 0, textAlign: "right" },
          }}
        >
          <Stat
            label="Storage used"
            value={usageBytes === null ? "—" : formatBytes(usageBytes)}
          />
          <Stat
            label="Last synced"
            value={formatRelativeTime(lastSynced ?? null)}
          />
          <Stat label="Groups on this device" value={syncStates.length} />
        </Box>
        {loadError && (
          <Typography
            variant="caption"
            color="error"
            component="p"
            sx={{ mt: 1 }}
          >
            Could not read offline data: {loadError}
          </Typography>
        )}
        {syncStates.length > 0 && (
          <Box
            component="ul"
            sx={{ listStyle: "none", m: 0, mt: 1.5, mx: -2, p: 0 }}
          >
            {syncStates.map((state) => (
              <Box
                component="li"
                key={state.groupId}
                sx={{ px: 2, py: 1, borderTop: "1px solid #edf3f8" }}
              >
                <Typography variant="body2" noWrap sx={{ fontWeight: 500 }}>
                  {state.name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {state.complete ? "Complete" : "Partial"}
                  {state.totalItems ? ` · ${state.totalItems} items` : ""}
                  {" · "}
                  {formatRelativeTime(state.lastSyncedAt)}
                </Typography>
              </Box>
            ))}
          </Box>
        )}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 1,
            mt: 1.5,
            mx: -2,
            px: 2,
            pt: 1.5,
            borderTop: "1px solid #edf3f8",
          }}
        >
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ flex: "1 1 220px" }}
          >
            Removes cached groups, items, rankings, and images from this device.
            {online ? "" : " You'll need to be online again to re-sync."}
          </Typography>
          <Button
            color="warning"
            startIcon={<DeleteIcon />}
            onClick={() => setShowClearConfirm(true)}
            sx={{ borderRadius: 5, textTransform: "none", flex: "none" }}
          >
            Clear offline data
          </Button>
        </Box>
      </SectionCard>

      <Dialog
        open={showClearConfirm}
        onClose={() => setShowClearConfirm(false)}
      >
        <DialogTitle>Clear offline data?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            This removes all cached data on this device for your account.
            You&apos;ll need to be online again to rebuild the offline mirror.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setShowClearConfirm(false)}
            disabled={clearing}
          >
            Cancel
          </Button>
          <Button color="warning" onClick={handleClear} disabled={clearing}>
            {clearing ? <CircularProgress size={18} /> : "Clear"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default OfflineDataSettings;
