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
        Schema::create('khunggio_truc', function (Blueprint $table) {
            $table->id();
            $table->time('start_time');
            $table->time('end_time');
            $table->boolean('thu_2')->default(false);
            $table->boolean('thu_3')->default(false);
            $table->boolean('thu_4')->default(false);
            $table->boolean('thu_5')->default(false);
            $table->boolean('thu_6')->default(false);
            $table->boolean('thu_7')->default(false);
            $table->boolean('chu_nhat')->default(false);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('khunggio_truc');
    }
};
