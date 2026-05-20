<?php
namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class FAQRequest extends FormRequest
{
    public function authorize()
    {
        return true; // Chỉ cần true nếu người dùng đã được xác thực
    }

    public function rules()
    {
        $id = $this->route('id'); // Dùng cho trường hợp update (điều chỉnh nếu có)

        return [
            'cau_hoi' => [
                'required',
                'string',
                'max:500', // Hạn chế độ dài
                'not_regex:/^\s+$/u', // Không cho toàn khoảng trắng
                function ($attribute, $value, $fail) {
                    if (mb_strlen(trim($value)) == 0) {
                        $fail('Giá trị không được là khoảng trắng.');
                    }
                },
            ],

            'cau_tra_loi' => [
                'required',
                'string',
                'max:5000',
                'not_regex:/^\s+$/u',
            ],

            'image' => [
                'nullable',
                'file',
                'mimes:jpg,jpeg,png,webp',
                'max:2048', // Hạn chế dung lượng ảnh 2MB
            ],

            'so_thu_tu' => [
                'nullable',
                'integer', // Chặn số full-width (１２３)
            ],

            'loai' => [
                'nullable',
                'in:faq,guide,help', // Những giá trị hợp lệ
            ],

            // Cách khác để xác nhận đầu vào HTML để tránh XSS
            'cau_hoi' => [
                'required',
                'string',
                'max:500',
                'not_regex:/^\s+$/u',
                'regex:/^[\w\s\d\.,!?]*$/', // Chỉ cho phép ký tự và dấu câu
            ],
        ];
    }

    public function messages()
    {
        return [
            'required' => 'Trường :attribute là bắt buộc.',
            'string' => 'Trường :attribute phải là chuỗi ký tự.',
            'max' => 'Trường :attribute vượt quá độ dài cho phép.',
            'mimes' => 'Ảnh chỉ được phép jpg, jpeg, png hoặc webp.',
            'integer' => 'Chỉ được nhập số hợp lệ.',
            'in' => 'Giá trị chọn không hợp lệ.',
            'regex' => 'Trường :attribute chỉ được phép chứa các ký tự hợp lệ (chữ cái, số và dấu câu).', // Thông báo lỗi cho regex
        ];
    }
}
