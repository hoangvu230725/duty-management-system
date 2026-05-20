<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Room extends Model
{
    use HasFactory;

    protected $table = 'phonghoc';

    protected $fillable = [
        'ma_phong','ten_phong','khu_vuc','loai','suc_chua','ghi_chu','khoa_id',
    ];
}


