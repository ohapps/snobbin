import { Box, styled } from "@mui/material";
import Image from "next/image";
import logoImage from "../../../public/logo.png";

export const LogoContainer = styled(Box)(({ theme }) => ({
  marginRight: theme.spacing(4),
  display: "flex",
  // Phones: a smaller logo leaves room for the nav icons in the same row.
  [theme.breakpoints.down("sm")]: {
    marginRight: theme.spacing(1),
    "& img": { width: 120, height: 20 },
  },
}));

const Logo = () => {
  return (
    <LogoContainer>
      <Image src={logoImage} alt="logo" width={150} height={25} />
    </LogoContainer>
  );
};

export default Logo;
