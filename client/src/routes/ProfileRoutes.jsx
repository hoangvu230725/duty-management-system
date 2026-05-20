import { lazy } from 'react';

// project imports
import Loadable from 'components/Loadable';

// jwt auth
const ProfilePage = Loadable(lazy(() => import('pages/profile/profile')));

const profileRoutes = {
  path: '/',
  children: [
    {
      path: '/profile',
      element: <ProfilePage />
    }
  ]
};

export default profileRoutes;
