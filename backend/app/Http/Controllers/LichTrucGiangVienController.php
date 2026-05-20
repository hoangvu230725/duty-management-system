<?php

namespace App\Http\Controllers;

use App\Models\LichTrucGiangVien;
use Illuminate\Http\Request;
use App\Services\ScheduleService;
use Carbon\Carbon;
use Illuminate\Support\Facades\Validator;
use Exception;

class LichTrucGiangVienController extends Controller
{
    protected ScheduleService $scheduleService;

    public function __construct(ScheduleService $scheduleService)
    {
        $this->scheduleService = $scheduleService;
    }

    /**
     * Lấy danh sách lịch trực với filter
     */
    public function index(Request $request)
    {
        $filters = $request->only(['start_date', 'end_date', 'khoa_id']);
        $filters = array_filter($filters, fn($v) => $v !== null && $v !== '');

        foreach (['start_date', 'end_date'] as $field) {
            if (!empty($filters[$field])) {
                try {
                    $filters[$field] = Carbon::parse($filters[$field])->toDateString();
                } catch (Exception $e) {
                    return response()->json([
                        'success' => false,
                        'message' => "Định dạng {$field} không hợp lệ"
                    ], 400);
                }
            }
        }

        $data = $this->scheduleService->filterSchedules($filters);
        return response()->json(['success' => true, 'data' => $data]);
    }


    public function list()
    {
        
    $data = LichTrucGiangVien::with('giangVien2')->get();
    return response()->json($data, 200);
        
    }
    /**
     * Tạo lịch trực mới
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'giangvien_id' => 'required|integer|exists:users,id',
            'ngay' => 'required|date|after_or_equal:today',
            'gio_id' => 'required|integer|exists:khunggio_truc,id',
            'phong_id' => 'required|integer|exists:phonghoc,id',
        ], [
            'giangvien_id.required' => 'Vui lòng chọn giảng viên',
            'giangvien_id.exists' => 'Giảng viên không tồn tại',
            'ngay.required' => 'Vui lòng chọn ngày',
            'ngay.date' => 'Ngày không hợp lệ',
            'ngay.after_or_equal' => 'Không thể đăng ký ngày trong quá khứ',
            'gio_id.required' => 'Vui lòng chọn khung giờ',
            'gio_id.exists' => 'Khung giờ không tồn tại',
            'phong_id.required' => 'Vui lòng chọn phòng',
            'phong_id.exists' => 'Phòng không tồn tại',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $lichTruc = $this->scheduleService->createSchedule($request->all());
            return response()->json([
                'success' => true,
                'data' => $lichTruc,
                'message' => 'Đăng ký lịch trực thành công!'
            ], 201);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage()
            ], 422);
        }
    }

    /**
     * Lấy chi tiết lịch trực
     */
    public function show($id)
    {
        try {
            $lichTruc = $this->scheduleService->getScheduleDetail($id);

            if (!$lichTruc) {
                return response()->json([
                    'success' => false,
                    'message' => 'Lịch trực không tồn tại'
                ], 404);
            }

            return response()->json(['success' => true, 'data' => $lichTruc]);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Có lỗi xảy ra: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Lấy lịch trực để hoàn thành (chỉ lấy đang trực)
     */
    public function showToComplete($id)
    {
        try {
            $lichTruc = $this->scheduleService->getScheduleDetail($id, true);

            if (!$lichTruc) {
                return response()->json([
                    'success' => false,
                    'message' => 'Không tìm thấy lịch trực đang hoạt động'
                ], 404);
            }

            return response()->json(['success' => true, 'data' => $lichTruc]);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Có lỗi xảy ra: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Hủy lịch trực
     */
    public function cancel(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'reason' => 'required|string|min:10|max:500',
            'replacement_id' => 'nullable|integer|exists:users,id',
        ], [
            'reason.required' => 'Vui lòng nhập lý do hủy',
            'reason.min' => 'Lý do phải có ít nhất 10 ký tự',
            'reason.max' => 'Lý do không được quá 500 ký tự',
            'replacement_id.exists' => 'Giảng viên thay thế không tồn tại',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $result = $this->scheduleService->cancelSchedule(
                $id,
                $request->reason,
                $request->replacement_id
            );

            return response()->json($result);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Có lỗi xảy ra: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Lấy lịch trực theo giảng viên
     */
    public function getByGiangVien($giangvienId)
    {
        try {
            if (!is_numeric($giangvienId) || $giangvienId <= 0) {
                return response()->json([
                    'success' => false,
                    'message' => 'ID giảng viên không hợp lệ'
                ], 400);
            }

            $data = $this->scheduleService->getSchedulesByGiangVien($giangvienId);
            return response()->json(['success' => true, 'data' => $data]);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Có lỗi xảy ra: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Hoàn thành lịch trực
     */
    public function complete(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'appointments' => 'required|array',
            'appointments.*.id' => 'required|integer',
            'appointments.*.status' => 'required|string|in:Hoàn thành,Chưa hoàn thành',
            'appointments.*.note' => 'nullable|string|max:500',
        ], [
            'appointments.required' => 'Danh sách lịch hẹn không được trống',
            'appointments.array' => 'Dữ liệu lịch hẹn không hợp lệ',
            'appointments.*.status.in' => 'Trạng thái chỉ được là "Hoàn thành" hoặc "Chưa hoàn thành"',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $appointments = $request->appointments ?? [];
            $result = $this->scheduleService->completeSchedule($id, $appointments);
            return response()->json($result);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Có lỗi xảy ra: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Lấy lịch sử
     */
    public function history(Request $request, $giangvienId)
    {
        try {
            if (!is_numeric($giangvienId) || $giangvienId <= 0) {
                return response()->json([
                    'success' => false,
                    'message' => 'ID giảng viên không hợp lệ'
                ], 400);
            }

            $filters = [
                'trang_thai' => $request->query('status', ''),
                'start_date' => $request->query('start_date', ''),
                'end_date' => $request->query('end_date', ''),
                'khoa_id' => $request->query('khoa_id', ''),
                'keyword' => $request->query('keyword', ''),
            ];

            foreach (['start_date', 'end_date'] as $field) {
                if ($filters[$field] !== '') {
                    try {
                        $filters[$field] = Carbon::parse($filters[$field])->toDateString();
                    } catch (Exception $e) {
                        return response()->json([
                            'success' => false,
                            'message' => "Định dạng {$field} không hợp lệ"
                        ], 400);
                    }
                } else {
                    $filters[$field] = null;
                }
            }

            $data = $this->scheduleService->getHistory($giangvienId, $filters);
            return response()->json(['success' => true, 'data' => $data]);
        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Có lỗi xảy ra: ' . $e->getMessage()
            ], 500);
        }
    }
}
