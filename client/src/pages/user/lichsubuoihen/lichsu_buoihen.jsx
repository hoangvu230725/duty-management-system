import React, { useEffect, useState } from "react";
import "./lichsu_buoihen.css";
import { LICH_SU_BUOI_HEN_API } from "../../../utils/helper";

export default function LichSuBuoiHen() {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = {
        from: fromDate,
        to: toDate,
      };

      const url = LICH_SU_BUOI_HEN_API.GET_HISTORY(params);
      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
          "Content-Type": "application/json",
        },
      });

      if (!res.ok) {
        const text = await res.text();
        setError(`Server error ${res.status}: ${text}`);
        setRecords([]);
        return;
      }

      const data = await res.json();
      setRecords(data?.data || []);
    } catch (err) {
      console.error(err);
      setError(err?.message || "Lỗi mạng");
      setRecords([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleFilter = () => {
    fetchHistory();
  };

  return (
    <div className="history-container">
      <h2 className="title">Lịch sử buổi hẹn</h2>

      <div className="filter-box">
        <div className="filter-item">
          <label>Từ ngày:</label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
          />
        </div>
        <div className="filter-item">
          <label>Đến ngày:</label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
          />
        </div>
        <button className="filter-btn" onClick={handleFilter} disabled={loading}>
          Lọc
        </button>
      </div>

      <table className="history-table">
        <thead>
          <tr>
            <th>Ngày hẹn</th>
            <th>Giảng viên</th>
            <th>Phòng</th>
            <th>Trạng thái</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan="4" style={{ textAlign: "center" }}>
                Đang tải dữ liệu...
              </td>
            </tr>
          ) : records.length > 0 ? (
            records.map((item, index) => (
              <tr key={index}>
                <td>{item.date}</td>
                <td>{item.teacher || "-"}</td>
                <td>{item.room || "-"}</td>
                <td className={`status ${item.status}`}>{item.status}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="4" style={{ textAlign: "center" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "center" }}>
                  <div>Không có dữ liệu</div>
                  {error && <div style={{ color: "red" }}>{error}</div>}
                  <div>
                    <button className="filter-btn" onClick={fetchHistory} disabled={loading}>
                      Tải dữ liệu
                    </button>
                  </div>
                </div>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
