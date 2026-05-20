<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class UserRoleController extends Controller
{
    /**
     * API giả lập kiểm tra role của user hiện tại
     * Trả về: 1 = sinh viên, 2 = giảng viên
     */
    public function checkRole(Request $request)
    {
        // Giả lập: Lấy userId từ request hoặc auth
        // Trong thực tế sẽ dùng: $userId = auth()->id();
        $userId = $request->input('user_id', 1);

        // Giả lập logic phân biệt role
        // Giả sử: userId 1-10 là giảng viên, còn lại là sinh viên
        $role = $userId <= 10 ? 2 : 1; // 1 = sinh viên, 2 = giảng viên
        
        // Có thể tùy chỉnh để test:
        // - user_id từ 1-3: giảng viên (role = 2)
        // - user_id từ 7-16: sinh viên (role = 1)
        if (in_array($userId, [1, 2, 3])) {
            $role = 2; // Giảng viên
        } else {
            $role = 1; // Sinh viên
        }

        return response()->json([
            'success' => true,
            'data' => [
                'user_id' => $userId,
                'role' => $role,
                'role_name' => $role === 1 ? 'sinh_vien' : 'giang_vien'
            ]
        ]);
    }
}
