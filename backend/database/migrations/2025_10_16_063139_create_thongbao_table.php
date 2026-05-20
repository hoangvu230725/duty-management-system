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
        Schema::create('thongbao', function (Blueprint $table) {
            $table->id();
            $table->string('tieu_de', 200);
            $table->text('noi_dung')->nullable();
            $table->integer('nguoi_gui_id');
            $table->enum('doi_tuong', ['toan_truong', 'theo_khoa', 'theo_nhom', 'ca_nhan']);
            $table->foreignId('khoa_id')->nullable()->constrained('khoa')->nullOnDelete();
            $table->foreignId('nhom_id')->nullable()->constrained('lichhen_nhom')->nullOnDelete();
            $table->integer('user_id')->nullable();
            $table->enum('loai', ['xac_nhan', 'huy', 'thaydoi', 'nhacnho', 'khac']);
            $table->timestamp('created_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('thongbao');
    }
};
