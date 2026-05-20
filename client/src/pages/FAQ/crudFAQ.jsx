import React, { useState, useEffect } from "react";
import axios from "axios";
import "./crudFAQ.css";
import { FAQ_API } from "../../utils/helper";

const AdminFAQ = () => {
  const [faqs, setFaqs] = useState([]);
  const [formData, setFormData] = useState({ question: "", answer: "" });
  const [modalDelete, setModalDelete] = useState(false);
  const [modalEdit, setModalEdit] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [editData, setEditData] = useState({ question: "", answer: "" });
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);

  // ⭐ Pagination states
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);

  // sanitize text
  const cleanText = (text) => {
    if (!text) return "";
    let result = text.replace(/\u3000/g, " ").trim();
    return result;
  };

  // Load FAQ with pagination
  useEffect(() => {
    fetchFaqs(page);
  }, [page]);

 const fetchFaqs = async (pageNum = 1) => {
  try {
    const res = await axios.get(`${FAQ_API.GET_ALL}?page=${pageNum}`);

    console.log("API data:", res.data); // 👉 kiểm tra JSON

    setFaqs(res.data.data);        // danh sách FAQ trong trang hiện tại
    setLastPage(res.data.last_page); // tổng số trang
  } catch (error) {
    console.error("Lỗi khi lấy dữ liệu FAQ:", error);
  }
};


  // ADD
  const handleAdd = async (e) => {
    e.preventDefault();

    const q = cleanText(formData.question);
    const a = cleanText(formData.answer);

    if (!q || !a) {
      alert("Không được nhập toàn khoảng trắng hoặc dữ liệu rỗng!");
      return;
    }

    if (loading) return;
    setLoading(true);

    try {
      await axios.post(FAQ_API.CREATE, {
        cau_hoi: q,
        cau_tra_loi: a,
      });

      fetchFaqs(page);
      setFormData({ question: "", answer: "" });
    } catch (error) {
      alert("Lỗi khi thêm FAQ!");
    }

    setLoading(false);
  };

  // DELETE
  const confirmDelete = async () => {
    if (loading) return;
    setLoading(true);

    try {
      await axios.delete(FAQ_API.DELETE(selectedId));
      fetchFaqs(page);
    } catch (error) {
      alert("Lỗi khi xóa FAQ!");
    }

    setLoading(false);
    setModalDelete(false);
  };

  // EDIT
  const confirmEdit = async () => {
    const q = cleanText(editData.question);
    const a = cleanText(editData.answer);

    if (!q || !a) {
      alert("Không được để trống!");
      return;
    }

    if (loading) return;
    setLoading(true);

    try {
      await axios.put(FAQ_API.UPDATE(selectedId), {
        cau_hoi: q,
        cau_tra_loi: a,
      });

      fetchFaqs(page);
    } catch (error) {
      alert("Lỗi khi cập nhật FAQ!");
    }

    setLoading(false);
    setModalEdit(false);
  };

  // SEARCH (không dùng API filter – filter FE)
  const filteredFaqs = faqs.filter((faq) =>
    (faq.cau_hoi || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    (faq.cau_tra_loi || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="faq-admin-container">
      <div className="header">
        <h1>Quản lý Câu hỏi thường gặp (FAQ)</h1>
      </div>

      <div className="content">
        <h2>Danh sách câu hỏi</h2>

        <div className="search-box">
          <input
            type="text"
            placeholder="🔍 Nhập từ khóa..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPage(1); // reset về trang đầu khi tìm kiếm
            }}
          />
        </div>

        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Câu hỏi</th>
              <th>Trả lời</th>
              <th>Hành động</th>
            </tr>
          </thead>

          <tbody>
            {filteredFaqs.length > 0 ? (
              filteredFaqs.map((faq) => (
                <tr key={faq.id}>
                  <td>{faq.id}</td>
                  <td>{faq.cau_hoi}</td>
                  <td>{faq.cau_tra_loi}</td>
                  <td>
                    <button
                      className="btn btn-edit"
                      onClick={() => {
                        setSelectedId(faq.id);
                        setEditData({ question: faq.cau_hoi, answer: faq.cau_tra_loi });
                        setModalEdit(true);
                      }}
                    >
                      Sửa
                    </button>

                    <button
                      className="btn btn-delete"
                      onClick={() => {
                        setSelectedId(faq.id);
                        setModalDelete(true);
                      }}
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" style={{ textAlign: "center" }}>
                  Không có dữ liệu.
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* ⭐ PAGINATION */}
        <div className="pagination">
          <button
            onClick={() => page > 1 && setPage(page - 1)}
            className="page-btn"
            disabled={page === 1}
          >
            ◀ Trước
          </button>

          {Array.from({ length: lastPage }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              className={`page-number ${page === p ? "active" : ""}`}
              onClick={() => setPage(p)}
            >
              {p}
            </button>
          ))}

          <button
            onClick={() => page < lastPage && setPage(page + 1)}
            className="page-btn"
            disabled={page === lastPage}
          >
            Sau ▶
          </button>
        </div>

        {/* FORM ADD */}
        <div className="form-section">
          <h2>Thêm câu hỏi mới</h2>

          <form onSubmit={handleAdd}>
            <label>Câu hỏi:</label>
            <input
              type="text"
              value={formData.question}
              onChange={(e) => setFormData({ ...formData, question: e.target.value })}
            />

            <label>Câu trả lời:</label>
            <textarea
              rows="4"
              value={formData.answer}
              onChange={(e) => setFormData({ ...formData, answer: e.target.value })}
            ></textarea>

            <button type="submit" className="btn-submit" disabled={loading}>
              {loading ? "Đang xử lý..." : "Thêm mới"}
            </button>
            <a href="/admin">Quay lại</a>
          </form>
        </div>
      </div>

      {/* MODALS */}
      {modalDelete && (
        <div className="modal">
          <div className="modal-content">
            <h3>Bạn có chắc muốn xóa?</h3>
            <p>ID: {selectedId}</p>
            <div className="modal-buttons">
              <button onClick={() => setModalDelete(false)}>Hủy</button>
              <button onClick={confirmDelete} disabled={loading}>
                Xóa
              </button>
            </div>
          </div>
        </div>
      )}

      {modalEdit && (
        <div className="modal">
          <div className="modal-content">
            <h3>Sửa câu hỏi #{selectedId}</h3>

            <label>Câu hỏi:</label>
            <input
              type="text"
              value={editData.question}
              onChange={(e) => setEditData({ ...editData, question: e.target.value })}
            />

            <label>Câu trả lời:</label>
            <textarea
              rows="4"
              value={editData.answer}
              onChange={(e) => setEditData({ ...editData, answer: e.target.value })}
            ></textarea>

            <div className="modal-buttons">
              <button onClick={() => setModalEdit(false)}>Hủy</button>
              <button onClick={confirmEdit} disabled={loading}>
                Lưu
              </button>
            </div>
          </div>
        </div>
      )}

      <footer>© 2025 - FAQ Admin Panel</footer>
    </div>
  );
};

export default AdminFAQ;
