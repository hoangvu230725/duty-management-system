<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Exception;

class ScheduleAppointmentService
{
    /**
     * DUYỆT lịch hẹn
     */
    public function approve(int $id)
    {
        DB::beginTransaction();
        try {
            $lichHen = DB::table('lichhen')->where('id', $id)->first();
            if (!$lichHen) {
                DB::rollBack();
                return ['success' => false, 'message' => 'Lịch hẹn không tồn tại'];
            }

            DB::table('lichhen')->where('id', $id)->update([
                'trang_thai' => 'da_duyet',
                'updated_at'  => now()
            ]);

            $updated = DB::table('lichhen')->where('id', $id)->first();

            DB::commit();
            return ['success' => true, 'data' => $updated];
        } catch (Exception $e) {
            DB::rollBack();
            Log::error('Error in approve: ' . $e->getMessage(), ['id' => $id]);
            return ['success' => false, 'message' => $e->getMessage()];
        }
    }

    /**
     * HỦY lịch hẹn kèm lý do
     */
    public function cancel(int $id, string $lyDo)
    {
        DB::beginTransaction();
        try {
            $lichHen = DB::table('lichhen')->where('id', $id)->first();
            if (!$lichHen) {
                DB::rollBack();
                return ['success' => false, 'message' => 'Lịch hẹn không tồn tại'];
            }

            DB::table('lichhen')->where('id', $id)->update([
                'trang_thai' => 'huy',
                'ly_do_huy'  => $lyDo,
                'updated_at'  => now()
            ]);

            $updated = DB::table('lichhen')->where('id', $id)->first();

            DB::commit();
            return ['success' => true, 'data' => $updated];
        } catch (Exception $e) {
            DB::rollBack();
            Log::error('Error in cancel: ' . $e->getMessage(), ['id' => $id]);
            return ['success' => false, 'message' => $e->getMessage()];
        }
    }

    /**
     * Cập nhật lý do hủy
     */
    public function updateCancelReason(int $id, string $lyDo)
    {
        DB::beginTransaction();
        try {
            $lichHen = DB::table('lichhen')->where('id', $id)->first();
            if (!$lichHen) {
                DB::rollBack();
                return ['success' => false, 'message' => 'Lịch hẹn không tồn tại'];
            }

            if ($lichHen->trang_thai !== 'huy') {
                DB::rollBack();
                return ['success' => false, 'message' => 'Chỉ có thể cập nhật lý do cho lịch đã hủy'];
            }

            DB::table('lichhen')->where('id', $id)->update([
                'ly_do_huy'  => $lyDo,
                'updated_at' => now()
            ]);

            $updated = DB::table('lichhen')->where('id', $id)->first();

            DB::commit();
            return ['success' => true, 'data' => $updated];
        } catch (Exception $e) {
            DB::rollBack();
            Log::error('Error in updateCancelReason: ' . $e->getMessage(), ['id' => $id]);
            return ['success' => false, 'message' => $e->getMessage()];
        }
    }
}
