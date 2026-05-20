import { lazy } from 'react';

// project imports
import Loadable from 'components/Loadable';
import LecLayout from 'layout/lecturer';

// render - User Dashboard
const LecDashboard = Loadable(lazy(() => import('pages/lecturer/quanly_lichtruc/quanly_lichtruc')));
const RegisterSchedule = Loadable(lazy(() => import('pages/lecturer/dangky_lichtruc/dangky_lichtruc')));
const ScheduleDetail = Loadable(lazy(() => import('pages/lecturer/chitiet_lichtruc/chitiet_lichtruc')));
const CancelShift = Loadable(lazy(() => import('pages/lecturer/huy_lichtruc/huy_lichtruc')));
const CancelAppointment = Loadable(lazy(() => import('pages/lecturer/huy_lichhen/huy_lichhen')));
const HistoryPage = Loadable(lazy(() => import('pages/lecturer/lichsu_lichtruc/lichsu_lichtruc')));
const FixedTimeSlots = Loadable(lazy(() => import('pages/lecturer/cauhinh_khunggio/cauhinh_khunggio')));
const AddTimeSlot = Loadable(lazy(() => import('pages/lecturer/them_khunggio/them_khunggio')));
const CompletionSchedule = Loadable(lazy(() => import('pages/lecturer/duyet_lichtruc/duyet_lichtruc')));
const ApproveSchedule = Loadable(lazy(() => import('pages/lecturer/duyet_lichhen/duyet_lichhen')));
const PersonalStatistics = Loadable(lazy(() => import('pages/lecturer/baocao_thongke/baocao_thongke')));
// ==============================|| USER ROUTING ||============================== //

const UserRoutes = {
    path: '/lichtruc',
    element: <LecLayout />,
    children: [
        {
            index: true,
            element: <LecDashboard />
        },
        {
            path: 'dang-ky',
            element: <RegisterSchedule />
        },
        {
            path: 'chi-tiet/:id',
            element: <ScheduleDetail />
        },
        {
            path: 'huy-ca-truc',
            element: <CancelShift />
        },
        {
            path: 'huy-lich-hen',
            element: <CancelAppointment />
        },
        {
            path: 'lich-su',
            element: <HistoryPage />
        },
        {
            path: 'khung-gio',
            element: <FixedTimeSlots />
        },
        {
            path: 'them-khung-gio',
            element: <AddTimeSlot />
        },
        {
            path: 'hoan-thanh',
            element: <CompletionSchedule />
        },
        {
            path: 'duyet-lich',
            element: <ApproveSchedule />
        },
        {
            path: 'bao-cao-thong-ke',
            element: <PersonalStatistics />
        }
    ]
};

export default UserRoutes;
