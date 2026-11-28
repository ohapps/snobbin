import React from "react";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import ListItemIcon from "@mui/material/ListItemIcon";
import LogoutIcon from "@mui/icons-material/Logout";
import ProfileIcon from "@mui/icons-material/Person";
import { AppRoutes } from "@/config/appRoutes";
import { Link, styled } from "@mui/material";
import ProfileAvatar from "@/components/Profile/ProfileAvatar";
import { Snob } from "@/types/snob";
import PwaInstallButton from "@/components/Header/PwaInstallButton";
import { useOfflineLogout } from "@/hooks/useOfflineLogout";

export const NavLink = styled(Link)(({ theme }) => ({
  textDecoration: "none",
  color: theme.palette.common.black,
  width: theme.spacing(12),
}));

// Shown at every size: on phones it is where Profile, Logout and Install live
// now that the hamburger menu is replaced by header icons.
export const Container = styled("div")(() => ({
  display: "block",
}));

const UserMenu = ({ snob }: { snob: Snob }) => {
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const onLogout = useOfflineLogout();
  const open = Boolean(anchorEl);

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  return (
    <Container>
      <IconButton
        onClick={handleClick}
        size="small"
        sx={{ ml: 2 }}
        aria-controls={open ? "account-menu" : undefined}
        aria-haspopup="true"
        aria-expanded={open ? "true" : undefined}
      >
        <ProfileAvatar snob={snob} size="small" />
      </IconButton>
      <Menu
        anchorEl={anchorEl}
        id="account-menu"
        open={open}
        onClose={handleClose}
        onClick={handleClose}
      >
        <MenuItem>
          <ListItemIcon>
            <ProfileIcon fontSize="small" />
          </ListItemIcon>
          <NavLink href={AppRoutes.PROFILE}>Profile</NavLink>
        </MenuItem>
        <PwaInstallButton />
        <MenuItem>
          <ListItemIcon>
            <LogoutIcon fontSize="small" />
          </ListItemIcon>
          <NavLink href={AppRoutes.LOGOUT} onClick={onLogout}>
            Logout
          </NavLink>
        </MenuItem>
      </Menu>
    </Container>
  );
};

export default UserMenu;
