<?php

namespace App\Models;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Gopy extends Model
{
    use HasFactory;

    protected $table = 'gopy';
    protected $primaryKey = 'id';
    protected $fillable = [
        'user_id',
        'tieu_de',
        'noi_dung',
    ];
}
