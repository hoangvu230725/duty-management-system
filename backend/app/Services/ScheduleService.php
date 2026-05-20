<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use App\Models\LichTrucGiangVien;
use App\Models\User;
use App\Models\KhungGio_Truc as GioTruc;
use App\Models\Room as Phong;
use Exception;
use Carbon\Carbon;

class ScheduleService
{
    /**
     * Lọc lịch trực giảng viên theo filter
     */
    public function filterSchedules(array $filters = [])
    {
        try {
            $query = LichTrucGiangVien::query()
                ->select(
                    'lichtruc_giangvien.id',
                    'lichtruc_giangvien.ngay',
                    'lichtruc_giangvien.gio_id',
                    'lichtruc_giangvien.phong_id',
                    'lichtruc_giangvien.trang_thai',
                    'lichtruc_giangvien.giangvien_id',
                    'lichtruc_giangvien.giangvien_thaythe_id',
                    'u.first_name',
                    'u.last_name',
                    'p.ten_phong',
                    'g.start_time',
                    'g.end_time'
                )
                ->leftJoin('user_profile as u', 'lichtruc_giangvien.giangvien_id', '=', 'u.user_id')
                ->leftJoin('khunggio_truc as g', 'lichtruc_giangvien.gio_id', '=', 'g.id')
                ->leftJoin('phonghoc as p', 'lichtruc_giangvien.phong_id', '=', 'p.id')
                ->where('lichtruc_giangvien.trang_thai', 'dang_truc');

            if (!empty($filters['start_date'])) {
                $query->where('lichtruc_giangvien.ngay', '>=', Carbon::parse($filters['start_date'])->toDateString());
            }

            if (!empty($filters['end_date'])) {
                $query->where('lichtruc_giangvien.ngay', '<=', Carbon::parse($filters['end_date'])->toDateString());
            }

            if (!empty($filters['khoa_id'])) {
                $query->where('p.khoa_id', $filters['khoa_id']);
            }

            return $query->orderBy('lichtruc_giangvien.ngay', 'asc')->get();
        } catch (Exception $e) {
            Log::error('filterSchedules error: ' . $e->getMessage(), ['filters' => $filters]);
            return collect();
        }
    }

    /**
     * Tạo lịch trực giảng viên
     */
    public function createSchedule(array $data)
    {
        DB::beginTransaction();

        try {
            // Validate dữ liệu đầu vào
            $giangVien = User::find($data['giangvien_id']);
            if (!$giangVien) {
                throw new Exception('Giảng viên không tồn tại.');
            }

            if (!GioTruc::find($data['gio_id'])) {
                throw new Exception('Ca trực không hợp lệ.');
            }

            $phong = Phong::find($data['phong_id']);
            if (!$phong) {
                throw new Exception('Phòng không hợp lệ.');
            }

            // Xử lý ngày
            $scheduleDate = Carbon::parse($data['ngay'])->startOfDay();
            $today = Carbon::today();

            // Không được đăng ký ngày trong quá khứ
            if ($scheduleDate->lt($today)) {
                throw new Exception('Không thể đăng ký lịch trực cho ngày trong quá khứ.');
            }

            $daysUntilSchedule = $today->diffInDays($scheduleDate, false);
            if ($daysUntilSchedule < 3) {
                throw new Exception('Bạn phải đăng ký trước ít nhất 3 ngày.');
            }

            // Rule: 1 ngày chỉ 1 ca
            $existsToday = LichTrucGiangVien::where('giangvien_id', $data['giangvien_id'])
                ->whereDate('ngay', $scheduleDate)
                ->lockForUpdate()
                ->exists();

            if ($existsToday) {
                throw new Exception('Bạn chỉ được đăng ký tối đa 1 ca trong 1 ngày.');
            }

            // Rule: không trùng lịch (cùng ngày + giờ + giảng viên)
            $duplicate = LichTrucGiangVien::where('giangvien_id', $data['giangvien_id'])
                ->where('gio_id', $data['gio_id'])
                ->whereDate('ngay', $scheduleDate)
                ->lockForUpdate()
                ->exists();

            if ($duplicate) {
                throw new Exception('Bạn đã đăng ký ca này rồi.');
            }

            $roomDup = LichTrucGiangVien::where('phong_id', $data['phong_id'])
                ->where('gio_id', $data['gio_id'])
                ->whereDate('ngay', $scheduleDate)
                ->lockForUpdate()
                ->exists();

            if ($roomDup) {
                throw new Exception('Phòng này đã có người trực trong ca này.');
            }

            // Rule: Giới hạn 2 lịch trong tháng
            $monthStart = $scheduleDate->copy()->startOfMonth();
            $monthEnd   = $scheduleDate->copy()->endOfMonth();

            $count = LichTrucGiangVien::where('giangvien_id', $data['giangvien_id'])
                ->whereBetween('ngay', [$monthStart, $monthEnd])
                ->where('trang_thai', '!=', 'huy') 
                ->count();

            if ($count >= 2) {
                throw new Exception('Bạn chỉ được đăng ký tối đa 2 lịch trực trong tháng này.');
            }

            // Tạo lịch
            $lichTruc = LichTrucGiangVien::create([
                'giangvien_id' => $data['giangvien_id'],
                'ngay' => $scheduleDate->format('Y-m-d'),
                'gio_id' => $data['gio_id'],
                'phong_id' => $data['phong_id'],
                'trang_thai' => $data['trang_thai'] ?? 'dang_truc',
                'ly_do_huy' => $data['ly_do_huy'] ?? null,
                'giangvien_thaythe_id' => $data['giangvien_thaythe_id'] ?? null,
            ]);

            DB::commit();
            return $lichTruc;
        } catch (Exception $e) {
            DB::rollBack();
            Log::error('createSchedule error: ' . $e->getMessage(), ['data' => $data]);
            throw $e;
        }
    }

