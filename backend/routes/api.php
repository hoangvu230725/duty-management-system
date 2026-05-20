<?php
use App\Http\Controllers\PublicLichHenController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\Api\GopyController;
use App\Http\Controllers\FAQController;


use App\Http\Controllers\Api\RoomController;

use App\Http\Controllers\LichTrucGiangVienController;
use App\Http\Controllers\Admin\ThongBaoController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\AppointmentStatisticsController;

use App\Http\Controllers\Admin\LecturerStatisticsController;

use App\Http\Controllers\Admin\AppointmentSearchController;

use App\Http\Controllers\KhoaController;

use App\Http\Controllers\Api\ChatbotController;
use App\Http\Controllers\UserRoleController;
use App\Http\Controllers\StudentAppointmentController;
use App\Http\Controllers\LecturerAppointmentController;
use App\Http\Controllers\ProfileController;

use App\Http\Controllers\ThongBaoNewController;
use App\Http\Controllers\KhungGioTrucController;
use App\Http\Controllers\LichHenController;
use App\Http\Controllers\Client_ThongBaoController;
use App\Http\Controllers\GiangVienController;

use App\Http\Controllers\Api\LichSuBuoiHenController;
use App\Http\Controllers\Api\ThongBaoLichHenMoiController;
use App\Http\Controllers\Api\GuiThongBaoDoi_HuyLichController;
use App\Models\LichHen;

//Thong bao
Route::middleware('auth:sanctum')->get('/thongbao/me', [Client_ThongBaoController::class, 'getMyThongBao']);
// ThongBaoNew
Route::get('/thongbao/latest', [ThongBaoNewController::class, 'latest']);
// Crud Thong bao new
Route::get('/thongbao', [ThongBaoNewController::class, 'index']);
Route::post('/thongbao', [ThongBaoNewController::class, 'store']);
Route::get('/thongbao/{id}', [ThongBaoNewController::class, 'show']);
Route::put('/thongbao/{id}', [ThongBaoNewController::class, 'update']);
Route::delete('/thongbao/{id}', [ThongBaoNewController::class, 'destroy']);

//DoiLichHen
Route::middleware('auth:sanctum')->group(function () {
    Route::put('/lichhen/{id}/doi', [LichHen::class, 'doiLichHen']);
});
Route::middleware('auth:sanctum')->post('/lichhen', [LichHenController::class, 'store']);
Route::middleware('auth:sanctum')->get('/lichhen', [LichHenController::class, 'getLichHen']);
Route::middleware('auth:sanctum')->put('/lichhen/{id}/doi', [LichHenController::class, 'doiLichHen']);


//Profile
Route::middleware('auth:sanctum')->get('/profile', [ProfileController::class, 'showProfile']);
/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

Route::post('/login', [AuthController::class, 'login']);
Route::post('/register', [AuthController::class, 'register']);

Route::middleware('auth.check')->group(function () {
    Route::post('/create-user', function (Request $request) {
        // Mock implementation for create_user
        return response()->json(['message' => 'User created successfully'], 201);
    });
});

Route::prefix('rooms')->group(function () {
    Route::get('/', [RoomController::class, 'index']);
    Route::post('/', [RoomController::class, 'store']);
    Route::get('/filter', [RoomController::class, 'filterByKhoa']);
    Route::get('{id}', [RoomController::class, 'show']);
    Route::put('{id}', [RoomController::class, 'update']);
    Route::delete('{id}', [RoomController::class, 'destroy']);
});


// Gop y 
//them gop y
Route::get('/gopy/{user_id}', [GopyController::class, 'index']);
Route::post('/gopy', [GopyController::class, 'store']);
//sua gop y
Route::get('/gopy/{id}', [GopyController::class, 'show']);
Route::put('/gopy/{id}', [GopyController::class, 'update']);
//xoa gop y
Route::delete('/gopy/{id}', [GopyController::class, 'destroy']);
// FAQ
Route::get('/faq', [FAQController::class, 'index']);
Route::post('/faq', [FAQController::class, 'store']);
Route::put('/faq/{id}', [FAQController::class, 'update']);
Route::delete('/faq/{id}', [FAQController::class, 'destroy']);



///Them 
Route::apiResource('rooms', RoomController::class);

// Lịch trực giảng viên
Route::get('/lichtruc', [LichTrucGiangVienController::class, 'index']);
Route::post('/lichtruc', [LichTrucGiangVienController::class, 'store']);
Route::get('/lichtruc/{id}', [LichTrucGiangVienController::class, 'show']);
Route::get('/lichtruc/{id}/to-complete', [LichTrucGiangVienController::class, 'showToComplete']);
Route::post('/lichtruc/{id}/cancel', [LichTrucGiangVienController::class, 'cancel']);
Route::get('/lichtruc/giangvien/{id}', [LichTrucGiangVienController::class, 'getByGiangVien']);
Route::post('/lichtruc/hoanthanh/{id}', [LichTrucGiangVienController::class, 'complete']);
Route::get('lichtruc/lichsu/{giangvienId}', [LichTrucGiangVienController::class, 'history']);
Route::get('/get-lichtruc', [LichTrucGiangVienController::class, 'list']);


//Lịch hẹn 
Route::post('/lichhen/duyet/{id}', [LichHenController::class, 'approve']);
Route::post('/lichhen/huy/{id}', [LichHenController::class, 'cancel']);
Route::put('/lichhen/capnhat/{id}', [LichHenController::class, 'updateCancelReason']);



