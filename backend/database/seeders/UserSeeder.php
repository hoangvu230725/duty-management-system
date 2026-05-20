<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Tạo Admin
        User::create([
            'user_name' => 'Admin System',
            'email' => 'hoangvu23705@gmail.com',
            'password' => Hash::make('123'),
            'activated' => 1,
            'activated_at' => now(),
            'created_at' => now(),
            'updated_at' => now()
        ]);

        // Tạo Giảng viên
        $teachers = [
            
            ['user_name' => 'ThS. Trần Thị Bình', 'email' => 'long.dp2005@gmail.comm'],
            ['user_name' => 'TS. Lê Văn Cường', 'email' => 'lvcuong@tdc.edu.vn'],
            ['user_name' => 'ThS. Phạm Thị Dung', 'email' => 'ptdung@tdc.edu.vn'],
            ['user_name' => 'TS. Hoàng Văn Em', 'email' => 'hvem@tdc.edu.vn'],
        ];

        foreach ($teachers as $teacher) {
            User::create([
                'user_name' => $teacher['user_name'],
                'email' => $teacher['email'],
                'password' => Hash::make('123'),
                'activated' => 1,
                'activated_at' => now(),
                'created_at' => now(),
                'updated_at' => now()
            ]);
        }

        // Tạo Sinh viên
        $students = [
          
            ['user_name' => 'Trần Thị B', 'email' => 'mail5@gmail.com'],
            ['user_name' => 'Lê Văn C', 'email' => 'student003@tdc.edu.vn'],
            ['user_name' => 'Phạm Thị D', 'email' => 'student004@tdc.edu.vn'],
            ['user_name' => 'Hoàng Văn E', 'email' => 'student005@tdc.edu.vn'],
            ['user_name' => 'Vũ Thị F', 'email' => 'student006@tdc.edu.vn'],
            ['user_name' => 'Đặng Văn G', 'email' => 'long.dp2005@gmail.com'],
            ['user_name' => 'Bùi Thị H', 'email' => 'student008@tdc.edu.vn'],
            ['user_name' => 'Đỗ Văn I', 'email' => 'student009@tdc.edu.vn'],
            ['user_name' => 'Ngô Thị K', 'email' => 'student010@tdc.edu.vn'],
        ];

        foreach ($students as $student) {
            User::create([
                'user_name' => $student['user_name'],
                'email' => $student['email'],
                'password' => Hash::make('123'),
                'activated' => 1,
                'activated_at' => now(),
                'created_at' => now(),
                'updated_at' => now()
            ]);
        }

        $this->command->info('✅ Created ' . (1 + count($teachers) + count($students)) . ' users (1 admin, ' . count($teachers) . ' teachers, ' . count($students) . ' students)');
    }
}
