<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ThongBao;
use App\Models\Khoa;
use App\Services\NotificationService;
use App\Services\NotificationValidationService;
use App\Services\RecipientService;
use App\Services\FileService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\ValidationException;

class ThongBaoController extends Controller
{
    private NotificationService $notificationService;
    private NotificationValidationService $validationService;
    private RecipientService $recipientService;
    private FileService $fileService;

    public function __construct(
        NotificationService $notificationService,
        NotificationValidationService $validationService,
        RecipientService $recipientService,
        FileService $fileService
    ) {
        $this->notificationService = $notificationService;
        $this->validationService = $validationService;
        $this->recipientService = $recipientService;
        $this->fileService = $fileService;
    }

    /**
     * Lấy danh sách thông báo đã gửi
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $query = ThongBao::with(['nguoiGui', 'khoa'])
                ->orderBy('id', 'desc'); // Sort by ID instead of created_at to avoid timezone issues

            $this->applyFilters($query, $request);

            $perPage = $request->get('per_page', 10);
            $notifications = $query->paginate($perPage);

            $formattedData = $notifications->map(fn($notification) => 
                $this->formatNotification($notification)
            );

            return response()->json([
                'success' => true,
                'data' => $formattedData,
                'pagination' => [
                    'total' => $notifications->total(),
                    'per_page' => $notifications->perPage(),
                    'current_page' => $notifications->currentPage(),
                    'last_page' => $notifications->lastPage(),
                    'from' => $notifications->firstItem(),
                    'to' => $notifications->lastItem(),
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Có lỗi xảy ra khi tải danh sách thông báo',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Lấy chi tiết một thông báo
     */
    public function show(int $id): JsonResponse
    {
        try {
            $notification = ThongBao::with(['nguoiGui', 'khoa'])->findOrFail($id);

            return response()->json([
                'success' => true,
                'data' => $this->formatNotification($notification)
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Không tìm thấy thông báo',
                'error' => $e->getMessage()
            ], 404);
        }
    }

