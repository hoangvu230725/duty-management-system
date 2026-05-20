<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Routing\Controller; // <-- cần import đúng
use Illuminate\Support\Facades\DB;

class ProfileController extends Controller
{
    // Middleware chỉ được dùng nếu kế thừa Controller
    public function __construct()
    {
        $this->middleware('auth:sanctum');
    }

    public function showProfile(Request $request)
    {
        $user = $request->user();
        if (!$user) {
            return response()->json(['message' => 'User không tồn tại'], 401);
        }

        $profile = DB::table('user_profile')->where('user_id', $user->id)->first();

        return response()->json([
            'email' => $user->email,
            'user_name' => $user->user_name,
            'first_name' => $profile?->first_name,
            'last_name' => $profile?->last_name,
            'phone' => $profile?->phone,
            'address' => $profile?->address,
            'city' => $profile?->city,
            'state' => $profile?->state,
            'country' => $profile?->country,
            'sex' => $profile?->sex,
            'avatar' => $profile?->avatar,
        ]);
    }
}
