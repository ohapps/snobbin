import { Box, Paper, Typography } from "@mui/material";

/** White, softly-shadowed surface with a header row, used on the group page. */
export const surfaceSx = {
  borderRadius: 2,
  boxShadow: "0 1px 2px rgba(13,71,161,0.12)",
  backgroundColor: "common.white",
} as const;

const SectionCard = ({
  title,
  action,
  children,
}: {
  title: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
}) => {
  return (
    <Paper elevation={0} sx={{ ...surfaceSx, p: 2 }}>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1,
          mb: 1.5,
        }}
      >
        <Typography component="h2" sx={{ fontSize: 17, fontWeight: 500 }}>
          {title}
        </Typography>
        {action}
      </Box>
      {children}
    </Paper>
  );
};

export default SectionCard;
