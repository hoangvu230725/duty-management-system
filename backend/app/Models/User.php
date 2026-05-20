<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable; // <-- quan trọng
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory;

    protected $fillable = [
        'email',
        'user_name',
        'password',
        'activated',
        'banned',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];
}