//lấy danh sách giảng viên
Route::get('/giangvien', [GiangVienController::class, 'index']);
Route::get('/giangvien/thongke-canhan', [GiangVienController::class, 'thongKe']);
Route::get('/giangvien/thongke-canhan/namhoc', [GiangVienController::class, 'getNamHoc']);


//khung gio truc theo thu
Route::get('/khung-gio/{day}', [KhungGioTrucController::class, 'getByDay']);
Route::get('/khung-gio', [KhungGioTrucController::class, 'index']);
Route::post('/khung-gio', [KhungGioTrucController::class, 'store']);
Route::put('/khung-gio/{id}', [KhungGioTrucController::class, 'update']);
Route::delete('khung-gio/{id}', [KhungGioTrucController::class, 'destroy']);

//Khoa
Route::get('/khoa', [KhoaController::class, 'index']);

// Dashboard (Admin)
Route::get('/admin/dashboard', [DashboardController::class, 'index']);

// Appointment Statistics (Admin)
Route::get('/admin/appointment-statistics', [AppointmentStatisticsController::class, 'byDepartment']);
Route::post('/admin/appointment-statistics/export-pdf', [AppointmentStatisticsController::class, 'exportPdf']);

// Lecturer Statistics (Admin)
Route::get('/admin/lecturer-statistics', [LecturerStatisticsController::class, 'index']);
Route::post('/admin/lecturer-statistics/export-pdf', [LecturerStatisticsController::class, 'exportPdf']);

// Appointment Search (Admin) - Lọc lịch hẹn toàn trường
Route::get('/admin/appointments/search', [AppointmentSearchController::class, 'search']);

// Thông báo (Admin) - with security measures
Route::prefix('admin/notifications')->group(function () {
    Route::get('/', [ThongBaoController::class, 'index']); // Danh sách thông báo
    Route::get('/statistics', [ThongBaoController::class, 'statistics']); // Thống kê
    
    // Download with rate limiting to prevent abuse
    Route::get('/download/{filename}', [ThongBaoController::class, 'downloadAttachment'])
        ->middleware('throttle:60,1'); // Max 60 downloads per minute
    
    Route::get('/{id}', [ThongBaoController::class, 'show']); // Chi tiết
    
    // Send notifications with stricter rate limiting
    Route::post('/send-all', [ThongBaoController::class, 'sendToAll'])
        ->middleware('throttle:10,1'); // Max 10 sends per minute
    Route::post('/send-group', [ThongBaoController::class, 'sendToGroup'])
        ->middleware('throttle:20,1'); // Max 20 sends per minute
});


// Helper endpoints for notifications & admin
Route::get('/admin/users/search', [ThongBaoController::class, 'searchUsers']); // Tìm người dùng
Route::get('/admin/departments', [ThongBaoController::class, 'getDepartments']); // Danh sách khoa

//chatbot AI
Route::match(['get', 'post'], '/chatbot', [ChatbotController::class, 'chat']);

// User Role Check (Giả lập)
Route::get('/user/check-role', [UserRoleController::class, 'checkRole']);

// Student Appointments - Lịch hẹn của sinh viên
Route::prefix('user')->group(function () {
    Route::get('/my-appointments', [StudentAppointmentController::class, 'getMyAppointments']);
    Route::get('/my-appointments/stats', [StudentAppointmentController::class, 'getMyStats']);
    Route::post('/my-appointments/export-pdf', [StudentAppointmentController::class, 'exportPdf']);
});

// Lecturer Appointments - Lịch hẹn của giảng viên
Route::prefix('lecturer')->group(function () {
    Route::get('/my-appointments', [LecturerAppointmentController::class, 'getMyAppointments']);
    Route::get('/my-appointments/stats', [LecturerAppointmentController::class, 'getMyStats']);
    Route::post('/my-appointments/export-pdf', [LecturerAppointmentController::class, 'exportPdf']);
});


// User Role Check (Giả lập)
// Route::post('/t/lich-hen', [UserRoleController::class, 'checkRole']);
Route::post('/tu/tao-lich-hen', [LichHenController::class, 'taoLichHen']);
Route::get('/tu/get-phong-lich-hen', [RoomController::class, 'getAllRooms']);
Route::get('/tu/get-datca', [RoomController::class, 'getAllAppointment']);


//lich su buoi hen
Route::get('/lichsubuoihen', [LichSuBuoiHenController::class, 'lichsubuoihen']);
//thong bao lich hen moi
Route::get('/thongbaolichhenmoi', [ThongBaoLichHenMoiController::class, 'thongbaolichhenmoi']);
//thong bao doi huy lich hen
// Route::middleware('auth:sanctum')->post(
//     '/guithongbaodoihuylich/{id}',
//     [GuiThongBaoDoi_HuyLichController::class, 'guithongbaodoihuylich']
// );
Route::post('/guithongbaodoihuylich-test/{id}', 
    [App\Http\Controllers\Api\GuiThongBaoDoi_HuyLichController::class, 'guithongbaodoihuylich']);
    Route::get('/guithongbaodoihuylich-test/{id}', 
    [GuiThongBaoDoi_HuyLichController::class, 'getLichHen']);

    Route::get('/lichhen/all', [PublicLichHenController::class, 'getAllLichHen']);

// POST thêm lịch hẹn
Route::post('/lichhen', [PublicLichHenController::class, 'store']);
