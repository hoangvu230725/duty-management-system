<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use App\Models\LichTrucGiangVien;
use Carbon\Carbon;

class DashboardTestDataSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Create rooms if not exist
        DB::table('phonghoc')->insertOrIgnore([
            ['id' => 1, 'ten_phong' => 'A101', 'suc_chua' => 50, 'khoa_id' => 1],
            ['id' => 2, 'ten_phong' => 'A102', 'suc_chua' => 40, 'khoa_id' => 1],
        ]);

        echo "Created rooms\n";

        // Create sample appointments
        $statuses = ['hoan_thanh', 'dang_truc', 'huy'];
        $giangvienIds = [1, 2, 3];
        $khoaIds = [1, 2, 3]; // Khoa IDs

        for ($i = 0; $i < 20; $i++) {
            LichTrucGiangVien::create([
                'giangvien_id' => $giangvienIds[array_rand($giangvienIds)],
                'khoa_id' => $khoaIds[array_rand($khoaIds)],
                'ngay' => Carbon::now()->subDays(rand(0, 30))->format('Y-m-d'),
                'gio_id' => rand(1, 3),
                'phong_id' => rand(1, 2),
                'trang_thai' => $statuses[array_rand($statuses)]
            ]);
        }

        echo "Created 20 sample appointments\n";
    }
}
