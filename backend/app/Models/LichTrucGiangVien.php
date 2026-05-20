<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;


class LichTrucGiangVien extends Model
{
    use HasFactory;

    // Đặt tên bảng nếu không theo quy ước của Laravel (plural of the model name)
    protected $table = 'lichtruc_giangvien';

    // Các cột mà bạn cho phép được gán mass-assigned
    protected $fillable = [
        'giangvien_id',
        'ngay',
        'gio_id',
        'phong_id',
        'trang_thai',
        'ly_do_huy',
        'giangvien_thaythe_id',
    ];

    // Các cột ngày tháng cần được tự động format
    protected $dates = ['ngay', 'created_at', 'updated_at'];

    // Tạo quan hệ với bảng `khunggio_truc`
    // public function gio()
    // {
    //     return $this->belongsTo(KhungGioTruc::class, 'gio_id');
    // }

    // // Tạo quan hệ với bảng `phonghoc`
    // public function phong()
    // {
    //     return $this->belongsTo(PhongHoc::class, 'phong_id');
    // }

    // // Tạo quan hệ với bảng `giangvien` (Giảng viên chính)
    // public function giangVien()
    // {
    //     return $this->belongsTo(GiangVien::class, 'giangvien_id');
    // }

    // // Tạo quan hệ với bảng `giangvien_thaythe` (Giảng viên thay thế)
    // public function giangVienThayThe()
    // {
    //     return $this->belongsTo(GiangVien::class, 'giangvien_thaythe_id');
    // }

    // Tạo các hằng số cho trạng thái
    const TRANG_THAI_DANG_TRUC = 'dang_truc';
    const TRANG_THAI_HUY = 'huy';
    const TRANG_THAI_HOAN_THANH = 'hoan_thanh';

    /**
     * Trả về trạng thái của lịch trực dưới dạng mảng
     */
    public static function trangThaiOptions()
    {
        return [
            self::TRANG_THAI_DANG_TRUC => 'Đang trực',
            self::TRANG_THAI_HUY => 'Hủy',
            self::TRANG_THAI_HOAN_THANH => 'Hoàn thành',
        ];
    }

    /**
     * Scope để lọc các lịch trực theo trạng thái
     */
    public function scopeTrangThai($query, $trangThai)
    {
        if ($trangThai) {
            return $query->where('trang_thai', $trangThai);
        }
        return $query;
    }

    /**
     * Relationship with Khoa
     */
    public function khoa()
    {
        return $this->belongsTo(Khoa::class, 'khoa_id');
    }

    /**
     * Relationship with User (giảng viên)
     */
    public function giangVien()
    {
        return $this->belongsTo(User::class, 'giang_vien_id');
    }
     public function giangVien1()
    {
        return $this->belongsTo(User::class, 'giangvien_id');
    }
    public function giangVien2()
{
    return $this->belongsTo(User::class, 'giangvien_id', 'id');
}
      public function giangVienThayThe()
    {
        return $this->belongsTo(User::class, 'giang_vien_thaythe_id');
    }
     public function giangVienThayThe1()
    {
        return $this->belongsTo(User::class, 'giangvien_thaythe_id');
    }
    public function khungGio()
{
    return $this->belongsTo(KhungGio_Truc::class, 'gio_id');
}

// Quan hệ với phòng học
public function phongHoc()
{
    return $this->belongsTo(Room::class, 'phong_id');
}

 public function giangVienProfile()
    {
        return $this->belongsTo(UserProfile::class, 'giangvien_id', 'user_id');
    }
}
