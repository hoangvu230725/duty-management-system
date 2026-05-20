<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\ThongBaoNew;

class ThongBaoNewSeeder extends Seeder
{
    public function run(): void
    {
        ThongBaoNew::create([
            'noidung' => 'Chào mừng bạn đến với Trường Cao đẳng Công nghệ Thủ Đức! Hãy theo dõi các thông tin tuyển sinh và sự kiện mới nhất của chúng tôi.',
            'trangthai' => 0,
        ]);

        ThongBaoNew::create([
            'noidung' => 'Thông báo: Hạn nộp hồ sơ tuyển sinh năm 2025 sẽ kết thúc vào ngày 30/11/2025. Vui lòng hoàn tất hồ sơ trước thời hạn!',
            'trangthai' => 0,
        ]);

        ThongBaoNew::create([
            'noidung' => 'Lịch học thử nghiệm trực tuyến sẽ bắt đầu từ ngày 15/11/2025. Học sinh và phụ huynh vui lòng đăng ký trước.',
            'trangthai' => 0,
        ]);
    }
}
