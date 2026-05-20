import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { DANH_SACH_LICH_HEN_API } from "../../../utils/helper";
import "./DanhSachLichHen.css";

const DanhSachLichHen = () => {
  const [lichHenList, setLichHenList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchLichHen = async () => {
      try {
        const res = await axios.get(DANH_SACH_LICH_HEN_API.GET_ALL);

        // Lấy đúng mảng lich_toan_bo từ JSON
        setLichHenList(res.data?.lich_toan_bo || []);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setError("Không thể tải danh sách lịch hẹn");
        setLoading(false);
      }
    };

    fetchLichHen();
  }, []);

  if (loading) return <p className="loading">Đang tải lịch hẹn...</p>;
  if (error) return <p className="error">{error}</p>;

  return (
    <div className="danhsachlichhen-container">
      <h2>Danh sách Lịch Hẹn</h2>
      {lichHenList.length === 0 ? (
        <p>Chưa có lịch hẹn nào</p>
      ) : (
        <table className="danhsachlichhen-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Phòng</th>
              <th>Ngày</th>
              <th>Giờ</th>
              <th>Trạng thái</th>
              <th>Hình thức</th>
              <th>File đính kèm</th>
              <th>Lý do hủy</th>
              <th>Thông báo</th>
            </tr>
          </thead>
          <tbody>
            {lichHenList.map((lich) => (
              <tr key={lich.id}>
                <td>{lich.id}</td>
                <td>{lich.phong}</td>
                <td>{new Date(lich.ngay).toLocaleDateString()}</td>
                <td>{lich.gio}</td>
                <td>{lich.trang_thai}</td>
                <td>{lich.hinh_thuc}</td>
                <td>
                  {lich.file_dinhkem ? (
                    <a
                      href={lich.file_dinhkem}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Link
                    </a>
                  ) : (
                    "Không có"
                  )}
                </td>
                <td>{lich.ly_do_huy || "-"}</td>
                <td>
                  {lich.trang_thai === "cho_duyet" ? (
                    <Link to={`/user/ThongBaoThayDoiLich/${lich.id}`}>Xem</Link>
                  ) : (
                    "-"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default DanhSachLichHen;
