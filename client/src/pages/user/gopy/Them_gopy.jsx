import React, { useState } from "react";
import "./Them_gopy.css";
import { API } from "../../../utils/helper"; // ✅ đúng đường dẫn


export default function ThemGopy() {
  const [formData, setFormData] = useState({
    tieuDe: "",
    noiDung: "",
  });

  console.log();
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

console.log(API.GOPY.CREATE);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess(false);
    setLoading(true);

    try {
      const token = localStorage.getItem("token");
      const user_id = localStorage.getItem("user_id");

      console.log(token);
    // Kiểm tra token trước khi gửi
    if (!token) {
      setError("Bạn chưa đăng nhập. Vui lòng đăng nhập để gửi góp ý.");
      setLoading(false);
      return;
    }

  

      const response = await fetch(API.GOPY.CREATE, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          user_id: user_id,
          tieu_de: formData.tieuDe,
          noi_dung: formData.noiDung,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(true);
        setFormData({ tieuDe: "", noiDung: "" });
      } else {
        setError(data.message || "Gửi góp ý thất bại, vui lòng thử lại.");
      }
    } catch (err) {
      console.log("Lỗi khi gửi góp ý:", err);
      setError("Không thể kết nối đến server.");
    } finally {
      setLoading(false);
    }
  };

// const handleSubmit = async () => {
//   setLoading(true);
//   setError("");
//   setSuccess(false);

//   try {
//     const token = localStorage.getItem("token");

//     // Kiểm tra token trước khi gửi
//     if (!token) {
//       setError("Bạn chưa đăng nhập. Vui lòng đăng nhập để gửi góp ý.");
//       setLoading(false);
//       return;
//     }

//     const headers = {
//       "Content-Type": "application/json",
//       Accept: "application/json",
//       Authorization: `Bearer ${token}`, // gửi token
//     };

//     const response = await fetch(API.GOPY.CREATE, {
//       method: "POST",
//       headers,
//       body: JSON.stringify({
//         tieu_de: formData.tieuDe,
//         noi_dung: formData.noiDung,
//       }),
//     });

//     const data = await response.json();

//     if (response.ok) {
//       setSuccess(true);
//       setFormData({ tieuDe: "", noiDung: "" });
//     } else {
//       // Nếu backend trả 401, thông báo đăng nhập lại
//       if (response.status === 401) {
//         setError("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
//       } else {
//         setError(data.message || "Gửi góp ý thất bại, vui lòng thử lại.");
//       }
//     }
//   } catch (err) {
//     console.log("Lỗi khi gửi góp ý:", err);
//     setError("Không thể kết nối đến server.");
//   } finally {
//     setLoading(false);
//   }
// };

  return (
    <div className="flex flex-col min-h-screen">
      
      <main className="flex-grow">
        <div className="gopy-container">
          <h2>💬 Góp Ý Cho Nhà Trường</h2>

          {success && <p className="success-msg">✅ Cảm ơn bạn đã gửi góp ý!</p>}
          {error && <p className="error-msg">{error}</p>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Tiêu đề góp ý:</label>
              <input
                type="text"
                name="tieuDe"
                value={formData.tieuDe}
                onChange={handleChange}
                placeholder="Nhập tiêu đề..."
                required
              />
            </div>

            <div className="form-group">
              <label>Nội dung góp ý:</label>
              <textarea
                name="noiDung"
                rows="5"
                value={formData.noiDung}
                onChange={handleChange}
                placeholder="Nhập nội dung góp ý chi tiết..."
                required
              ></textarea>
            </div>

            <button type="submit" disabled={loading}>
              {loading ? "Đang gửi..." : "Gửi góp ý"}
            </button>
          </form>
        </div>
      </main>
      
    </div>
  );
}