    /**
     * Lấy chi tiết lịch trực kèm lịch hẹn
     */
    public function getScheduleDetail(int $id, bool $onlyDangTruc = false)
    {
        $query = LichTrucGiangVien::query()
            ->select(
                'lichtruc_giangvien.*',
                'u.first_name',
                'u.last_name',
                'p.ten_phong',
                'k.ten_khoa',
                'g.start_time',
                'g.end_time'
            )
            ->leftJoin('user_profile as u', 'lichtruc_giangvien.giangvien_id', '=', 'u.user_id')
            ->leftJoin('khunggio_truc as g', 'lichtruc_giangvien.gio_id', '=', 'g.id')
            ->leftJoin('phonghoc as p', 'lichtruc_giangvien.phong_id', '=', 'p.id')
            ->leftJoin('khoa as k', 'p.khoa_id', '=', 'k.id')
            ->where('lichtruc_giangvien.id', $id);

        if ($onlyDangTruc) {
            $query->where('lichtruc_giangvien.trang_thai', 'dang_truc');
        }

        $lichTruc = $query->first();

        if (!$lichTruc) return null;

        $lichHenQuery = DB::table('lichhen as lh')
            ->select(
                'lh.*',
                'u.first_name',
                'u.last_name'
            )
            ->leftJoin('user_profile as u', 'lh.sinhvien_id', '=', 'u.user_id')
            ->where('lh.lichtruc_id', $id);

        if ($onlyDangTruc) {
            $lichHenQuery->where('lh.trang_thai', 'da_duyet');
        }

        $lichHen = $lichHenQuery->get()
            ->groupBy('sinhvien_id')
            ->map(fn($items) => $items->first())
            ->values();

        $lichTruc->lichHen = $lichHen;
        return $lichTruc;
    }

    /**
     * Hủy lịch trực và chuyển sang giảng viên thay thế
     */
    public function cancelSchedule(int $id, string $reason, ?int $replacementId = null)
    {
        DB::beginTransaction();

        try {
            $schedule = LichTrucGiangVien::findOrFail($id);

            if ($schedule->trang_thai === 'huy') {
                throw new Exception('Lịch trực này đã bị hủy trước đó.');
            }

            if ($schedule->trang_thai === 'hoan_thanh') {
                throw new Exception('Không thể hủy lịch trực đã hoàn thành.');
            }

            $schedule->update([
                'trang_thai' => 'huy',
                'ly_do_huy' => $reason,
                'giangvien_thaythe_id' => $replacementId,
            ]);

            $newSchedule = null;

            if ($replacementId) {
                if (!User::find($replacementId)) {
                    throw new Exception('Giảng viên thay thế không tồn tại.');
                }

                $newSchedule = LichTrucGiangVien::create([
                    'giangvien_id' => $replacementId,
                    'ngay' => $schedule->ngay,
                    'gio_id' => $schedule->gio_id,
                    'phong_id' => $schedule->phong_id,
                    'trang_thai' => 'dang_truc',
                ]);

                DB::table('lichhen')->where('lichtruc_id', $id)->update([
                    'lichtruc_id' => $newSchedule->id
                ]);
            }

            DB::commit();

            return ['success' => true, 'new_schedule' => $newSchedule];
        } catch (Exception $e) {
            DB::rollBack();
            Log::error('cancelSchedule error: ' . $e->getMessage(), ['id' => $id]);
            return ['success' => false, 'message' => $e->getMessage()];
        }
    }

