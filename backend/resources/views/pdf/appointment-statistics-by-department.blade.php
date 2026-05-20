<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8"/>
    <title>Báo Cáo Thống Kê Lịch Hẹn Theo Khoa</title>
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
            font-size: 20px;
            color: #2c3e50;
            margin-bottom: 5px;
            font-weight: bold;
            text-transform: uppercase;
        }

        .header h2 {
            font-size: 14px;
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
            width: 180px;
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

        .text-center {
            text-align: center;
        }

        .text-right {
            text-align: right;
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
            flex-wrap: wrap;
        }

        .summary-item {
            text-align: center;
            margin: 5px;
        }

        .summary-number {
            font-size: 18px;
            font-weight: bold;
            color: #2c3e50;
        }

        .summary-label {
            font-size: 10px;
            color: #7f8c8d;
        }

        .footer {
            margin-top: 30px;
            padding-top: 15px;
            border-top: 2px solid #ecf0f1;
            text-align: center;
            font-size: 10px;
            color: #7f8c8d;
        }

        .no-data {
            text-align: center;
            padding: 40px;
            color: #7f8c8d;
            font-size: 14px;
        }

        .highlight-row {
            background-color: #fff3cd !important;
            font-weight: bold;
        }
    </style>
</head>
<body>
    <div class="header">
        <div class="country">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
        <div class="country">Độc lập - Tự do - Hạnh phúc</div>
        <div class="school-name">CAO ĐẲNG CÔNG NGHỆ THỦ ĐỨC</div>
        <h1>BÁO CÁO THỐNG KÊ LỊCH HẸN THEO KHOA</h1>
        <h2>Hệ thống quản lý lịch trực và lịch hẹn</h2>
    </div>

    <div class="info-section">
        <div class="info-row">
            <span class="info-label">Phạm vi thời gian:</span>
            <span class="info-value">
                @if($filters['date_from'] && $filters['date_to'])
                    Từ {{ date('d/m/Y', strtotime($filters['date_from'])) }} 
                    đến {{ date('d/m/Y', strtotime($filters['date_to'])) }}
                @else
                    Tất cả thời gian
                @endif
            </span>
        </div>
        @if(isset($filters['status']) && $filters['status'] !== 'all')
        <div class="info-row">
            <span class="info-label">Trạng thái lọc:</span>
            <span class="info-value">
                @switch($filters['status'])
                    @case('dangCho')
                        Đang chờ
                        @break
                    @case('daXacNhan')
                        Đã xác nhận
                        @break
                    @case('daHuy')
                        Đã hủy
                        @break
                    @case('hoanThanh')
                        Hoàn thành
                        @break
                    @default
                        {{ $filters['status'] }}
                @endswitch
            </span>
        </div>
        @endif
        @if(isset($filters['format']) && $filters['format'] !== 'all')
        <div class="info-row">
            <span class="info-label">Hình thức lọc:</span>
            <span class="info-value">{{ $filters['format'] === 'online' ? 'Online' : 'Offline' }}</span>
        </div>
        @endif
        <div class="info-row">
            <span class="info-label">Ngày xuất báo cáo:</span>
            <span class="info-value">{{ date('d/m/Y H:i:s') }}</span>
        </div>
        <div class="info-row">
            <span class="info-label">Người thực hiện:</span>
            <span class="info-value">{{ $admin->name ?? 'Admin' }}</span>
        </div>
        <div class="info-row">
            <span class="info-label">Tổng số khoa:</span>
            <span class="info-value">{{ count($departments) }}</span>
        </div>
    </div>

    @if(count($departments) > 0)
        <table>
            <thead>
                <tr>
                    <th width="8%" class="text-center">STT</th>
                    <th width="30%">Tên khoa</th>
                    <th width="12%" class="text-center">Tổng số</th>
                    <th width="12%" class="text-center">Đang chờ</th>
                    <th width="12%" class="text-center">Đã xác nhận</th>
                    <th width="12%" class="text-center">Đã hủy</th>
                    <th width="14%" class="text-center">Hoàn thành</th>
                </tr>
            </thead>
            <tbody>
                @foreach($departments as $index => $dept)
                    <tr>
                        <td class="text-center">{{ $index + 1 }}</td>
                        <td>{{ $dept->khoa_name }}</td>
                        <td class="text-center">{{ $dept->total }}</td>
                        <td class="text-center">{{ $dept->dang_cho }}</td>
                        <td class="text-center">{{ $dept->da_xac_nhan }}</td>
                        <td class="text-center">{{ $dept->da_huy }}</td>
                        <td class="text-center">{{ $dept->hoan_thanh ?? 0 }}</td>
                    </tr>
                @endforeach
                <tr class="highlight-row">
                    <td colspan="2" class="text-right"><strong>TỔNG CỘNG:</strong></td>
                    <td class="text-center"><strong>{{ $totals['total'] }}</strong></td>
                    <td class="text-center"><strong>{{ $totals['dang_cho'] }}</strong></td>
                    <td class="text-center"><strong>{{ $totals['da_xac_nhan'] }}</strong></td>
                    <td class="text-center"><strong>{{ $totals['da_huy'] }}</strong></td>
                    <td class="text-center"><strong>{{ $totals['hoan_thanh'] }}</strong></td>
                </tr>
            </tbody>
        </table>

        <div class="summary">
            <div class="summary-title">THỐNG KÊ TỔNG HỢP</div>
            <div class="summary-stats">
                <div class="summary-item">
                    <div class="summary-number">{{ $totals['total'] }}</div>
                    <div class="summary-label">Tổng lịch hẹn</div>
                </div>
                <div class="summary-item">
                    <div class="summary-number">{{ $totals['dang_cho'] }}</div>
                    <div class="summary-label">Đang chờ</div>
                </div>
                <div class="summary-item">
                    <div class="summary-number">{{ $totals['da_xac_nhan'] }}</div>
                    <div class="summary-label">Đã xác nhận</div>
                </div>
                <div class="summary-item">
                    <div class="summary-number">{{ $totals['da_huy'] }}</div>
                    <div class="summary-label">Đã hủy</div>
                </div>
                <div class="summary-item">
                    <div class="summary-number">{{ $totals['hoan_thanh'] }}</div>
                    <div class="summary-label">Hoàn thành</div>
                </div>
            </div>
        </div>
    @else
        <div class="no-data">
            Không có dữ liệu thống kê trong khoảng thời gian đã chọn
        </div>
    @endif

    <div class="footer">
        <p><strong>CAO ĐẲNG CÔNG NGHỆ THỦ ĐỨC</strong></p>
        <p>Hệ thống quản lý lịch trực và lịch hẹn</p>
        <p>Báo cáo được tạo tự động vào {{ date('d/m/Y H:i:s') }}</p>
    </div>
</body>
</html>
