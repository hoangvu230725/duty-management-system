<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\LichHen;
use Carbon\Carbon;

class LichSuBuoiHenController extends Controller
{
    public function lichsubuoihen(Request $request)
    {
         $userId = $request->sinhvien_id; 
    $from = $request->from;
    $to = $request->to;

    $query = LichHen::where('trang_thai', 'hoan_thanh');

    if($userId){
        $query->where('sinhvien_id', $userId);
    }

    if($from){
        $query->whereDate('ngay', '>=', $from);
    }

    if($to){
        $query->whereDate('ngay', '<=', $to);
    }

    $records = $query->with('lichTrucGiangVien.giangVien')
                     ->orderBy('ngay', 'desc')
                     ->orderBy('gio', 'desc')
                     ->get();

    $result = $records->map(function($item){
        $lt = optional($item->lichTrucGiangVien);
        $teacherId = $lt->giangvien_id?? null;
        $teacherName = optional($lt->giangVien1)->user_name;

        $ngayStr = null;
        $gioStr = null;
        if ($item->ngay instanceof Carbon) {
            $ngayStr = $item->ngay->format('Y-m-d');
        } else {
            $ngayStr = $item->ngay ? (string)$item->ngay : null;
        }

        if ($item->gio instanceof Carbon) {
            $gioStr = $item->gio->format('H:i');
        } else {
            $gioStr = $item->gio ? (string)$item->gio : null;
        }

        return [
            'date' => trim(($ngayStr ?? '') . ' ' . ($gioStr ?? '')),
            'ngay' => $ngayStr,
            'gio' => $gioStr,
            'teacher' => $teacherName ?? ($teacherId ? (string)$teacherId : 'Chưa có giảng viên'),
            'teacher_id' => $teacherId,
            'room' => $item->phong,
            'status' => $item->trang_thai,
        ];
    });

    return response()->json([
        'success' => true,
        'data' => $result
    ]);
    }
}