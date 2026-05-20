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
        Schema::create('feedback', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lichhen_id')->constrained('lichhen')->cascadeOnDelete();
            $table->integer('sinhvien_id');
            $table->integer('danh_gia')->check('danh_gia >= 1 AND danh_gia <= 5');
            $table->text('nhan_xet')->nullable();
            $table->timestamp('created_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('feedback');
    }
};
