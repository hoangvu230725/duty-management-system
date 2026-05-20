<?php

namespace App\Services;

use App\Models\LichHen;
use App\Models\Khoa;
use Illuminate\Support\Facades\DB;

class AppointmentStatisticsService
{
    /**
     * Get statistics with actual data from database
     */
    public function getStatisticsByDepartmentWithData(array $filters = []): array
    {
        $query = LichHen::query()
            ->join('lichtruc_giangvien', 'lichhen.lichtruc_id', '=', 'lichtruc_giangvien.id')
            ->join('khoa', 'lichtruc_giangvien.khoa_id', '=', 'khoa.id')
            ->select(
                'khoa.id as khoa_id',
                'khoa.ten_khoa as khoa_name',
                DB::raw('COUNT(lichhen.id) as total'),
                DB::raw('SUM(CASE WHEN lichhen.trang_thai = "cho_duyet" THEN 1 ELSE 0 END) as dang_cho'),
                DB::raw('SUM(CASE WHEN lichhen.trang_thai = "da_duyet" THEN 1 ELSE 0 END) as da_xac_nhan'),
                DB::raw('SUM(CASE WHEN lichhen.trang_thai = "huy" THEN 1 ELSE 0 END) as da_huy'),
                DB::raw('SUM(CASE WHEN lichhen.trang_thai = "hoan_thanh" THEN 1 ELSE 0 END) as hoan_thanh')
            )
            ->groupBy('khoa.id', 'khoa.ten_khoa');
        
        // Apply filters
        $this->applyFilters($query, $filters);

        // Get statistics
        $statistics = $query->get()->map(function ($item) {
            return [
                'khoa_id' => $item->khoa_id,
                'khoa_name' => $item->khoa_name,
                'total' => (int) $item->total,
                'dang_cho' => (int) $item->dang_cho,
                'da_xac_nhan' => (int) $item->da_xac_nhan,
                'da_huy' => (int) $item->da_huy,
                'hoan_thanh' => (int) $item->hoan_thanh
            ];
        });

        // Filter out departments with no appointments if needed
        if (!empty($filters['hide_empty'])) {
            $statistics = $statistics->filter(fn($item) => $item['total'] > 0);
        }

        // Sort by total descending
        $statistics = $statistics->sortByDesc('total');

        return [
            'departments' => $statistics->values()->toArray(),
            'chart_data' => $this->prepareChartData($statistics->toArray()),
            'summary' => $this->calculateSummary($statistics->toArray())
        ];
    }

    /**
     * Prepare data for charts
     */
    private function prepareChartData(array $statistics): array
    {
        // Sort by total descending
        usort($statistics, fn($a, $b) => $b['total'] <=> $a['total']);

        // Take top 10, group rest as "Khác"
        $top10 = array_slice($statistics, 0, 10);
        $rest = array_slice($statistics, 10);

        $chartData = array_map(fn($item) => [
            'label' => $item['khoa_name'],
            'value' => $item['total']
        ], $top10);

        // Add "Khác" if there are more than 10 departments
        if (count($rest) > 0) {
            $otherTotal = array_sum(array_column($rest, 'total'));
            if ($otherTotal > 0) {
                $chartData[] = [
                    'label' => 'Khác',
                    'value' => $otherTotal
                ];
            }
        }

        return $chartData;
    }

    /**
     * Calculate summary statistics
     */
    private function calculateSummary(array $statistics): array
    {
        return [
            'total_departments' => count($statistics),
            'total_appointments' => array_sum(array_column($statistics, 'total')),
            'total_pending' => array_sum(array_column($statistics, 'dang_cho')),
            'total_confirmed' => array_sum(array_column($statistics, 'da_xac_nhan')),
            'total_cancelled' => array_sum(array_column($statistics, 'da_huy')),
            'total_completed' => array_sum(array_column($statistics, 'hoan_thanh'))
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

        if (!empty($filters['format']) && $filters['format'] !== 'all') {
            $formatMap = [
                'online' => 'online',
                'offline' => 'truc_tiep'
            ];
            
            $dbFormat = $formatMap[$filters['format']] ?? $filters['format'];
            $query->where('lichhen.hinh_thuc', $dbFormat);
        }
    }
}
