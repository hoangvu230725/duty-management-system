import { lazy } from 'react';

// project imports
import Loadable from 'components/Loadable';

// jwt auth
const TaoDanhSachPhongHoc = Loadable(lazy(() => import('pages/Tao_DSPH/TaoDanhSachPhongHoc')));

const TaoDanhSachPhongHocRoutes = {
  path: '/',
  children: [

    {
      path: '/taodsphong',
      element: <TaoDanhSachPhongHoc />
    }
  ]
};

export default TaoDanhSachPhongHocRoutes;
