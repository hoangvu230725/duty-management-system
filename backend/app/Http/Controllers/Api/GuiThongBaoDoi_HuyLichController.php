<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\LichHen;
use Illuminate\Support\Facades\Mail;
use App\Mail\LichHenNotificationMail;

use Carbon\Carbon;



class GuiThongBaoDoi_HuyLichController extends Controller
{
    // ================================ API GET LỊCH HẸN ================================
    public function getLichHen($id)
    {
        $lichHen = LichHen::with(['sinhVien', 'lichTrucGiangVien.giangVien2'])
            ->where('id', $id)
            ->where('trang_thai', 'cho_duyet') // chỉ lấy lịch đang chờ duyệt
            ->first();

        if (!$lichHen) {
            return response()->json([
                'success' => false,
                'message' => 'Không tìm thấy lịch chờ duyệt hoặc lịch đã được xử lý.'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $lichHen
        ]);
    }

    // ================================ API POST CẬP NHẬT ================================
    public function guithongbaodoihuylich(Request $request, $id)
    {
        // Validate request
        $request->validate([
            'trang_thai' => 'required|string|in:da_duyet,huy',
            'ngay'       => 'nullable|date',
            'gio'        => 'nullable|string',
            'ly_do_huy'  => 'nullable|string',
        ]);

        // Lấy lịch đang chờ duyệt
        $lichHen = LichHen::with(['sinhVien', 'lichTrucGiangVien.giangVien2'])
            ->where('id', $id)
            ->where('trang_thai', 'cho_duyet')
            ->first();

        if (!$lichHen) {
            return response()->json([
                'success' => false,
                'message' => 'Lịch không còn trạng thái chờ duyệt, không thể cập nhật.'
            ], 400);
        }

        // Nếu trạng thái là hủy thì cần lý do
        if ($request->trang_thai === 'huy' && empty($request->ly_do_huy)) {
            return response()->json([
                'success' => false,
                'message' => 'Vui lòng nhập lý do hủy lịch.'
            ], 422);
        }


        if ($request->trang_thai === 'da_duyet') {
            $lichHen->ngay = $request->ngay ?? $lichHen->ngay;
            $lichHen->gio  = $request->gio ?? $lichHen->gio;
        }

        if ($request->trang_thai === 'huy') {
            $lichHen->ly_do_huy = $request->ly_do_huy;
        }

        $lichHen->trang_thai = $request->trang_thai;
        $lichHen->save();


        // ================================ GỬI EMAIL ================================
        if ($lichHen->sinhVien && $lichHen->sinhVien->email) {
            $mailData = [
                'ten_sinh_vien' => $lichHen->sinhVien->name ?? 'Sinh viên',
                'ten_giang_vien' => $lichHen->lichTrucGiangVien->name ?? 'Giảng viên',
                'ngay_hen' => Carbon::parse($lichHen->ngay)->format('d/m/Y'),
                'gio_hen' => $lichHen->gio,
                'tinh_trang' => $request->trang_thai,
                'ly_do_huy' => $lichHen->ly_do_huy ?? null

        // ======================= Gửi email thông báo =======================
        if ($lichHen->sinhVien && !empty($lichHen->sinhVien->email)) {
            $mailData = [
                'ten_sinh_vien'  => $lichHen->sinhVien->name ?? $lichHen->sinhVien->email,
                'ten_giang_vien' => $lichHen->lichTrucGiangVien->giangVien2->name ?? 'Chưa xác định',
                'ngay_hen'       => $lichHen->ngay,
                'gio_hen'        => $lichHen->gio,
                'tinh_trang'     => $lichHen->trang_thai,
                'ly_do_huy'      => $lichHen->ly_do_huy ?? '',

            ];

            Mail::to($lichHen->sinhVien->email)
                ->send(new LichHenNotificationMail($mailData));
        }

        return response()->json([
            'success' => true,

            

            'message' => 'Cập nhật lịch hẹn thành công và đã gửi email thông báo.',

            'data' => $lichHen
        ]);
    }
}
