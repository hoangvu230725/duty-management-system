<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class PhongHocSeeder extends Seeder
{
    public function run(): void
    {
        // Lấy 1 khoa bất kỳ (hoặc tạo mới nếu trống)
        $khoaId = DB::table('khoa')->value('id');
        if (!$khoaId) {
            $khoaId = DB::table('khoa')->insertGetId([
                'ten_khoa'   => 'Công nghệ thông tin',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        DB::table('phonghoc')->insert([
            [
                'ma_phong'   => 'A101',
                'ten_phong'  => 'Phòng A101',
                'khu_vuc'    => 'A',             // CHỈ A/B/C, không phải "Tòa A"
                'loai'       => 'classroom',     // 'classroom' | 'hall'
                'suc_chua'   => 36,
                'ghi_chu'    => 'Máy chiếu',
                'khoa_id'    => $khoaId,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'ma_phong'   => 'B102',
                'ten_phong'  => 'Phòng B102',
                'khu_vuc'    => 'B',
                'loai'       => 'classroom',
                'suc_chua'   => 42,
                'ghi_chu'    => 'Bảng thông minh',
                'khoa_id'    => $khoaId,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'ma_phong'   => 'C201',
                'ten_phong'  => 'Hội trường C201',
                'khu_vuc'    => 'C',
                'loai'       => 'hall',
                'suc_chua'   => 200,
                'ghi_chu'    => null,
                'khoa_id'    => $khoaId,
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);
    }
}
