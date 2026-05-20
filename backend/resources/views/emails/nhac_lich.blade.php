<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Nhắc lịch hẹn</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 8px; background-color: #f9f9f9; }
        h2 { color: #2c3e50; }
        table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        th, td { padding: 8px; border: 1px solid #ccc; text-align: left; }
        th { background-color: #ecf0f1; }
        .footer { margin-top: 20px; font-size: 12px; color: #777; }
    </style>
</head>
<body>
    <div class="container">
        <h2>Nhắc lịch hẹn</h2>
        <p>Xin chào <strong>{{ $ten_nguoi_dung }}</strong>,</p>
        <p>Bạn có các lịch hẹn vào ngày mai với thông tin chi tiết:</p>

        <table>
            <thead>
                <tr>
                    <th>Ngày</th>
                    <th>Giờ</th>
                    <th>Phòng</th>
                    <th>Hình thức</th>
                </tr>
            </thead>
            <tbody>
                @foreach($lichhen_list as $lich)
                    <tr>
                        <td>{{ $lich['ngay'] }}</td>
                        <td>{{ $lich['gio'] }}</td>
                        <td>{{ $lich['phong'] }}</td>
                        <td>{{ $lich['hinh_thuc'] }}</td>
                    </tr>
                @endforeach
            </tbody>
        </table>

        <p>Hãy chuẩn bị đầy đủ trước giờ hẹn.</p>
        <p>Trân trọng,<br/>Hệ thống nhắc lịch</p>

        <div class="footer">
            Đây là email tự động, vui lòng không trả lời trực tiếp.
        </div>
    </div>
</body>
</html>
