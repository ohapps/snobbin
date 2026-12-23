import { SnobGroup } from "@/types/snobGroup";
import { getGroupInitials } from "@/utils/get-group-initials";
import { cloudinaryCrossOrigin } from "@/utils/image-cors";
import { styled, Avatar as MuiAvatar } from "@mui/material";

const Avatar = styled(MuiAvatar)(({ theme }) => ({
  width: theme.spacing(6),
  height: theme.spacing(6),
  fontSize: "22px",
  backgroundColor: theme.palette.primary.dark,
}));

const GroupAvatar = ({
  group,
  size,
  imaageOverrideUrl,
}: {
  group: Pick<SnobGroup, "name" | "pictureUrl">;
  size: "small" | "regular" | "medium" | "large";
  imaageOverrideUrl?: string;
}) => {
  const style = {
    small: { width: 32, height: 32, fontSize: "12px" },
    regular: { width: 48, height: 48, fontSize: "18px" },
    medium: { width: 64, height: 64, fontSize: "24px" },
    large: { width: 120, height: 120, fontSize: "48px" },
  }[size];

  const src = imaageOverrideUrl ?? group.pictureUrl ?? "";

  return (
    <Avatar
      alt="group avatar"
      src={src}
      imgProps={{ crossOrigin: cloudinaryCrossOrigin(src) }}
      sx={style}
    >
      {getGroupInitials(group)}
    </Avatar>
  );
};

export default GroupAvatar;
