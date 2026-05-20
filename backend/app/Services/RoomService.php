<?php

namespace App\Services;

use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\ModelNotFoundException;

use App\Models\Room;

class RoomService
{
    /**
     * Lọc phòng theo khoa
     * 
     * @param  int $khoaId
     * @return \Illuminate\Database\Eloquent\Collection
     */
    public function getRoomsByKhoa(int $khoaId)
    {
        $rooms = Room::where('khoa_id', $khoaId)->get();
        if ($rooms->isEmpty()) {
            throw new ModelNotFoundException('Không tìm thấy phòng học nào cho khoa với ID: ' . $khoaId);
        }
        return $rooms;
    }
}
