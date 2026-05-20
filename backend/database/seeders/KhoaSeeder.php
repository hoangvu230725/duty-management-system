<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class KhoaSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        \DB::table('khoa')->insert([
            ['ten_khoa' => 'Công nghệ thông tin'],
            ['ten_khoa' => 'Kinh tế'],
            ['ten_khoa' => 'Sư phạm'],
        ]);
    }
}
