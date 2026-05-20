<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\LichHen;

class ThongBaoLichHenMoiController extends Controller
{
    public function thongbaolichhenmoi(Request $request)
    {
        $lecturerId = $request->lecturer_id;
        $lastChecked = $request->last_checked; 

        $query = LichHen::whereHas('lichTrucGiangVien', function($q) use ($lecturerId) {
            $q->where('giangvien_id', $lecturerId);
        })->where('trang_thai', 'cho_duyet');

        if ($lastChecked) {
            $query->where('created_at', '>', $lastChecked);
        }

        $records = $query->orderBy('created_at', 'desc')->get();

        return response()->json([
            'success' => true,
            'data' => $records
        ]);
    }
}
