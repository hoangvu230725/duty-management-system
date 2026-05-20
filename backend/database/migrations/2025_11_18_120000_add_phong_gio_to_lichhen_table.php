<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

class AddPhongGioToLichhenTable extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::table('lichhen', function (Blueprint $table) {
            $table->string('phong')->nullable();
            $table->time('gio')->nullable();
             $table->date('ngay')->nullable(); // thêm ngày hẹn
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::table('lichhen', function (Blueprint $table) {
            $table->dropColumn(['phong', 'gio', 'ngay']);
        });
    }
}
