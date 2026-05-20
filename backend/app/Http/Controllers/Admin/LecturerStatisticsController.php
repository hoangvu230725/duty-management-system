<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\LecturerStatisticsService;
use App\Services\PdfExportService;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class LecturerStatisticsController extends Controller
{
    private LecturerStatisticsService $statisticsService;
    private PdfExportService $pdfExportService;

    public function __construct(
        LecturerStatisticsService $statisticsService,
        PdfExportService $pdfExportService
    ) {
        $this->statisticsService = $statisticsService;
        $this->pdfExportService = $pdfExportService;
    }

    /**
     * Get appointment statistics by lecturer
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function index(Request $request): JsonResponse
    {
        try {
            // Validate date range
            if ($request->has('date_from') && $request->has('date_to')) {
                $dateFrom = $request->date_from;
                $dateTo = $request->date_to;
                
                if (strtotime($dateFrom) > strtotime($dateTo)) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Ngày bắt đầu không được lớn hơn ngày kết thúc'
                    ], 400);
                }
            }

            // Build filters
            $filters = [
                'date_from' => $request->get('date_from'),
                'date_to' => $request->get('date_to'),
                'khoa_id' => $request->get('khoa_id'),
                'status' => $request->get('status', 'all')
            ];

            // Get statistics
            $statistics = $this->statisticsService->getStatisticsByLecturer($filters);

            // Check if no data
            if (empty($statistics['lecturers'])) {
                return response()->json([
                    'success' => true,
                    'data' => [
                        'lecturers' => [],
                        'chart_data' => [],
                        'summary' => [
                            'total_lecturers' => 0,
                            'total_appointments' => 0,
                            'avg_appointments_per_lecturer' => 0,
                            'max_appointments' => 0,
                            'min_appointments' => 0
                        ]
                    ],
                    'message' => 'Không có lịch hẹn nào trong khoảng thời gian đã chọn'
                ]);
            }

            return response()->json([
                'success' => true,
                'data' => $statistics,
                'message' => 'Lấy thống kê thành công'
            ]);

        } catch (\Exception $e) {
            Log::error('Error fetching lecturer statistics: ' . $e->getMessage());
            Log::error($e->getTraceAsString());

            return response()->json([
                'success' => false,
                'message' => 'Thống kê thất bại, vui lòng thử lại sau',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Export lecturer statistics to PDF
     * 
     * @param Request $request
     * @return \Illuminate\Http\Response
     */
    public function exportPdf(Request $request)
    {
        try {
            // Get admin user (mock - should use auth()->user() in production)
            $admin = User::find(1); // Mock admin_id = 1

            // Build filters
            $filters = [
                'date_from' => $request->get('date_from'),
                'date_to' => $request->get('date_to'),
                'khoa_id' => $request->get('khoa_id'),
                'status' => $request->get('status', 'all')
            ];

            // Get statistics
            $statistics = $this->statisticsService->getStatisticsByLecturer($filters);

            // Check if no data
            if (empty($statistics['lecturers'])) {
                return response()->json([
                    'success' => false,
                    'message' => 'Không có dữ liệu thống kê để xuất PDF'
                ], 400);
            }

            // Check if data is too large
            if ($statistics['summary']['total_appointments'] > 10000) {
                Log::warning('Exporting large lecturer statistics PDF', [
                    'total_appointments' => $statistics['summary']['total_appointments'],
                    'total_lecturers' => count($statistics['lecturers']),
                    'filters' => $filters
                ]);
            }

            // Prepare data for PDF
            $lecturers = collect($statistics['lecturers'])->map(function ($lecturer) {
                return (object) $lecturer;
            });

            $totalAppointments = $statistics['summary']['total_appointments'];
            $averageAppointments = $statistics['summary']['avg_appointments_per_lecturer'];

            // Generate PDF
            return $this->pdfExportService->exportStatisticsByLecturer(
                $lecturers,
                $filters,
                $admin,
                $totalAppointments,
                $averageAppointments
            );

        } catch (\Exception $e) {
            Log::error('Export lecturer statistics PDF failed', [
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
