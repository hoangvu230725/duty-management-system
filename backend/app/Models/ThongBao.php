<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ThongBao extends Model
{
    use HasFactory;

    protected $table = 'thongbao';

    // Only use created_at timestamp
    const CREATED_AT = 'created_at';
    const UPDATED_AT = null;

    protected $fillable = [
        'tieu_de',
        'noi_dung',
        'nguoi_gui_id',
        'doi_tuong',
        'khoa_id',
        'nhom_id',
        'user_id',
        'loai',
        'file_dinh_kem',
        'so_nguoi_nhan',
        'so_nguoi_doc',
        'trang_thai'
    ];

    protected $casts = [
        'created_at' => 'datetime',
    ];

    /**
     * Relationship with User (người gửi)
     */
    public function nguoiGui()
    {
        return $this->belongsTo(User::class, 'nguoi_gui_id');
    }

    /**
     * Relationship with Khoa
     */
    public function khoa()
    {
        return $this->belongsTo(Khoa::class, 'khoa_id');
    }

    /**
     * Get đối tượng nhận formatted
     */
    public function getDoiTuongFormattedAttribute()
    {
        $mapping = [
            'toan_truong' => 'Toàn trường',
            'theo_khoa' => $this->khoa ? $this->khoa->ten_khoa : 'Theo khoa',
            'theo_nhom' => 'Theo nhóm',
            'ca_nhan' => 'Cá nhân'
        ];

        return $mapping[$this->doi_tuong] ?? $this->doi_tuong;
    }

    /**
     * Get loại thông báo formatted
     */
    public function getLoaiFormattedAttribute()
    {
        $mapping = [
            'xac_nhan' => 'Học vụ',
            'huy' => 'Hủy',
            'thaydoi' => 'Thay đổi',
            'nhacnho' => 'Lịch học',
            'khac' => 'Chung'
        ];

        return $mapping[$this->loai] ?? 'Khác';
    }

    /**
     * Scope for filtering by type
     */
    public function scopeByType($query, $type)
    {
        if ($type && $type !== 'all') {
            return $query->where('loai', $type);
        }
        return $query;
    }

    /**
     * Scope for filtering by target
     */
    public function scopeByTarget($query, $target)
    {
        if ($target && $target !== 'all') {
            return $query->where('doi_tuong', $target);
        }
        return $query;
    }

    /**
     * Scope for date range
     */
    public function scopeDateRange($query, $from, $to)
    {
        if ($from) {
            $query->where('created_at', '>=', $from);
        }
        if ($to) {
            $query->where('created_at', '<=', $to);
        }
        return $query;
    }

    /**
     * Scope for search
     */
    public function scopeSearch($query, $search)
    {
        if ($search) {
            return $query->where(function ($q) use ($search) {
                $q->where('tieu_de', 'like', "%{$search}%")
                    ->orWhere('noi_dung', 'like', "%{$search}%");
            });
        }
        return $query;
    }
}
