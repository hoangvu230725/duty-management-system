    <?php

    namespace App\Models;

    use Illuminate\Database\Eloquent\Factories\HasFactory;
    use Illuminate\Database\Eloquent\Model;

    class UserProfile extends Model
    {
        use HasFactory;

        // Tên bảng
        protected $table = 'user_profile';

        // Khóa chính
        protected $primaryKey = 'id';

        // Cho phép gán theo mảng
        protected $fillable = [
            'user_id',
            'first_name',
            'last_name',
            'phone',
            'device_token',
            'category_id',
            'level_id',
            'avatar',
            'code',
            'vat',
            'state',
            'city',
            'country',
            'sex',
            'address'
        ];

        // Các cột dạng ngày — Laravel sẽ tự parse thành Carbon instance
        protected $dates = [
            'created_at',
            'updated_at'
        ];

        // Nếu avatar lưu dạng binary thì cast sang string khi cần
        protected $casts = [
            'avatar' => 'binary',
            'sex'    => 'integer',
        ];

        /**
         * Quan hệ: 1 user profile thuộc về 1 user
         */
        public function user()
        {
            return $this->belongsTo(User::class, 'user_id');
        }
    }
