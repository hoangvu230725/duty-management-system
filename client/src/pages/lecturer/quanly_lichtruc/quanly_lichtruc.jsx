import React, { useEffect, useState, useMemo, useCallback } from "react";
import { API } from "utils/helper";
import {
  getCurrentISOWeek,
  getStartAndEndOfISOWeek,
  getFourYearsAroundCurrent,
  formatDate,
} from "utils/dateUtils";
import Popup from "../dangky_lichtruc/dangky_lichtruc.jsx";
import ConfirmPopup from "components/ConfirmPopup/ConfirmPopup";
import TrangThaiBadge from "components/common/TrangThaiBadge";
import { Link } from "react-router-dom";
import { formatHM } from "utils/timeUtils";
import "./quanly_lichtruc.css";

export default function QuanLyLichTruc() {
  const [lichTruc, setLichTruc] = useState([]);
  const [khoaList, setKhoaList] = useState([]);
  const [selectedKhoa, setSelectedKhoa] = useState("");
  const [selectedYear, setSelectedYear] = useState("");
  const [selectedWeek, setSelectedWeek] = useState(null);
  const [weekStartDate, setWeekStartDate] = useState(null);
  const [weekEndDate, setWeekEndDate] = useState(null);

  const [showPopup, setShowPopup] = useState(false);
  const [selectedDay, setSelectedDay] = useState(null);
  const [selectedDate, setSelectedDate] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Confirm popup
  const [confirmPopup, setConfirmPopup] = useState({
    show: false,
    title: "",
    message: "",
    onConfirm: null,
    showCancel: true,
  });

  const academicYear = useMemo(
    () => getFourYearsAroundCurrent().map((y) => `${y}-${y + 1}`),
    []
  );
  const currentWeek = getCurrentISOWeek();
  // const userId = tokenStorage.getItem("user_id");
  const userId = 1;


  // ------------------- Lấy danh sách khoa -------------------
  useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;

    const fetchKhoa = async () => {
      try {
        const res = await fetch(API.KHOA.GET_ALL, { signal });
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        const json = await res.json();
        if (json.data && Array.isArray(json.data)) {
          setKhoaList(json.data);
          setSelectedKhoa(json.data[0]?.id || "");
        }
      } catch (err) {
        if (err.name !== "AbortError") {
          setConfirmPopup({
            show: true,
            title: "Lỗi",
            message: "Không thể lấy danh sách khoa: " + err.message,
            onConfirm: () =>
              setConfirmPopup((prev) => ({ ...prev, show: false })),
          });
        }
      }
    };
    fetchKhoa();
    return () => controller.abort();
  }, []);

  // ------------------- Set mặc định năm & tuần -------------------
  useEffect(() => {
    if (academicYear.length > 0) {
      setSelectedYear(academicYear[1] || academicYear[0]);
      setSelectedWeek(currentWeek || 1);
    }
  }, [academicYear, currentWeek]);

  // ------------------- Tính startDate & endDate -------------------
  useEffect(() => {
    if (selectedYear && selectedWeek && !isNaN(selectedWeek)) {
      const year = Number(selectedYear.split("-")[0]);
      const { startDate, endDate } = getStartAndEndOfISOWeek(year, selectedWeek);
      setWeekStartDate(startDate);
      setWeekEndDate(endDate);
    } else {
      setWeekStartDate(null);
      setWeekEndDate(null);
    }
  }, [selectedYear, selectedWeek]);

  // ------------------- Lấy lịch trực -------------------
  const fetchLichTruc = useCallback(async () => {
    if (!weekStartDate || !weekEndDate || !selectedKhoa) return;

    const controller = new AbortController();
    const signal = controller.signal;

    const sDate = weekStartDate.split("/").reverse().join("-");
    const eDate = weekEndDate.split("/").reverse().join("-");

    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        start_date: sDate,
        end_date: eDate,
        trang_thai: "dang_truc",
        khoa_id: selectedKhoa,
      });
      const res = await fetch(API.LICHTRUC.FILTER(params), { signal });
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const json = await res.json();
      setLichTruc(Array.isArray(json.data) ? json.data : []);
    } catch (err) {
      if (err.name !== "AbortError") {
        setError("Không thể lấy lịch trực: " + err.message);
        setLichTruc([]);
      }
    } finally {
      setLoading(false);
    }

    return () => controller.abort();
  }, [weekStartDate, weekEndDate, selectedKhoa]);

  useEffect(() => {
    fetchLichTruc();
  }, [fetchLichTruc]);

  // ------------------- Lọc dữ liệu tuần -------------------
  const filteredLichTruc = useMemo(() => {
    if (!Array.isArray(lichTruc) || !weekStartDate || !weekEndDate) return [];
    return lichTruc.filter((item) => {
      const itemDate = new Date(item.ngay);
      return formatDate(itemDate) >= weekStartDate && formatDate(itemDate) <= weekEndDate;
    });
  }, [lichTruc, weekStartDate, weekEndDate]);

  // ------------------- Nhóm theo phòng -------------------
  const groupByRoom = useCallback(
    (data) =>
      data.reduce((acc, item) => {
        const roomName = item.ten_phong || `Phòng ${item.phong_id || "-"}`;
        acc[roomName] = acc[roomName] || [];
        acc[roomName].push(item);
        return acc;
      }, {}),
    []
  );

  const groupedByRoom = useMemo(() => groupByRoom(filteredLichTruc), [filteredLichTruc, groupByRoom]);

  // ------------------- Nhóm theo thứ -------------------
  const groupSchedulesByWeekday = useCallback((schedules) => {
    const grouped = { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] };
    schedules.forEach((item) => {
      const day = new Date(item.ngay).getDay();
      grouped[day].push(item);
    });
    return grouped;
  }, []);

  // ------------------- Mở popup đăng ký -------------------
  const openRegisterPopup = useCallback(
    (dayIndex) => {
      if (!selectedYear || !selectedWeek) return;
      const year = Number(selectedYear.split("-")[0]);
      const { startDate } = getStartAndEndOfISOWeek(year, selectedWeek);
      const [d, m, y] = startDate.split("/").map(Number);
      const start = new Date(y, m - 1, d);
      const date = new Date(start);
      date.setDate(start.getDate() + dayIndex);

      setSelectedDay(dayIndex);
      setSelectedDate(formatDate(date));
      setShowPopup(true);
    },
    [selectedYear, selectedWeek]
  );

  // ------------------- Disable nút +Thêm -------------------
  const isDisabled = useCallback(
    (dayIndex) => {
      if (!weekStartDate) return true;
      const [d, m, y] = weekStartDate.split("/").map(Number);
      const baseDate = new Date(y, m - 1, d);
      baseDate.setDate(baseDate.getDate() + dayIndex);

      const minDate = new Date();
      minDate.setHours(0, 0, 0, 0);
      minDate.setDate(minDate.getDate() + 3);

      return baseDate < minDate;
    },
    [weekStartDate]
  );

  // ------------------- RENDER -------------------
  return (
    <div className="container">
      <div className="header">QUẢN LÝ LỊCH TRỰC</div>

      <div className="info-bar">
        <strong>Giảng viên:</strong> TS. Nguyễn Văn A —{" "}
        <strong>Khoa:</strong> Công nghệ thông tin
      </div>

      <div className="filters">
        <label>Năm học:</label>
        <select value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)}>
          {academicYear.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>

        <label>Tuần:</label>
        <select value={selectedWeek || ""} onChange={(e) => setSelectedWeek(Number(e.target.value))}>
          {[...Array(52)].map((_, i) => (
            <option key={i + 1} value={i + 1}>
              {i + 1}
            </option>
          ))}
        </select>

        <label>Khoa:</label>
        <select value={selectedKhoa} onChange={(e) => setSelectedKhoa(e.target.value)}>
          {khoaList.map((khoa) => (
            <option key={khoa.id} value={khoa.id}>
              {khoa.ten_khoa || "-"}
            </option>
          ))}
        </select>
      </div>

      {loading && <div className="loading">Đang tải dữ liệu...</div>}
      {error && <div className="error">{error}</div>}

      {!loading && !error && weekStartDate && weekEndDate && (
        <>
          <div className="week-range">
            <strong>Tuần {selectedWeek}:</strong> {weekStartDate} - {weekEndDate}
          </div>

          <table>
            <thead>
              <tr>
                <th>Phòng</th>
                <th>Thứ 2</th>
                <th>Thứ 3</th>
                <th>Thứ 4</th>
                <th>Thứ 5</th>
                <th>Thứ 6</th>
                <th>Thứ 7</th>
                <th>CN</th>
              </tr>
            </thead>
            <tbody>
              {Object.keys(groupedByRoom).length > 0 ? (
                Object.entries(groupedByRoom).map(([roomName, schedules]) => {
                  const groupedSchedules = groupSchedulesByWeekday(schedules);
                  return (
                    <tr key={roomName}>
                      <td className="room-col">{roomName}</td>
                      {[1, 2, 3, 4, 5, 6, 0].map((day) => (
                        <td key={day}>
                          {groupedSchedules[day]?.map((item, idx) => (
                            <div key={item.id || idx} className="schedule">
                              <b>GV:</b> {item.first_name || "-"} {item.last_name || "-"}
                              <br />
                              <b>Giờ:</b> {formatHM(item.start_time) || "-"} - {formatHM(item.end_time) || "-"}
                              <br />
                              <b>Ngày:</b> {formatDate(item.ngay) || "-"}
                              <br />
                              <TrangThaiBadge status={item.trang_thai} />
                              <br />
                              <Link to={`/lichtruc/chi-tiet/${item.id}`}>Chi tiết</Link>
                            </div>
                          ))}
                        </td>
                      ))}
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="8" style={{ textAlign: "center", padding: "20px" }}>
                    Không có dữ liệu.
                  </td>
                </tr>
              )}

              <tr className="add-row">
                <td className="room-col">
                  <b>Thêm lịch trực</b>
                </td>
                {[...Array(7)].map((_, dayIndex) => (
                  <td key={dayIndex}>
                    <button
                      className="add-btn"
                      disabled={isDisabled(dayIndex)}
                      onClick={() => !isDisabled(dayIndex) && openRegisterPopup(dayIndex)}
                      style={{
                        opacity: isDisabled(dayIndex) ? 0.4 : 1,
                        cursor: isDisabled(dayIndex) ? "not-allowed" : "pointer",
                      }}
                    >
                      + Thêm
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>

          <Popup
            show={showPopup}
            onClose={() => setShowPopup(false)}
            day={selectedDay}
            date={selectedDate}
            khoa={selectedKhoa}
            fetchLichTruc={fetchLichTruc}
            userId={userId}
          />
        </>
      )}

      <ConfirmPopup
        show={confirmPopup.show}
        title={confirmPopup.title}
        message={confirmPopup.message}
        onClose={() => setConfirmPopup((prev) => ({ ...prev, show: false }))}
        onConfirm={confirmPopup.onConfirm}
        showCancel={confirmPopup.showCancel !== false}
      />
    </div>
  );
}
