<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Services\KhungGioTrucService;

class KhungGioTrucController extends Controller
{
    protected $khungGioService;

    public function __construct(KhungGioTrucService $khungGioService)
    {
        $this->khungGioService = $khungGioService;
    }

    // API: Lấy tất cả khung giờ
    public function index()
    {
        return response()->json([
            'success' => true,
            'data' => $this->khungGioService->getAll()
        ]);
    }

    // API: Lấy khung giờ theo thứ
    public function getByDay($day)
    {
        $data = $this->khungGioService->getKhungGioTheoThu((int)$day);
        if ($data === null) {
            return response()->json([
                'success' => false,
                'message' => 'Thứ không hợp lệ'
            ], 400);
        }

        return response()->json([
            'success' => true,
            'data' => $data
        ]);
    }

    // API: Thêm mới
    public function store(Request $request)
    {
        $validated = $request->validate([
            'start_time' => 'required|string|max:10',
            'end_time'   => 'required|string|max:10',
            'thu_2'      => 'boolean',
            'thu_3'      => 'boolean',
            'thu_4'      => 'boolean',
            'thu_5'      => 'boolean',
            'thu_6'      => 'boolean',
            'thu_7'      => 'boolean',
            'chu_nhat'   => 'boolean',
        ]);

        $data = $this->khungGioService->create($validated);
        return response()->json([
            'success' => true,
            'message' => 'Thêm khung giờ thành công',
            'data' => $data
        ]);
    }

    // API: Cập nhật
    public function update(Request $request, $id)
    {
        $validated = $request->validate([
            'start_time' => 'required|string|max:10',
            'end_time'   => 'required|string|max:10',
            'thu_2'      => 'boolean',
            'thu_3'      => 'boolean',
            'thu_4'      => 'boolean',
            'thu_5'      => 'boolean',
            'thu_6'      => 'boolean',
            'thu_7'      => 'boolean',
            'chu_nhat'   => 'boolean',
            'updated_at' => 'required|string',
        ]);

        $data = $this->khungGioService->update($id, $validated);
        if (!$data['success']) {
            return response()->json([
                'success' => false,
                'message' => $data['message']
            ], 400);
        }
        return response()->json([
            'success' => true,
            'message' => 'Cập nhật khung giờ thành công',
            'data' => $data
        ]);
    }

    // API: Xóa
    public function destroy($id)
    {
        $deleted = $this->khungGioService->delete($id);
        if (!$deleted) {
            return response()->json(['success' => false, 'message' => 'Khung giờ không tồn tại'], 404);
        }

        return response()->json(['success' => true, 'message' => 'Khung giờ được chọn đã bị xóa.']);
    }
}
