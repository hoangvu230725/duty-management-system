import { lazy } from 'react';

// project imports
import Loadable from 'components/Loadable';

// jwt auth
const ThongBaoNewPage = Loadable(lazy(() => import('pages/thongbaonew/crud_thongbaonew')));

const thongBaoNewRoutes = {
  path: '/',
  children: [
    {
      path: '/thongbaonew',
      element: <ThongBaoNewPage />
    }
  ]
};

export default thongBaoNewRoutes;
