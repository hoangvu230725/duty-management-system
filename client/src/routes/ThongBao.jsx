import { lazy } from 'react';

// project imports
import Loadable from 'components/Loadable';

// jwt auth
const ThongBaoPage = Loadable(lazy(() => import('pages/thongbao/ThongBao')));

const thongBaoRoutes = {
  path: '/',
  children: [
    {
      path: '/thongbao',
      element: <ThongBaoPage />
    }
  ]
};

export default thongBaoRoutes;
