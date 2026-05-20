<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class KhungGioSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        \DB::table('khunggio_truc')->insert([
            ['start_time' => '08:00:00',
            'end_time' => '10:00:00',
            'thu_2' => true,
            'thu_3' => true,
            'thu_6' => true,],
            ['start_time' => '10:00:00',
            'end_time' => '12:00:00',
            'thu_2' => true,
            'thu_4' => true,
            'thu_7' => true,]
            
        ]);
    }
}
