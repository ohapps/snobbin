import { Box, Typography } from "@mui/material";

const PublicGroupNotFound = () => {
  return (
    <Box sx={{ py: 10, textAlign: "center" }}>
      <Typography component="h1" variant="h5" gutterBottom>
        This group isn&apos;t available
      </Typography>
      <Typography color="text.secondary">
        The link may have been turned off or replaced. Ask the person who sent
        it for a new one.
      </Typography>
    </Box>
  );
};

export default PublicGroupNotFound;
