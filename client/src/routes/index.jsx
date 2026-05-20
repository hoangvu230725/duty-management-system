import { createBrowserRouter } from "react-router-dom";

// project imports
import AdminRoutes from "./AdminRoutes";
import UserRoutes from "./UserRoutes";
import LoginRoutes from "./LoginRoutes";
import LecturerRouter from './LecturerRoutes';
import ProfileRoutes from './ProfileRoutes';
import FAQRoutes from './FAQRoutes';

//import datlichA from "./Datlichtheoca";

import lichHenRoutes from "./LichHenRoutes";
import thongBaoRoutes from "./ThongBao";
import thongBaoNewRoutes from "./ThongBaoNew";
import TaoDanhSachPhongHoc from "./TaoDanhSachPhongHoc";
import gioithieuRoutes from "./GioiThieu";



// ==============================|| ROUTING RENDER ||============================== //

const router = createBrowserRouter(
    [
        AdminRoutes,
        UserRoutes,
        LoginRoutes, 
        LecturerRouter,
        ProfileRoutes,
        FAQRoutes,
        //datlichA,
        lichHenRoutes,
        thongBaoRoutes,
        thongBaoNewRoutes,
        TaoDanhSachPhongHoc,
        gioithieuRoutes,
    ],     
  {
    basename: import.meta.env.VITE_APP_BASE_NAME || "/",
  }
);

export default router;