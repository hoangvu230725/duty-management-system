<?php

namespace App\Services;

use App\Models\User;
use App\Models\Khoa;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Collection;

class RecipientService
{
    /**
     * Get recipients based on target type
     */
    public function getRecipients(array $params): array
    {
        try {
            $targetType = $params['targetType'];

            switch ($targetType) {
                case 'department':
                    return $this->getDepartmentRecipients($params['departmentIds']);
                
                case 'role':
                    return $this->getRoleRecipients($params['role']);
                
                case 'individual':
                    return $this->getIndividualRecipients($params['userIds']);
                
                default:
                    return ['count' => 0, 'users' => collect(), 'details' => 'Không xác định'];
            }
        } catch (\Exception $e) {
            Log::error('Error getting recipients: ' . $e->getMessage());
            return ['count' => 0, 'users' => collect(), 'details' => 'Lỗi khi lấy danh sách người nhận'];
        }
    }

    /**
     * Get all users count
     */
    public function getAllUsersCount(): int
    {
        return User::count();
    }

    /**
     * Get recipients for department targeting
     */
    private function getDepartmentRecipients(array $departmentIds): array
    {
        $departments = Khoa::whereIn('id', $departmentIds)->get();
        
        if ($departments->isEmpty()) {
            return ['count' => 0, 'users' => collect(), 'details' => 'Không tìm thấy khoa'];
        }

        // TODO: Implement actual user-department relationship
        // For now, mock ~50 users per department
        $count = count($departmentIds) * 50;
        $details = 'Khoa: ' . $departments->pluck('ten_khoa')->implode(', ');

        return [
            'count' => $count,
            'users' => collect(), // Will be populated when user-department relationship is implemented
            'details' => $details
        ];
    }

    /**
     * Get recipients for role targeting
     */
    private function getRoleRecipients(string $role): array
    {
        // TODO: Implement actual role-based filtering when role field is added to users table
        // For now, mock data based on seeder
        if ($role === 'teacher') {
            $count = 5; // From UserSeeder
            $details = 'Tất cả giảng viên';
        } else {
            $count = 10; // From UserSeeder
            $details = 'Tất cả sinh viên';
        }

        return [
            'count' => $count,
            'users' => collect(),
            'details' => $details
        ];
    }

    /**
     * Get recipients for individual targeting
     */
    private function getIndividualRecipients(array $userIds): array
    {
        $users = User::whereIn('id', $userIds)->get();

        if ($users->isEmpty()) {
            return ['count' => 0, 'users' => collect(), 'details' => 'Không tìm thấy người dùng'];
        }

        $details = 'Cá nhân: ' . $users->pluck('user_name')->implode(', ');

        return [
            'count' => $users->count(),
            'users' => $users,
            'details' => $details
        ];
    }

    /**
     * Search users by name or email
     */
    public function searchUsers(string $query, int $limit = 10): Collection
    {
        if (strlen($query) < 2) {
            return collect();
        }

        return User::where('user_name', 'LIKE', "%{$query}%")
            ->orWhere('email', 'LIKE', "%{$query}%")
            ->limit($limit)
            ->get(['id', 'user_name', 'email']);
    }
}
