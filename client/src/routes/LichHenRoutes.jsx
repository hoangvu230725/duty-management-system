import { lazy } from 'react';

// project imports
import Loadable from 'components/Loadable';

// jwt auth
const LichHenPage = Loadable(lazy(() => import('pages/lichhen/lichhenlist')));
const DatLichHenPage = Loadable(lazy(() => import('pages/lichhen/datlichhen')));

const lichHenRoutes = {
  path: '/',
  children: [
    {
      path: '/lichhenlist',
      element: <LichHenPage />
    },
    {
      path: '/datlichhen',
      element: <DatLichHenPage />
    }
  ]
};

export default lichHenRoutes;
