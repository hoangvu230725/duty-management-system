<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Feedback extends Model
{
    protected $table = 'feedback';
    public $timestamps = false;

    protected $fillable = [
        'lichhen_id',
        'sinhvien_id',
        'danh_gia',
        'nhan_xet',
        'created_at',
    ];
}
