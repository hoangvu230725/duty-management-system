import { RouterProvider } from 'react-router-dom';

// project imports
import router from 'routes';
import ThemeCustomization from 'themes';

import ScrollTop from 'components/ScrollTop';

import Login from 'pages/auth/Login';


// ==============================|| APP - THEME, ROUTER, LOCAL ||============================== //

export default function App() {
  return (
    <ThemeCustomization>
      <ScrollTop>
        {/* <Login /> */}
        <RouterProvider router={router} />
      </ScrollTop>
    </ThemeCustomization>
  );
}
