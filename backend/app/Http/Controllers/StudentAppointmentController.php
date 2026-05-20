<?php

namespace App\Http\Controllers;

use App\Services\StudentAppointmentService;
use App\Services\PdfExportService;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class StudentAppointmentController extends Controller
{
    protected $studentAppointmentService;
    protected $pdfExportService;

    public function __construct(
        StudentAppointmentService $studentAppointmentService,
        PdfExportService $pdfExportService
    ) {
        $this->studentAppointmentService = $studentAppointmentService;
        $this->pdfExportService = $pdfExportService;
    }

    /**
     * Lấy danh sách lịch hẹn của sinh viên đang đăng nhập
     * GET /api/user/my-appointments
     */
    public function getMyAppointments(Request $request)
    {
        // Trong thực tế sẽ dùng: $studentId = auth()->id();
        // Giả lập: lấy từ request
        $studentId = $request->input('student_id', 7); // Default user 7 là sinh viên

        // Lấy các filter từ request
        $giangVienIds = $request->input('giang_vien_ids', []);
        $giangVienIds = is_array($giangVienIds) ? array_map('intval', $giangVienIds) : [];
        
        $filters = [
            'date_from' => $request->input('date_from'),
            'date_to' => $request->input('date_to'),
            'giang_vien_ids' => $giangVienIds,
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

        $result = $this->studentAppointmentService->getMyAppointments($studentId, $filters);

        if (!$result['success']) {
            return response()->json($result, 400);
        }

        return response()->json($result);
    }

    /**
     * Lấy thống kê lịch hẹn của sinh viên
     * GET /api/user/my-appointments/stats
     */
    public function getMyStats(Request $request)
    {
        // Giả lập studentId
        $studentId = $request->input('student_id', 7);

        $result = $this->studentAppointmentService->getMyAppointmentStats($studentId);

        return response()->json($result);
    }

    /**
     * Xuất danh sách lịch hẹn ra PDF
     * POST /api/user/my-appointments/export-pdf
     */
    public function exportPdf(Request $request)
    {
        try {
            // Trong thực tế sẽ dùng: $studentId = auth()->id();
            $studentId = $request->input('student_id', 7);

            // Lấy thông tin sinh viên
            $student = User::find($studentId);
            if (!$student) {
                return response()->json([
                    'success' => false,
                    'message' => 'Không tìm thấy thông tin sinh viên'
                ], 404);
            }

            // Lấy các filter từ request (giống như getMyAppointments)
            $giangVienIds = $request->input('giang_vien_ids', []);
            $giangVienIds = is_array($giangVienIds) ? array_map('intval', $giangVienIds) : [];
            
            $filters = [
                'date_from' => $request->input('date_from'),
                'date_to' => $request->input('date_to'),
                'giang_vien_ids' => $giangVienIds,
                'trang_thai' => is_array($request->input('trang_thai', [])) ? $request->input('trang_thai', []) : [],
                'hinh_thuc' => is_array($request->input('hinh_thuc', [])) ? $request->input('hinh_thuc', []) : [],
                'per_page' => 1000 // Lấy tất cả cho PDF (tối đa 1000)
            ];

            // Lấy dữ liệu lịch hẹn (không phân trang cho PDF)
            $result = $this->studentAppointmentService->getMyAppointments($studentId, $filters);

            if (!$result['success']) {
                return response()->json([
                    'success' => false,
                    'message' => $result['message']
                ], 400);
            }

            $appointments = $result['data']['data'] ?? [];

            // Kiểm tra nếu không có dữ liệu
            if (empty($appointments)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Không có lịch hẹn nào để xuất PDF'
                ], 400);
            }

            // Cảnh báo nếu dữ liệu quá nhiều
            if (count($appointments) > 500) {
                Log::warning('Large PDF export requested', [
                    'student_id' => $studentId,
                    'appointment_count' => count($appointments)
                ]);
            }

            // Xuất PDF
            return $this->pdfExportService->exportStudentAppointments(
                $appointments,
                $filters,
                $student
            );

        } catch (\Exception $e) {
            Log::error('PDF export error', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Xuất PDF thất bại, vui lòng thử lại sau'
            ], 500);
        }
    }
}