    /**
     * Lấy lịch trực theo giảng viên
     */
    public function getSchedulesByGiangVien(int $giangvienId)
    {
        try {
            return LichTrucGiangVien::select(
                'lichtruc_giangvien.id',
                'lichtruc_giangvien.ngay',
                'g.start_time',
                'g.end_time'
            )
                ->join('khunggio_truc as g', 'lichtruc_giangvien.gio_id', '=', 'g.id')
                ->where('lichtruc_giangvien.giangvien_id', $giangvienId)
                ->where('lichtruc_giangvien.trang_thai', 'dang_truc')
                ->orderBy('lichtruc_giangvien.ngay', 'asc')
                ->get();
        } catch (Exception $e) {
            Log::error('getSchedulesByGiangVien error: ' . $e->getMessage(), ['giangvien_id' => $giangvienId]);
            return collect();
        }
    }

    /**
     * Hoàn thành lịch trực
     */
    public function completeSchedule(int $lichtrucId, array $appointments)
    {
        DB::beginTransaction();

        try {
            $schedule = LichTrucGiangVien::findOrFail($lichtrucId);

            if ($schedule->trang_thai === 'hoan_thanh') {
                throw new Exception('Lịch trực này đã được hoàn thành.');
            }

            if ($schedule->trang_thai === 'huy') {
                throw new Exception('Không thể hoàn thành lịch trực đã bị hủy.');
            }

            $schedule->update(['trang_thai' => 'hoan_thanh']);

            foreach ($appointments as $item) {
                $exists = DB::table('lichhen')->where('id', $item['id'])->exists();
                if (!$exists) {
                    Log::warning("Appointment {$item['id']} not found, skipping");
                    continue;
                }

                DB::table('lichhen')->where('id', $item['id'])->update([
                    'trang_thai' => $item['status'] === 'Hoàn thành' ? 'hoan_thanh' : 'da_duyet',
                    'ghi_chu' => $item['note'] ?? "",
                    'updated_at' => now(),
                ]);
            }

            DB::commit();
            return ['success' => true];
        } catch (Exception $e) {
            DB::rollBack();
            Log::error('completeSchedule error: ' . $e->getMessage(), ['lichtruc_id' => $lichtrucId]);
            return ['success' => false, 'message' => $e->getMessage()];
        }
    }

    /**
     * Lấy lịch sử
     */
    public function getHistory(int $giangvienId, array $filters)
    {
        try {
            $query = DB::table('lichtruc_giangvien as lt')
                ->select(
                    'lt.*',
                    'u.first_name',
                    'u.last_name',
                    'g.start_time',
                    'g.end_time',
                    'p.ten_phong',
                    'k.ten_khoa',
                    DB::raw('(SELECT COUNT(*) FROM lichhen WHERE lichtruc_id = lt.id) AS so_lichhen')
                )
                ->leftJoin('user_profile as u', 'lt.giangvien_id', '=', 'u.user_id')
                ->leftJoin('khunggio_truc as g', 'lt.gio_id', '=', 'g.id')
                ->leftJoin('phonghoc as p', 'lt.phong_id', '=', 'p.id')
                ->leftJoin('khoa as k', 'p.khoa_id', '=', 'k.id')
                ->where('lt.giangvien_id', $giangvienId);

            if (!empty($filters['trang_thai']) && $filters['trang_thai'] !== 'all') {
                $query->where('lt.trang_thai', $filters['trang_thai']);
            }
            if (!empty($filters['start_date'])) {
                $query->whereDate('lt.ngay', '>=', $filters['start_date']);
            }
            if (!empty($filters['end_date'])) {
                $query->whereDate('lt.ngay', '<=', $filters['end_date']);
            }
            if (!empty($filters['khoa_id'])) {
                $query->where('p.khoa_id', $filters['khoa_id']);
            }
            if (!empty($filters['keyword'])) {
                $keyword = "%{$filters['keyword']}%";
                $query->where(function ($q) use ($keyword) {
                    $q->where('lt.noi_dung', 'like', $keyword)
                        ->orWhere('p.ten_phong', 'like', $keyword);
                });
            }

            return $query->orderBy('lt.ngay', 'desc')->get();
        } catch (Exception $e) {
            Log::error('getHistory error: ' . $e->getMessage(), ['giangvien_id' => $giangvienId]);
            return collect();
        }
    }
}
