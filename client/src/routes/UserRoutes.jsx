import { lazy } from 'react';

// project imports
import Loadable from 'components/Loadable';
import UserLayout from 'layout/User';
import Them_gopy from '../pages/user/gopy/Them_gopy';
import Xoa_gopy from '../pages/user/gopy/Xoa_gopy';
import Sua_gopy from '../pages/user/gopy/Sua_gopy';
import AI from '../pages/user/AIchatbot/AI';
import FeedbackAppointment from '../pages/user/feedback/feedback_buoihen';
import LichSuBuoiHen from '../pages/user/lichsubuoihen/lichsu_buoihen';
import NhanThongBaoLichHenMoi from '../pages/user/ThongBaoLichHenMoi/thong-bao-lich-hen-moi';
import ThongBaoThayDoiLich from '../pages/user/GuiThongBaoThayDoiLich/ThongBaoDoiLich';
import Trangchu from '../pages/user/trangchu/HomeSchedule';
import DanhSachLichHen from '../pages/user/danhsachlichhen/danhsachlichhen';
// render - User Dashboard
const UserDashboard = Loadable(lazy(() => import('pages/user/dashboard')));
const MyAppointments = Loadable(lazy(() => import('pages/student/MyAppointments')));
const LecturerMyAppointments = Loadable(lazy(() => import('pages/lecturer/LecturerMyAppointments')));

// ==============================|| USER ROUTING ||============================== //

const UserRoutes = {
  path: '/user',
  element: <UserLayout />,
  children: [
    {
      path: '/user',
      element: <UserDashboard />
    },
    {
      path: '/user/dashboard',
      element: <UserDashboard />
    },
    {
      path: 'gopy',
      element: <Them_gopy />
    },
    {
      path: 'gopy/danhsachgopy',
      element: <Xoa_gopy />
    },
    {
      path: 'gopy/suagopy/:id',
      element: <Sua_gopy />
    },
    {
      path: 'chatbot',
      element: <AI />
    },
    {
      path: 'danhgia',
      element: <FeedbackAppointment />
    },
    {
      path: 'my-appointments',
      element: <MyAppointments />
    },
    {
      path: 'lecturer-appointments',
      element: <LecturerMyAppointments />
    },
    {
      path: 'LichSuBuoiHen',
      element: <LichSuBuoiHen />
    },
    {
      path: 'LichHenMoi',
      element: <NhanThongBaoLichHenMoi />
    },
    {
        path: 'ThongBaoThayDoiLich/:id',
        element: <ThongBaoThayDoiLich />
      },
    {
      path: 'trangchu',
      element:
      <>
      <Trangchu />
      <AI /></> 
    },
    {
      path: 'danhsachlichhen',
      element: <DanhSachLichHen />
    }
  ]
};

export default UserRoutes;