    /**
     * Gửi thông báo toàn trường
     */
    public function sendToAll(Request $request): JsonResponse
    {
        try {
            // Debug: Log if file is received
            \Log::info('Send notification to all - File received: ' . ($request->hasFile('file_dinh_kem') ? 'Yes' : 'No'));
            if ($request->hasFile('file_dinh_kem')) {
                \Log::info('File details: ' . $request->file('file_dinh_kem')->getClientOriginalName());
            }

            $validated = $this->validationService->validateSendToAll($request);

            $result = $this->notificationService->sendToAll(
                $validated,
                $request->file('file_dinh_kem')
            );

            return response()->json($result, $result['code']);

        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Dữ liệu không hợp lệ',
                'errors' => $e->errors()
            ], 422);
        }
    }

    /**
     * Gửi thông báo đến nhóm
     */
    public function sendToGroup(Request $request): JsonResponse
    {
        try {
            $validated = $this->validationService->validateSendToGroup($request);

            $result = $this->notificationService->sendToGroup(
                $validated,
                $request->file('file_dinh_kem')
            );

            return response()->json($result, $result['code']);

        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Dữ liệu không hợp lệ',
                'errors' => $e->errors()
            ], 422);
        }
    }

    /**
     * Download notification attachment with security checks
     */
    public function downloadAttachment(string $filename): \Symfony\Component\HttpFoundation\BinaryFileResponse|JsonResponse
    {
        try {
            // Security: Validate filename format
            if (!$this->isValidFilename($filename)) {
                \Log::warning('Invalid filename attempt', ['filename' => $filename]);
                return response()->json([
                    'success' => false,
                    'message' => 'Tên file không hợp lệ'
                ], 400);
            }

            // Security: Prevent path traversal
            $safeFilename = basename($filename);
            if ($safeFilename !== $filename) {
                \Log::warning('Path traversal attempt detected', [
                    'original' => $filename,
                    'sanitized' => $safeFilename
                ]);
                return response()->json([
                    'success' => false,
                    'message' => 'Tên file chứa ký tự không hợp lệ'
                ], 400);
            }

            // Security: Check file extension
            $extension = strtolower(pathinfo($filename, PATHINFO_EXTENSION));
            $allowedExtensions = ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png'];
            if (!in_array($extension, $allowedExtensions)) {
                \Log::warning('Disallowed file extension', ['filename' => $filename]);
                return response()->json([
                    'success' => false,
                    'message' => 'Định dạng file không được phép'
                ], 403);
            }

            $filePath = storage_path('app/public/notifications/' . $safeFilename);

            // Check if file exists
            if (!file_exists($filePath)) {
                \Log::info('File not found', ['filename' => $filename, 'path' => $filePath]);
                return response()->json([
                    'success' => false,
                    'message' => 'File không tồn tại'
                ], 404);
            }

            // Security: Verify file belongs to a notification
            $notification = ThongBao::where('file_dinh_kem', $safeFilename)->first();
            if (!$notification) {
                \Log::warning('Unauthorized file access attempt', ['filename' => $filename]);
                return response()->json([
                    'success' => false,
                    'message' => 'Không có quyền truy cập file này'
                ], 403);
            }

            // Security: Verify MIME type before sending
            $mimeType = mime_content_type($filePath);
            $allowedMimeTypes = [
                'application/pdf',
                'application/msword',
                'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                'image/jpeg',
                'image/png'
            ];
            
            if (!in_array($mimeType, $allowedMimeTypes)) {
                \Log::error('File MIME type mismatch', [
                    'filename' => $filename,
                    'mime' => $mimeType
                ]);
                return response()->json([
                    'success' => false,
                    'message' => 'File có định dạng không hợp lệ'
                ], 403);
            }

            // Log successful download
            \Log::info('File download successful', [
                'filename' => $safeFilename,
                'notification_id' => $notification->id,
                'user_ip' => request()->ip()
            ]);

            // Return file for download with security headers
            return response()->download($filePath, $safeFilename, [
                'Content-Type' => $mimeType,
                'Content-Disposition' => 'inline; filename="' . $safeFilename . '"',
                'X-Content-Type-Options' => 'nosniff',
                'X-Frame-Options' => 'DENY',
                'Content-Security-Policy' => "default-src 'none';"
            ]);

        } catch (\Exception $e) {
            \Log::error('File download error', [
                'filename' => $filename,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Có lỗi xảy ra khi tải file'
            ], 500);
        }
    }

    /**
     * Validate filename format
     */
    private function isValidFilename(string $filename): bool
    {
        // Check length
        if (strlen($filename) > 255 || strlen($filename) < 5) {
            return false;
        }

        // Check for null bytes
        if (strpos($filename, "\0") !== false) {
            return false;
        }

        // Check for path traversal patterns
        if (preg_match('/\.\.\/|\.\.\\\\/', $filename)) {
            return false;
        }

        // Check allowed characters
        if (!preg_match('/^[a-zA-Z0-9._-]+$/', $filename)) {
            return false;
        }

        // Must have an extension
        if (strpos($filename, '.') === false) {
            return false;
        }

        return true;
    }

    /**
     * Lấy thống kê thông báo
     */
    public function statistics(): JsonResponse
    {
        try {
            $stats = [
                'totalNotifications' => ThongBao::count(),
                'totalRecipients' => ThongBao::sum('so_nguoi_nhan'),
                'totalRead' => ThongBao::sum('so_nguoi_doc'),
                'successCount' => ThongBao::where('trang_thai', 'Thành công')->count()
            ];

            return response()->json([
                'success' => true,
                'data' => $stats
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Có lỗi xảy ra khi lấy thống kê',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Tìm kiếm người dùng
     * Support both 'q' and 'keyword' parameters for compatibility
     */
    public function searchUsers(Request $request): JsonResponse
    {
        // Support both 'keyword' and 'q' parameters
        $query = $request->get('keyword', $request->get('q', ''));
        $limit = $request->get('limit', 20);

        try {
            // Minimum 2 characters required
            if (empty($query) || strlen($query) < 2) {
                return response()->json([
                    'success' => true,
                    'data' => [],
                    'message' => 'Vui lòng nhập ít nhất 2 ký tự để tìm kiếm'
                ]);
            }

            $users = $this->recipientService->searchUsers($query);

            $formattedUsers = $users->map(fn($user) => [
                'id' => $user->id,
                'name' => $user->user_name,
                'email' => $user->email,
                'label' => "{$user->user_name} ({$user->email})"
            ]);

            return response()->json([
                'success' => true,
                'data' => $formattedUsers,
                'message' => count($formattedUsers) > 0 
                    ? "Tìm thấy " . count($formattedUsers) . " người dùng"
                    : "Không tìm thấy người dùng nào"
            ]);
        } catch (\Exception $e) {
            \Log::error('Error searching users: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'Lỗi khi tìm kiếm người dùng',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 500);
        }
    }

    /**
     * Lấy danh sách khoa
     */
    public function getDepartments(): JsonResponse
    {
        try {
            $departments = Khoa::select('id', 'ten_khoa')
                ->orderBy('ten_khoa')
                ->get();

            $formattedDepartments = $departments->map(fn($dept) => [
                'id' => $dept->id,
                'name' => $dept->ten_khoa,
                'label' => $dept->ten_khoa
            ]);

            return response()->json([
                'success' => true,
                'data' => $formattedDepartments
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Lỗi khi lấy danh sách khoa',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Apply filters to query
     */
    private function applyFilters($query, Request $request): void
    {
        if ($request->has('search') && $request->search) {
            $query->search($request->search);
        }

        if ($request->has('type') && $request->type !== 'all') {
            $query->byType($request->type);
        }

        if ($request->has('target') && $request->target !== 'all') {
            $query->byTarget($request->target);
        }

        if ($request->has('date_from') || $request->has('date_to')) {
            $query->dateRange($request->date_from, $request->date_to);
        }
    }

    /**
     * Format notification for response
     */
    private function formatNotification(ThongBao $notification): array
    {
        return [
            'id' => $notification->id,
            'title' => $notification->tieu_de,
            'content' => $notification->noi_dung,
            'type' => $notification->loai_formatted,
            'typeRaw' => $notification->loai,
            'target' => $notification->doi_tuong_formatted,
            'targetRaw' => $notification->doi_tuong,
            'targetDetails' => $this->getTargetDetails($notification),
            'sentBy' => $notification->nguoiGui?->user_name ?? 'Unknown',
            'sentAt' => $notification->created_at->format('Y-m-d H:i:s'),
            'recipientCount' => $notification->so_nguoi_nhan ?? 0,
            'readCount' => $notification->so_nguoi_doc ?? 0,
            'status' => $notification->trang_thai ?? 'Thành công',
            'attachment' => $notification->file_dinh_kem,
            'attachmentUrl' => $this->fileService->getAttachmentUrl($notification->file_dinh_kem),
        ];
    }

    /**
     * Get target details for notification
     */
    private function getTargetDetails(ThongBao $notification): string
    {
        if ($notification->doi_tuong === 'toan_truong') {
            return 'Tất cả giảng viên và sinh viên';
        }

        if ($notification->doi_tuong === 'theo_khoa' && $notification->khoa) {
            return 'Khoa: ' . $notification->khoa->ten_khoa;
        }

        if ($notification->doi_tuong === 'theo_nhom') {
            return 'Nhóm giảng viên/sinh viên';
        }

        if ($notification->doi_tuong === 'ca_nhan' && $notification->user_id) {
            $user = \App\Models\User::find($notification->user_id);
            return $user ? $user->user_name : 'Không xác định';
        }

        return $notification->doi_tuong_formatted;
    }
}
