@component('mail::message')
# 📅 Xác nhận đặt lịch hẹn thành công

Xin chào **{{ $lichHen->sinhvien->name ?? 'bạn' }}**,

Bạn đã đặt lịch hẹn thành công.

### Thông tin lịch hẹn:
- **Hình thức:** {{ $lichHen->hinh_thuc }}
- **Ngày:** {{ \Carbon\Carbon::parse($lichHen->ngay)->format('d/m/Y') }}
- **Giờ:** {{ $lichHen->gio }}
- **Phòng:** {{ $lichHen->phong ?? 'Chưa xác định' }}

@if($lichHen->ly_do_huy)
**Ghi chú:** {{ $lichHen->ly_do_huy }}
@endif

Cảm ơn bạn đã sử dụng hệ thống!

@endcomponent
