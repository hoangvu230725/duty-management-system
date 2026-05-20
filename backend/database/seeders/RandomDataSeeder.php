<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Faker\Factory as Faker;

class RandomDataSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $faker = Faker::create();

        // lichtruc_giangvien
        for ($i = 0; $i < 50; $i++) {
            \DB::table('lichtruc_giangvien')->insert([
                'giangvien_id' => $faker->numberBetween(1, 10),
                'khoa_id' => $faker->numberBetween(1, 3), // Thêm khoa_id
                'ngay' => $faker->date(),
                'gio_id' => $faker->numberBetween(1,2),
                'phong_id' => $faker->numberBetween(1, 3),
                'trang_thai' => $faker->randomElement(['dang_truc', 'huy', 'hoan_thanh']),
                'ly_do_huy' => $faker->optional()->sentence(),
                'giangvien_thaythe_id' => $faker->optional()->numberBetween(1, 10),
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        // lichhen_nhom
        for ($i = 0; $i < 50; $i++) {
            \DB::table('lichhen_nhom')->insert([
                'ten_nhom' => $faker->word(),
                'truong_nhom_id' => $faker->numberBetween(1, 10),
                'created_at' => now(),
            ]);
        }

        // lichhen_nhom_members
        for ($i = 0; $i < 50; $i++) {
            \DB::table('lichhen_nhom_members')->insert([
                'nhom_id' => $faker->numberBetween(1, 3),
                'sinhvien_id' => $faker->numberBetween(1, 20),
            ]);
        }

        // lichhen
            
        for ($i = 0; $i < 50; $i++) {
            \DB::table('lichhen')->insert([
                'lichtruc_id' => $faker->numberBetween(1, 5),
                'sinhvien_id' => $faker->numberBetween(1, 20),
                'hinh_thuc' => $faker->randomElement(['truc_tiep', 'online']),
                'trang_thai' => $faker->randomElement(['cho_duyet', 'da_duyet', 'huy', 'hoan_thanh']),
                'ly_do_huy' => $faker->optional()->sentence(),
                'nhom_id' => $faker->optional()->numberBetween(1, 3),
                'phong' => 'P' . $faker->numberBetween(1, 20), // thêm cột phòng
                'gio' => $faker->time('H:i'),                 // thêm cột giờ
                'ngay' => $faker->date(), // thêm ngày hẹn
                'file_dinhkem' => $faker->optional()->url(),
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }


        // feedback
        for ($i = 0; $i < 5; $i++) {
            \DB::table('feedback')->insert([
                'lichhen_id' => $faker->numberBetween(1, 10),
                'sinhvien_id' => $faker->numberBetween(1, 20),
                'danh_gia' => $faker->numberBetween(1, 5),
                'nhan_xet' => $faker->optional()->sentence(),
                'created_at' => now(),
            ]);
        }

        // thongke_cache
        \DB::table('thongke_cache')->insert([
            ['loai' => 'khoa', 'du_lieu' => json_encode(['count' => 3]), 'ngay_cap_nhat' => now()],
            ['loai' => 'giangvien', 'du_lieu' => json_encode(['count' => 10]), 'ngay_cap_nhat' => now()],
            ['loai' => 'sinhvien', 'du_lieu' => json_encode(['count' => 20]), 'ngay_cap_nhat' => now()],
            ['loai' => 'lichhen', 'du_lieu' => json_encode(['count' => 10]), 'ngay_cap_nhat' => now()],
            ['loai' => 'taikhoan', 'du_lieu' => json_encode(['count' => 30]), 'ngay_cap_nhat' => now()],
        ]);
    }
}
