<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class RoomRequest extends FormRequest
{
    public function authorize(): bool
    {
        // Cho phép mọi người gửi request (nếu bạn chưa có auth)
        return true;
    }

    public function rules(): array
    {
        return [
            'ma_phong'  => 'required|string|max:50|unique:phonghoc,ma_phong',
            'ten_phong' => 'required|string|max:100',
            'khu_vuc'   => 'required|string|max:10',
            'loai'      => 'required|string|in:classroom,hall',
            'suc_chua'  => 'required|integer|min:1|max:500',
            'ghi_chu'   => 'nullable|string|max:255',
            'khoa_id'   => 'nullable|integer|exists:khoa,id',
        ];
    }

    public function messages(): array
    {
        return [
            'ma_phong.required' => 'Vui lòng nhập mã phòng',
            'ten_phong.required' => 'Vui lòng nhập tên phòng',
            'suc_chua.min' => 'Sức chứa phải ít nhất 1 người',
            'suc_chua.max' => 'Sức chứa tối đa 500 người',
            'loai.in' => 'Loại phòng không hợp lệ (phải là classroom hoặc hall)',
        ];
    }
}
