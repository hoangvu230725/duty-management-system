<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8"/>
    <title>Lịch Hẹn Sinh Viên</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: DejaVu Sans, sans-serif;
            font-size: 12px;
            line-height: 1.6;
            color: #333;
            padding: 20px;
        }

        .header {
            text-align: center;
            margin-bottom: 30px;
            padding-bottom: 15px;
            border-bottom: 3px solid #2c3e50;
        }

        .header .country {
            font-size: 11px;
            color: #2c3e50;
            font-weight: bold;
            text-transform: uppercase;
            margin-bottom: 3px;
        }

        .header .school-name {
            font-size: 13px;
            color: #2c3e50;
            font-weight: bold;
            text-transform: uppercase;
            margin-bottom: 15px;
        }

        .header h1 {
            font-size: 24px;
            color: #2c3e50;
            margin-bottom: 5px;
            font-weight: bold;
        }

        .header h2 {
            font-size: 16px;
            color: #7f8c8d;
            font-weight: normal;
        }

        .info-section {
            margin-bottom: 20px;
            padding: 10px;
            background-color: #ecf0f1;
            border-radius: 5px;
        }

        .info-row {
            display: flex;
            margin-bottom: 5px;
        }

        .info-label {
            font-weight: bold;
            width: 150px;
            color: #34495e;
        }

        .info-value {
            color: #2c3e50;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
        }

        table thead {
            background-color: #34495e;
            color: white;
        }

        table thead th {
            padding: 10px 8px;
            text-align: left;
            font-weight: bold;
            font-size: 11px;
        }

        table tbody td {
            padding: 8px;
            border-bottom: 1px solid #ddd;
            font-size: 11px;
        }

        table tbody tr:nth-child(even) {
            background-color: #f9f9f9;
        }

        table tbody tr:hover {
            background-color: #ecf0f1;
        }

        .status-badge {
            padding: 3px 8px;
            border-radius: 3px;
            font-size: 10px;
            font-weight: bold;
            display: inline-block;
        }

        .status-cho_duyet {
            background-color: #fff3cd;
            color: #856404;
        }

        .status-da_duyet {
            background-color: #d4edda;
            color: #155724;
        }

        .status-huy {
            background-color: #f8d7da;
            color: #721c24;
        }

        .status-hoan_thanh {
            background-color: #d1ecf1;
            color: #0c5460;
        }

        .format-badge {
            padding: 3px 8px;
            border-radius: 3px;
            font-size: 10px;
            font-weight: bold;
            display: inline-block;
        }

        .format-online {
            background-color: #cce5ff;
            color: #004085;
        }

        .format-truc_tiep {
            background-color: #e7e7e7;
            color: #383d41;
        }

        .footer {
            margin-top: 30px;
            padding-top: 15px;
            border-top: 2px solid #ecf0f1;
            text-align: center;
            font-size: 10px;
            color: #7f8c8d;
        }

        .summary {
            margin-top: 20px;
            padding: 15px;
            background-color: #e8f4f8;
            border-left: 4px solid #3498db;
        }

        .summary-title {
            font-weight: bold;
            color: #2c3e50;
            margin-bottom: 10px;
            font-size: 14px;
        }

        .summary-stats {
            display: flex;
            justify-content: space-around;
        }

        .summary-item {
            text-align: center;
        }

        .summary-number {
            font-size: 20px;
            font-weight: bold;
            color: #2c3e50;
        }

        .summary-label {
            font-size: 10px;
            color: #7f8c8d;
        }

        .no-data {
            text-align: center;
            padding: 40px;
            color: #7f8c8d;
            font-size: 14px;
        }

        .text-center {
            text-align: center;
        }
    </style>
