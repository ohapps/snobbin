import { Box, LinearProgress, Typography } from "@mui/material";
import { SnobGroup, SnobGroupAttributeSummary } from "@/types/snobGroup";
import SectionCard from "@/components/Card/SectionCard";

const TOP_COUNT = 5;

const GroupAttributeSummary = ({
  group,
  attributeSummary,
}: {
  group: SnobGroup;
  attributeSummary: SnobGroupAttributeSummary[];
}) => {
  const getTopAttributes = (attributeId: string) => {
    return attributeSummary
      .filter(
        (attr) =>
          attr.attributeId === attributeId && Boolean(attr.attributeValue),
      )
      .sort((a, b) => b.count - a.count)
      .slice(0, TOP_COUNT);
  };

  if (group.attributes.length === 0) return null;

  return (
    <SectionCard title="Most common">
      {group.attributes.map((attribute) => {
        const top = getTopAttributes(attribute.id);
        const max = top[0]?.count ?? 0;
        return (
          <Box key={attribute.id} sx={{ "& + &": { mt: 2 } }}>
            <Typography
              component="h3"
              variant="overline"
              color="text.secondary"
              sx={{ display: "block", lineHeight: 2 }}
            >
              {attribute.name}
            </Typography>
            {top.length === 0 && (
              <Typography variant="body2" color="text.secondary">
                No values yet.
              </Typography>
            )}
            {top.map((attr) => (
              <Box key={attr.attributeValue} sx={{ py: 0.5 }}>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 1,
                    fontSize: 14,
                  }}
                >
                  <span>{attr.attributeValue}</span>
                  <Typography variant="body2" color="text.secondary">
                    {attr.count} {attr.count === 1 ? "item" : "items"}
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={max ? (attr.count / max) * 100 : 0}
                  aria-hidden="true"
                  sx={{
                    height: 6,
                    borderRadius: 3,
                    mt: 0.5,
                    bgcolor: "#e3edf5",
                  }}
                />
              </Box>
            ))}
          </Box>
        );
      })}
    </SectionCard>
  );
};

export default GroupAttributeSummary;
