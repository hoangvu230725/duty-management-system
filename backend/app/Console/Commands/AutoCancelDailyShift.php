<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class AutoCancelDailyShift extends Command
{
    protected $signature = 'shift:auto-cancel-daily';
    protected $description = 'Tự động hủy các ca trực trong ngày chưa được hoàn thành lúc 12h đêm';

    public function handle()
    {
        $today = now()->toDateString();

        // Lấy tất cả ca trực dang_truc trong ngày hôm nay
        $shifts = DB::table('lichtruc_giangvien')
            ->whereDate('ngay', $today)
            ->where('trang_thai', 'dang_truc')
            ->select('id')
            ->get();

        $this->info("Số ca trực hôm nay cần hủy: " . $shifts->count());

        foreach ($shifts as $shift) {
            DB::beginTransaction();
            try {
                // Hủy ca trực
                DB::table('lichtruc_giangvien')
                    ->where('id', $shift->id)
                    ->update([
                        'trang_thai' => 'huy',
                        'ly_do_huy'  => 'Ca trực chưa hoàn thành',
                        'updated_at' => now(),
                    ]);

                // Hủy các lịch hẹn liên quan trạng thái da_duyet (nếu có)
                DB::table('lichhen')
                    ->where('lichtruc_id', $shift->id)
                    ->where('trang_thai', 'da_duyet')
                    ->update([
                        'trang_thai' => 'huy',
                        'ly_do_huy'  => 'Giảng viên đã bỏ lỡ lịch hẹn với bạn',
                        'updated_at' => now(),
                    ]);

                DB::commit();
            } catch (\Exception $e) {
                DB::rollBack();
            }
        }
        return 0;
    }
}
