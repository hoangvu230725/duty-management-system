// assets
import { DashboardOutlined, CalendarOutlined, ClockCircleOutlined, HistoryOutlined, UserOutlined } from '@ant-design/icons';

// icons
const icons = {
  DashboardOutlined,
  CalendarOutlined,
  ClockCircleOutlined,
  HistoryOutlined,
  UserOutlined
};

// ==============================|| MENU ITEMS - USER DASHBOARD ||============================== //

const userDashboard = {
  id: 'user-group',
  title: 'User Navigation',
  type: 'group',
  children: [
    {
      id: 'user-dashboard',
      title: 'Dashboard',
      type: 'item',
      url: '/user/dashboard',
      icon: icons.DashboardOutlined,
      breadcrumbs: false
    },
    {
      id: 'user-schedule',
      title: 'My Schedule',
      type: 'item',
      url: '/user/schedule',
      icon: icons.CalendarOutlined,
      breadcrumbs: true
    },
    {
      id: 'user-duties',
      title: 'My Duties',
      type: 'item',
      url: '/user/duties',
      icon: icons.ClockCircleOutlined,
      breadcrumbs: true
    },
    {
      id: 'user-history',
      title: 'Duty History',
      type: 'item',
      url: '/user/history',
      icon: icons.HistoryOutlined,
      breadcrumbs: true
    },
    {
      id: 'user-profile',
      title: 'Profile',
      type: 'item',
      url: '/user/profile',
      icon: icons.UserOutlined,
      breadcrumbs: true
    }
  ]
};

export default userDashboard;
