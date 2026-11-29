"use client";

import { Box, Link, styled } from "@mui/material";
import { usePathname } from "next/navigation";
import { isActiveRoute, primaryNavLinks } from "./navLinks";

export const NavLink = styled(Link, {
  shouldForwardProp: (prop) => prop !== "active",
})<{ active: boolean }>(({ theme, active }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: theme.spacing(1),
  padding: theme.spacing(0, 1.75),
  textDecoration: "none",
  fontSize: 15,
  fontWeight: active ? 500 : 400,
  color: active ? theme.palette.common.white : "rgba(255,255,255,0.85)",
  // Orange underline marks the current section.
  boxShadow: active ? `inset 0 -3px 0 ${theme.palette.secondary.main}` : "none",
  "&:hover": {
    color: theme.palette.common.white,
  },
  // Phones: icon only, to keep the header to one row with no extra nav bar.
  [theme.breakpoints.down("sm")]: {
    minWidth: 44,
    padding: theme.spacing(0, 1),
  },
}));

const Label = styled("span")(({ theme }) => ({
  [theme.breakpoints.down("sm")]: {
    display: "none",
  },
}));

const MainNavigation = () => {
  const pathname = usePathname();

  return (
    <Box
      component="nav"
      aria-label="Main"
      sx={{ display: "flex", alignSelf: "stretch" }}
    >
      {primaryNavLinks.map(({ href, label, Icon }) => {
        const active = isActiveRoute(pathname, href);
        return (
          <NavLink
            key={href}
            href={href}
            active={active}
            aria-label={label}
            aria-current={active ? "page" : undefined}
          >
            <Icon fontSize="small" />
            <Label>{label}</Label>
          </NavLink>
        );
      })}
    </Box>
  );
};

export default MainNavigation;
