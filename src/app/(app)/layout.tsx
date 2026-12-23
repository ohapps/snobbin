import AuthInitializer from "@/initializers/AuthInitializer";
import OfflineBootstrapInitializer from "@/initializers/OfflineBootstrapInitializer";
import { PwaProvider } from "@/initializers/PwaInitializer";
import OfflineIdentitySync from "@/components/Offline/OfflineIdentitySync";
import OfflineReconnect from "@/components/Offline/OfflineReconnect";
import PageContainer from "@/components/Page/PageContainer";
import TopHeader from "@/components/Header/TopHeader";

/**
 * Everything that requires a login. New pages belong in this `(app)` folder
 * (it doesn't appear in URLs) unless they are meant to be public.
 */
const AppLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <AuthInitializer>
      <PwaProvider>
        <OfflineIdentitySync />
        <OfflineReconnect />
        <OfflineBootstrapInitializer />
        <TopHeader />
        <PageContainer>{children}</PageContainer>
      </PwaProvider>
    </AuthInitializer>
  );
};

export default AppLayout;
