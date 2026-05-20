<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Faker\Factory as Faker;

class UserProfileSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $faker = Faker::create();

        // Lấy tất cả user đã tạo
        $users = User::all();

        foreach ($users as $user) {
            DB::table('user_profile')->insert([
                'user_id' => $user->id,
                'first_name' => $faker->firstName,
                'last_name' => $faker->lastName,
                'phone' => $faker->phoneNumber,
                'device_token' => $faker->sha256,
                'category_id' => rand(1, 5),
                'level_id' => rand(1, 3),
                'avatar' => null, // hoặc bạn có thể dùng base64 hoặc đường dẫn ảnh
                'code' => strtoupper($faker->bothify('??###')),
                'vat' => null,
                'state' => $faker->state,
                'city' => $faker->city,
                'country' => substr($faker->country, 0, 50),
                'sex' => rand(0, 2), // 0 = unknown, 1 = male, 2 = female
                'address' => $faker->address,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        $this->command->info('✅ Created ' . $users->count() . ' user profiles');
    }
}
