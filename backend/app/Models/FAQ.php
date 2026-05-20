<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class FAQ extends Model
{
    use HasFactory;

    protected $table = 'faq'; // 👈 vì bạn đặt tên bảng là "faq", không phải "faqs"

    protected $fillable = [
        'cau_hoi',
        'cau_tra_loi',
    ];
}
