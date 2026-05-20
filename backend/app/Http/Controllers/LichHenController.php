<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\LichHen;
use App\Models\Datca;
use App\Models\LichHenNhomMembers;
use App\Services\ScheduleAppointmentService;
use Illuminate\Support\Facades\Mail;
use App\Mail\LichHenCreated;
use Illuminate\Support\Facades\Validator;

class LichHenController extends Controller
{
    protected $lichHenService;

    public function __construct(ScheduleAppointmentService $lichHenService)
    {
        $this->lichHenService = $lichHenService;
    }
    public function getLichHen(Request $request)
    {
        $userId = Auth::id();

        /* ============================
            Lịch hẹn cá nhân
        ============================ */
        $lichCaNhan = LichHen::where('sinhvien_id', $userId)
            ->select(
                'id',
                'sinhvien_id',
                'nhom_id',       // có thể xoá thêm dòng này nếu bạn không dùng nhóm nữa
                'lichtruc_id',
                'phong',
                'gio',
                'ngay',
                'ly_do_huy',
                'hinh_thuc',
                'trang_thai',
                'created_at'
            )
            ->get();

        /* ============================
            Trả về JSON CHỈ LỊCH CÁ NHÂN
        ============================ */
        

       
       // Toàn bộ lịch
    $lichToanBo = LichHen::all();

    return response()->json([
        'lich_ca_nhan' => $lichCaNhan,
        'lich_toan_bo' => $lichToanBo
    ]);
    }




    public function taoLichHen(Request $request)
    {
        // Validate dữ liệu
        $request->validate([
            'ngay_dat' => 'required|date',
            'buoi_dat' => 'required',
            'ma_phong' => 'nullable|exists:phonghoc,ma_phong',
        ]);

        // Tạo lịch hẹn
        $datca = Datca::create([
            'ngay_dat' => $request->ngay_dat,
            'buoi_dat' => $request->buoi_dat,
            'ma_phong'  => $request->ma_phong,
        ]);

        return response()->json($datca, 201);
    }
   

public function doiLichHen(Request $request, $id)
{
    $userId = Auth::id();

    // Tìm lịch hẹn của người dùng
    $lich = LichHen::where('id', $id)
        ->where('sinhvien_id', $userId)
        ->first();

    if (!$lich) {
        return response()->json([
            'message' => 'Không tìm thấy lịch hẹn hoặc không có quyền.'
        ], 404);
    }

    // Validate dữ liệu — NGÀY MỚI PHẢI Ở TƯƠNG LAI
    $validator = Validator::make($request->all(), [
        'hinh_thuc' => 'nullable|in:truc_tiep,online|string|max:50',  // giới hạn tối đa 50 ký tự cho hinh_thuc
        'ly_do_huy' => 'nullable|string|max:1000',  // giới hạn tối đa 1000 ký tự cho lý do hủy
        'phong'     => 'nullable|string|max:255',  // giới hạn tối đa 255 ký tự cho phòng
        'gio'       => 'nullable|date_format:H:i', // kiểm tra định dạng giờ
        'ngay'      => 'nullable|date|after:today',  // ngày mới phải sau ngày hôm nay
    ], [
        'ngay.after' => 'Ngày mới phải nằm trong tương lai.',
        'hinh_thuc.max' => 'Hình thức không được vượt quá 50 ký tự.',
        'ly_do_huy.max' => 'Lý do hủy không được vượt quá 1000 ký tự.',
        'phong.max' => 'Phòng không được vượt quá 255 ký tự.',
    ]);

    // Kiểm tra lỗi validate
    if ($validator->fails()) {
        return response()->json([
            'errors' => $validator->errors()
        ], 422);
    }

    // Cập nhật các trường
    if ($request->has('hinh_thuc')) $lich->hinh_thuc = strip_tags($request->hinh_thuc);  // Loại bỏ HTML tags
    if ($request->has('ly_do_huy')) $lich->ly_do_huy = strip_tags($request->ly_do_huy); // Loại bỏ HTML tags
    if ($request->has('phong')) $lich->phong = strip_tags($request->phong); // Loại bỏ HTML tags
    if ($request->has('gio')) $lich->gio = $request->gio; // Không cần strip_tags vì đây là thời gian
    if ($request->has('ngay')) $lich->ngay = $request->ngay;

    $lich->save();

    return response()->json([
        'message' => 'Đổi lịch hẹn thành công',
        'lichhen' => $lich
    ]);
}


