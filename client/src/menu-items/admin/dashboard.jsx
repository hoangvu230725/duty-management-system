// assets
import {
    DashboardOutlined,
    UserOutlined,
    TeamOutlined,
    CalendarOutlined,
    SettingOutlined,
    BarChartOutlined,
    BellOutlined
} from '@ant-design/icons';

// icons
const icons = {
    DashboardOutlined,
    UserOutlined,
    TeamOutlined,
    CalendarOutlined,
    SettingOutlined,
    BarChartOutlined,
    BellOutlined
};

// ==============================|| MENU ITEMS - ADMIN DASHBOARD ||============================== //

const adminDashboard = {
    id: 'admin-group',
    title: 'Admin Navigation',
    type: 'group',
    children: [
        {
            id: 'admin-dashboard',
            title: 'Dashboard',
            type: 'item',
            url: '/admin/dashboard',
            icon: icons.DashboardOutlined,
            breadcrumbs: false
        },
        {
            id: 'appointment-statistics-group',
            title: 'Thống kê',
            type: 'collapse',
            icon: icons.BarChartOutlined,
            children: [
                {
                    id: 'appointment-statistics',
                    title: 'Theo khoa',
                    type: 'item',
                    url: '/admin/appointment-statistics',
                    breadcrumbs: true
                },
                {
                    id: 'appointment-statistics-by-lecturer',
                    title: 'Theo giảng viên',
                    type: 'item',
                    url: '/admin/appointment-statistics-by-lecturer',
                    breadcrumbs: true
                }
                // 'Lọc lịch hẹn toàn trường' moved to top-level menu items
            ]
        },
        {
            id: 'appointment-search',
            title: 'Lọc lịch hẹn toàn trường',
            type: 'item',
            url: '/admin/appointment-search',
            icon: icons.BarChartOutlined,
            breadcrumbs: true
        },
        {
            id: 'notifications-group',
            title: 'Quản lý thông báo',
            type: 'collapse',
            icon: icons.BellOutlined,
            children: [
                {
                    id: 'notification-list',
                    title: 'Danh sách thông báo',
                    type: 'item',
                    url: '/admin/notifications',
                    breadcrumbs: true
                },
                {
                    id: 'send-notification-all',
                    title: 'Gửi toàn trường',
                    type: 'item',
                    url: '/admin/notifications/send-all',
                    breadcrumbs: true
                },
                {
                    id: 'send-notification-group',
                    title: 'Gửi theo nhóm',
                    type: 'item',
                    url: '/admin/notifications/send-group',
                    breadcrumbs: true
                }
            ]
        },
        {   id: 'FAQ-crud',
            title: 'Quản lý FAQ',
            type: 'item',
            url: '/crudFAQ',
            breadcrumbs: true
        },{
            id: 'QuanLyLichHen_crud',
            title: 'Quản lý Lịch Hẹn',
            type: 'item',
            url: '/user/DanhSachLichHen',
            breadcrumbs: true
        },

        
        {   id: 'DsPhong-crud',
            title: 'Quản lý danh sách phòng học',
            type: 'item',
            url: '/taodsphong',
            breadcrumbs: true
        },
        {   id: 'DsPhong-crud',
            title: 'Quản lý thông báo',
            type: 'item',
            url: '/thongbaonew',
            breadcrumbs: true
        },

    ]
};

export default adminDashboard;
