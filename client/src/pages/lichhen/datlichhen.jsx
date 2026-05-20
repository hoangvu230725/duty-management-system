import React, { useState, useEffect } from "react";
import axios from "axios";
import { useLocation } from "react-router-dom"; // Hook để lấy dữ liệu từ location
import "./datlichhen.css";
import Header from '../../components/Header/header';
import Footer from '../../components/Footer/footer';

export default function AddLichHen() {
  const [form, setForm] = useState({
    hinh_thuc: "",
    ly_do_huy: "",
    phong: "",
    gio: "",
    ngay: "",
    file_dinhkem: null,
  });

  const location = useLocation(); // Lấy thông tin state từ location
  const schedule = location.state?.schedule; // Lấy dữ liệu lịch trực

  // Nếu có dữ liệu lịch trực, điền vào form
  useEffect(() => {
    if (schedule) {
      setForm((prev) => ({
        ...prev,
        phong: schedule.room || "",
        gio: schedule.time || "",
        ngay: schedule.date || "",
      }));
    }
  }, [schedule]);


  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setForm({
      ...form,
      [name]: files ? files[0] : value,
    });
  };

  const submit = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    Object.keys(form).forEach((key) => {
      if (form[key] !== null && form[key] !== "") {
        formData.append(key, form[key]);
      }
    });

    try {
      await axios.post("http://localhost:8000/api/lichhen", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      alert("Thêm lịch hẹn thành công!");
    } catch (error) {
      console.error(error);

      if (error.response && error.response.data && error.response.data.message) {
        alert(error.response.data.message);
      } else {
        alert("Có lỗi xảy ra!");
      }
    }
  };

  return (
    <div>
      <Header />
      <div className="lh-container">
        <h2 className="lh-title">📅 Thêm Lịch Hẹn</h2>

        <form className="lh-form" onSubmit={submit}>
          {/* Hình thức */}
          <label>Hình thức</label>
          <select name="hinh_thuc" onChange={handleChange} required>
            <option value="">-- Chọn hình thức --</option>
            <option value="truc_tiep">Trực tiếp</option>
            <option value="online">Online</option>
          </select>

          {/* Lý do hủy */}
          <label>Lý do hủy (có thể bỏ trống)</label>
          <input
            type="text"
            name="ly_do_huy"
            placeholder="Lý do hủy"
            onChange={handleChange}
          />

          <label>Phòng</label>
          <select name="phong" value={form.phong} disabled>
            <option value={form.phong}>{form.phong || "--"}</option>
          </select>


          <label>Giờ</label>
          <select name="gio" value={form.gio} disabled>
            <option value={form.gio}>{form.gio || "--"}</option>
          </select>


          <label>Ngày</label>
          <select name="ngay" value={form.ngay} disabled>
            <option value={form.ngay}>{form.ngay || "--"}</option>
          </select>


          {/* File đính kèm */}
          <label>File đính kèm (tùy chọn)</label>
          <input type="file" name="file_dinhkem" onChange={handleChange} />

          <button className="lh-btn" type="submit">
            Thêm Lịch Hẹn
          </button>
        </form>
      </div>

      <Footer />
    </div>
  );
}
