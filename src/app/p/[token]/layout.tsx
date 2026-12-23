import PageContainer from "@/components/Page/PageContainer";
import PublicHeader from "@/components/PublicGroup/PublicHeader";

/** Public pages: no login, no offline support. */
const PublicLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <>
      <PublicHeader />
      <PageContainer>{children}</PageContainer>
    </>
  );
};

export default PublicLayout;
