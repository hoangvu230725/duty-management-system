<?php

namespace App\Http\Controllers;

use App\Services\LecturerAppointmentService;
use App\Services\PdfExportService;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class LecturerAppointmentController extends Controller
{
    protected $lecturerAppointmentService;
    protected $pdfExportService;

    public function __construct(
        LecturerAppointmentService $lecturerAppointmentService,
        PdfExportService $pdfExportService
    ) {
        $this->lecturerAppointmentService = $lecturerAppointmentService;
        $this->pdfExportService = $pdfExportService;
    }

    /**
     * Lấy danh sách lịch hẹn của giảng viên đang đăng nhập
     * GET /api/lecturer/my-appointments
     */
    public function getMyAppointments(Request $request)
    {
        // Trong thực tế sẽ dùng: $lecturerId = auth()->id();
        // Giả lập: lấy từ request
        $lecturerId = $request->input('lecturer_id', 1); // Default user 1 là giảng viên

        // Lấy các filter từ request
        $sinhVienIds = $request->input('sinh_vien_ids', []);
        $sinhVienIds = is_array($sinhVienIds) ? array_map('intval', $sinhVienIds) : [];
        
        $filters = [
            'date_from' => $request->input('date_from'),
            'date_to' => $request->input('date_to'),
            'sinh_vien_ids' => $sinhVienIds,
            'trang_thai' => is_array($request->input('trang_thai', [])) ? $request->input('trang_thai', []) : [],
            'hinh_thuc' => is_array($request->input('hinh_thuc', [])) ? $request->input('hinh_thuc', []) : [],
            'per_page' => $request->input('per_page', 15)
        ];

        // Validate date format if provided
        if ($filters['date_from']) {
            try {
                \Carbon\Carbon::parse($filters['date_from']);
            } catch (\Exception $e) {
                return response()->json([
                    'success' => false,
                    'message' => 'Định dạng ngày bắt đầu không hợp lệ'
                ], 400);
            }
        }

        if ($filters['date_to']) {
            try {
                \Carbon\Carbon::parse($filters['date_to']);
            } catch (\Exception $e) {
                return response()->json([
                    'success' => false,
                    'message' => 'Định dạng ngày kết thúc không hợp lệ'
                ], 400);
            }
        }

        $result = $this->lecturerAppointmentService->getMyAppointments($lecturerId, $filters);

        return response()->json($result);
    }

    /**
     * Lấy thống kê lịch hẹn của giảng viên theo trạng thái
     * GET /api/lecturer/my-appointments/stats
     */
    public function getMyStats(Request $request)
    {
        // Trong thực tế: $lecturerId = auth()->id();
        $lecturerId = $request->input('lecturer_id', 1);

        $result = $this->lecturerAppointmentService->getMyStats($lecturerId);

        return response()->json($result);
    }

    /**
     * Export lịch hẹn của giảng viên ra PDF
     * POST /api/lecturer/my-appointments/export-pdf
     */
    public function exportPdf(Request $request)
    {
        try {
            // Trong thực tế: $lecturerId = auth()->id();
            $lecturerId = $request->input('lecturer_id', 1);

            // Validate lecturer exists
            $lecturer = User::find($lecturerId);
            if (!$lecturer) {
                return response()->json([
                    'success' => false,
                    'message' => 'Không tìm thấy giảng viên'
                ], 404);
            }

            // Get filters
            $sinhVienIds = $request->input('sinh_vien_ids', []);
            $sinhVienIds = is_array($sinhVienIds) ? array_map('intval', $sinhVienIds) : [];
            
            $filters = [
                'date_from' => $request->input('date_from'),
                'date_to' => $request->input('date_to'),
                'sinh_vien_ids' => $sinhVienIds,
                'trang_thai' => is_array($request->input('trang_thai', [])) ? $request->input('trang_thai', []) : [],
                'hinh_thuc' => is_array($request->input('hinh_thuc', [])) ? $request->input('hinh_thuc', []) : [],
                'per_page' => 1000 // Limit max records for PDF
            ];

            // Get appointments
            $result = $this->lecturerAppointmentService->getMyAppointments($lecturerId, $filters);

            if (!$result['success']) {
                return response()->json($result, 400);
            }

            $appointments = $result['data']['data'] ?? [];

            // Check if there are appointments
            if (empty($appointments)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Không có lịch hẹn nào để xuất'
                ], 400);
            }

            // Log warning if too many records
            if (count($appointments) > 500) {
                Log::warning('Exporting large PDF', [
                    'lecturer_id' => $lecturerId,
                    'count' => count($appointments)
                ]);
            }

            // Export to PDF
            return $this->pdfExportService->exportLecturerAppointments($appointments, $filters, $lecturer);

        } catch (\Exception $e) {
            Log::error('Xuất PDF thất bại: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'Có lỗi xảy ra khi xuất PDF'
            ], 500);
        }
    }
}
