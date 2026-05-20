<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class RoomRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
{
    $id = $this->route('id'); // khi update sẽ có id

    return [
        'ma_phong'  => ['required','string','max:50','regex:/^[A-Z0-9\-]+$/','unique:phonghoc,ma_phong'.($id ? ','.$id : '')],
        'ten_phong' => ['required','string','max:100'],   // ✅ 100 ký tự
        'khu_vuc'   => ['required','string','max:50'],
        'loai'      => ['required','in:classroom,hall'],
        'suc_chua'  => ['required','integer','min:1','max:500'],
        'ghi_chu'   => ['nullable','string','max:100'],   // ✅ 100 ký tự
        'khoa_id'   => ['nullable','integer','exists:khoa,id'],
    ];
}

    public function messages(): array
    {
        return [
            'ma_phong.unique' => 'Mã phòng đã tồn tại',
            'ma_phong.regex'  => 'Mã phòng chỉ gồm chữ/số/gạch nối (UPPERCASE).',
        ];
    }
}
