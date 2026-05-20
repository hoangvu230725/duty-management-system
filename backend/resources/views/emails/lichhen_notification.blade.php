<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="ie=edge">
    <title>Document</title>
</head>
<body>
    <h2>Thông báo lịch hẹn</h2>

<p>Chào {{ $data['ten_sinh_vien'] }},</p>

<p>Lịch hẹn của bạn với giảng viên <strong>{{ $data['ten_giang_vien'] }}</strong> đã được cập nhật.</p>

<p><strong>Ngày hẹn:</strong> {{ $data['ngay_hen'] }}</p>
<p><strong>Giờ hẹn:</strong> {{ $data['gio_hen'] }}</p>
<p><strong>Trạng thái mới:</strong> {{ $data['tinh_trang'] }}</p>

<p>Nếu có bất kỳ câu hỏi nào, vui lòng phản hồi lại email này.</p>

<p>Trân trọng,<br>Hệ thống đặt lịch hẹn</p>
</body>
</html>


