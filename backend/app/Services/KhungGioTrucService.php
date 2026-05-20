<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;
use Exception;
use App\Models\KhungGio_Truc;

class KhungGioTrucService
{
    private $dayColumnMap = [
        1 => 'thu_2',
        2 => 'thu_3',
        3 => 'thu_4',
        4 => 'thu_5',
        5 => 'thu_6',
        6 => 'thu_7',
        7 => 'chu_nhat',
    ];

    public function getAll()
    {
        return DB::table('khunggio_truc')->orderBy('start_time')->get();
    }

    public function getKhungGioTheoThu($day)
    {
        if (!isset($this->dayColumnMap[$day])) {
            return null;
        }
        $column = $this->dayColumnMap[$day];
        return DB::table('khunggio_truc')
            ->where($column, true)
            ->orderBy('start_time')
            ->get();
    }

    public function create($data)
    {
        return KhungGio_Truc::create($data);
    }

    /**
     * Cập nhật khung giờ
     */
    public function update($id, $data)
    {
        DB::beginTransaction();

        try {
            $clientUpdatedAt = $data['updated_at'];
            unset($data['updated_at']);

            $exists = DB::table('khunggio_truc')->where('id', $id)->first();
            if (!$exists) {
                DB::rollBack();
                return [
                    "success" => false,
                    "message" => "Khung giờ không tồn tại."
                ];
            }

            if ($clientUpdatedAt !== $exists->updated_at) {
                DB::rollBack();
                return [
                    "success" => false,
                    "message" => "Dữ liệu đã bị thay đổi bởi người khác. Vui lòng tải lại trang."
                ];
            }

            $data['updated_at'] = now();
            DB::table('khunggio_truc')->where('id', $id)->update($data);
            $record = DB::table('khunggio_truc')->where('id', $id)->first();
            DB::commit();
            return [
                "success" => true,
                "data" => $record
            ];
        } catch (Exception $e) {
            DB::rollBack();
            return [
                "success" => false,
                "message" => "Đã xảy ra lỗi máy chủ."
            ];
        }
    }

    public function delete($id)
    {
        DB::beginTransaction();
        try {
            $exists = DB::table('khunggio_truc')->where('id', $id)->exists();
            if (!$exists) {
                DB::rollBack();
                return null;
            }
            DB::table('khunggio_truc')->where('id', $id)->delete();
            DB::commit();
            return true;
        } catch (Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }
}
