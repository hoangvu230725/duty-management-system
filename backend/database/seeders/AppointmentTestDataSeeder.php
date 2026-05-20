<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use App\Models\LichHen;
use App\Models\LichTrucGiangVien;
use App\Models\User;
use App\Models\Khoa;
use Carbon\Carbon;

class AppointmentTestDataSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        echo "Seeding appointment test data...\n";

        // Get existing data
        $users = User::all();
        $khoas = Khoa::all();
        
        if ($users->count() < 3) {
            echo "Not enough users. Creating test users...\n";
            $this->createTestUsers();
            $users = User::all();
        }

        if ($khoas->count() < 3) {
            echo "Warning: Not enough khoa. Please ensure khoa table has data.\n";
            return;
        }

        // Get or create khunggio_truc (time slots)
        $timeSlots = DB::table('khunggio_truc')->get();
        if ($timeSlots->count() == 0) {
            echo "Creating time slots...\n";
            $this->createTimeSlots();
            $timeSlots = DB::table('khunggio_truc')->get();
        }

        // Get or create phonghoc (rooms)
        $rooms = DB::table('phonghoc')->get();
        if ($rooms->count() == 0) {
            echo "Creating rooms...\n";
            $this->createRooms();
            $rooms = DB::table('phonghoc')->get();
        }

        // Create LichTrucGiangVien (lecturer schedules) - 30 schedules
        echo "Creating lecturer schedules...\n";
        $lichTrucIds = [];
        $giangVienIds = $users->pluck('id')->take(3)->toArray(); // Take first 3 users as lecturers
        
        for ($i = 0; $i < 30; $i++) {
            $lichTruc = LichTrucGiangVien::create([
                'giangvien_id' => $giangVienIds[array_rand($giangVienIds)],
                'khoa_id' => $khoas->random()->id,
                'ngay' => Carbon::now()->addDays(rand(-30, 30))->format('Y-m-d'),
                'gio_id' => $timeSlots->random()->id,
                'phong_id' => $rooms->random()->id,
                'trang_thai' => ['dang_truc', 'hoan_thanh', 'huy'][array_rand(['dang_truc', 'hoan_thanh', 'huy'])]
            ]);
            $lichTrucIds[] = $lichTruc->id;
        }

        // Create LichHen (appointments) - 50 appointments
        echo "Creating appointments...\n";
        $sinhVienIds = $users->pluck('id')->skip(3)->take(5)->toArray(); // Take next 5 users as students
        if (empty($sinhVienIds)) {
            $sinhVienIds = $users->pluck('id')->take(5)->toArray();
        }

        $statuses = ['cho_duyet', 'da_duyet', 'huy', 'hoan_thanh'];
        $hinhThucs = ['truc_tiep', 'online'];

        for ($i = 0; $i < 50; $i++) {
            LichHen::create([
                'lichtruc_id' => $lichTrucIds[array_rand($lichTrucIds)],
                'sinhvien_id' => $sinhVienIds[array_rand($sinhVienIds)],
                'hinh_thuc' => $hinhThucs[array_rand($hinhThucs)],
                'trang_thai' => $statuses[array_rand($statuses)],
                'ly_do_huy' => null,
                'nhom_id' => null,
                'file_dinhkem' => null
            ]);
        }

        echo "✓ Created 30 lecturer schedules\n";
        echo "✓ Created 50 appointments\n";
        echo "Seeding completed successfully!\n";
    }

    /**
     * Create test users if not enough
     */
    private function createTestUsers(): void
    {
        $users = [
            ['user_name' => 'GV Nguyễn Văn A', 'email' => 'nguyenvana@test.com', 'password' => bcrypt('password')],
            ['user_name' => 'GV Trần Thị B', 'email' => 'tranthib@test.com', 'password' => bcrypt('password')],
            ['user_name' => 'GV Lê Văn C', 'email' => 'levanc@test.com', 'password' => bcrypt('password')],
            ['user_name' => 'SV Phạm Văn D', 'email' => 'phamvand@test.com', 'password' => bcrypt('password')],
            ['user_name' => 'SV Hoàng Thị E', 'email' => 'hoangthie@test.com', 'password' => bcrypt('password')],
            ['user_name' => 'SV Đỗ Văn F', 'email' => 'dovanf@test.com', 'password' => bcrypt('password')],
            ['user_name' => 'SV Vũ Thị G', 'email' => 'vuthig@test.com', 'password' => bcrypt('password')],
            ['user_name' => 'SV Bùi Văn H', 'email' => 'buivanh@test.com', 'password' => bcrypt('password')],
        ];

        foreach ($users as $user) {
            User::create($user);
        }
    }

    /**
     * Create time slots
     */
    private function createTimeSlots(): void
    {
        DB::table('khunggio_truc')->insert([
            ['start_time' => '08:00:00', 'end_time' => '10:00:00', 'created_at' => now(), 'updated_at' => now()],
            ['start_time' => '10:00:00', 'end_time' => '12:00:00', 'created_at' => now(), 'updated_at' => now()],
            ['start_time' => '14:00:00', 'end_time' => '16:00:00', 'created_at' => now(), 'updated_at' => now()],
            ['start_time' => '16:00:00', 'end_time' => '18:00:00', 'created_at' => now(), 'updated_at' => now()],
        ]);
    }

    /**
     * Create rooms
     */
    private function createRooms(): void
    {
        $khoas = Khoa::all();
        $khoaId = $khoas->count() > 0 ? $khoas->first()->id : 1;

        DB::table('phonghoc')->insert([
            ['ten_phong' => 'Phòng A101', 'suc_chua' => 30, 'khoa_id' => $khoaId, 'created_at' => now(), 'updated_at' => now()],
            ['ten_phong' => 'Phòng A102', 'suc_chua' => 25, 'khoa_id' => $khoaId, 'created_at' => now(), 'updated_at' => now()],
            ['ten_phong' => 'Phòng B201', 'suc_chua' => 40, 'khoa_id' => $khoaId, 'created_at' => now(), 'updated_at' => now()],
            ['ten_phong' => 'Phòng B202', 'suc_chua' => 35, 'khoa_id' => $khoaId, 'created_at' => now(), 'updated_at' => now()],
        ]);
    }
}
