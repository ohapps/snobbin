"use client";

import { AppBar, styled } from "@mui/material";
import { Toolbar as MuiToolbar } from "@mui/material";
import Logo from "./Logo";
import MainNavigation from "./MainNavigation";
import UserMenu from "./UserMenu";
import OfflineIndicator from "@/components/Offline/OfflineIndicator";
import { Snob } from "@/types/snob";

export const HeaderItemsWrapper = styled("div")(() => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
}));

export const Toolbar = styled(MuiToolbar)(() => ({
  justifyContent: "space-between",
}));

const HeaderBar = ({ snob }: { snob: Snob }) => {
  return (
    <AppBar position="sticky" elevation={0}>
      <Toolbar>
        <HeaderItemsWrapper sx={{ alignSelf: "stretch" }}>
          <Logo />
          <MainNavigation />
        </HeaderItemsWrapper>
        <HeaderItemsWrapper>
          <OfflineIndicator />
          <UserMenu snob={snob} />
        </HeaderItemsWrapper>
      </Toolbar>
    </AppBar>
  );
};

export default HeaderBar;
