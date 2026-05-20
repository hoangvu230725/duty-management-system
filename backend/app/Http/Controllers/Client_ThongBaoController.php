<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\ThongBao;
use Illuminate\Support\Facades\Auth;

class Client_ThongBaoController extends Controller
{
    // Lấy thông báo của user đang đăng nhập, 5 thông báo / trang
    public function getMyThongBao(Request $request)
    {
        $user = Auth::user(); // Lấy user đang đăng nhập

        // Lấy page từ query param, mặc định 1
        $page = $request->query('page', 1);

        $thongbao = ThongBao::where('user_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->paginate(5, ['*'], 'page', $page);

        return response()->json($thongbao);
    }
}
