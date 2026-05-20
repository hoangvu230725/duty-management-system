<?php

namespace App\Mail;

use App\Models\LichHen;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class LichHenCreated extends Mailable
{
    use Queueable, SerializesModels;

    public $lichHen;

    public function __construct(LichHen $lichHen)
    {
        $this->lichHen = $lichHen;
    }

    public function build()
    {
        return $this->subject('Xác nhận đặt lịch hẹn thành công')
                    ->markdown('emails.lichhen_created');
    }
}
