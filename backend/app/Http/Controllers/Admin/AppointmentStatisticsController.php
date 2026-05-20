<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\AppointmentStatisticsService;
use App\Services\PdfExportService;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class AppointmentStatisticsController extends Controller
{
    private AppointmentStatisticsService $statisticsService;
    private PdfExportService $pdfExportService;

    public function __construct(
        AppointmentStatisticsService $statisticsService,
        PdfExportService $pdfExportService
    ) {
        $this->statisticsService = $statisticsService;
        $this->pdfExportService = $pdfExportService;
    }

    /**
     * Get appointment statistics by department
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function byDepartment(Request $request): JsonResponse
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
                'status' => $request->get('status', 'all'),
                'format' => $request->get('format', 'all'),
                'hide_empty' => $request->get('hide_empty', false)
            ];

            // Get statistics
            $statistics = $this->statisticsService->getStatisticsByDepartmentWithData($filters);

            // Check if no data
            if (empty($statistics['departments']) || 
                $statistics['summary']['total_appointments'] === 0) {
                return response()->json([
                    'success' => true,
                    'data' => [
                        'departments' => [],
                        'chart_data' => [],
                        'summary' => [
                            'total_departments' => 0,
                            'total_appointments' => 0,
                            'total_pending' => 0,
                            'total_confirmed' => 0,
                            'total_cancelled' => 0,
                            'total_completed' => 0
                        ]
                    ],
                    'message' => 'Không có dữ liệu thống kê trong khoảng thời gian này'
                ]);
            }

            return response()->json([
                'success' => true,
                'data' => $statistics,
                'message' => 'Lấy thống kê thành công'
            ]);

        } catch (\Exception $e) {
            Log::error('Error fetching appointment statistics by department: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Không thể tải thống kê, vui lòng thử lại sau',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Export appointment statistics by department to PDF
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
                'status' => $request->get('status', 'all'),
                'format' => $request->get('format', 'all'),
                'hide_empty' => false
            ];

            // Get statistics
            $statistics = $this->statisticsService->getStatisticsByDepartmentWithData($filters);

            // Check if no data
            if (empty($statistics['departments']) || 
                $statistics['summary']['total_appointments'] === 0) {
                return response()->json([
                    'success' => false,
                    'message' => 'Không có dữ liệu thống kê để xuất PDF'
                ], 400);
            }

            // Check if data is too large
            if ($statistics['summary']['total_appointments'] > 10000) {
                Log::warning('Exporting large statistics PDF', [
                    'total_appointments' => $statistics['summary']['total_appointments'],
                    'filters' => $filters
                ]);
            }

            // Prepare data for PDF
            $departments = collect($statistics['departments'])->map(function ($dept) {
                return (object) $dept;
            });

            $totals = [
                'total' => $statistics['summary']['total_appointments'],
                'dang_cho' => $statistics['summary']['total_pending'],
                'da_xac_nhan' => $statistics['summary']['total_confirmed'],
                'da_huy' => $statistics['summary']['total_cancelled'],
                'hoan_thanh' => $statistics['summary']['total_completed']
            ];

            // Generate PDF
            return $this->pdfExportService->exportStatisticsByDepartment(
                $departments,
                $filters,
                $admin,
                $totals
            );

        } catch (\Exception $e) {
            Log::error('Export statistics PDF failed', [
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
