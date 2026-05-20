// project imports
import NavCard from '../Dashboard/Drawer/DrawerContent/NavCard';
import Navigation from '../Dashboard/Drawer/DrawerContent/Navigation';
import SimpleBar from 'components/third-party/SimpleBar';
import { useGetMenuMaster } from 'api/menu';
import adminMenuItems from 'menu-items/admin';

// ==============================|| ADMIN DRAWER CONTENT ||============================== //

export default function AdminDrawerContent() {
  const { menuMaster } = useGetMenuMaster();
  const drawerOpen = menuMaster.isDashboardDrawerOpened;

  return (
    <>
      <SimpleBar sx={{ '& .simplebar-content': { display: 'flex', flexDirection: 'column' } }}>
        <Navigation menuItems={adminMenuItems} />
      </SimpleBar>
    </>
  );
}
