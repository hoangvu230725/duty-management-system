<?php

namespace App\Http\Controllers;

use App\Http\Requests\FAQRequest;
use App\Models\FAQ;
use Illuminate\Http\Request;

class FAQController extends Controller
{
    public function index()
    {
        return response()->json(FAQ::paginate(5), 200);
    }

    // CREATE
    public function store(FAQRequest $request)
    {
        // chống double submit: chỉ lưu 1 record duy nhất
        $existing = FAQ::where('cau_hoi', $request->cau_hoi)->first();
        if ($existing) {
            return response()->json(['error' => 'Bản ghi đã tồn tại, vui lòng không lưu nhiều lần'], 409);
        }

        $faq = FAQ::create($request->validated());

        return response()->json($faq, 201);
    }

    // UPDATE
    public function update(FAQRequest $request, $id)
    {
        $faq = FAQ::find($id);

        if (!$faq) {
            return response()->json(['error' => 'Không tìm thấy dữ liệu'], 404);  // lỗi ID không tồn tại (case 3)
        }

        $faq->update($request->validated());

        return response()->json($faq, 200);
    }

    // DELETE
    public function destroy($id)
    {
        $faq = FAQ::find($id);

        if (!$faq) {
            return response()->json(['error' => 'Dữ liệu không tồn tại hoặc đã bị xóa'], 404);
        }

        $faq->delete();

        return response()->json(['message' => 'Đã xóa FAQ thành công'], 200);
    }
}