</head>
<body>
    <div class="header">
        <div class="country">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
        <div class="country">Độc lập - Tự do - Hạnh phúc</div>
        <div class="school-name">CAO ĐẲNG CÔNG NGHỆ THỦ ĐỨC</div>
        <h1>LỊCH HẸN SINH VIÊN</h1>
        <h2>{{ $student->name ?? 'Sinh viên' }}</h2>
    </div>

    <div class="info-section">
        <div class="info-row">
            <span class="info-label">Họ và tên:</span>
            <span class="info-value">{{ $student->name ?? 'N/A' }}</span>
        </div>
        <div class="info-row">
            <span class="info-label">Email:</span>
            <span class="info-value">{{ $student->email ?? 'N/A' }}</span>
        </div>
        <div class="info-row">
            <span class="info-label">Thời gian lọc:</span>
            <span class="info-value">
                @if($filters['date_from'] && $filters['date_to'])
                    Từ {{ date('d/m/Y', strtotime($filters['date_from'])) }} 
                    đến {{ date('d/m/Y', strtotime($filters['date_to'])) }}
                @else
                    Tất cả
                @endif
            </span>
        </div>
        <div class="info-row">
            <span class="info-label">Ngày xuất:</span>
            <span class="info-value">{{ date('d/m/Y H:i:s') }}</span>
        </div>
        <div class="info-row">
            <span class="info-label">Tổng số lịch hẹn:</span>
            <span class="info-value">{{ count($appointments) }}</span>
        </div>
    </div>

    @if(count($appointments) > 0)
        <table>
            <thead>
                <tr>
                    <th width="5%">STT</th>
                    <th width="12%">Ngày hẹn</th>
                    <th width="12%">Thời gian</th>
                    <th width="20%">Giảng viên</th>
                    <th width="10%">Phòng</th>
                    <th width="10%">Hình thức</th>
                    <th width="12%">Trạng thái</th>
                    <th width="19%">Ghi chú</th>
                </tr>
            </thead>
            <tbody>
                @foreach($appointments as $index => $appointment)
                    <tr>
                        <td class="text-center">{{ $index + 1 }}</td>
                        <td>{{ date('d/m/Y', strtotime($appointment->ngay_hen)) }}</td>
                        <td>{{ substr($appointment->gio_batdau, 0, 5) }} - {{ substr($appointment->gio_ketthuc, 0, 5) }}</td>
                        <td>
                            @if(is_array($appointment->giang_vien))
                                {{ $appointment->giang_vien['name'] ?? 'N/A' }}
                            @elseif(is_object($appointment->giang_vien))
                                {{ $appointment->giang_vien->name ?? 'N/A' }}
                            @else
                                {{ $appointment->giang_vien ?? 'N/A' }}
                            @endif
                        </td>
                        <td>{{ $appointment->phong }}</td>
                        <td>
                            <span class="format-badge format-{{ $appointment->hinh_thuc }}">
                                {{ $appointment->hinh_thuc === 'online' ? 'Online' : 'Trực tiếp' }}
                            </span>
                        </td>
                        <td>
                            <span class="status-badge status-{{ $appointment->trang_thai }}">
                                @switch($appointment->trang_thai)
                                    @case('cho_duyet')
                                        Đang chờ
                                        @break
                                    @case('da_duyet')
                                        Đã xác nhận
                                        @break
                                    @case('huy')
                                        Đã hủy
                                        @break
                                    @case('hoan_thanh')
                                        Hoàn thành
                                        @break
                                    @default
                                        {{ $appointment->trang_thai }}
                                @endswitch
                            </span>
                        </td>
                        <td style="font-size: 10px;">{{ $appointment->ghi_chu ?? '' }}</td>
                    </tr>
                @endforeach
            </tbody>
        </table>

        <!-- Summary Statistics -->
        <div class="summary">
            <div class="summary-title">Thống kê</div>
            <div class="summary-stats">
                <div class="summary-item">
                    <div class="summary-number">{{ $stats['cho_duyet'] ?? 0 }}</div>
                    <div class="summary-label">Đang chờ</div>
                </div>
                <div class="summary-item">
                    <div class="summary-number">{{ $stats['da_duyet'] ?? 0 }}</div>
                    <div class="summary-label">Đã xác nhận</div>
                </div>
                <div class="summary-item">
                    <div class="summary-number">{{ $stats['huy'] ?? 0 }}</div>
                    <div class="summary-label">Đã hủy</div>
                </div>
                <div class="summary-item">
                    <div class="summary-number">{{ $stats['hoan_thanh'] ?? 0 }}</div>
                    <div class="summary-label">Hoàn thành</div>
                </div>
            </div>
        </div>
    @else
        <div class="no-data">
            <p>Không có lịch hẹn nào phù hợp với điều kiện lọc.</p>
        </div>
    @endif

    <div class="footer">
        <p>Hệ thống Quản lý Lịch Trực - TDC University</p>
        <p>Tài liệu được tạo tự động - Vui lòng kiểm tra kỹ thông tin</p>
    </div>
</body>
</html>
