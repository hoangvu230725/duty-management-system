import { lazy } from 'react';

// project imports
import Loadable from 'components/Loadable';

// jwt auth
const GioiThieuPage = Loadable(lazy(() => import('pages/gioithieu/gioithieu')));

const gioithieuRoutes = {
  path: '/',
  children: [
    {
      path: '/gioithieu',
      element: <GioiThieuPage />,
    },
  ],
};

export default gioithieuRoutes;
