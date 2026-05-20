<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class FAQSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        \DB::table('faq')->insert([
            [
                'cau_hoi' => 'Làm thế nào để đặt lịch hẹn với giảng viên?',
                'cau_tra_loi' => 'Bạn có thể đăng nhập vào hệ thống và chọn lịch trực của giảng viên để đặt hẹn.'
            ],
            [
                'cau_hoi' => 'Tôi có thể hủy lịch hẹn không?',
                'cau_tra_loi' => 'Có, bạn có thể hủy lịch hẹn trước 24 giờ qua hệ thống.'
            ],
            [
                'cau_hoi' => 'Làm sao để liên hệ hỗ trợ?',
                'cau_tra_loi' => 'Gửi góp ý qua mục Góp ý hoặc liên hệ email support@university.edu.vn.'
            ],
        ]);
    }
}
