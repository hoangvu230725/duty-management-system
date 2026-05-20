<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\DashboardService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class DashboardController extends Controller
{
    private DashboardService $dashboardService;

    public function __construct(DashboardService $dashboardService)
    {
        $this->dashboardService = $dashboardService;
    }

    /**
     * Get dashboard statistics
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function index(Request $request): JsonResponse
    {
        try {
            // Build filters from request
            $filters = $this->buildFilters($request);

            // Get statistics
            $statistics = $this->dashboardService->getStatistics($filters);

            return response()->json([
                'success' => true,
                'data' => $statistics,
                'message' => 'Dashboard statistics retrieved successfully'
            ]);

        } catch (\Exception $e) {
            Log::error('Error fetching dashboard statistics: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Không thể tải dữ liệu thống kê, vui lòng thử lại sau.',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Build filters from request parameters
     * 
     * @param Request $request
     * @return array
     */
    private function buildFilters(Request $request): array
    {
        return [
            'departmentId' => $request->get('department_id'),
            'lecturerId' => $request->get('lecturer_id'),
            'dateFrom' => $request->get('date_from'),
            'dateTo' => $request->get('date_to'),
            'status' => $request->get('status'),
            'timePeriod' => $request->get('time_period', 'day'), // day, week, month
            'limit' => $request->get('limit', 10)
        ];
    }
}
