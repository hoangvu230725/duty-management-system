<?php

namespace Database\Seeders;

use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // User::factory(10)->create();

        // User::factory()->create([
        //     'name' => 'Test User',
        //     'email' => 'test@example.com',
        // ]);

        $this->call([
            UserSeeder::class,
            KhoaSeeder::class,
            PhongHocSeeder::class,
            FAQSeeder::class,
            ThongBaoSeeder::class,
            GoPySeeder::class,
            KhungGioSeeder::class,
            RandomDataSeeder::class,
            ThongBaoNewSeeder::class,
            UserProfileSeeder::class,
        ]);
    }
}
