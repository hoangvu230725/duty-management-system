<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\AppointmentSearchService;
use App\Services\UserSearchService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class AppointmentSearchController extends Controller
{
    private AppointmentSearchService $appointmentSearchService;
    private UserSearchService $userSearchService;

    public function __construct(
        AppointmentSearchService $appointmentSearchService,
        UserSearchService $userSearchService
    ) {
        $this->appointmentSearchService = $appointmentSearchService;
        $this->userSearchService = $userSearchService;
    }

    /**
     * Search appointments with filters
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function search(Request $request): JsonResponse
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
                'khoa_ids' => $request->get('khoa_ids', []),
                'giang_vien_ids' => $request->get('giang_vien_ids', []),
                'sinh_vien_ids' => $request->get('sinh_vien_ids', []),
                'trang_thai' => $request->get('trang_thai', []),
                'hinh_thuc' => $request->get('hinh_thuc', [])
            ];

            // Get search results
            $results = $this->appointmentSearchService->searchAppointments($filters);

            return response()->json([
                'success' => true,
                'data' => $results,
                'message' => $results['total'] > 0 
                    ? "Tìm thấy {$results['total']} lịch hẹn" 
                    : 'Không tìm thấy lịch hẹn nào phù hợp với bộ lọc đã chọn'
            ]);

        } catch (\Exception $e) {
            Log::error('Error searching appointments: ' . $e->getMessage());
            Log::error($e->getTraceAsString());

            return response()->json([
                'success' => false,
                'message' => 'Không thể tìm kiếm lịch hẹn, vui lòng thử lại sau',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Search users by keyword (for autocomplete)
     * 
     * @param Request $request
     * @return JsonResponse
     */
    public function searchUsers(Request $request): JsonResponse
    {
        try {
            $keyword = $request->get('keyword', '');
            $limit = $request->get('limit', 20);

            if (empty($keyword) || strlen($keyword) < 2) {
                return response()->json([
                    'success' => true,
                    'data' => [],
                    'message' => 'Vui lòng nhập ít nhất 2 ký tự để tìm kiếm'
                ]);
            }

            $users = $this->userSearchService->searchUsers($keyword, $limit);

            return response()->json([
                'success' => true,
                'data' => $users,
                'message' => count($users) > 0 
                    ? "Tìm thấy " . count($users) . " người dùng"
                    : "Không tìm thấy người dùng nào"
            ]);

        } catch (\Exception $e) {
            Log::error('Error searching users: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Không thể tìm kiếm người dùng',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }
}
