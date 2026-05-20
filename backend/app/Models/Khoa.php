<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Khoa extends Model
{
    use HasFactory;

    protected $table = 'khoa';

    public $timestamps = false;

    protected $fillable = [
        'ten_khoa',
        'mo_ta'
    ];

    /**
     * Relationship with ThongBao
     */
    public function thongBaos()
    {
        return $this->hasMany(ThongBao::class, 'khoa_id');
    }

    /**
     * Relationship with LichTrucGiangVien
     */
    public function lichTruc()
    {
        return $this->hasMany(LichTrucGiangVien::class, 'khoa_id');
    }
}
