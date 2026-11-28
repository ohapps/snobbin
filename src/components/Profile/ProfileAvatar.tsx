import { Snob } from "@/types/snob";
import Avatar from "@mui/material/Avatar";
import { cloudinaryCrossOrigin } from "@/utils/image-cors";

export default function ProfileAvatar({
  snob,
  size,
  imaageOverrideUrl,
}: {
  snob: Snob;
  size: "small" | "medium" | "large";
  imaageOverrideUrl?: string;
}) {
  const style = {
    small: { width: 32, height: 32, fontSize: "12px" },
    medium: { width: 72, height: 72, fontSize: "28px" },
    large: { width: 120, height: 120, fontSize: "48px" },
  }[size];

  const fallbackText =
    snob.firstName && snob.lastName
      ? `${snob.firstName.charAt(0).toUpperCase()}${snob.lastName.charAt(0).toUpperCase()}`
      : snob.email.charAt(0).toUpperCase();

  const src = imaageOverrideUrl ?? snob.pictureUrl ?? "";

  return (
    <Avatar
      alt="profile picture"
      src={src}
      imgProps={{ crossOrigin: cloudinaryCrossOrigin(src) }}
      sx={style}
    >
      {fallbackText}
    </Avatar>
  );
}
