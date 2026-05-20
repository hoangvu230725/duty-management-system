<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Mail;
use App\Models\LichHen;

class SendReminderEmails extends Command
{
    protected $signature  = 'reminder:send';
    protected $description = 'Gửi email nhắc lịch hẹn của sinh viên ngày mai (gom nhiều lịch cùng 1 sinh viên)';

    public function handle()
    {
        $today    = Carbon::today();
        $tomorrow = $today->copy()->addDay()->toDateString();

        $this->info("Ngày hôm nay: {$today->toDateString()}");
        $this->info("Ngày gửi nhắc: {$tomorrow}");

        // Lấy tất cả lịch hẹn ngày mai chưa hủy
        $lichHenList = LichHen::with('sinhVien')
            ->whereDate('ngay', $tomorrow)
            ->where('trang_thai', '!=', 'huy')
            ->get();

        $this->info("Tổng lịch hẹn ngày mai: " . $lichHenList->count());

        // Gom lịch theo sinh viên
        $lichHenBySinhVien = [];

        foreach ($lichHenList as $lichHen) {
            if (!$lichHen->sinhVien || !$lichHen->sinhVien->email) {
                $this->warn("Bỏ qua lịch hẹn ID {$lichHen->id} vì sinh viên không có email");
                continue;
            }
            $userId = $lichHen->sinhvien_id;
            $lichHenBySinhVien[$userId][] = $lichHen;
        }

        // Gửi email cho từng sinh viên
        foreach ($lichHenBySinhVien as $userId => $lichHenArray) {
            $sinhVien = $lichHenArray[0]->sinhVien;

            $lichChiTiet = [];
            foreach ($lichHenArray as $lich) {
                $lichChiTiet[] = [
                    'ngay'       => Carbon::parse($lich->ngay)->format('d/m/Y'),
                    'gio'        => $lich->gio ?? 'Chưa xác định',
                    'phong'      => $lich->phong ?? 'Chưa xác định',
                    'hinh_thuc'  => $lich->hinh_thuc ?? 'Chưa xác định',
                ];
            }

            $emailData = [
                'ten_nguoi_dung' => $sinhVien->user_name,
                'lichhen_list'   => $lichChiTiet,
            ];

            try {
                Mail::send('emails.nhac_lich', $emailData, function ($message) use ($sinhVien) {
                    $message->to($sinhVien->email, $sinhVien->user_name)
                            ->subject('Nhắc nhở lịch hẹn ngày mai');
                });

                $this->info("Đã gửi email cho: {$sinhVien->user_name} ({$sinhVien->email})");
            } catch (\Exception $e) {
                $this->error("Gửi email thất bại cho {$sinhVien->email}: " . $e->getMessage());
            }
        }

        $this->info('Hoàn tất gửi email nhắc lịch hẹn ngày mai.');
        return 0;
    }
}
