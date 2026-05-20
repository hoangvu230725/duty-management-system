<?php

namespace App\Services;

use App\Models\LichHen;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class LecturerAppointmentService
{
    /**
     * Lấy danh sách lịch hẹn của giảng viên với các bộ lọc
     * 
     * @param int $lecturerId ID của giảng viên (từ auth)
     * @param array $filters Các bộ lọc
     * @return array
     */
    public function getMyAppointments($lecturerId, $filters = [])
    {
        try {
            // Validation: Đảm bảo date_from <= date_to
            if (isset($filters['date_from']) && isset($filters['date_to'])) {
                $dateFrom = Carbon::parse($filters['date_from']);
                $dateTo = Carbon::parse($filters['date_to']);
                
                if ($dateFrom->greaterThan($dateTo)) {
                    return [
                        'success' => false,
                        'message' => 'Ngày bắt đầu không được lớn hơn ngày kết thúc',
                        'data' => []
                    ];
                }
            }

            // Default date range nếu không có filter
            $dateFrom = isset($filters['date_from']) 
                ? Carbon::parse($filters['date_from']) 
                : Carbon::today();
                
            $dateTo = isset($filters['date_to']) 
                ? Carbon::parse($filters['date_to']) 
                : Carbon::today()->addDays(30);

            // Build query
            $query = LichHen::query()
                ->select([
                    'lichhen.id',
                    'lichhen.hinh_thuc',
                    'lichhen.trang_thai',
                    'lichhen.ly_do_huy',
                    'lichhen.file_dinhkem',
                    'lichhen.created_at',
                    'lichtruc_giangvien.ngay as ngay_hen',
                    'khunggio_truc.start_time as gio_batdau',
                    'khunggio_truc.end_time as gio_ketthuc',
                    'phonghoc.ten_phong as phong',
                    'users.id as sinh_vien_id',
                    'users.user_name as sinh_vien_name',
                    'users.email as sinh_vien_email',
                    'giang_vien.id as giang_vien_id',
                    'giang_vien.user_name as giang_vien_name',
                    'giang_vien.email as giang_vien_email'
                ])
                ->join('lichtruc_giangvien', 'lichhen.lichtruc_id', '=', 'lichtruc_giangvien.id')
                ->join('khunggio_truc', 'lichtruc_giangvien.gio_id', '=', 'khunggio_truc.id')
                ->join('phonghoc', 'lichtruc_giangvien.phong_id', '=', 'phonghoc.id')
                ->join('users', 'lichhen.sinhvien_id', '=', 'users.id')
                ->join('users as giang_vien', 'lichtruc_giangvien.giangvien_id', '=', 'giang_vien.id')
                // QUAN TRỌNG: Chỉ lấy lịch hẹn của chính giảng viên này (security)
                ->where('lichtruc_giangvien.giangvien_id', $lecturerId);

            // Filter theo khoảng thời gian
            $query->whereBetween('lichtruc_giangvien.ngay', [
                $dateFrom->format('Y-m-d'),
                $dateTo->format('Y-m-d')
            ]);

            // Filter theo sinh viên
            if (!empty($filters['sinh_vien_ids']) && is_array($filters['sinh_vien_ids'])) {
                $query->whereIn('lichhen.sinhvien_id', $filters['sinh_vien_ids']);
            }

            // Filter theo trạng thái
            if (!empty($filters['trang_thai']) && is_array($filters['trang_thai'])) {
                $query->whereIn('lichhen.trang_thai', $filters['trang_thai']);
            }

            // Filter theo hình thức
            if (!empty($filters['hinh_thuc']) && is_array($filters['hinh_thuc'])) {
                $query->whereIn('lichhen.hinh_thuc', $filters['hinh_thuc']);
            }

            // Sắp xếp theo ngày giờ tăng dần
            $query->orderBy('lichtruc_giangvien.ngay', 'asc')
                  ->orderBy('khunggio_truc.start_time', 'asc');

            // Pagination
            $perPage = $filters['per_page'] ?? 15;
            $result = $query->paginate($perPage);

            // Format dữ liệu trả về
            $formattedData = $result->items();
            $formattedData = array_map(function($item) {
                return [
                    'id' => $item->id,
                    'ngay_hen' => $item->ngay_hen,
                    'gio_batdau' => Carbon::parse($item->gio_batdau)->format('H:i'),
                    'gio_ketthuc' => Carbon::parse($item->gio_ketthuc)->format('H:i'),
                    'phong' => $item->phong,
                    'hinh_thuc' => $item->hinh_thuc,
                    'trang_thai' => $item->trang_thai,
                    'ly_do_huy' => $item->ly_do_huy,
                    'file_dinhkem' => $item->file_dinhkem,
                    'sinh_vien' => [
                        'id' => $item->sinh_vien_id,
                        'name' => $item->sinh_vien_name,
                        'email' => $item->sinh_vien_email
                    ],
                    'giang_vien' => [
                        'id' => $item->giang_vien_id,
                        'name' => $item->giang_vien_name,
                        'email' => $item->giang_vien_email
                    ],
                    'created_at' => $item->created_at
                ];
            }, $formattedData);

            return [
                'success' => true,
                'message' => 'Lấy danh sách lịch hẹn thành công',
                'data' => [
                    'data' => $formattedData,
                    'total' => $result->total(),
                    'per_page' => $result->perPage(),
                    'current_page' => $result->currentPage(),
                    'last_page' => $result->lastPage(),
                    'from' => $result->firstItem(),
                    'to' => $result->lastItem()
                ]
            ];

        } catch (\Exception $e) {
            \Log::error('Error in LecturerAppointmentService::getMyAppointments: ' . $e->getMessage());
            return [
                'success' => false,
                'message' => 'Có lỗi xảy ra khi tải dữ liệu. Vui lòng thử lại sau.',
                'data' => [],
                'total' => 0,
                'count' => 0
            ];
        }
    }

    /**
     * Lấy thống kê lịch hẹn của giảng viên theo trạng thái
     * 
     * @param int $lecturerId ID của giảng viên
     * @return array
     */
    public function getMyStats($lecturerId)
    {
        try {
            $stats = LichHen::query()
                ->join('lichtruc_giangvien', 'lichhen.lichtruc_id', '=', 'lichtruc_giangvien.id')
                ->where('lichtruc_giangvien.giangvien_id', $lecturerId)
                ->selectRaw('
                    COUNT(*) as total,
                    SUM(CASE WHEN lichhen.trang_thai = "cho_duyet" THEN 1 ELSE 0 END) as cho_duyet,
                    SUM(CASE WHEN lichhen.trang_thai = "da_duyet" THEN 1 ELSE 0 END) as da_duyet,
                    SUM(CASE WHEN lichhen.trang_thai = "huy" THEN 1 ELSE 0 END) as huy,
                    SUM(CASE WHEN lichhen.trang_thai = "hoan_thanh" THEN 1 ELSE 0 END) as hoan_thanh
                ')
                ->first();

            return [
                'success' => true,
                'data' => [
                    'total' => $stats->total ?? 0,
                    'cho_duyet' => $stats->cho_duyet ?? 0,
                    'da_duyet' => $stats->da_duyet ?? 0,
                    'huy' => $stats->huy ?? 0,
                    'hoan_thanh' => $stats->hoan_thanh ?? 0
                ]
            ];
        } catch (\Exception $e) {
            \Log::error('Error in LecturerAppointmentService::getMyStats: ' . $e->getMessage());
            return [
                'success' => false,
                'message' => 'Có lỗi xảy ra khi tải thống kê',
                'data' => []
            ];
        }
    }
}
