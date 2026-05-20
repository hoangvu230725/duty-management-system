<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class LecturerService
{
    /**
     * Lấy danh sách giảng viên (Query Builder 100%)
     */
    public function getAllTeachers()
    {
        return DB::table('user_profile as up')
            ->select(
                'up.user_id as id',
                'up.first_name',
                'up.last_name'
            )
            ->get();
    }

    /**
     * Thống kê cá nhân theo năm học – Tối ưu hóa FULL Query Builder
     */
    public function thongKeCaNhan($giangvien_id, $namhoc)
    {
        [$startY, $endY] = explode('-', $namhoc);

        // Năm học: 1/8 năm đầu → 31/7 năm sau
        $start = Carbon::create($startY, 8, 1)->toDateString();
        $end   = Carbon::create($endY, 7, 31)->toDateString();

        // Lấy tất cả lịch trực + lịch hẹn + feedback bằng 1 query
        $data = DB::table('lichtruc_giangvien as lt')
            ->leftJoin('lichhen as lh', 'lh.lichtruc_id', '=', 'lt.id')
            ->leftJoin('feedback as fb', 'fb.lichhen_id', '=', 'lh.id')
            ->select(
                'lt.id as lichtruc_id',
                'lt.ngay as lt_ngay',
                'lt.trang_thai as lt_trang_thai',
                'lh.trang_thai as lh_trang_thai',
                'lh.ngay as lh_ngay',
                'fb.danh_gia'
            )
            ->where('lt.giangvien_id', $giangvien_id)
            ->whereBetween('lt.ngay', [$start, $end])
            ->orderBy('lt.ngay')
            ->get();

        // Khung lưu kết quả
        $result = [
            'HK1' => ['soBuoi' => 0, 'huy' => 0, 'hoanthanh' => 0, 'fb' => []],
            'HK2' => ['soBuoi' => 0, 'huy' => 0, 'hoanthanh' => 0, 'fb' => []],
            'He'  => ['soBuoi' => 0, 'huy' => 0, 'hoanthanh' => 0, 'fb' => []],
        ];

        // Phân loại
        foreach ($data as $row) {
            $dateUse = $row->lh_ngay ?? $row->lt_ngay; // ngày lịch hẹn ưu tiên nếu có
            $hk = $this->getHocKy(Carbon::parse($dateUse));

            // Lịch trực
            if ($row->lt_trang_thai === 'hoan_thanh') $result[$hk]['soBuoi']++;
            if ($row->lt_trang_thai === 'huy') $result[$hk]['huy']++;

            // Lịch hẹn hoàn thành
            if ($row->lh_trang_thai === 'hoan_thanh') {
                $result[$hk]['hoanthanh']++;
            }

            // Feedback
            if ($row->danh_gia !== null) {
                $result[$hk]['fb'][] = $row->danh_gia;
            }
        }

        // Tính toán %
        foreach ($result as &$d) {
            $total = $d['soBuoi'] + $d['huy'];

            // Tỉ lệ hủy
            $d['huy'] = $total === 0
                ? "0%"
                : round(($d['huy'] / $total) * 100) . "%";

            // Feedback TB
            $d['fb'] = count($d['fb']) > 0
                ? round(array_sum($d['fb']) / count($d['fb']), 1) . " / 5.0"
                : "0.0 / 5.0";
        }

        return $result;
    }

    /**
     * Tính học kỳ theo ngày: HK1, HK2, Hè
     */
    private function getHocKy($date)
    {
        $m = (int)$date->format('m');

        return match (true) {
            $m >= 9 && $m <= 12 => 'HK1',
            $m >= 3 && $m <= 7  => 'HK2',
            default             => 'He',
        };
    }

    /**
     * Lấy các năm học mà giảng viên có dữ liệu
     */
    public function getNamHocHaveData($giangvien_id)
    {
        return DB::table('lichtruc_giangvien')
            ->selectRaw("
                DISTINCT
                CASE 
                    WHEN MONTH(ngay) >= 9 
                        THEN CONCAT(YEAR(ngay), '-', YEAR(ngay) + 1)
                    ELSE CONCAT(YEAR(ngay) - 1, '-', YEAR(ngay))
                END AS namhoc
            ")
            ->where('giangvien_id', $giangvien_id)
            ->orderByDesc('namhoc')
            ->pluck('namhoc');
    }
}
