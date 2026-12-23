"use client";

import { AppBar, Button } from "@mui/material";
import { useUser } from "@auth0/nextjs-auth0/client";
import { HeaderItemsWrapper, Toolbar } from "@/components/Header/HeaderBar";
import Logo from "@/components/Header/Logo";
import MainNavigation from "@/components/Header/MainNavigation";

/**
 * Header for pages that don't need a login. Signed-in visitors get the usual
 * links back into the app; everyone else can log in.
 */
const PublicHeader = () => {
  const { user, isLoading } = useUser();

  return (
    <AppBar position="sticky" elevation={0}>
      <Toolbar>
        <HeaderItemsWrapper sx={{ alignSelf: "stretch" }}>
          <Logo />
          {user && <MainNavigation />}
        </HeaderItemsWrapper>
        {!user && !isLoading && (
          <Button
            color="inherit"
            href="/api/auth/login"
            sx={{ textTransform: "none" }}
          >
            Log in
          </Button>
        )}
      </Toolbar>
    </AppBar>
  );
};

export default PublicHeader;
