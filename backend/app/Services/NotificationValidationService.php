<?php

namespace App\Services;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;

class NotificationValidationService
{
    /**
     * Validate notification data for sending to all
     */
    public function validateSendToAll(Request $request): array
    {
        // Merge file with request data for validation
        $data = array_merge($request->all(), [
            'file_dinh_kem' => $request->file('file_dinh_kem')
        ]);

        $validator = Validator::make($data, [
            'tieu_de' => ['required', 'string', 'max:255', 'regex:/^[^<>{}]*$/'],
            'noi_dung' => ['required', 'string', 'max:10000'],
            'nguoi_gui_id' => ['required', 'integer', 'exists:users,id'],
            'loai' => ['required', 'in:xac_nhan,huy,thaydoi,nhacnho,khac'],
            'file_dinh_kem' => [
                'nullable',
                'file',
                'mimes:pdf,doc,docx,jpg,jpeg,png',
                'max:10240',
                'mimetypes:application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/jpeg,image/png'
            ],
        ], [
            'tieu_de.required' => 'Tiêu đề không được để trống',
            'tieu_de.max' => 'Tiêu đề không được quá 255 ký tự',
            'tieu_de.regex' => 'Tiêu đề chứa ký tự không hợp lệ',
            'noi_dung.required' => 'Nội dung không được để trống',
            'noi_dung.max' => 'Nội dung không được quá 10000 ký tự',
            'nguoi_gui_id.required' => 'Người gửi không được để trống',
            'nguoi_gui_id.integer' => 'ID người gửi không hợp lệ',
            'nguoi_gui_id.exists' => 'Người gửi không tồn tại',
            'loai.required' => 'Loại thông báo không được để trống',
            'loai.in' => 'Loại thông báo không hợp lệ',
            'file_dinh_kem.file' => 'File đính kèm không hợp lệ',
            'file_dinh_kem.mimes' => 'File chỉ được phép là: PDF, DOC, DOCX, JPG, JPEG, PNG',
            'file_dinh_kem.mimetypes' => 'MIME type của file không được phép',
            'file_dinh_kem.max' => 'File không được vượt quá 10MB',
        ]);

        if ($validator->fails()) {
            throw new ValidationException($validator);
        }

        return $validator->validated();
    }

    /**
     * Validate notification data for sending to group
     */
    public function validateSendToGroup(Request $request): array
    {
        // Merge file with request data for validation
        $data = array_merge($request->all(), [
            'file_dinh_kem' => $request->file('file_dinh_kem')
        ]);

        $validator = Validator::make($data, [
            'tieu_de' => ['required', 'string', 'max:255', 'regex:/^[^<>{}]*$/'],
            'noi_dung' => ['required', 'string', 'max:10000'],
            'nguoi_gui_id' => ['required', 'integer', 'exists:users,id'],
            'loai' => ['required', 'in:xac_nhan,huy,thaydoi,nhacnho,khac'],
            'targetType' => ['required', 'in:department,role,individual'],
            'departmentIds' => ['required_if:targetType,department', 'array', 'max:50'],
            'departmentIds.*' => ['integer', 'exists:khoa,id'],
            'role' => ['required_if:targetType,role', 'in:teacher,student'],
            'userIds' => ['required_if:targetType,individual', 'array', 'max:100'],
            'userIds.*' => ['integer', 'exists:users,id'],
            'file_dinh_kem' => [
                'nullable',
                'file',
                'mimes:pdf,doc,docx,jpg,jpeg,png',
                'max:10240',
                'mimetypes:application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/jpeg,image/png'
            ],
        ], [
            'tieu_de.required' => 'Tiêu đề không được để trống',
            'noi_dung.required' => 'Nội dung không được để trống',
            'nguoi_gui_id.required' => 'Người gửi không được để trống',
            'loai.in' => 'Loại thông báo không hợp lệ',
            'targetType.required' => 'Loại đối tượng không được để trống',
            'targetType.in' => 'Loại đối tượng không hợp lệ',
            'departmentIds.required_if' => 'Phải chọn ít nhất một khoa',
            'role.required_if' => 'Phải chọn vai trò',
            'role.in' => 'Vai trò không hợp lệ',
            'userIds.required_if' => 'Phải chọn ít nhất một người dùng',
            'file_dinh_kem.mimes' => 'File chỉ được phép là: PDF, DOC, DOCX, JPG, JPEG, PNG',
            'file_dinh_kem.max' => 'File không được vượt quá 10MB',
        ]);

        if ($validator->fails()) {
            throw new ValidationException($validator);
        }

        return $validator->validated();
    }
}
