<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('phonghoc', function (Blueprint $table) {
            // thêm sau cột ten_phong cho dễ nhìn (tùy bạn)
            $table->string('ma_phong')->unique()->after('id');
            $table->enum('loai', ['classroom','hall'])->default('classroom')->after('khu_vuc');
            $table->string('ghi_chu')->nullable()->after('suc_chua');
            // nếu không dùng khoa_id có thể để nguyên, không bắt buộc xóa
        });
    }

    public function down(): void
    {
        Schema::table('phonghoc', function (Blueprint $table) {
            $table->dropColumn(['ma_phong','loai','ghi_chu']);
        });
    }
};
