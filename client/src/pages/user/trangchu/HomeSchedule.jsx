import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom"; // Hook để điều hướng
import "./homeSchedule.css";
import axios from "axios";
import { HOME_API } from "../../../utils/helper";

const ScheduleGrid = () => {
  const [schedules, setSchedules] = useState([]); // Danh sách lịch
  const [loading, setLoading] = useState(true);  // Tình trạng tải dữ liệu
  const [currentPage, setCurrentPage] = useState(1); // Trang hiện tại
  const [schedulesPerPage] = useState(8); // 8 sản phẩm mỗi trang
  const navigate = useNavigate(); // Khởi tạo hook useNavigate

  // Fetch dữ liệu lịch trực
  useEffect(() => {
    const fetchSchedule = async () => {
      try {
        const res = await axios.get(HOME_API.GET_SCHEDULE);

        // Lọc chỉ những lịch đang trực
        const formatted = res.data
          .filter(item => item.trang_thai === "dang_truc")
          .map((item) => ({
            id: item.id,
            date: item.ngay,
            title: item.giang_vien2?.user_name || "Không rõ giảng viên",
            subject: "Tư vấn học tập",
            department: "Khoa Công nghệ thông tin",
            time:
              item.gio_id === 1
                ? "07:00"
                : item.gio_id === 2
                ? "13:00"
                : "Không rõ",
            room: `Phòng ${item.phong_id}`,
            status: "Đang trực",
            imageUrl: `https://api.dicebear.com/7.x/thumbs/svg?seed=${encodeURIComponent(
              item.giang_vien2?.user_name || "GV"
            )}`,
            raw: item,
          }));

        setSchedules(formatted);
        setLoading(false);
      } catch (err) {
        console.error("Lỗi fetch lịch trực: ", err);
        setLoading(false);
      }
    };

    fetchSchedule();
  }, []);

  // Xử lý khi người dùng nhấn "Đặt lịch"
  const handleDatLich = (schedule) => {
    // Điều hướng đến trang AddLichHen và truyền schedule data qua params hoặc state
    navigate("/datlichhen", { state: { schedule } });
  };

  // Tính toán các sản phẩm cần hiển thị dựa trên trang hiện tại
  const indexOfLastSchedule = currentPage * schedulesPerPage;
  const indexOfFirstSchedule = indexOfLastSchedule - schedulesPerPage;
  const currentSchedules = schedules.slice(indexOfFirstSchedule, indexOfLastSchedule);

  // Thay đổi trang
  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  // Tổng số trang
  const totalPages = Math.ceil(schedules.length / schedulesPerPage);

  if (loading) return <p>Đang tải lịch trực...</p>;

  return (
    <div className="schedule-grid">
      {schedules.length === 0 && <p>Hiện không có lịch trực nào.</p>}

      {currentSchedules.length > 0 && (
        <div className="schedule-grid-content">
          <div className="schedule-row-grid">
            {currentSchedules.map((schedule, index) => (
              <div
                key={schedule.id}
                className={`schedule-card-grid ${index % 4 === 0 ? "first-item" : ""}`} // Mỗi hàng có tối đa 4 sản phẩm
              >
                <div className="schedule-image-grid">
                  <img src={schedule.imageUrl} alt={schedule.title} />
                </div>

                <div className="schedule-content-grid">
                  <h3 className="schedule-title-grid">{schedule.title}</h3>
                  <div className="subject-info-grid">
                    <p className="subject-name"><strong>Môn:</strong> {schedule.subject}</p>
                    <p className="department-name"><strong>Khoa:</strong> {schedule.department}</p>
                  </div>

                  <div className="time-info-grid">
                    <p className="time-slot"><strong>Thời gian:</strong> {schedule.time}</p>
                    <p className="room-slot"><strong>Phòng:</strong> {schedule.room}</p>
                  </div>

                  <span className="status-badge-grid">{schedule.status}</span>

                  <button
                    className="btn-dat-lich"
                    onClick={() => handleDatLich(schedule)} // Điều hướng khi nhấn nút "Đặt lịch"
                  >
                    Đặt lịch
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Phân trang */}
      {schedules.length > 0 && (
        <div className="pagination">
          {Array.from({ length: totalPages }).map((_, index) => (
            <button
              key={index}
              className={`page-btn ${currentPage === index + 1 ? "active" : ""}`}
              onClick={() => paginate(index + 1)}
            >
              {index + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ScheduleGrid;
