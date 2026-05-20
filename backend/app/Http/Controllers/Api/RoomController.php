<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\RoomRequest;
use App\Models\Room;
use App\Models\Datca;
use App\Services\RoomService;
use Illuminate\Http\Request;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Validation\ValidationException;

class RoomController extends Controller
{
    protected $roomService;
    public function index()
    {
        return response()->json(
            Room::orderBy('khu_vuc')->orderBy('ma_phong')->get()
        );
    }

    public function store(\App\Http\Requests\RoomRequest $request)
    {
        try {
            $data = $request->validated();

            // đảm bảo có khoa_id hợp lệ (tạm mặc định 1 nếu bạn chưa chọn từ UI)
            $data['khoa_id'] = $data['khoa_id'] ?? 1;

            $room = \App\Models\Room::create($data);

            return response()->json([
                'message' => 'Tạo phòng học thành công',
                'data'    => $room,
            ], 201);
        } catch (\Throwable $e) {
            \Log::error('ROOM_STORE_ERROR: ' . $e->getMessage(), ['trace' => $e->getTraceAsString()]);
            return response()->json([
                'message' => 'Lỗi khi thêm phòng',
                'error'   => $e->getMessage(),  // xem nhanh trên Network/Response
            ], 500);
        }
    }


    public function show($id)
    {
        $room = Room::find($id);
        if (!$room) return response()->json(['message' => 'Không tìm thấy phòng'], 404);
        return response()->json($room);
    }

    public function update(RoomRequest $request, $id)
    {
        $room = Room::find($id);
        if (!$room) return response()->json(['message' => 'Không tìm thấy phòng'], 404);

        // Nếu muốn cho phép giữ nguyên ma_phong khi update:
        $data = $request->validated();
        $room->update($data);

        return response()->json(['message' => 'Cập nhật phòng thành công', 'data' => $room]);
    }

    public function destroy($id)
    {
        $room = Room::find($id);
        if (!$room) return response()->json(['message' => 'Không tìm thấy phòng'], 404);

        $room->delete();
        return response()->json(['message' => 'Xóa phòng thành công']);
    }
    public function __construct(RoomService $roomService)
    {
        $this->roomService = $roomService;
    }

    /**
     * Lọc phòng học theo khoa
     * 
     * @param  Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function filterByKhoa(Request $request)
    {
        try {
            $request->validate([
                'khoa_id' => 'required|integer|exists:khoa,id', // validation trường khoa_id
            ]);

            $khoaId = $request->input('khoa_id');

            // Gọi service để lấy danh sách phòng học theo khoa_id
            $rooms = $this->roomService->getRoomsByKhoa($khoaId);

            // Trả về kết quả dưới dạng JSON
            return response()->json([
                'success' => true,
                'data' => $rooms,
            ]);
        } catch (ModelNotFoundException $e) {
            // Nếu không tìm thấy phòng học
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(), // Thông báo lỗi từ Service
            ], 404); // HTTP 404 Not Found
        } catch (\Exception $e) {
            // Xử lý các lỗi không mong muốn khác
            return response()->json([
                'success' => false,
                'message' => 'Đã có lỗi xảy ra. Vui lòng thử lại sau.',
                'error' => $e->getMessage(),
            ], 500); // HTTP 500 Internal Server Error
        }
    }

    public function getAllRooms(){

        $getAllRoom = Room::get();

        if($getAllRoom->count() > 0){
            return response()->json($getAllRoom,200);
        }
        // return response()->json($getAllRoom,500);
    }

    public function getAllAppointment(){

        $getAllAppointment = Datca::get();

        if($getAllAppointment->count() > 0){
            return response()->json($getAllAppointment,200);
        }
        // return response()->json($getAllRoom,500);
    }
}
