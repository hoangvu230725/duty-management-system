<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LichHenNhom extends Model
{
    use HasFactory;

    protected $table = 'lichhen_nhom';

    public $timestamps = false; // vì bảng này chỉ có created_at

    protected $fillable = [
        'ten_nhom',
        'truong_nhom_id',
        'created_at'
    ];

    // ✔ Một nhóm có nhiều thành viên
    public function members()
    {
        return $this->hasMany(LichHenNhomMembers::class, 'nhom_id');
    }

    // ✔ Quan hệ với lịch hẹn
    public function lichHen()
    {
        return $this->hasMany(LichHen::class, 'nhom_id');
    }

    // ✔ Trưởng nhóm (user)
    public function truongNhom()
    {
        return $this->belongsTo(User::class, 'truong_nhom_id');
    }
}
