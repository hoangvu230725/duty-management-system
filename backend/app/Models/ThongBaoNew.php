<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ThongBaoNew extends Model
{
    use HasFactory;

    protected $table = 'thongbaonew';

    protected $fillable = [
        'noidung',
        'trangthai'
    ];
}
