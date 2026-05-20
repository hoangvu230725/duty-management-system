<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Gopy;
use App\Models\UserProfile;
use Illuminate\Support\Facades\Auth;

class GopyController extends Controller
{

    //lay danh sach
    public function index($user_id)
    {
        // $authId = $request->input("user_id");  // Lấy id user đang đăng nhập

    // Lọc các góp ý của user này
    $gopyList = Gopy::where('user_id', $user_id)->get();

    return response()->json([
        'success' => true,
        'data' => $gopyList
    ]);
    }

    //hien thi
    public function show($id)
    {
        $gopy = Gopy::find($id);

        if (!$gopy) {
            return response()->json([
                'success' => false,
                'message' => 'Không tìm thấy góp ý này.'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $gopy
        ]);
    }

    //xu ly
    public function store(Request $request)
    {
           $validated = $request->validate([
            "user_id" => "required|integer",
            'tieu_de'  => 'required|string|max:255',
            'noi_dung' => 'required|string',
        ]);

        
        if (!$validated['user_id']) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthenticated.'
            ], 401);
        }


     

        $gopy = Gopy::create([
            // Lưu user_profile.id vào gopy.user_id theo yêu cầu
            'user_id'  => $validated['user_id'],
            'tieu_de'  => $validated['tieu_de'],
            'noi_dung' => $validated['noi_dung'],
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Góp ý đã được gửi thành công!',
            'data' => $gopy
        ], 201);
    }

    //cap nhat
    public function update(Request $request, $id)
    {
        $gopy = Gopy::find($id);

        if (!$gopy) {
            return response()->json([
                'success' => false,
                'message' => 'Không tìm thấy góp ý này.'
            ], 404);
        }

        $validated = $request->validate([
            'tieu_de'  => 'sometimes|required|string|max:255',
            'noi_dung' => 'required|string',
        ]);

        $gopy->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Cập nhật góp ý thành công!',
            'data' => $gopy
        ]);
    }

   //xoa
    public function destroy($id)
    {
        $gopy = Gopy::find($id);

        if (!$gopy) {
            return response()->json([
                'success' => false,
                'message' => 'Góp ý không tồn tại.'
            ], 404);
        }

        $gopy->delete();

        return response()->json([
            'success' => true,
            'message' => 'Xóa góp ý thành công.'
        ]);
    }
}
