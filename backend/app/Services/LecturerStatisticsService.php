<?php

namespace App\Services;

use App\Models\LichHen;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class LecturerStatisticsService
{
    /**
     * Get appointment statistics by lecturer
     */
    public function getStatisticsByLecturer(array $filters = []): array
    {
        $query = LichHen::query()
            ->join('lichtruc_giangvien', 'lichhen.lichtruc_id', '=', 'lichtruc_giangvien.id')
            ->join('users', 'lichtruc_giangvien.giangvien_id', '=', 'users.id')
            ->select(
                'users.id as lecturer_id',
                'users.user_name as lecturer_name',
                DB::raw('COUNT(lichhen.id) as total_appointments')
            )
            ->groupBy('users.id', 'users.user_name');

        // Apply filters
        $this->applyFilters($query, $filters);

        // Get statistics
        $statistics = $query->get()->map(function ($item) {
            // Get the most common department for this lecturer
            $department = $this->getMostCommonDepartment($item->lecturer_id);
            
            return [
                'lecturer_id' => $item->lecturer_id,
                'lecturer_name' => $item->lecturer_name,
                'department_name' => $department ?? 'Chưa xác định',
                'total_appointments' => (int) $item->total_appointments
            ];
        });

        // Sort by total appointments descending
        $statistics = $statistics->sortByDesc('total_appointments');

        // Prepare chart data (top 50)
        $chartData = $this->prepareChartData($statistics->toArray());

        return [
            'lecturers' => $statistics->values()->toArray(),
            'chart_data' => $chartData,
            'summary' => $this->calculateSummary($statistics->toArray())
        ];
    }

    /**
     * Get the most common department for a lecturer (based on their appointments)
     */
    private function getMostCommonDepartment(int $lecturerId): ?string
    {
        $result = LichHen::query()
            ->join('lichtruc_giangvien', 'lichhen.lichtruc_id', '=', 'lichtruc_giangvien.id')
            ->join('khoa', 'lichtruc_giangvien.khoa_id', '=', 'khoa.id')
            ->where('lichtruc_giangvien.giangvien_id', $lecturerId)
            ->select('khoa.ten_khoa', DB::raw('COUNT(lichhen.id) as count'))
            ->groupBy('khoa.ten_khoa')
            ->orderBy('count', 'desc')
            ->first();

        return $result ? $result->ten_khoa : null;
    }

    /**
     * Prepare chart data - top 50 lecturers
     */
    private function prepareChartData(array $statistics): array
    {
        // Take top 50 for chart
        $top50 = array_slice($statistics, 0, 50);

        return array_map(fn($item) => [
            'label' => $item['lecturer_name'],
            'value' => $item['total_appointments']
        ], $top50);
    }

    /**
     * Calculate summary statistics
     */
    private function calculateSummary(array $statistics): array
    {
        return [
            'total_lecturers' => count($statistics),
            'total_appointments' => array_sum(array_column($statistics, 'total_appointments')),
            'avg_appointments_per_lecturer' => count($statistics) > 0 
                ? round(array_sum(array_column($statistics, 'total_appointments')) / count($statistics), 2)
                : 0,
            'max_appointments' => count($statistics) > 0 
                ? max(array_column($statistics, 'total_appointments'))
                : 0,
            'min_appointments' => count($statistics) > 0 
                ? min(array_column($statistics, 'total_appointments'))
                : 0
        ];
    }

    /**
     * Apply filters to query
     */
    private function applyFilters($query, array $filters): void
    {
        if (!empty($filters['date_from'])) {
            $query->whereDate('lichtruc_giangvien.ngay', '>=', $filters['date_from']);
        }

        if (!empty($filters['date_to'])) {
            $query->whereDate('lichtruc_giangvien.ngay', '<=', $filters['date_to']);
        }

        if (!empty($filters['khoa_id'])) {
            $query->where('lichtruc_giangvien.khoa_id', $filters['khoa_id']);
        }

        if (!empty($filters['status']) && $filters['status'] !== 'all') {
            $statusMap = [
                'dangCho' => 'cho_duyet',
                'daXacNhan' => 'da_duyet',
                'daHuy' => 'huy',
                'hoanThanh' => 'hoan_thanh'
            ];
            
            $dbStatus = $statusMap[$filters['status']] ?? $filters['status'];
            $query->where('lichhen.trang_thai', $dbStatus);
        }
    }
}
