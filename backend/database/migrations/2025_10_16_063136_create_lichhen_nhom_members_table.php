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
        Schema::create('lichhen_nhom_members', function (Blueprint $table) {
            $table->id();
            $table->foreignId('nhom_id')->constrained('lichhen_nhom')->cascadeOnDelete();
            $table->integer('sinhvien_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('lichhen_nhom_members');
    }
};
