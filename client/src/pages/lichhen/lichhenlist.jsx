import React, { useEffect, useState } from "react";
import axios from "axios";
import "./lichhenlist.css";
import Header from '../../components/Header/header';
import Footer from '../../components/Footer/footer';

function UserAppointments() {
    const [data, setData] = useState(null);
    const [selected, setSelected] = useState(null);
    const [editModal, setEditModal] = useState(false);

    const [formData, setFormData] = useState({
        hinh_thuc: "",
        ly_do_huy: "",
        phong: "",
        gio: "",
        ngay: "",
    });

    const fetchData = () => {
        axios.get("http://localhost:8000/api/lichhen", {
            headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
        })
        .then(res => setData(res.data))
        .catch(err => console.log(err));
    };

    useEffect(() => { fetchData(); }, []);

    if (!data) return <p className="loading">Đang tải lịch hẹn...</p>;

    const renderStatus = (status) => {
        switch (status) {
            case "da_duyet": return <span className="status success">✔ Đã duyệt</span>;
            case "cho_duyet": return <span className="status pending">⏳ Chờ duyệt</span>;
            case "huy": return <span className="status danger">✖ Đã hủy</span>;
            default: return <span className="status gray">Không xác định</span>;
        }
    };

    const showDetail = (item) => setSelected(item);
    const closeModal = () => { setSelected(null); setEditModal(false); };

    const openEditModal = (item) => {
        setSelected(item);
        setFormData({
            hinh_thuc: item.hinh_thuc || "",
            ly_do_huy: item.ly_do_huy || "",
            phong: item.phong || "",
            gio: item.gio ? item.gio.slice(0,5) : "",
            ngay: item.ngay ? item.ngay.slice(0,10) : "",
        });
        setEditModal(true);
    };

    const handleChange = (e) => setFormData({...formData, [e.target.name]: e.target.value });

    const handleSave = async () => {
        try {
            await axios.put(
                `http://localhost:8000/api/lichhen/${selected.id}/doi`,
                formData,
                { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
            );
            alert("Đổi lịch hẹn thành công!");
            setEditModal(false);
            fetchData();
        } catch (err) {
            console.error(err.response?.data || err);
            alert("Đổi lịch hẹn thất bại!");
        }
    };

    const formatDate = (dateStr) =>
        dateStr ? new Date(dateStr).toLocaleDateString() : "Không có";

    return (
        <div>
            <Header />
            <div className="appointments-wrapper">

                {/* ================================
                    LỊCH HẸN CÁ NHÂN
                ================================= */}
                <h2 className="section-title">📌 Danh sách lịch hẹn </h2>

                <div className="card-list">
                    {data.lich_ca_nhan.length === 0 ? (
                        <p className="empty">Không có lịch hẹn nào</p>
                    ) : (
                        data.lich_ca_nhan.map(item => (
                            <div key={item.id} className="card">
                                <h3>Mã lịch: {item.id}</h3>
                                <p><b>Hình thức:</b> {item.hinh_thuc}</p>
                                <p><b>Trạng thái:</b> {renderStatus(item.trang_thai)}</p>

                                <button className="detail-btn" onClick={() => showDetail(item)}>
                                    Xem chi tiết
                                </button>

                                <button className="edit-btn" onClick={() => openEditModal(item)}>
                                    Đổi lịch
                                </button>
                            </div>
                        ))
                    )}
                </div>

                {/* ================================
                    MODAL CHI TIẾT
                ================================= */}
                {selected && !editModal && (
                    <div className="modal-overlay" onClick={closeModal}>
                        <div className="modal-content" onClick={(e)=>e.stopPropagation()}>
                            <h2>📄 Chi tiết lịch hẹn</h2>
                            <p><b>Mã lịch:</b> {selected.id}</p>
                            <p><b>Hình thức:</b> {selected.hinh_thuc}</p>
                            <p><b>Trạng thái:</b> {renderStatus(selected.trang_thai)}</p>
                            <p><b>Ngày hẹn:</b> {formatDate(selected.ngay)}</p>
                            <p><b>Phòng:</b> {selected.phong || "Không có"}</p>
                            <p><b>Giờ:</b> {selected.gio || "Không có"}</p>
                            <p><b>Ghi chú:</b> {selected.ly_do_huy || "Không có"}</p>
                            <button className="close-btn" onClick={closeModal}>Đóng</button>
                        </div>
                    </div>
                )}

               {/* ================================
    MODAL ĐỔI LỊCH
================================ */}
{editModal && (
    <div className="modal-overlay" onClick={closeModal}>
        <div className="modal-content" onClick={(e)=>e.stopPropagation()}>
            <h2>✏️ Đổi lịch hẹn</h2>

            <label>Hình thức:</label>
            <select name="hinh_thuc" value={formData.hinh_thuc} onChange={handleChange}>
                <option value="truc_tiep">Trực tiếp</option>
                <option value="online">Online</option>
            </select>

            <label>Ghi chú:</label>
            <textarea name="ly_do_huy" value={formData.ly_do_huy} onChange={handleChange} />

            {/* Phòng không cho chỉnh sửa */}
            <label>Phòng:</label>
            <input 
                type="text" 
                name="phong" 
                value={formData.phong} 
                disabled 
            />

            {/* Giờ không cho chỉnh sửa */}
            <label>Giờ:</label>
            <input 
                type="time" 
                name="gio" 
                value={formData.gio} 
                disabled 
            />

            {/* Ngày không cho chỉnh sửa */}
            <label>Ngày:</label>
            <input 
                type="date" 
                name="ngay" 
                value={formData.ngay} 
                disabled 
            />

            <div className="modal-actions">
                <button className="save-btn" onClick={handleSave}>Lưu</button>
                <button className="close-btn" onClick={closeModal}>Hủy</button>
            </div>
        </div>
    </div>
)}


            </div>
            <Footer />
        </div>
    );
}

export default UserAppointments;
