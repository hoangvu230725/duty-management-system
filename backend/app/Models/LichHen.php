<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

use Illuminate\Database\Eloquent\Factories\HasFactory;

//use Illuminate\Database\Eloquent\Model;


class LichHen extends Model
{
    use HasFactory;

    protected $table = 'lichhen';

    // Cho phép mass assign các trường khi create/update
    protected $fillable = [
        'lichtruc_id',
        'sinhvien_id',
        'nhom_id',
        'hinh_thuc',
        'trang_thai',
        'ly_do_huy',
        'phong',
        'gio',
        'ngay',
        'file_dinhkem',
    ];

    // Nếu muốn tự động convert ngày/thời gian
    protected $casts = [
        'gio' => 'datetime:H:i',
        'ngay' => 'date',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    // Quan hệ với sinh viên
    public function sinhVien()
    {
        return $this->belongsTo(User::class, 'sinhvien_id');
    }

    public function sinhVien2()
    {
        return $this->belongsTo(User::class, 'sinhvien_id','id');
    }

    // Quan hệ với lịch trực giảng viên
    public function lichTrucGiangVien()
    {
        return $this->belongsTo(LichTrucGiangVien::class, 'lichtruc_id');
    }

    public function lichTrucGiangVien1()
{
    return $this->belongsTo(LichTrucGiangVien::class, 'lichtruc_id', 'id');
}
    
}
