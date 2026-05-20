import React, { useState } from "react";
import "./ThemDanhSachPhongHoc.css";

export default function ThemDanhSachPhongHoc() {
  const [form, setForm] = useState({
    maPhong: "",
    tenPhong: "",
    khuVuc: "",
    loaiPhong: "",
    sucChua: "",
    ghiChu: "",
  });

  const handleChange = (e) => {
    const { id, value } = e.target;
    setForm({ ...form, [id]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    alert(
      `✅ Đã lưu phòng học:\n\nMã phòng: ${form.maPhong}\nTên phòng: ${form.tenPhong}\nKhu vực: ${form.khuVuc}\nLoại phòng: ${form.loaiPhong}\nSức chứa: ${form.sucChua}\nGhi chú: ${
        form.ghiChu || "Không có"
      }`
    );

    // Reset form
    setForm({
      maPhong: "",
      tenPhong: "",
      khuVuc: "",
      loaiPhong: "",
      sucChua: "",
      ghiChu: "",
    });
  };

  return (
    <div className="form-container">
      <h1>🏫 Thêm Phòng Học</h1>
      <p>Nhập thông tin để thêm phòng học mới</p>

      <form onSubmit={handleSubmit}>
        <label htmlFor="maPhong">Mã phòng</label>
        <input
          id="maPhong"
          type="text"
          placeholder="VD: PH101"
          value={form.maPhong}
          onChange={handleChange}
          required
        />

        <label htmlFor="tenPhong">Tên phòng</label>
        <input
          id="tenPhong"
          type="text"
          placeholder="VD: Phòng học A1"
          value={form.tenPhong}
          onChange={handleChange}
          required
        />

        <label htmlFor="khuVuc">Khu vực</label>
        <select
          id="khuVuc"
          value={form.khuVuc}
          onChange={handleChange}
          required
        >
          <option value="">-- Chọn khu vực --</option>
          <option value="A">Khu A</option>
          <option value="B">Khu B</option>
          <option value="C">Khu C</option>
        </select>

        <label htmlFor="loaiPhong">Loại phòng</label>
        <select
          id="loaiPhong"
          value={form.loaiPhong}
          onChange={handleChange}
          required
        >
          <option value="">-- Chọn loại phòng --</option>
          <option value="Phòng học">Phòng học</option>
          <option value="Hội trường">Hội trường</option>
        </select>

        <label htmlFor="sucChua">Sức chứa</label>
        <input
          id="sucChua"
          type="number"
          placeholder="VD: 60"
          min="1"
          value={form.sucChua}
          onChange={handleChange}
          required
        />

        <label htmlFor="ghiChu">Ghi chú</label>
        <textarea
          id="ghiChu"
          rows="3"
          placeholder="Thêm ghi chú nếu cần..."
          value={form.ghiChu}
          onChange={handleChange}
        ></textarea>

        <button type="submit" className="btn">
          💾 Thêm Phòng Học
        </button>
      </form>
    </div>
  );
}
