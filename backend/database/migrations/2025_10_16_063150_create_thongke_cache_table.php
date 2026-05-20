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
        Schema::create('thongke_cache', function (Blueprint $table) {
            $table->id();
            $table->enum('loai', ['khoa', 'giangvien', 'sinhvien', 'lichhen', 'taikhoan']);
            $table->text('du_lieu');
            $table->date('ngay_cap_nhat')->default(now());
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('thongke_cache');
    }
};
