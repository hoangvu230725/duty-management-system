import React, { useEffect, useState } from "react";
import axios from "axios";
import "./thongbao.css";
import Header from '../../components/Header/header';
import Footer from '../../components/Footer/footer';

function ThongBao() {
  const [thongBao, setThongBao] = useState([]);
  const [page, setPage] = useState(1);          // trang hiện tại
  const [lastPage, setLastPage] = useState(1);  // tổng số trang
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) return;

    axios
      .get(`http://localhost:8000/api/thongbao/me?page=${page}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setThongBao(res.data.data);         // data là mảng thông báo
        setLastPage(res.data.last_page);    // tổng số trang
      })
      .catch((err) => console.log(err));
  }, [token, page]);

  const renderIconClass = (loai) => {
    switch (loai) {
      case "xac_nhan": return { icon: "✅", className: "success" };
      case "huy": return { icon: "❌", className: "error" };
      case "thaydoi": return { icon: "🔄", className: "warning" };
      case "nhacnho": return { icon: "⏳", className: "warning" };
      default: return { icon: "📌", className: "" };
    }
  };

  return (
    <div>
      <Header />
      <div className="container">
      <h2>📬 Thông báo từ giảng viên</h2>

      {thongBao.length === 0 ? (
        <p>Chưa có thông báo</p>
      ) : (
        thongBao.map((tb) => {
          const { icon, className } = renderIconClass(tb.loai);
          return (
            <div key={tb.id} className={`notification ${className}`}>
              <div className="icon">{icon}</div>
              <div className="content">
                <div className="title">{tb.tieu_de}</div>
                <div className="message">{tb.noi_dung || "Không có nội dung"}</div>
                <div className="time">
                  {tb.created_at ? new Date(tb.created_at).toLocaleString() : ""}
                </div>
              </div>
            </div>
          );
        })
      )}

      {/* PAGINATION */}
      <div className="pagination">
        <button
          onClick={() => page > 1 && setPage(page - 1)}
          disabled={page === 1}
        >
          ◀ Trước
        </button>

        {Array.from({ length: lastPage }, (_, i) => i + 1).map((p) => (
          <button
            key={p}
            className={page === p ? "active" : ""}
            onClick={() => setPage(p)}
          >
            {p}
          </button>
        ))}

        <button
          onClick={() => page < lastPage && setPage(page + 1)}
          disabled={page === lastPage}
        >
          Sau ▶
        </button>
      </div>
    </div>
    <Footer />
    </div>
  );
}

export default ThongBao;
