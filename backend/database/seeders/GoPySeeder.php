<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class GoPySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        \DB::table('gopy')->insert([
            [
                'user_id' => 1,
                'tieu_de' => 'Phản hồi về hệ thống',
                'noi_dung' => 'Hệ thống hoạt động tốt, dễ sử dụng.',
            ],
            [
                'user_id' => 2,
                'tieu_de' => 'Ý kiến về giao diện',
                'noi_dung' => 'Cần cải thiện tốc độ tải trang.',
            ],
        ]);
    }
}
