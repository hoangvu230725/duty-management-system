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
        Schema::create('phonghoc', function (Blueprint $table) {
            $table->id();
            $table->string('ten_phong', 50);
            $table->string('khu_vuc', 100)->nullable();
            $table->integer('suc_chua')->nullable();
            $table->foreignId('khoa_id')->constrained('khoa')->cascadeOnDelete();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('phonghoc');
    }
};
