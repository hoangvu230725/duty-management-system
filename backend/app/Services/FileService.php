<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;

class FileService
{
    private const MAX_FILE_SIZE = 10240; // 10MB in KB
    private const ALLOWED_EXTENSIONS = ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png'];
    
    // MIME types mapping for security validation
    private const ALLOWED_MIME_TYPES = [
        'pdf' => ['application/pdf'],
        'doc' => ['application/msword'],
        'docx' => ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
        'jpg' => ['image/jpeg'],
        'jpeg' => ['image/jpeg'],
        'png' => ['image/png'],
    ];

    // Magic bytes for file type verification
    private const MAGIC_BYTES = [
        'pdf' => ['25504446'],  // %PDF
        'jpg' => ['FFD8FF'],    // JPEG
        'png' => ['89504E47'],  // PNG
        'docx' => ['504B0304'], // ZIP (DOCX is ZIP)
        'doc' => ['D0CF11E0'], // MS Office
    ];

    /**
     * Upload notification attachment with enhanced security
     */
    public function uploadAttachment(UploadedFile $file): string
    {
        try {
            // Security validations
            $this->validateFileSecurely($file);
            
            // Generate secure unique filename
            $filename = $this->generateSecureFilename($file);
            
            // Store file using 'public' disk (storage/app/public)
            $path = $file->storeAs('notifications', $filename, 'public');
            
            if (!$path) {
                throw new \Exception('Không thể lưu file');
            }

            Log::info("File uploaded successfully: {$filename}", [
                'original_name' => $file->getClientOriginalName(),
                'size' => $file->getSize(),
                'mime' => $file->getMimeType()
            ]);
            
            return $filename;
        } catch (\Exception $e) {
            Log::error('File upload error: ' . $e->getMessage(), [
                'file' => $file->getClientOriginalName()
            ]);
            throw $e;
        }
    }

    /**
     * Validate file with multiple security checks
     */
    private function validateFileSecurely(UploadedFile $file): void
    {
        // 1. Check if file is actually uploaded
        if (!$file->isValid()) {
            throw new \Exception('File upload không hợp lệ');
        }

        // 2. Check file size
        if ($file->getSize() > self::MAX_FILE_SIZE * 1024) {
            throw new \Exception('File vượt quá dung lượng cho phép (10MB)');
        }

        // 3. Validate extension
        $extension = strtolower($file->getClientOriginalExtension());
        if (!in_array($extension, self::ALLOWED_EXTENSIONS)) {
            throw new \Exception('Định dạng file không được phép');
        }

        // 4. Validate MIME type (server-side check, not from client)
        $mimeType = $file->getMimeType();
        if (!isset(self::ALLOWED_MIME_TYPES[$extension]) || 
            !in_array($mimeType, self::ALLOWED_MIME_TYPES[$extension])) {
            throw new \Exception('MIME type không hợp lệ cho định dạng file này');
        }

        // 5. Validate magic bytes (first bytes of file)
        $this->validateMagicBytes($file, $extension);

        // 6. Additional security: Check for executable content
        $this->checkForExecutableContent($file);
    }

    /**
     * Validate file magic bytes to prevent file type spoofing
     */
    private function validateMagicBytes(UploadedFile $file, string $extension): void
    {
        if (!isset(self::MAGIC_BYTES[$extension])) {
            return; // Skip if no magic bytes defined
        }

        $handle = fopen($file->getRealPath(), 'rb');
        if (!$handle) {
            throw new \Exception('Không thể đọc file');
        }

        $bytes = fread($handle, 8);
        fclose($handle);

        $hex = strtoupper(bin2hex($bytes));
        
        $validMagicBytes = self::MAGIC_BYTES[$extension];
        $isValid = false;

        foreach ($validMagicBytes as $magicByte) {
            if (strpos($hex, $magicByte) === 0) {
                $isValid = true;
                break;
            }
        }

        if (!$isValid) {
            Log::warning('File magic bytes mismatch', [
                'expected' => $validMagicBytes,
                'got' => substr($hex, 0, 16),
                'file' => $file->getClientOriginalName()
            ]);
            throw new \Exception('File không đúng định dạng (magic bytes không khớp)');
        }
    }

    /**
     * Check for potentially dangerous content
     */
    private function checkForExecutableContent(UploadedFile $file): void
    {
        // Check for PHP tags in filename
        $originalName = $file->getClientOriginalName();
        if (preg_match('/\.php|\.phtml|\.php\d|\.phar/i', $originalName)) {
            throw new \Exception('Tên file chứa phần mở rộng nguy hiểm');
        }

        // For images, check if they contain PHP code
        $mimeType = $file->getMimeType();
        if (strpos($mimeType, 'image/') === 0) {
            $content = file_get_contents($file->getRealPath());
            if (preg_match('/<\?php|<\?=|<script|eval\(/i', $content)) {
                Log::critical('Malicious content detected in image file', [
                    'file' => $file->getClientOriginalName()
                ]);
                throw new \Exception('File chứa nội dung nguy hiểm');
            }
        }
    }

    /**
     * Generate secure filename
     */
    private function generateSecureFilename(UploadedFile $file): string
    {
        $extension = strtolower($file->getClientOriginalExtension());
        $originalName = pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME);
        
        // Sanitize original name
        $safeName = $this->sanitizeFilename($originalName);
        
        // Limit length
        $safeName = substr($safeName, 0, 50);
        
        // Add timestamp and random string for uniqueness
        $timestamp = time();
        $random = bin2hex(random_bytes(8));
        
        return "{$timestamp}_{$random}_{$safeName}.{$extension}";
    }

    /**
     * Delete notification attachment
     */
    public function deleteAttachment(?string $filename): bool
    {
        if (!$filename) {
            return true;
        }

        try {
            $path = 'notifications/' . $filename;
            
            if (Storage::disk('public')->exists($path)) {
                Storage::disk('public')->delete($path);
                Log::info("File deleted: {$filename}");
            }
            
            return true;
        } catch (\Exception $e) {
            Log::error('File deletion error: ' . $e->getMessage());
            return false;
        }
    }

    /**
     * Get full URL for attachment
     */
    public function getAttachmentUrl(?string $filename): ?string
    {
        if (!$filename) {
            return null;
        }

        return url('api/admin/notifications/download/' . $filename);
    }

    /**
     * Sanitize filename to prevent path traversal and injection attacks
     */
    private function sanitizeFilename(string $filename): string
    {
        // Remove path traversal attempts
        $filename = basename($filename);
        $filename = str_replace(['../', '.\\', '..\\'], '', $filename);
        
        // Remove null bytes
        $filename = str_replace("\0", '', $filename);
        
        // Remove special characters, keep only safe characters
        $filename = preg_replace('/[^a-zA-Z0-9._-]/', '_', $filename);
        
        // Remove multiple consecutive dots/underscores/dashes
        $filename = preg_replace('/[._-]+/', '_', $filename);
        
        // Remove leading/trailing special chars
        $filename = trim($filename, '._-');
        
        // Ensure filename is not empty
        if (empty($filename)) {
            $filename = 'file';
        }
        
        return $filename;
    }

    /**
     * Check if file is valid (legacy method - kept for compatibility)
     */
    public function isValidFile(?UploadedFile $file): bool
    {
        if (!$file) {
            return true; // File is optional
        }

        try {
            $this->validateFileSecurely($file);
            return true;
        } catch (\Exception $e) {
            Log::warning('File validation failed: ' . $e->getMessage());
            return false;
        }
    }
}
