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
        Schema::table('lichtruc_giangvien', function (Blueprint $table) {
            $table->unsignedBigInteger('khoa_id')->nullable()->after('giangvien_id');
            $table->foreign('khoa_id')->references('id')->on('khoa')->onDelete('set null');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('lichtruc_giangvien', function (Blueprint $table) {
            $table->dropForeign(['khoa_id']);
            $table->dropColumn('khoa_id');
        });
    }
};