    // Duyệt lịch hẹn
    public function approve($id)
    {
        $result = $this->lichHenService->approve($id);
        return response()->json();
    }

    // Hủy lịch hẹn kèm lý do
    public function cancel(Request $request, $id)
    {
        $request->validate([
            'ly_do_huy' => 'required|string'
        ]);
        $result = $this->lichHenService->cancel($id, $request->ly_do_huy);
        return response()->json();
    }

    // Cập nhật lý do hủy
    public function updateCancelReason(Request $request, $id)
    {
        $request->validate([
            'ly_do_huy' => 'required|string'
        ]);
        $result = $this->lichHenService->updateCancelReason($id, $request->ly_do_huy);
        return response()->json();
    }

    public function store(Request $request)
    {
        // Validate các trường còn lại
        $request->validate([
        'hinh_thuc'    => 'required|in:truc_tiep,online',
        'ly_do_huy' => 'nullable|string|max:100',
        'phong'        => 'nullable|string',
        'gio'          => 'required|date_format:H:i|after_or_equal:07:00|before_or_equal:16:00',        'ngay'         => 'required|date|after_or_equal:today',
        'nhom_id'      => 'nullable|integer',
        'file_dinhkem' => 'nullable|file|max:2048',
], [
        'ly_do_huy.max' => 'Tối đa 100 ký tự.',
        'gio.after_or_equal'  => 'Chỉ được đặt giờ từ 07:00 đến 16:00.',
        'gio.before_or_equal' => 'Chỉ được đặt giờ từ 07:00 đến 16:00.',
        'ngay.after_or_equal' => 'Không được đặt lịch cho ngày trong quá khứ.',
]);

        $user = $request->user();
        $sinhvienId = $user->id;

        /* ============================
        GIỚI HẠN: 7 NGÀY CHỈ ĐƯỢC ĐẶT TỐI ĐA 2 LẦN
    ============================ */

        $ngayDat = \Carbon\Carbon::parse($request->ngay);
        $sevenDaysAgo = $ngayDat->copy()->subDays(7);

        // Đếm số lịch trong khoảng 7 ngày gần nhất
        $count = LichHen::where('sinhvien_id', $sinhvienId)
            ->whereBetween('ngay', [$sevenDaysAgo, $ngayDat])
            ->count();

        if ($count >= 2) {
            return response()->json([
                'message' => 'Bạn chỉ được đặt tối đa 2 lịch trong vòng 7 ngày.'
            ], 403);
        }

        // Set lichtruc_id tạm thời
        $lichtrucId = 5;

        $data = [
            'lichtruc_id' => $lichtrucId,
            'sinhvien_id' => $sinhvienId,
            'hinh_thuc'   => $request->hinh_thuc,
            'ly_do_huy'   => $request->ly_do_huy,
            'nhom_id'     => $request->nhom_id,
            'phong'       => $request->phong,
            'gio'         => $request->gio,
            'ngay'        => $request->ngay,
        ];

        // Upload file
        if ($request->hasFile('file_dinhkem')) {
            $file = $request->file('file_dinhkem');
            $path = $file->store('lichhen_files', 'public');
            $data['file_dinhkem'] = $path;
        }

        // Tạo lịch hẹn
        $lichHen = LichHen::create($data);

        /* ============================
        GỬI EMAIL XÁC NHẬN
    ============================ */
        try {
            Mail::to($user->email)->send(new LichHenCreated($lichHen));
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Lịch được tạo nhưng gửi email thất bại: ' . $e->getMessage(),
                'data'    => $lichHen
            ], 201);
        }

        return response()->json([
            'message' => 'Thêm lịch hẹn thành công! Email đã được gửi.',
            'data'    => $lichHen
        ], 201);
    }

    
}

  


