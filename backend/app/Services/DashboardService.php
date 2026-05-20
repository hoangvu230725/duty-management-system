<?php

namespace App\Services;

use App\Models\LichTrucGiangVien;
use App\Models\User;
use App\Models\Khoa;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class DashboardService
{
    /**
     * Get dashboard statistics
     */
    public function getStatistics(array $filters = []): array
    {
        return [
            'summary' => $this->getSummaryStats($filters),
            'appointmentsByStatus' => $this->getAppointmentsByStatus($filters),
            'appointmentsByDepartment' => $this->getAppointmentsByDepartment($filters),
            'appointmentsByTime' => $this->getAppointmentsByTime($filters),
            'topLecturers' => $this->getTopLecturers($filters),
            'departmentCancellationRate' => $this->getDepartmentCancellationRate($filters),
            'usersByRole' => $this->getUsersByRole()
        ];
    }

    /**
     * Get summary statistics
     */
    private function getSummaryStats(array $filters): array
    {
        $query = LichTrucGiangVien::query();
        $this->applyFilters($query, $filters);

        $total = $query->count();
        $confirmed = (clone $query)->where('trang_thai', 'hoan_thanh')->count();
        $cancelled = (clone $query)->where('trang_thai', 'huy')->count();
        $pending = (clone $query)->where('trang_thai', 'dang_truc')->count();

        $confirmRate = $total > 0 ? round(($confirmed / $total) * 100, 2) : 0;
        $cancelRate = $total > 0 ? round(($cancelled / $total) * 100, 2) : 0;

        $totalUsers = User::count();
        $students = User::where('id', '>', 0)->count(); // TODO: Add role field
        $teachers = 0; // TODO: Implement when role field exists
        $admins = 0; // TODO: Implement when role field exists

        return [
            'totalAppointments' => $total,
            'confirmedAppointments' => $confirmed,
            'cancelledAppointments' => $cancelled,
            'pendingAppointments' => $pending,
            'confirmationRate' => $confirmRate,
            'cancellationRate' => $cancelRate,
            'totalUsers' => $totalUsers,
            'students' => $students,
            'teachers' => $teachers,
            'admins' => $admins
        ];
    }

    /**
     * Get appointments grouped by status
     */
    private function getAppointmentsByStatus(array $filters): array
    {
        $query = LichTrucGiangVien::query();
        $this->applyFilters($query, $filters);

        $statuses = $query->select('trang_thai', DB::raw('count(*) as total'))
            ->groupBy('trang_thai')
            ->get();

        return $statuses->map(fn($status) => [
            'status' => $status->trang_thai,
            'count' => $status->total
        ])->toArray();
    }

    /**
     * Get appointments grouped by department
     */
    private function getAppointmentsByDepartment(array $filters): array
    {
        // TODO: Add khoa_id to lichtruc_giangvien table
        // For now, return mock data
        return [
            [
                'departmentId' => 1,
                'departmentName' => 'Công nghệ thông tin',
                'count' => 0
            ]
        ];
    }

    /**
     * Get appointments grouped by time period
     */
    private function getAppointmentsByTime(array $filters): array
    {
        $query = LichTrucGiangVien::query();
        $this->applyFilters($query, $filters);

        $period = $filters['timePeriod'] ?? 'day';
        
        $groupFormat = match($period) {
            'week' => '%Y-%u',
            'month' => '%Y-%m',
            default => '%Y-%m-%d'
        };

        $appointments = $query->select(
                DB::raw("DATE_FORMAT(ngay, '{$groupFormat}') as period"),
                DB::raw('count(*) as total')
            )
            ->whereNotNull('ngay')
            ->groupBy('period')
            ->orderBy('period', 'asc')
            ->get();

        return $appointments->map(fn($item) => [
            'period' => $item->period,
            'count' => $item->total
        ])->toArray();
    }

    /**
     * Get top lecturers by appointment count
     */
    private function getTopLecturers(array $filters): array
    {
        $query = LichTrucGiangVien::query();
        $this->applyFilters($query, $filters);

        $limit = $filters['limit'] ?? 10;

        $lecturers = $query->select('giangvien_id', DB::raw('count(*) as total'))
            ->whereNotNull('giangvien_id')
            ->groupBy('giangvien_id')
            ->orderBy('total', 'desc')
            ->limit($limit)
            ->get();

        return $lecturers->map(function($lecturer) {
            $user = User::find($lecturer->giangvien_id);
            return [
                'lecturerId' => $lecturer->giangvien_id,
                'lecturerName' => $user->user_name ?? 'Không xác định',
                'appointmentCount' => $lecturer->total
            ];
        })->toArray();
    }

    /**
     * Get department cancellation rates
     */
    private function getDepartmentCancellationRate(array $filters): array
    {
        // TODO: Add khoa_id to lichtruc_giangvien table
        // For now, return mock data
        $departments = Khoa::all();

        return $departments->map(function($dept) {
            return [
                'departmentId' => $dept->id,
                'departmentName' => $dept->ten_khoa,
                'totalAppointments' => 0,
                'cancelledAppointments' => 0,
                'cancellationRate' => 0
            ];
        })->toArray();
    }

    /**
     * Get users grouped by role
     */
    private function getUsersByRole(): array
    {
        // TODO: Implement when role field is added to users table
        $totalUsers = User::count();

        return [
            [
                'role' => 'Sinh viên',
                'count' => $totalUsers // Temporary: all users
            ],
            [
                'role' => 'Giảng viên',
                'count' => 0
            ],
            [
                'role' => 'Admin',
                'count' => 0
            ]
        ];
    }

    /**
     * Apply filters to query
     */
    private function applyFilters($query, array $filters): void
    {
        // Note: khoa_id field doesn't exist in lichtruc_giangvien table yet
        // Uncomment when field is added
        // if (!empty($filters['departmentId'])) {
        //     $query->where('khoa_id', $filters['departmentId']);
        // }

        if (!empty($filters['lecturerId'])) {
            $query->where('giangvien_id', $filters['lecturerId']);
        }

        if (!empty($filters['dateFrom'])) {
            $query->where('ngay', '>=', $filters['dateFrom']);
        }

        if (!empty($filters['dateTo'])) {
            $query->where('ngay', '<=', $filters['dateTo']);
        }

        if (!empty($filters['status'])) {
            $query->where('trang_thai', $filters['status']);
        }
    }
}
