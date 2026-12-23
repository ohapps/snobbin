import { UserProvider } from "@auth0/nextjs-auth0/client";
import AlertInitializer from "./AlertInitializer";
import JotaiInitializer from "./JotaiInitializer";
import ThemeInitializer from "./ThemeInitializer";

/**
 * Providers every page needs, public ones included. Login and offline support
 * are added by `app/(app)/layout.tsx`. `UserProvider` doesn't require a login;
 * it only makes the user available when there is one.
 */
const AppInitializer = ({ children }: { children: React.ReactNode }) => {
  return (
    <ThemeInitializer>
      <UserProvider>
        <JotaiInitializer>
          <AlertInitializer>{children}</AlertInitializer>
        </JotaiInitializer>
      </UserProvider>
    </ThemeInitializer>
  );
};

export default AppInitializer;
