<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class KhungGio_Truc extends Model
{
    use HasFactory;

    // Tên bảng tương ứng trong database
    protected $table = 'khunggio_truc';

    // Các cột có thể gán giá trị hàng loạt (mass assignment)
    protected $fillable = [
        'start_time',
        'end_time',
        'thu_2',
        'thu_3',
        'thu_4',
        'thu_5',
        'thu_6',
        'thu_7',
        'chu_nhat',
    ];

    // Nếu muốn định nghĩa kiểu dữ liệu (casting)
    protected $casts = [
        'start_time' => 'string',
        'end_time' => 'string',
        'thu_2' => 'boolean',
        'thu_3' => 'boolean',
        'thu_4' => 'boolean',
        'thu_5' => 'boolean',
        'thu_6' => 'boolean',
        'thu_7' => 'boolean',
        'chu_nhat' => 'boolean',
    ];
}
