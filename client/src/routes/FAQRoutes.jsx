import { lazy } from 'react';

// project imports
import Loadable from 'components/Loadable';

// jwt auth
const CrudFAQPage = Loadable(lazy(() => import('pages/FAQ/crudFAQ')));
const ClientFAQPage = Loadable(lazy(() => import('pages/FAQ/client_FAQ')));

const FAQRoutes = {
  path: '/',
  children: [
    {
      path: '/client_FAQ',
      element: <ClientFAQPage /> // chữ hoa đầu
    },
    {
      path: '/crudFAQ',
      element: <CrudFAQPage /> // chữ hoa đầu
    }
  ]
};

export default FAQRoutes;



