<?php

namespace App\Services;

use App\Models\ThongBao;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class NotificationService
{
    private FileService $fileService;
    private RecipientService $recipientService;

    public function __construct(FileService $fileService, RecipientService $recipientService)
    {
        $this->fileService = $fileService;
        $this->recipientService = $recipientService;
    }

    /**
     * Send notification to all users
     */
    public function sendToAll(array $data, $file = null): array
    {
        $uploadedFile = null;

        try {
            // Check for duplicate
            if ($this->isDuplicate($data['tieu_de'], $data['nguoi_gui_id'])) {
                return [
                    'success' => false,
                    'message' => 'Thông báo với tiêu đề này đã được gửi trong vòng 1 phút trước',
                    'code' => 409
                ];
            }

            // Get recipient count first
            $recipientCount = $this->recipientService->getAllUsersCount();

            if ($recipientCount === 0) {
                return [
                    'success' => false,
                    'message' => 'Không có người dùng nào trong hệ thống',
                    'code' => 400
                ];
            }

            // Upload file AFTER validation, but BEFORE transaction
            if ($file) {
                try {
                    $uploadedFile = $this->fileService->uploadAttachment($file);
                    Log::info("File uploaded successfully: {$uploadedFile}");
                } catch (\Exception $e) {
                    Log::error('File upload error: ' . $e->getMessage());
                    return [
                        'success' => false,
                        'message' => 'Không thể upload file đính kèm',
                        'error' => $e->getMessage(),
                        'code' => 500
                    ];
                }
            }

            // Start transaction for database operations
            DB::beginTransaction();

            try {
                // Create notification
                $notification = ThongBao::create([
                    'tieu_de' => $data['tieu_de'],
                    'noi_dung' => $data['noi_dung'],
                    'nguoi_gui_id' => $data['nguoi_gui_id'],
                    'doi_tuong' => 'toan_truong',
                    'loai' => $data['loai'],
                    'file_dinh_kem' => $uploadedFile,
                    'so_nguoi_nhan' => $recipientCount,
                    'so_nguoi_doc' => 0,
                    'trang_thai' => 'Thành công'
                ]);

                // TODO: Queue job to send actual notifications
                // dispatch(new SendNotificationJob($notification->id));

                DB::commit();

                Log::info("Notification sent to all: {$notification->id}");

                return [
                    'success' => true,
                    'message' => 'Gửi thông báo thành công',
                    'data' => $this->formatNotificationResponse($notification),
                    'code' => 200
                ];

            } catch (\Exception $dbError) {
                DB::rollBack();
                
                // Delete uploaded file only if database operation failed
                if ($uploadedFile) {
                    $this->fileService->deleteAttachment($uploadedFile);
                    Log::warning("Deleted uploaded file due to database error: {$uploadedFile}");
                }

                Log::error('Database error sending notification to all: ' . $dbError->getMessage());
                throw $dbError; // Re-throw to outer catch
            }

        } catch (\Exception $e) {
            Log::error('Error sending notification to all: ' . $e->getMessage());
            
            return [
                'success' => false,
                'message' => 'Có lỗi xảy ra khi gửi thông báo',
                'error' => $e->getMessage(),
                'code' => 500
            ];
        }
    }

    /**
     * Send notification to specific group
     */
    public function sendToGroup(array $data, $file = null): array
    {
        $uploadedFile = null;

        try {
            // Check for duplicate
            if ($this->isDuplicate($data['tieu_de'], $data['nguoi_gui_id'])) {
                return [
                    'success' => false,
                    'message' => 'Thông báo với tiêu đề này đã được gửi trong vòng 1 phút trước',
                    'code' => 409
                ];
            }

            // Get recipients first
            $recipients = $this->recipientService->getRecipients($data);

            if ($recipients['count'] === 0) {
                return [
                    'success' => false,
                    'message' => 'Không tìm thấy người nhận phù hợp',
                    'code' => 400
                ];
            }

            // Upload file AFTER validation, but BEFORE transaction
            if ($file) {
                try {
                    $uploadedFile = $this->fileService->uploadAttachment($file);
                    Log::info("File uploaded successfully: {$uploadedFile}");
                } catch (\Exception $e) {
                    Log::error('File upload error: ' . $e->getMessage());
                    return [
                        'success' => false,
                        'message' => 'Không thể upload file đính kèm',
                        'error' => $e->getMessage(),
                        'code' => 500
                    ];
                }
            }

            // Start transaction for database operations
            DB::beginTransaction();

            try {
                // Determine target field
                $targetData = $this->prepareTargetData($data);

                // Create notification
                $notification = ThongBao::create([
                    'tieu_de' => $data['tieu_de'],
                    'noi_dung' => $data['noi_dung'],
                    'nguoi_gui_id' => $data['nguoi_gui_id'],
                    'doi_tuong' => $targetData['doi_tuong'],
                    'khoa_id' => $targetData['khoa_id'],
                    'nhom_id' => $targetData['nhom_id'],
                    'user_id' => $targetData['user_id'],
                    'loai' => $data['loai'],
                    'file_dinh_kem' => $uploadedFile,
                    'so_nguoi_nhan' => $recipients['count'],
                    'so_nguoi_doc' => 0,
                    'trang_thai' => 'Thành công'
                ]);

                // TODO: Queue job to send actual notifications
                // dispatch(new SendNotificationJob($notification->id));

                DB::commit();

                Log::info("Notification sent to group: {$notification->id}, Type: {$data['targetType']}");

                return [
                    'success' => true,
                    'message' => 'Gửi thông báo thành công',
                    'data' => array_merge(
                        $this->formatNotificationResponse($notification),
                        [
                            'targetType' => $data['targetType'],
                            'targetDetails' => $recipients['details']
                        ]
                    ),
                    'code' => 200
                ];

            } catch (\Exception $dbError) {
                DB::rollBack();
                
                // Delete uploaded file only if database operation failed
                if ($uploadedFile) {
                    $this->fileService->deleteAttachment($uploadedFile);
                    Log::warning("Deleted uploaded file due to database error: {$uploadedFile}");
                }

                Log::error('Database error sending notification to group: ' . $dbError->getMessage());
                throw $dbError; // Re-throw to outer catch
            }

        } catch (\Exception $e) {
            Log::error('Error sending notification to group: ' . $e->getMessage());
            
            return [
                'success' => false,
                'message' => 'Có lỗi xảy ra khi gửi thông báo',
                'error' => $e->getMessage(),
                'code' => 500
            ];
        }
    }

    /**
     * Check if duplicate notification exists
     */
    private function isDuplicate(string $title, int $senderId): bool
    {
        return ThongBao::where('tieu_de', $title)
            ->where('nguoi_gui_id', $senderId)
            ->where('created_at', '>=', now()->subMinute())
            ->exists();
    }

    /**
     * Prepare target data based on target type
     */
    private function prepareTargetData(array $data): array
    {
        $targetType = $data['targetType'];

        switch ($targetType) {
            case 'department':
                return [
                    'doi_tuong' => 'theo_khoa',
                    'khoa_id' => $data['departmentIds'][0] ?? null,
                    'nhom_id' => null,
                    'user_id' => null
                ];

            case 'role':
                return [
                    'doi_tuong' => 'theo_nhom',
                    'khoa_id' => null,
                    'nhom_id' => null,
                    'user_id' => null
                ];

            case 'individual':
                return [
                    'doi_tuong' => 'ca_nhan',
                    'khoa_id' => null,
                    'nhom_id' => null,
                    'user_id' => $data['userIds'][0] ?? null
                ];

            default:
                return [
                    'doi_tuong' => 'toan_truong',
                    'khoa_id' => null,
                    'nhom_id' => null,
                    'user_id' => null
                ];
        }
    }

    /**
     * Format notification response
     */
    private function formatNotificationResponse(ThongBao $notification): array
    {
        $notification->load(['nguoiGui', 'khoa']);

        $targetDetails = match($notification->doi_tuong) {
            'toan_truong' => 'Tất cả giảng viên và sinh viên',
            'theo_khoa' => $notification->khoa ? 'Khoa: ' . $notification->khoa->ten_khoa : 'Theo khoa',
            'theo_nhom' => 'Nhóm giảng viên/sinh viên',
            'ca_nhan' => 'Cá nhân',
            default => $notification->doi_tuong_formatted
        };

        return [
            'id' => $notification->id,
            'title' => $notification->tieu_de,
            'content' => $notification->noi_dung,
            'type' => $notification->loai_formatted,
            'typeRaw' => $notification->loai,
            'target' => $notification->doi_tuong_formatted,
            'targetRaw' => $notification->doi_tuong,
            'targetType' => $notification->doi_tuong === 'theo_khoa' ? 'department' : 
                           ($notification->doi_tuong === 'theo_nhom' ? 'role' : 
                           ($notification->doi_tuong === 'ca_nhan' ? 'individual' : 'all')),
            'targetDetails' => $targetDetails,
            'sentBy' => $notification->nguoiGui->user_name ?? 'Unknown',
            'sentAt' => $notification->created_at ? $notification->created_at->format('Y-m-d H:i:s') : null,
            'recipientCount' => $notification->so_nguoi_nhan,
            'status' => $notification->trang_thai,
            'attachment' => $notification->file_dinh_kem,
            'attachmentUrl' => $this->fileService->getAttachmentUrl($notification->file_dinh_kem)
        ];
    }
}
