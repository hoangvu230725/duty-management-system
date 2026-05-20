import React, { useEffect, useState } from "react";
import { FaPen, FaTrashAlt } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import "./Xoa_gopy.css";

import { API } from "../../../utils/helper";




export default function DanhSachGopy() {
  const [gopYList, setGopYList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // 🔹 Lấy danh sách góp ý
 useEffect(() => {
  const user_id = localStorage.getItem("user_id");
  if (!user_id) return;

  fetch(`http://localhost:8000/api/gopy/${user_id}`)
    .then((res) => {
      if (!res.ok) throw new Error("Không thể tải danh sách góp ý");
      return res.json();
    })
    .then((data) => {
      setGopYList(data.data || []);
      setLoading(false);
    })
    .catch((err) => {
      console.error("Lỗi khi tải góp ý:", err);
      setError("Không thể tải danh sách góp ý.");
      setLoading(false);
    });
}, []);


  // 🔹 Xóa góp ý
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm("Bạn có chắc muốn xóa góp ý này không?");
    if (!confirmDelete) return;

    try {
      const response = await fetch(API.GOPY.DELETE(id), { method: "DELETE" });

      if (response.ok) {
        alert("Đã xóa góp ý thành công!");
        setGopYList((prev) => prev.filter((item) => item.id !== id));
      } else {
        const errorData = await response.json();
        alert(errorData.message || "Xóa góp ý thất bại!");
      }
    } catch (error) {
      console.error("Lỗi khi xóa góp ý:", error);
      alert("Đã xảy ra lỗi khi xóa góp ý!");
    }
  };

  // 🔹 Chuyển đến trang sửa
  const handleEdit = (id) => {
    navigate(`/user/gopy/suagopy/${id}`);
  };

  if (loading) return <p>Đang tải dữ liệu...</p>;
  if (error) return <p className="error">{error}</p>;

  return (
    <>
      
      <main>
        <div className="gopy-list-container">
          <h3>📋 Danh sách góp ý</h3>
          {gopYList.length === 0 ? (
            <p>Chưa có góp ý nào.</p>
          ) : (
            gopYList.map((item) => (
              <div key={item.id} className="gopy-item">
                <div className="gopy-content">
                  <p>
                    <strong>Tiêu đề:</strong> {item.tieu_de || "Không có tiêu đề"}
                  </p>
                  <p>
                    <strong>Nội dung:</strong> {item.noi_dung}
                  </p>
                  <small>
                    Ngày tạo:{" "}
                    {item.created_at
                      ? new Date(item.created_at).toLocaleString("vi-VN")
                      : "-"}
                  </small>
                </div>
                <div className="gopy-actions">
                  <button
                    className="btn-edit"
                    onClick={() => handleEdit(item.id)}
                  >
                    <FaPen /> Sửa
                  </button>
                  <button
                    className="btn-delete"
                    onClick={() => handleDelete(item.id)}
                  >
                    <FaTrashAlt /> Xóa
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    
    </>
  );
}
