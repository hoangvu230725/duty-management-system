import { lazy } from 'react';

// project imports
import Loadable from 'components/Loadable';
import AdminLayout from 'layout/Admin';

// render - Admin Dashboard
const AdminDashboard = Loadable(lazy(() => import('pages/admin/dashboard')));

// render - Appointment Statistics
const AppointmentStatistics = Loadable(lazy(() => import('pages/admin/AppointmentStatistics')));

// render - Appointment Statistics by Lecturer
const AppointmentStatisticsByLecturer = Loadable(lazy(() => import('pages/admin/AppointmentStatisticsByLecturer')));

// render - Appointment Search
const AppointmentSearch = Loadable(lazy(() => import('pages/admin/AppointmentSearch')));

// render - User Role Statistics
const UserRoleStatistics = Loadable(lazy(() => import('pages/admin/UserRoleStatistics')));

// render - Notifications
const NotificationList = Loadable(lazy(() => import('pages/admin/notifications/NotificationList')));
const SendNotificationAll = Loadable(lazy(() => import('pages/admin/notifications/SendNotificationAll')));
const SendNotificationGroup = Loadable(lazy(() => import('pages/admin/notifications/SendNotificationGroup')));

// ==============================|| ADMIN ROUTING ||============================== //

const AdminRoutes = {
    path: '/admin',
    element: <AdminLayout />,
    children: [
        {
            path: '/admin',
            element: <AdminDashboard />
        },
        {
            path: '/admin/dashboard',
            element: <AdminDashboard />
        },
        {
            path: '/admin/appointment-statistics',
            element: <AppointmentStatistics />
        },
        {
            path: '/admin/appointment-statistics-by-lecturer',
            element: <AppointmentStatisticsByLecturer />
        },
        {
            path: '/admin/appointment-search',
            element: <AppointmentSearch />
        },
        {
            path: '/admin/user-role-statistics',
            element: <UserRoleStatistics />
        },
        {
            path: '/admin/notifications',
            element: <NotificationList />
        },
        {
            path: '/admin/notifications/send-all',
            element: <SendNotificationAll />
        },
        {
            path: '/admin/notifications/send-group',
            element: <SendNotificationGroup />
        }
    ]
};

export default AdminRoutes;
