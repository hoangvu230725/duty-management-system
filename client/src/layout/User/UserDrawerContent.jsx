// project imports
import NavCard from '../Dashboard/Drawer/DrawerContent/NavCard';
import Navigation from '../Dashboard/Drawer/DrawerContent/Navigation';
import SimpleBar from 'components/third-party/SimpleBar';
import { useGetMenuMaster } from 'api/menu';
import userMenuItems from 'menu-items/user';

// ==============================|| USER DRAWER CONTENT ||============================== //

export default function UserDrawerContent() {
  const { menuMaster } = useGetMenuMaster();
  const drawerOpen = menuMaster.isDashboardDrawerOpened;

  return (
    <>
      <SimpleBar sx={{ '& .simplebar-content': { display: 'flex', flexDirection: 'column' } }}>
        <Navigation menuItems={userMenuItems} />
        {drawerOpen && <NavCard />}
      </SimpleBar>
    </>
  );
}
