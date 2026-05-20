<?php

namespace App\Http\Controllers;
use App\Models\ThongBaoNew;
use Illuminate\Http\Request;

class ThongBaoNewController extends Controller
{
    public function latest()
    {
        // Lấy 1 thông báo mới nhất
        $thongbao = ThongBaoNew::orderBy('created_at', 'desc')->first();

        return response()->json($thongbao);
    }
    public function index()
    {
        return ThongBaoNew::orderBy('id', 'desc')->get();
    }

    public function store(Request $request)
{
    $request->validate([
        'noidung' => 'required|string|max:200',
    ], [
        'noidung.required' => 'Vui lòng nhập nội dung.',
        'noidung.max'      => 'Nội dung tối đa 200 ký tự.',
    ]);

    return ThongBaoNew::create($request->only('noidung'));
}

    public function update(Request $request, $id)
{
    $request->validate([
        'noidung' => 'required|string|max:200',
    ], [
        'noidung.required' => 'Vui lòng nhập nội dung.',
        'noidung.max'      => 'Nội dung tối đa 200 ký tự.',
    ]);

    $tb = ThongBaoNew::findOrFail($id);
    $tb->update($request->only('noidung'));

    return $tb;
}


    public function show($id)
    {
        return ThongBaoNew::findOrFail($id);
    }

    

    public function destroy($id)
    {
        ThongBaoNew::findOrFail($id)->delete();
        return response()->json(['message' => 'Đã xóa']);
    }

}
