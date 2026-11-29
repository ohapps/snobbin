import ActivityIcon from "@mui/icons-material/Assessment";
import GroupsIcon from "@mui/icons-material/People";
import { AppRoutes } from "@/config/appRoutes";

/** Primary destinations shown in the header (icon-only on phones). */
export const primaryNavLinks = [
  { href: AppRoutes.ACTIVITY, label: "Activity", Icon: ActivityIcon },
  { href: AppRoutes.GROUPS, label: "Groups", Icon: GroupsIcon },
];

export const isActiveRoute = (pathname: string | null, href: string) =>
  Boolean(pathname && (pathname === href || pathname.startsWith(`${href}/`)));
