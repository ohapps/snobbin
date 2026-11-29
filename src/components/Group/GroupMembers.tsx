import { Box, Divider, Typography } from "@mui/material";
import { SnobGroup, SnobGroupRole } from "@/types/snobGroup";
import SectionCard from "@/components/Card/SectionCard";
import GroupMemberDetails from "./GroupMemberDetails";

const GroupMembers = ({
  group,
  readOnly = false,
}: {
  group: SnobGroup;
  /** Offline read-only mode: hide member management. */
  readOnly?: boolean;
}) => {
  const disabled = group.members.filter(
    (member) => member.role === SnobGroupRole.DISABLED,
  ).length;
  const active = group.members.length - disabled;

  return (
    <SectionCard
      title="Members"
      action={
        <Typography variant="body2" color="text.secondary">
          {active} active{disabled > 0 ? ` · ${disabled} disabled` : ""}
        </Typography>
      }
    >
      {group.members.map((member, index) => (
        <Box key={member.snob.id}>
          {index > 0 && <Divider sx={{ borderColor: "#edf3f8" }} />}
          <Box sx={{ py: 0.5 }}>
            <GroupMemberDetails
              member={member}
              group={group}
              readOnly={readOnly}
            />
          </Box>
        </Box>
      ))}
    </SectionCard>
  );
};

export default GroupMembers;
