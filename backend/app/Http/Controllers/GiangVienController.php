<?php

namespace App\Http\Controllers;

use App\Services\LecturerService;
use Illuminate\Http\Request;

class GiangVienController extends Controller
{
    protected $teacherService;

    public function __construct(LecturerService $teacherService)
    {
        $this->teacherService = $teacherService;
    }

    public function index()
    {
        $data = $this->teacherService->getAllTeachers();

        return response()->json([
            'success' => true,
            'data' => $data
        ]);
    }
    public function thongKe(Request $request)
    {
        $giangvien_id = $request->giangvien_id;
        $namhoc = $request->namhoc;

        if (!$giangvien_id || !$namhoc) {
            return response()->json(['error' => 'Missing parameters'], 400);
        }

        return response()->json(
            $this->teacherService->thongKeCaNhan($giangvien_id, $namhoc)
        );
    }
    public function getNamHoc(Request $request)
    {
        $giangvien_id = $request->giangvien_id;

        if (!$giangvien_id) {
            return response()->json(['error' => 'Missing giangvien_id'], 400);
        }

        $namHocs = $this->teacherService->getNamHocHaveData($giangvien_id);

        return response()->json(['data' => $namHocs]);
    }
}
