import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

import "./Sua_gopy.css";
import { API } from "../../../utils/helper";




export default function Sua_gopy() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [tieuDe, setTieuDe] = useState("");
  const [noiDung, setNoiDung] = useState("");
  const [loading, setLoading] = useState(true);

  // Lấy dữ liệu góp ý theo ID
  useEffect(() => {
    fetch(API.GOPY.GET_BY_ID(id))
      .then((res) => {
        if (!res.ok) throw new Error("Không tìm thấy góp ý");
        return res.json();
      })
      .then((data) => {
        const gopy = data.data;
        setTieuDe(gopy?.tieu_de || "");
        setNoiDung(gopy?.noi_dung || "");
        setLoading(false);
      })
      .catch((err) => {
        console.error("Lỗi khi tải góp ý:", err);
        alert("Không thể tải góp ý!");
        navigate("/gopy/xoagopy");
      });
  }, [id, navigate]);

  // Cập nhật góp ý
  const handleSubmit = (e) => {
    e.preventDefault();

    fetch(API.GOPY.UPDATE(id), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tieu_de: tieuDe, noi_dung: noiDung }),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Cập nhật thất bại");
        return res.json();
      })
      .then(() => {
        alert("Cập nhật góp ý thành công!");
        navigate("/user/gopy/danhsachgopy");
      })
      .catch((err) => {
        console.error("Lỗi khi cập nhật góp ý:", err);
        alert("Cập nhật thất bại!");
      });
  };

  if (loading) return <p>Đang tải dữ liệu...</p>;

  return (
    <>
 
      <div className="gopy-form-container">
        <h3>Chỉnh sửa góp ý</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Tiêu đề góp ý</label>
            <input
              type="text"
              value={tieuDe}
              onChange={(e) => setTieuDe(e.target.value)}
              placeholder="Nhập tiêu đề góp ý"
              required
            />
          </div>

          <div className="form-group">
            <label>Nội dung góp ý</label>
            <textarea
              value={noiDung}
              onChange={(e) => setNoiDung(e.target.value)}
              placeholder="Nhập nội dung góp ý"
              required
            />
          </div>

          <button type="submit" className="btn-save">
            Lưu thay đổi
          </button>
        </form>
      </div>
    
    </>
  );
}
