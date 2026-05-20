import React, { useEffect, useState } from "react";
import AddEditTimeSlot from "pages/lecturer/them_khunggio/them_khunggio";
import Pagination from "components/Pagination/Pagination";
import ConfirmPopup from "components/ConfirmPopup/ConfirmPopup";
import { API } from "utils/helper";
import { formatHM } from "utils/timeUtils";
import "./cauhinh_khunggio.css";

export default function FixedTimeSlots() {
    const [slots, setSlots] = useState([]);
    const [showPopup, setShowPopup] = useState(false);
    const [editData, setEditData] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [confirm, setConfirm] = useState({ show: false, title: "", message: "", onConfirm: null, showCancel: true });

    const loadSlots = async () => {
        try {
            const res = await fetch(API.KHUNGGIO.GET_ALL);
            const data = await res.json();
            setSlots(data.data || []);
        } catch (err) {
            console.error("Load slots error:", err);
        }
    };


    useEffect(() => { loadSlots(); }, []);

    const openAdd = () => { setEditData(null); setShowPopup(true); };
    const openEdit = (slot) => { setEditData(slot); setShowPopup(true); };

    const handleSaved = () => { loadSlots(); };

    // ------------------ Xóa khung giờ ------------------
    const handleDeleteClick = (id) => {
        if (isSubmitting) return;

        const slot = slots.find(s => s.id === id);
        if (!slot) return;

        setConfirm({
            show: true,
            title: "Xác nhận xóa",
            message: `Bạn có chắc muốn xóa khung giờ ${formatHM(slot.start_time)} - ${formatHM(slot.end_time)}?`,
            showCancel: true,
            onConfirm: async () => {
                setIsSubmitting(true);
                setConfirm(prev => ({ ...prev, show: false }));

                try {
                    const res = await fetch(API.KHUNGGIO.DELETE(id), { method: "DELETE" });
                    const data = await res.json();

                    if (!res.ok || data.success === false) {
                        let errorMessage = "Đã xảy ra lỗi";

                        if (data.message) {
                            errorMessage = data.message;
                        } else if (data.errors) {
                            const allErrors = Object.values(data.errors).flat();
                            errorMessage = allErrors.join("\n");
                        }
                        setConfirm({
                            show: true,
                            title: "Lỗi",
                            message: errorMessage || "Xóa thất bại!",
                            onConfirm: () => setConfirm(prev => ({ ...prev, show: false })),
                            showCancel: false
                        });
                        return;
                    }

                    // Thành công
                    setConfirm({
                        show: true,
                        title: "Thành công",
                        message: data.message,
                        onConfirm: () => setConfirm(prev => ({ ...prev, show: false })),
                        showCancel: false
                    });

                    loadSlots();
                } catch (err) {
                    setConfirm({
                        show: true,
                        title: "Lỗi",
                        message: "Xóa khung giờ thất bại.",
                        onConfirm: () => setConfirm(prev => ({ ...prev, show: false })),
                        showCancel: false
                    });
                } finally {
                    setIsSubmitting(false);
                }
            }
        });
    };

    const startIdx = (currentPage - 1) * itemsPerPage;
    const currentSlots = slots.slice(startIdx, startIdx + itemsPerPage);

    return (
        <div className="container">
            <div className="header">CẤU HÌNH KHUNG GIỜ</div>
            <div className="info-bar">
                <b>Cấu hình khung giờ cố định cho giảng viên trực trong tuần.</b>
            </div>
            <table>
                <thead>
                    <tr>
                        <th>Thời gian</th>
                        <th>THứ 2</th>
                        <th>THứ 3</th>
                        <th>THứ 4</th>
                        <th>THứ 5</th>
                        <th>THứ 6</th>
                        <th>THứ 7</th>
                        <th>CN</th>
                        <th>Sửa</th>
                        <th>Xóa</th>
                    </tr>
                </thead>
                <tbody>
                    {currentSlots.map((slot) => (
                        <tr key={slot.id}>
                            <td>{formatHM(slot.start_time)} - {formatHM(slot.end_time)}</td>
                            <td>{slot.thu_2 ? "✔" : ""}</td>
                            <td>{slot.thu_3 ? "✔" : ""}</td>
                            <td>{slot.thu_4 ? "✔" : ""}</td>
                            <td>{slot.thu_5 ? "✔" : ""}</td>
                            <td>{slot.thu_6 ? "✔" : ""}</td>
                            <td>{slot.thu_7 ? "✔" : ""}</td>
                            <td>{slot.chu_nhat ? "✔" : ""}</td>
                            <td>
                                <button className="edit" onClick={() => openEdit(slot)} disabled={isSubmitting}>✏</button>
                            </td>
                            <td>
                                <button className="delete" onClick={() => handleDeleteClick(slot.id)} disabled={isSubmitting}>🗑</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <Pagination
                currentPage={currentPage}
                totalItems={slots.length}
                itemsPerPage={itemsPerPage}
                onPageChange={setCurrentPage}
            />

            <div className="btn-row">
                <button className="btn" onClick={openAdd} disabled={isSubmitting}>➕ Thêm khung giờ</button>
            </div>

            <AddEditTimeSlot
                show={showPopup}
                onClose={() => setShowPopup(false)}
                onSaved={handleSaved}
                editData={editData}
                existingSlots={slots}
            />

            <ConfirmPopup
                show={confirm.show}
                title={confirm.title}
                message={confirm.message}
                onClose={() => setConfirm(prev => ({ ...prev, show: false }))}
                onConfirm={confirm.onConfirm}
                showCancel={confirm.showCancel}
            />
        </div>
    );
}
