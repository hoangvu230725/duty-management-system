<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('thongbao', function (Blueprint $table) {
            $table->string('file_dinh_kem')->nullable()->after('loai');
            $table->integer('so_nguoi_nhan')->default(0)->after('file_dinh_kem');
            $table->integer('so_nguoi_doc')->default(0)->after('so_nguoi_nhan');
            $table->string('trang_thai', 50)->default('Thành công')->after('so_nguoi_doc');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('thongbao', function (Blueprint $table) {
            $table->dropColumn(['file_dinh_kem', 'so_nguoi_nhan', 'so_nguoi_doc', 'trang_thai']);
        });
    }
};
