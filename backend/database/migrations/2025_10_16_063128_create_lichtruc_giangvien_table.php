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
        Schema::create('lichtruc_giangvien', function (Blueprint $table) {
            $table->id();
            $table->integer('giangvien_id');
            $table->date('ngay');
            $table->foreignId('gio_id')->constrained('khunggio_truc')->cascadeOnDelete();
            $table->foreignId('phong_id')->constrained('phonghoc')->cascadeOnDelete();
            $table->enum('trang_thai', ['dang_truc', 'huy', 'hoan_thanh'])->default('dang_truc');
            $table->text('ly_do_huy')->nullable();
            $table->integer('giangvien_thaythe_id')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('lichtruc_giangvien');
    }
};
