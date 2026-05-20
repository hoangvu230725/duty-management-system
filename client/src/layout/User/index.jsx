import { useEffect } from "react";
import { Outlet } from "react-router-dom";
import useMediaQuery from "@mui/material/useMediaQuery";
import Box from "@mui/material/Box";

// project imports
import UserDrawer from "./UserDrawer";
import Header from "../../components/Header/header";
import Footer from "../../components/Footer/footer";
import Loader from "components/Loader";
import { handlerDrawerOpen, useGetMenuMaster } from "api/menu";

// ==============================|| USER LAYOUT ||============================== //

export default function UserLayout() {
  const { menuMasterLoading } = useGetMenuMaster();
  const downXL = useMediaQuery((theme) => theme.breakpoints.down("xl"));

  // Responsive drawer
  useEffect(() => {
    handlerDrawerOpen(!downXL);
  }, [downXL]);

  if (menuMasterLoading) return <Loader />;

  return (
    <>
      <Header />

      {/* Bọc phần nội dung trang bằng Box để tránh lỗi layout */}
      <Box component="main" sx={{ minHeight: "80vh", p: 2 }}>
        <Outlet />
      </Box>

      <Footer />
    </>
  );
}
