<?php

namespace App\Console;

use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Foundation\Console\Kernel as ConsoleKernel;

class Kernel extends ConsoleKernel
{
    /**
     * Define the application's command schedule.
     */
    protected function schedule(Schedule $schedule)
    {
        // Chạy lệnh reminder:send mỗi ngày lúc 16:20
        $schedule->command('reminder:send')
            ->dailyAt('04:32')       // 4:20 PM
            ->withoutOverlapping()   // tránh trùng lệnh nếu lần trước chưa xong
            ->runInBackground();     // chạy nền
        // Chạy lệnh shift:auto-cancel-daily mỗi ngày lúc 00:00
        $schedule->command('shift:auto-cancel-daily')
            ->dailyAt('22:00')     
            ->withoutOverlapping()   // tránh trùng lệnh nếu lần trước chưa xong
            ->runInBackground();     // chạy nền
    }

    /**
     * Register the commands for the application.
     */
    protected function commands()
    {
        $this->load(__DIR__ . '/Commands');

        require base_path('routes/console.php');
    }
}
