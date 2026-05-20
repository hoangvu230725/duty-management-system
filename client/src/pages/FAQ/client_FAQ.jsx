// src/pages/client_FAQ.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { FAQ_API } from "../../utils/helper";
import "./client_FAQ.css";
import Header from '../../components/Header/header';
import Footer from '../../components/Footer/footer';

const ClientFAQ = () => {
  const [faqs, setFaqs] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // pagination state
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1); // tổng số trang
  const perPage = 5; // số FAQ mỗi trang

  // Fetch FAQ có phân trang
  const fetchFaqs = async (page = 1) => {
    setLoading(true);
    try {
      const response = await axios.get(`${FAQ_API.GET_ALL}?page=${page}`);
      const data = response.data.data ?? response.data;
      setFaqs(data);
      setLastPage(response.data.last_page ?? 1); // nếu API paginate
    } catch (error) {
      console.error("❌ Lỗi khi tải FAQ:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFaqs(page);
  }, [page]);

  const toggleFAQ = (id) => {
    setActiveId(activeId === id ? null : id);
  };

  // Lọc search theo câu hỏi + trả lời
  const filteredFaqs = faqs.filter((faq) => {
    const q = (faq.cau_hoi || "").toLowerCase();
    const a = (faq.cau_tra_loi || "").toLowerCase();
    return q.includes(searchTerm.toLowerCase()) || a.includes(searchTerm.toLowerCase());
  });

  if (loading) {
    return (
      <div className="faq-page">
        <h1>Câu hỏi thường gặp (FAQ)</h1>
        <p>Đang tải dữ liệu...</p>
      </div>
    );
  }

  return (
    <div>
      <Header />
      <div className="faq-page">
        <h1>Câu hỏi thường gặp (FAQ)</h1>

        {/* Search */}
        <input
          type="text"
          placeholder="🔍 Tìm kiếm câu hỏi..."
          className="faq-search-input"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        {/* FAQ list */}
        <div className="faq-container">
          {filteredFaqs.length > 0 ? (
            filteredFaqs.map((faq) => (
              <div
                key={faq.id}
                className={`faq-item ${activeId === faq.id ? "active" : ""}`}
                onClick={() => toggleFAQ(faq.id)}
              >
                <div className="faq-question">
                  <span>{faq.cau_hoi}</span>
                  <span className="icon">{activeId === faq.id ? "−" : "+"}</span>
                </div>
                <div className="faq-answer">{faq.cau_tra_loi}</div>
              </div>
            ))
          ) : (
            <p>❗ Không tìm thấy câu hỏi phù hợp.</p>
          )}
        </div>

        {/* Pagination */}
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
};

export default ClientFAQ;
