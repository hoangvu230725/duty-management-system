<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('thongbaonew', function (Blueprint $table) {
            $table->id(); // tự động là INT AUTO_INCREMENT
            $table->text('noidung'); // nội dung thông báo
            $table->tinyInteger('trangthai')->default(0); // trạng thái 0: chưa đọc, 1: đã đọc
            $table->timestamps(); // tạo created_at và updated_at
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('thongbaonew');
    }
};
