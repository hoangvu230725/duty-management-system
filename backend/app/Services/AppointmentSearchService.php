<?php

namespace App\Services;

use App\Models\LichHen;
use App\Models\LichTrucGiangVien;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class AppointmentSearchService
{
    /**
     * Search appointments with filters
     */
    public function searchAppointments(array $filters = []): array
    {
        // Set default date range if not provided
        $dateFrom = $filters['date_from'] ?? Carbon::now()->format('Y-m-d');
        $dateTo = $filters['date_to'] ?? Carbon::now()->addDays(30)->format('Y-m-d');

        $query = LichHen::query()
            ->leftJoin('users as sinh_vien', 'lichhen.sinhvien_id', '=', 'sinh_vien.id')
            ->leftJoin('lichtruc_giangvien', 'lichhen.lichtruc_id', '=', 'lichtruc_giangvien.id')
            ->leftJoin('users as giang_vien', 'lichtruc_giangvien.giangvien_id', '=', 'giang_vien.id')
            ->leftJoin('khoa', 'lichtruc_giangvien.khoa_id', '=', 'khoa.id')
            ->leftJoin('khunggio_truc', 'lichtruc_giangvien.gio_id', '=', 'khunggio_truc.id')
            ->leftJoin('phonghoc', 'lichtruc_giangvien.phong_id', '=', 'phonghoc.id')
            ->select(
                'lichhen.id',
                'sinh_vien.user_name as sinh_vien_name',
                'sinh_vien.email as sinh_vien_email',
                'giang_vien.user_name as giang_vien_name',
                'giang_vien.email as giang_vien_email',
                'khoa.ten_khoa as khoa_name',
                'lichtruc_giangvien.ngay as ngay',
                'khunggio_truc.start_time as gio_bat_dau',
                'khunggio_truc.end_time as gio_ket_thuc',
                'phonghoc.ten_phong',
                'lichhen.trang_thai',
                'lichhen.hinh_thuc',
                'lichhen.created_at'
            );

        // Apply filters
        $this->applyFilters($query, $filters, $dateFrom, $dateTo);

        // Get results with pagination info
        $appointments = $query->orderBy('lichtruc_giangvien.ngay', 'asc')
            ->orderBy('khunggio_truc.start_time', 'asc')
            ->get()
            ->map(function ($item) {
                return [
                    'id' => $item->id,
                    'sinh_vien' => [
                        'name' => $item->sinh_vien_name ?? 'N/A',
                        'email' => $item->sinh_vien_email
                    ],
                    'giang_vien' => [
                        'name' => $item->giang_vien_name ?? 'N/A',
                        'email' => $item->giang_vien_email
                    ],
                    'khoa' => $item->khoa_name ?? 'Chưa xác định',
                    'thoi_gian' => $item->ngay . ' ' . ($item->gio_bat_dau ?? ''),
                    'phong' => $item->ten_phong,
                    'trang_thai' => $this->mapStatus($item->trang_thai),
                    'hinh_thuc' => $this->mapHinhThuc($item->hinh_thuc),
                    'created_at' => $item->created_at
                ];
            });

        return [
            'appointments' => $appointments->toArray(),
            'total' => $appointments->count(),
            'filters_applied' => $this->getAppliedFilters($filters)
        ];
    }

    /**
     * Apply filters to query
     */
    private function applyFilters($query, array $filters, string $dateFrom, string $dateTo): void
    {
        // Date range filter
        $query->whereBetween('lichtruc_giangvien.ngay', [$dateFrom, $dateTo]);

        // Khoa filter (multiple)
        if (!empty($filters['khoa_ids']) && is_array($filters['khoa_ids'])) {
            $query->whereIn('lichtruc_giangvien.khoa_id', $filters['khoa_ids']);
        }

        // Giảng viên filter (multiple)
        if (!empty($filters['giang_vien_ids']) && is_array($filters['giang_vien_ids'])) {
            $query->whereIn('lichtruc_giangvien.giangvien_id', $filters['giang_vien_ids']);
        }

        // Sinh viên filter (multiple)
        if (!empty($filters['sinh_vien_ids']) && is_array($filters['sinh_vien_ids'])) {
            $query->whereIn('lichhen.sinhvien_id', $filters['sinh_vien_ids']);
        }

        // Trạng thái filter (multiple)
        if (!empty($filters['trang_thai']) && is_array($filters['trang_thai'])) {
            $statusMap = [
                'Đang chờ' => 'cho_duyet',
                'Đã xác nhận' => 'da_duyet',
                'Đã hủy' => 'huy',
                'Hoàn thành' => 'hoan_thanh'
            ];

            $dbStatuses = array_map(function($status) use ($statusMap) {
                return $statusMap[$status] ?? $status;
            }, $filters['trang_thai']);

            $query->whereIn('lichhen.trang_thai', $dbStatuses);
        }

        // Hình thức filter (multiple)
        if (!empty($filters['hinh_thuc']) && is_array($filters['hinh_thuc'])) {
            $hinhThucMap = [
                'Online' => 'online',
                'Offline' => 'truc_tiep'
            ];

            $dbHinhThucs = array_map(function($ht) use ($hinhThucMap) {
                return $hinhThucMap[$ht] ?? $ht;
            }, $filters['hinh_thuc']);

            $query->whereIn('lichhen.hinh_thuc', $dbHinhThucs);
        }
    }

    /**
     * Map database status to display status
     */
    private function mapStatus(?string $status): string
    {
        $statusMap = [
            'cho_duyet' => 'Đang chờ',
            'da_duyet' => 'Đã xác nhận',
            'huy' => 'Đã hủy',
            'hoan_thanh' => 'Hoàn thành'
        ];

        return $statusMap[$status] ?? 'Không xác định';
    }

    /**
     * Map database hinh_thuc to display format
     */
    private function mapHinhThuc(?string $hinhThuc): string
    {
        $hinhThucMap = [
            'online' => 'Online',
            'truc_tiep' => 'Offline'
        ];

        return $hinhThucMap[$hinhThuc] ?? 'N/A';
    }

    /**
     * Get applied filters summary
     */
    private function getAppliedFilters(array $filters): array
    {
        $applied = [];

        if (!empty($filters['khoa_ids'])) {
            $applied['khoa'] = count($filters['khoa_ids']) . ' khoa';
        }

        if (!empty($filters['giang_vien_ids'])) {
            $applied['giang_vien'] = count($filters['giang_vien_ids']) . ' giảng viên';
        }

        if (!empty($filters['sinh_vien_ids'])) {
            $applied['sinh_vien'] = count($filters['sinh_vien_ids']) . ' sinh viên';
        }

        if (!empty($filters['trang_thai'])) {
            $applied['trang_thai'] = implode(', ', $filters['trang_thai']);
        }

        if (!empty($filters['hinh_thuc'])) {
            $applied['hinh_thuc'] = implode(', ', $filters['hinh_thuc']);
        }

        if (!empty($filters['date_from']) && !empty($filters['date_to'])) {
            $applied['date_range'] = $filters['date_from'] . ' đến ' . $filters['date_to'];
        }

        return $applied;
    }
}
