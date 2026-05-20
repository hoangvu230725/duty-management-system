<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LichHenNhomMembers extends Model
{
    use HasFactory;

    protected $table = 'lichhen_nhom_members';

    protected $fillable = [
        'nhom_id',
        'sinhvien_id',
    ];

    // ✔ Mỗi thành viên thuộc một nhóm
    public function nhom()
    {
        return $this->belongsTo(LichHenNhom::class, 'nhom_id');
    }

    // ✔ Sinh viên (user)
    public function sinhVien()
    {
        return $this->belongsTo(User::class, 'sinhvien_id');
    }
}
