import React, { useEffect, useState } from "react";
import axios from "axios";
import "./thong-bao-lich-hen-moi.css";

export default function NhanThongBaoLichHenMoi({ lecturerId }) {
  const [notifications, setNotifications] = useState([]);
  const [lastChecked, setLastChecked] = useState(null);

  // Hàm fetch lịch hẹn mới
  const fetchNewAppointments = async () => {
    try {
      // Correct backend endpoint is `/api/thongbaolichhenmoi`
      const res = await axios.get("http://localhost:8000/api/thongbaolichhenmoi", {
        params: { lecturer_id: lecturerId, last_checked: lastChecked },
      });

      if (res.data.success && res.data.data.length > 0) {
     
        setNotifications((prev) => [...res.data.data, ...prev]);
      }

      setLastChecked(new Date().toISOString());
    } catch (err) {
      console.error(err);
    }
  };

  // Polling mỗi 5 giây
  useEffect(() => {
    fetchNewAppointments();
    const interval = setInterval(fetchNewAppointments, 5000);
    return () => clearInterval(interval);
  }, []);

  // Tự ẩn notification sau 5 giây
  useEffect(() => {
    if (notifications.length > 0) {
      const timer = setTimeout(() => {
        setNotifications((prev) => prev.slice(1));
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [notifications]);

  return (
    <div className="toast-container">
      {notifications.map((item, index) => (
        <div key={index} className="toast">
          <strong>Lịch hẹn mới!</strong>
          <div>
            Ngày: {item.ngay} {item.gio}
          </div>
          <div>Phòng: {item.phong}</div>
        </div>
      ))}
    </div>
  );
}
