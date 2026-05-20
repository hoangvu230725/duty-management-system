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
        Schema::create('lichhen', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lichtruc_id')->constrained('lichtruc_giangvien')->cascadeOnDelete();
            $table->integer('sinhvien_id');
            $table->enum('hinh_thuc', ['truc_tiep', 'online']);
            $table->enum('trang_thai', ['cho_duyet', 'da_duyet', 'huy', 'hoan_thanh'])->default('cho_duyet');
            $table->text('ly_do_huy')->nullable();
            $table->integer('nhom_id')->nullable();
            $table->string('file_dinhkem', 255)->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('lichhen');
    }
};
