import React, { useEffect, useState } from "react";
import Popup from "components/Popup/Popup";
import ConfirmPopup from "components/ConfirmPopup/ConfirmPopup";
import { API } from "utils/helper";
import { formatHM } from "utils/timeUtils";

export default function RegisterSchedule({ show, onClose, day, date, khoa, fetchLichTruc, userId }) {

  const [timeRanges, setTimeRanges] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [selectedTimeId, setSelectedTimeId] = useState("");
  const [selectedRoomId, setSelectedRoomId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Confirm popup state
  const [confirmPopup, setConfirmPopup] = useState({
    show: false,
    title: "",
    message: "",
    onConfirm: null,
    showCancel: true,
  });

  // ========================= LẤY KHUNG GIỜ =========================
  useEffect(() => {
    if (day === null || day === undefined) return;

    fetch(API.KHUNGGIO.GET_BY_DAY(day + 1))
      .then(res => res.json())
      .then(json => {
        if (json.success && json.data && json.data.length > 0) {
          setTimeRanges(json.data);
          setSelectedTimeId(json.data[0].id);
        } else {
          setTimeRanges([]);
          setSelectedTimeId("");
        }
      })
      .catch(err => {
        console.error("Lỗi lấy khung giờ:", err);
        setTimeRanges([]);
      });
  }, [day]); // ✅ Fixed dependency

  // ========================= LẤY PHÒNG =========================
  useEffect(() => {
    if (!khoa) return;

    fetch(API.ROOM.FILTER_BY_KHOA(khoa))
      .then(res => res.json())
      .then(json => {
        if (json.success && json.data && json.data.length > 0) {
          setRooms(json.data);
          setSelectedRoomId(json.data[0].id);
        } else {
          setRooms([]);
          setSelectedRoomId("");
        }
      })
      .catch(err => {
        console.error("Lỗi lấy phòng theo khoa:", err);
        setRooms([]);
      });
  }, [khoa]);

  // ========================= XỬ LÝ SUBMIT =========================
  const handleSubmit = async () => {
    if (isSubmitting) return;

    // Validate trước khi submit
    if (!selectedTimeId || !selectedRoomId) {
      setConfirmPopup({
        show: true,
        title: "Lỗi",
        message: "Vui lòng chọn khung giờ và phòng",
        showCancel: false,
        onConfirm: () => setConfirmPopup(prev => ({ ...prev, show: false }))
      });
      return;
    }

    setIsSubmitting(true);

    const formattedDate = date.split("/").reverse().join("-");

    try {
      const res = await fetch(API.LICHTRUC.CREATE, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          giangvien_id: userId,
          ngay: formattedDate,
          gio_id: selectedTimeId,
          phong_id: selectedRoomId,
        })
      });

      const data = await res.json();

      if (data.success) {
        setConfirmPopup({
          show: true,
          title: "Thành công",
          message: "Đăng ký lịch trực thành công!",
          showCancel: false,
          onConfirm: () => {
            setConfirmPopup(prev => ({ ...prev, show: false }));
            fetchLichTruc();
            onClose();
          },
        });
      } else {
        let errorMessage = "Đã xảy ra lỗi";

        if (data.message) {
          errorMessage = data.message;
        } else if (data.errors) {
          const allErrors = Object.values(data.errors).flat();
          errorMessage = allErrors.join("\n");
        }

        setConfirmPopup({
          show: true,
          title: "Lỗi",
          message: errorMessage,
          showCancel: false,
          onConfirm: () => setConfirmPopup(prev => ({ ...prev, show: false }))
        });
      }

    } catch (err) {
      console.error("Lỗi đăng ký lịch trực:", err);
      setConfirmPopup({
        show: true,
        title: "Lỗi",
        message: "Không thể kết nối đến server. Vui lòng thử lại.",
        showCancel: false,
        onConfirm: () => setConfirmPopup(prev => ({ ...prev, show: false }))
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // ========================= BẤM XÁC NHẬN =========================
  const handleConfirmClick = () => {
    setConfirmPopup({
      show: true,
      title: "Xác nhận đăng ký",
      message: "Bạn có chắc muốn đăng ký ca trực này không?",
      showCancel: true,
      onConfirm: () => {
        setConfirmPopup(prev => ({ ...prev, show: false }));
        handleSubmit();
      }
    });
  };

  // ========================= UI =========================
  return (
    <>
      <Popup show={show} onClose={onClose}>
        <div className="popup-header">Đăng ký lịch trực</div>

        <div className="popup-body">
          <div className="teacher-info">
            <label>Giảng viên:</label>
            <strong>Họ tên:</strong> Nguyễn Văn A<br />
            <strong>Khoa:</strong> Công nghệ thông tin<br />
            <strong>Email:</strong> nva@tdc.edu.vn
          </div>

          <label>Ngày:</label>
          <input
            type="text"
            value={day + 2 === 8 ? `Chủ nhật - ${date}` : `Thứ ${day + 2} - ${date}`}
            readOnly
          />

          <label>Khung giờ:</label>
          <select
            value={selectedTimeId}
            onChange={(e) => setSelectedTimeId(e.target.value)}
            disabled={timeRanges.length === 0}
          >
            {timeRanges.length === 0 && <option value="">Không có khung giờ trực</option>}
            {timeRanges.map(range => (
              <option key={range.id} value={range.id}>
                {formatHM(range.start_time)} - {formatHM(range.end_time)}
              </option>
            ))}
          </select>

          <label>Phòng:</label>
          <select
            value={selectedRoomId}
            onChange={(e) => setSelectedRoomId(e.target.value)}
            disabled={rooms.length === 0}
          >
            {rooms.length === 0 && <option value="">Không có phòng</option>}
            {rooms.map(room => (
              <option key={room.id} value={room.id}>
                {room.ten_phong} (Sức chứa: {room.suc_chua})
              </option>
            ))}
          </select>
        </div>

        <div className="popup-footer">
          <button className="btn-cancel" onClick={onClose} disabled={isSubmitting}>
            ↩ Hủy
          </button>
          <button
            className="btn-confirm"
            onClick={handleConfirmClick}
            disabled={isSubmitting || timeRanges.length === 0 || rooms.length === 0}
          >
            {isSubmitting ? "⏳ Đang xử lý..." : "✅ Xác nhận"}
          </button>
        </div>
      </Popup>

      {/* Confirm Popup */}
      <ConfirmPopup
        show={confirmPopup.show}
        title={confirmPopup.title}
        message={confirmPopup.message}
        onClose={() => setConfirmPopup(prev => ({ ...prev, show: false }))}
        onConfirm={confirmPopup.onConfirm}
        showCancel={confirmPopup.showCancel !== false}
      />
    </>
  );
}