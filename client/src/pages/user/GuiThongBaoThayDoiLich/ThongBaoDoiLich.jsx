import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { NOTI_LICH_HEN_API } from "../../../utils/helper";

export default function ThongBaoDoiLich() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [lichHen, setLichHen] = useState(null);
  const [tenSV, setTenSV] = useState("");
  const [tenGV, setTenGV] = useState("");
  const [trangThai, setTrangThai] = useState("");
  const [lyDoHuy, setLyDoHuy] = useState("");
  const [ghiChu, setGhiChu] = useState("");
  const [phong, setPhong] = useState("");
  const [gio, setGio] = useState("");
  const [ngay, setNgay] = useState("");

  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const url = NOTI_LICH_HEN_API.GET(id);
        const res = await fetch(url, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
            "Content-Type": "application/json",
          },
        });
        const json = await res.json();
        const data = json.data;

        setLichHen(data);

        // Lấy đúng tên sinh viên và giảng viên
        setTenSV(data.sinh_vien?.user_name || "Chưa có tên");
        setTenGV(data.lich_truc_giang_vien?.giang_vien2?.user_name || "Chưa có tên");

        setTrangThai(data?.trang_thai || "");
        setLyDoHuy(data?.ly_do_huy || "");
        setGhiChu(data?.ghi_chu || "");
        setPhong(data?.phong || "");
        setGio(data?.gio || "");
        setNgay(data?.ngay ? data.ngay.split("T")[0] : "");
      } catch (error) {
        console.log("Lỗi GET:", error);
      }
    };

    if (id) fetchData();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (ngay < today) {
      alert("Bạn chỉ được chọn ngày trong tương lai!");
      return;
    }

    const payload = {
      trang_thai: trangThai,
      ly_do_huy: lyDoHuy,
      ghi_chu: ghiChu,
      phong: phong,
      gio: gio,
      ngay: ngay,
      lichtruc_id: lichHen?.lichtruc_id,
      sinhvien_id: lichHen?.sinhvien_id,
    };

    try {
      const url = NOTI_LICH_HEN_API.SEND(id);
      const res = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      console.log("RESP:", json);

      alert("Cập nhật thành công!");
      navigate("/user/DanhSachLichHen");
    } catch (error) {
      console.log("Lỗi POST:", error);
      alert("Có lỗi xảy ra!");
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h3>Chỉnh sửa lịch hẹn #{id}</h3>

      <div>
        <label>Sinh viên:</label>
        <input value={tenSV} readOnly style={{ background: "#eee" }} />
      </div>

      <div>
        <label>Giảng viên:</label>
        <input value={tenGV} readOnly style={{ background: "#eee" }} />
      </div>

      <div>
        <label>Trạng thái:</label>
        <select value={trangThai} onChange={(e) => setTrangThai(e.target.value)}>
          <option value="cho_duyet">Chờ duyệt</option>
          <option value="da_duyet">Đã duyệt</option>
          <option value="huy">Hủy</option>
        </select>
      </div>

      {trangThai === "huy" && (
        <div>
          <label>Lý do hủy:</label>
          <input value={lyDoHuy} onChange={(e) => setLyDoHuy(e.target.value)} />
        </div>
      )}

      <div>
        <label>Phòng:</label>
        <input value={phong} onChange={(e) => setPhong(e.target.value)} />
      </div>

      <div>
        <label>Giờ:</label>
        <input type="time" value={gio} onChange={(e) => setGio(e.target.value)} />
      </div>

      <div>
        <label>Ngày:</label>
        <input
          type="date"
          value={ngay}
          min={today}
          onChange={(e) => setNgay(e.target.value)}
        />
      </div>

      <button type="submit">Gửi</button>
    </form>
  );
}
