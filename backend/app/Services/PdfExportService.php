<?php

namespace App\Services;

use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Facades\Log;

class PdfExportService
{
    /**
     * Export student appointments to PDF
     */
    public function exportStudentAppointments(array $appointments, array $filters, $student): \Illuminate\Http\Response
    {
        try {
            // Convert arrays to objects if needed
            $appointmentObjects = collect($appointments)->map(function ($appointment) {
                return is_array($appointment) ? (object) $appointment : $appointment;
            })->all();

            // Calculate statistics
            $stats = [
                'cho_duyet' => 0,
                'da_duyet' => 0,
                'huy' => 0,
                'hoan_thanh' => 0
            ];

            foreach ($appointmentObjects as $appointment) {
                if (isset($stats[$appointment->trang_thai])) {
                    $stats[$appointment->trang_thai]++;
                }
            }

            // Prepare data for view
            $data = [
                'appointments' => $appointmentObjects,
                'filters' => $filters,
                'student' => $student,
                'stats' => $stats
            ];

            // Generate PDF
            $pdf = Pdf::loadView('pdf.student-appointments', $data);
            
            // Set paper size and orientation
            $pdf->setPaper('a4', 'landscape');
            
            // Set options for better rendering
            $pdf->setOptions([
                'isHtml5ParserEnabled' => true,
                'isRemoteEnabled' => true,
                'defaultFont' => 'DejaVu Sans'
            ]);

            // Generate filename
            $filename = 'lich-hen-sinh-vien-' . date('Y-m-d-His') . '.pdf';

            Log::info('PDF exported successfully', [
                'student_id' => $student->id ?? null,
                'appointment_count' => count($appointments),
                'filename' => $filename
            ]);

            return $pdf->download($filename);

        } catch (\Exception $e) {
            Log::error('PDF export failed', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            throw new \Exception('Xuất PDF thất bại: ' . $e->getMessage());
        }
    }

    /**
     * Export lecturer appointments to PDF
     */
    public function exportLecturerAppointments(array $appointments, array $filters, $lecturer): \Illuminate\Http\Response
    {
        try {
            // Convert arrays to objects if needed
            $appointmentObjects = collect($appointments)->map(function ($appointment) {
                return is_array($appointment) ? (object) $appointment : $appointment;
            })->all();

            // Calculate statistics
            $stats = [
                'cho_duyet' => 0,
                'da_duyet' => 0,
                'huy' => 0,
                'hoan_thanh' => 0
            ];

            foreach ($appointmentObjects as $appointment) {
                if (isset($stats[$appointment->trang_thai])) {
                    $stats[$appointment->trang_thai]++;
                }
            }

            // Prepare data for view
            $data = [
                'appointments' => $appointmentObjects,
                'filters' => $filters,
                'lecturer' => $lecturer,
                'stats' => $stats
            ];

            // Generate PDF (will need separate blade template)
            $pdf = Pdf::loadView('pdf.lecturer-appointments', $data);
            
            $pdf->setPaper('a4', 'landscape');
            
            $pdf->setOptions([
                'isHtml5ParserEnabled' => true,
                'isRemoteEnabled' => true,
                'defaultFont' => 'DejaVu Sans'
            ]);

            $filename = 'lich-hen-giang-vien-' . date('Y-m-d-His') . '.pdf';

            Log::info('Lecturer PDF exported successfully', [
                'lecturer_id' => $lecturer->id ?? null,
                'appointment_count' => count($appointments),
                'filename' => $filename
            ]);

            return $pdf->download($filename);

        } catch (\Exception $e) {
            Log::error('Lecturer PDF export failed', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            throw new \Exception('Xuất PDF thất bại: ' . $e->getMessage());
        }
    }

    /**
     * Export appointment statistics by department to PDF
     */
    public function exportStatisticsByDepartment($departments, array $filters, $admin, array $totals): \Illuminate\Http\Response
    {
        try {
            // Prepare data for view
            $data = [
                'departments' => $departments,
                'filters' => $filters,
                'admin' => $admin,
                'totals' => $totals
            ];

            // Generate PDF
            $pdf = Pdf::loadView('pdf.appointment-statistics-by-department', $data);
            
            // Set paper size and orientation (portrait for reports)
            $pdf->setPaper('a4', 'portrait');
            
            // Set options for better rendering
            $pdf->setOptions([
                'isHtml5ParserEnabled' => true,
                'isRemoteEnabled' => true,
                'defaultFont' => 'DejaVu Sans',
            ]);

            // Generate filename
            $filename = 'thong-ke-theo-khoa-' . date('Y-m-d-His') . '.pdf';

            // Return as download
            return $pdf->download($filename);

        } catch (\Exception $e) {
            Log::error('Department statistics PDF export failed', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            throw new \Exception('Xuất PDF thất bại: ' . $e->getMessage());
        }
    }

    /**
     * Export lecturer statistics to PDF
     */
    public function exportStatisticsByLecturer($lecturers, array $filters, $admin, int $totalAppointments, float $averageAppointments): \Illuminate\Http\Response
    {
        try {
            // Prepare data for view
            $data = [
                'lecturers' => $lecturers,
                'filters' => $filters,
                'admin' => $admin,
                'totalAppointments' => $totalAppointments,
                'averageAppointments' => $averageAppointments
            ];

            // Generate PDF
            $pdf = Pdf::loadView('pdf.appointment-statistics-by-lecturer', $data);
            
            // Set paper size and orientation (portrait for reports)
            $pdf->setPaper('a4', 'portrait');
            
            // Set options for better rendering
            $pdf->setOptions([
                'isHtml5ParserEnabled' => true,
                'isRemoteEnabled' => true,
                'defaultFont' => 'DejaVu Sans',
            ]);

            // Generate filename
            $filename = 'thong-ke-theo-giang-vien-' . date('Y-m-d-His') . '.pdf';

            // Return as download
            return $pdf->download($filename);

        } catch (\Exception $e) {
            Log::error('Lecturer statistics PDF export failed', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            throw new \Exception('Xuất PDF thất bại: ' . $e->getMessage());
        }
    }
}
