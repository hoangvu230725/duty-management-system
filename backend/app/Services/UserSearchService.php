<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\DB;

class UserSearchService
{
    /**
     * Search users by keyword
     * Can search by user_name or email
     */
    public function searchUsers(string $keyword, int $limit = 20): array
    {
        $users = User::query()
            ->where(function ($query) use ($keyword) {
                $query->where('user_name', 'like', '%' . $keyword . '%')
                    ->orWhere('email', 'like', '%' . $keyword . '%');
            })
            ->limit($limit)
            ->get()
            ->map(function ($user) {
                return [
                    'id' => $user->id,
                    'name' => $user->user_name,
                    'email' => $user->email
                ];
            });

        return $users->toArray();
    }

    /**
     * Get all users (for dropdown)
     */
    public function getAllUsers(): array
    {
        $users = User::query()
            ->select('id', 'user_name as name', 'email')
            ->orderBy('user_name')
            ->get();

        return $users->toArray();
    }
}
