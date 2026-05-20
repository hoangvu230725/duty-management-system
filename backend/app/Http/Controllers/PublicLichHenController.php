<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\LichHen;
use Illuminate\Support\Facades\Validator;

class PublicLichHenController extends Controller
{
    /**
     * Lấy tất cả lịch hẹn (không cần auth)
     */
    public function getAllLichHen()
    {
        try {
            $lichToanBo = LichHen::all();
            return response()->json([
                'lich_toan_bo' => $lichToanBo
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Server error',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Thêm lịch hẹn mới (không cần auth)
     */
    public function store(Request $request)
    {
        // Validate dữ liệu đầu vào
        $validator = Validator::make($request->all(), [
            'sinhvien_id' => 'required|integer',
            'nhom_id' => 'nullable|integer',
            'lichtruc_id' => 'required|integer',
            'phong' => 'required|string|max:255',
            'gio' => 'required|string|max:50',
            'ngay' => 'required|date',
            'ly_do_huy' => 'nullable|string',
            'hinh_thuc' => 'required|string|max:100',
            'trang_thai' => 'nullable|string|max:50',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $lichHen = LichHen::create([
                'sinhvien_id' => $request->sinhvien_id,
                'nhom_id' => $request->nhom_id,
                'lichtruc_id' => $request->lichtruc_id,
                'phong' => $request->phong,
                'gio' => $request->gio,
                'ngay' => $request->ngay,
                'ly_do_huy' => $request->ly_do_huy,
                'hinh_thuc' => $request->hinh_thuc,
                'trang_thai' => $request->trang_thai ?? 'moi', // mặc định là mới
            ]);

            return response()->json([
                'message' => 'Lịch hẹn được tạo thành công',
                'lichHen' => $lichHen
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Server error',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
