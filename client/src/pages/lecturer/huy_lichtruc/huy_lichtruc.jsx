import React, { useEffect, useState } from "react";
import Popup from "components/Popup/Popup";
import ConfirmPopup from "components/ConfirmPopup/ConfirmPopup";
import { Autocomplete, TextField } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { API } from "utils/helper";
import TrangThaiBadge from "components/common/TrangThaiBadge";
import { formatDate } from "utils/dateUtils";

export default function CancelShift({ show, onClose, scheduleId, scheduleInfo }) {

    const [showReplace, setShowReplace] = useState(false);
    const [reason, setReason] = useState("");
    const [replacement, setReplacement] = useState(null);
    const [teachers, setTeachers] = useState([]);

    const [confirmPopup, setConfirmPopup] = useState({
        show: false,
        title: "",
        message: "",
        onConfirm: null,
        showCancel: true
    });

    const [isSubmitting, setIsSubmitting] = useState(false); // 🔒 Ngăn double-click

    const navigate = useNavigate();

    // 📌 Lấy danh sách giảng viên
    useEffect(() => {
        const fetchTeachers = async () => {
            try {
                const res = await fetch(API.GIANGVIEN.GET_ALL);
                const json = await res.json();
                if (json.success) {
                    const formattedTeachers = json.data.map(t => ({
                        id: t.id,
                        name: `${t.first_name} ${t.last_name}`,
                    }));
                    setTeachers(formattedTeachers);
                }
            } catch (err) {
                console.error(err);
            }
        };

        fetchTeachers();
    }, []);

    // 📌 Nhấn nút "Xác nhận hủy"
    const handleConfirmClick = () => {
        if (!reason.trim()) {
            setConfirmPopup({
                show: true,
                title: "Lỗi",
                message: "Vui lòng nhập lý do hủy ca trực!",
                onConfirm: () => setConfirmPopup({ ...confirmPopup, show: false }),
                showCancel: false
            });
            return;
        }

        if (showReplace && !replacement) {
            setConfirmPopup({
                show: true,
                title: "Lỗi",
                message: "Vui lòng chọn giảng viên thay thế!",
                onConfirm: () => setConfirmPopup({ ...confirmPopup, show: false }),
                showCancel: false
            });
            return;
        }

        // 📌 Popup xác nhận đầu tiên
        setConfirmPopup({
            show: true,
            title: "Xác nhận",
            message: "Bạn có chắc chắn muốn hủy ca trực này không?",
            onConfirm: handleConfirm,
            showCancel: true
        });
    };

    // 📌 Hàm thực hiện gọi API hủy lịch
    const handleConfirm = async () => {
        if (isSubmitting) return; // Ngăn double click
        setIsSubmitting(true);

        setConfirmPopup({ ...confirmPopup, show: false });

        const body = {
            reason,
            replacement_id: showReplace ? replacement.id : null,
        };

        try {
            const res = await fetch(API.LICHTRUC.CANCEL(scheduleId), {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });

            const data = await res.json();

            if (data.success) {
                setConfirmPopup({
                    show: true,
                    title: "Thành công",
                    message: "Hủy lịch trực thành công!",
                    onConfirm: () => {
                        setConfirmPopup({ ...confirmPopup, show: false });
                        onClose();
                        navigate("/lichtruc");
                    },
                    showCancel: false
                });
            } else {
                setConfirmPopup({
                    show: true,
                    title: "Lỗi",
                    message: data.message,
                    onConfirm: () => setConfirmPopup({ ...confirmPopup, show: false }),
                    showCancel: false
                });
            }
        } catch (err) {
            console.error(err);
        } finally {
            setIsSubmitting(false); // 🔓 Mở lại nút
        }
    };


    const TeacherSelect = ({ teachers, replacement, setReplacement }) => (
        <Autocomplete
            options={teachers}
            getOptionLabel={(option) => option?.name || ""}
            value={teachers.find(t => t.id === replacement?.id) || null}
            onChange={(e, newValue) => setReplacement(newValue || null)}
            renderInput={(params) => (
                <TextField {...params} label="Chọn giảng viên thay thế" size="small" />
            )}
            clearOnEscape
            sx={{ width: "100%", marginTop: "8px" }}
        />
    );

    return (
        <>
            <Popup show={show} onClose={onClose}>
                <div className="popup-header">HỦY CA TRỰC</div>

                <div className="popup-body">
                    <table className="cancelshift-table">
                        <tbody>
                            <tr>
                                <td>Thời gian:</td>
                                <td>{formatDate(scheduleInfo.ngay)} - {scheduleInfo.start_time} → {scheduleInfo.end_time}</td>
                            </tr>
                            <tr>
                                <td>Giảng viên:</td>
                                <td>{scheduleInfo.first_name} {scheduleInfo.last_name}</td>
                            </tr>
                            <tr>
                                <td>Khoa:</td>
                                <td>{scheduleInfo.ten_khoa}</td>
                            </tr>
                            <tr>
                                <td>Địa điểm:</td>
                                <td>{scheduleInfo.ten_phong}</td>
                            </tr>
                            <tr>
                                <td>Trạng thái:</td>
                                <td><TrangThaiBadge status={scheduleInfo.trang_thai} /></td>
                            </tr>
                        </tbody>
                    </table>

                    <label><strong>Lý do hủy (bắt buộc)</strong></label>
                    <textarea
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        placeholder="Nhập lý do hủy..."
                    />

                    <div className="checkbox">
                        <input
                            type="checkbox"
                            id="replace"
                            checked={showReplace}
                            onChange={(e) => setShowReplace(e.target.checked)}
                        />
                        <label htmlFor="replace">Đề xuất giảng viên thay thế</label>
                    </div>

                    {showReplace && (
                        <TeacherSelect
                            teachers={teachers}
                            replacement={replacement}
                            setReplacement={setReplacement}
                        />
                    )}
                </div>

                <div className="popup-footer">
                    <button className="btn-cancel" onClick={onClose}>↩ Hủy</button>

                    <button
                        className="btn-confirma"
                        onClick={handleConfirmClick}
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? "⏳ Đang xử lý..." : "✅ Xác nhận hủy"}
                    </button>
                </div>
            </Popup>

            <ConfirmPopup
                show={confirmPopup.show}
                title={confirmPopup.title}
                message={confirmPopup.message}
                onClose={() => setConfirmPopup({ ...confirmPopup, show: false })}
                onConfirm={confirmPopup.onConfirm}
                showCancel={confirmPopup.showCancel !== false}
                isSubmitting={isSubmitting}
            />
        </>
    );
}
