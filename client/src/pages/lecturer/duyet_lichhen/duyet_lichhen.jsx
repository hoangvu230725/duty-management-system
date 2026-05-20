import React, { useEffect, useState } from "react";
import "./duyet_lichhen.css";
import { API } from "utils/helper";
import { formatDate } from "utils/dateUtils";
import CancelBox from "../huy_lichhen/huy_lichhen";
import ConfirmPopup from "components/ConfirmPopup/ConfirmPopup";
import { formatHM } from "utils/timeUtils";

export default function ApproveSchedule() {
    const [scheduleList, setScheduleList] = useState([]);
    const [selectedId, setSelectedId] = useState("");
    const [rows, setRows] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Popup hủy
    const [showCancelPopup, setShowCancelPopup] = useState(false);
    const [selectedAppointment, setSelectedAppointment] = useState(null);

    // Popup thông báo
    const [confirmPopup, setConfirmPopup] = useState({
        show: false,
        title: "",
        message: "",
        onConfirm: null,
        showCancel: false
    });

    const lecturerId = 10;

    // ------------------ LẤY DANH SÁCH LỊCH TRỰC ------------------
    useEffect(() => {
        fetch(API.LICHTRUC.GET_BY_LECTURER(lecturerId))
            .then(res => res.json())
            .then(res => {
                const list = res.data || [];
                setScheduleList(list);
                if (list.length > 0) setSelectedId(list[0].id);
            })
            .catch(err => console.error("Fetch schedules error:", err));
    }, []);

    // ------------------ LẤY CHI TIẾT LỊCH TRỰC ------------------
    useEffect(() => {
        if (!selectedId) return;

        fetch(API.LICHTRUC.GET_BY_ID(selectedId))
            .then(res => res.json())
            .then(res => {
                const lichTruc = res.data;
                setRows(
                    lichTruc.lichHen.map(item => ({
                        id: item.id,
                        hoTen: item.first_name + " " + item.last_name,
                        mssv: item.username,
                        ly_do_huy: item.ly_do_huy,
                        thoiGian: `${formatHM(lichTruc.start_time)} - ${formatHM(lichTruc.end_time)}`,
                        hinhThuc: item.hinh_thuc,
                        trangThai: item.trang_thai
                    }))
                );
            })
            .catch(err => console.error("Fetch schedule detail error:", err));
    }, [selectedId]);

    const handleFilterChange = (e) => setSelectedId(e.target.value);

    // ------------------ DUYỆT LỊCH ------------------
    const handleDuyet = async (id) => {
        if (isSubmitting) return;
        setIsSubmitting(true);

        try {
            const res = await fetch(API.LICHHEN.APPROVE(id), {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                }
            });

            const data = await res.json();

            if (data.success) {
                setRows(prev =>
                    prev.map(r => r.id === id ? { ...r, trangThai: "da_duyet" } : r)
                );

                setConfirmPopup({
                    show: true,
                    title: "Thành công",
                    message: "Duyệt lịch hẹn thành công!",
                    onConfirm: () => setConfirmPopup({ ...confirmPopup, show: false }),
                    showCancel: false
                });
            } else {
                setConfirmPopup({
                    show: true,
                    title: "Lỗi",
                    message: data.message || "Duyệt thất bại!",
                    onConfirm: () => setConfirmPopup({ ...confirmPopup, show: false }),
                    showCancel: false
                });
            }
        } catch (err) {
            console.error("Approve schedule error:", err);
            setConfirmPopup({
                show: true,
                title: "Lỗi",
                message: "Không thể duyệt lịch hẹn!",
                onConfirm: () => setConfirmPopup({ ...confirmPopup, show: false }),
                showCancel: false
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    // ------------------ MỞ POPUP HỦY LỊCH ------------------
    const handleOpenCancel = (row) => {
        setSelectedAppointment(row);
        setShowCancelPopup(true);
    };

    const handleCancelSuccess = (id, ly_do_huy) => {
        setRows(prev =>
            prev.map(r => r.id === id ? { ...r, trangThai: "huy", ly_do_huy } : r)
        );
    };

    const getHinhThucText = (value) => {
        switch (value) {
            case "truc_tiep": return "Trực tiếp";
            case "online": return "Online";
            default: return "Không xác định";
        }
    };

    return (
        <div className="container">
            <div className="header">DANH SÁCH YÊU CẦU LỊCH HẸN</div>

            <div className="filters">
                <label htmlFor="filter">Chọn lịch trực:</label>
                <select id="filter" value={selectedId} onChange={handleFilterChange}>

                    {scheduleList.length === 0 ? (
                        <option value="">Không có lịch trực</option>
                    ) : (
                        scheduleList.map(item => (
                            <option key={item.id} value={item.id}>
                                {formatDate(item.ngay)} • {formatHM(item.start_time)} - {formatHM(item.end_time)}
                            </option>
                        ))
                    )}
                </select>
            </div>

            <table className="list-table">
                <thead>
                    <tr><th colSpan="6">Xác nhận / Duyệt lịch hẹn</th></tr>
                    <tr>
                        <th>STT</th>
                        <th>Họ tên SV</th>
                        <th>Thời gian</th>
                        <th>Hình thức</th>
                        <th>Lý do hủy</th>
                        <th>Thao tác</th>
                    </tr>
                </thead>
                <tbody>
                    {rows.length > 0 ? (
                        rows.map((row, index) => (
                            <tr key={row.id}>
                                <td>{index + 1}</td>
                                <td>{row.hoTen}</td>
                                <td>{row.thoiGian}</td>
                                <td>{getHinhThucText(row.hinhThuc)}</td>
                                <td>{row.ly_do_huy || "-"}</td>
                                <td className="btn">
                                    {row.trangThai === "cho_duyet" && (
                                        <>
                                            <button
                                                className="btn-approve"
                                                disabled={isSubmitting}
                                                onClick={() => handleDuyet(row.id)}
                                            >
                                                ✔ {isSubmitting ? "Đang xử lý..." : "Duyệt"}
                                            </button>
                                            <button
                                                className="btn-cancel"
                                                onClick={() => handleOpenCancel(row)}
                                            >
                                                ✘ Hủy
                                            </button>
                                        </>
                                    )}
                                    {row.trangThai === "huy" && (
                                        <button className="btn-update" onClick={() => handleOpenCancel(row)}>
                                            Cập nhật lý do
                                        </button>
                                    )}
                                    {row.trangThai === "da_duyet" && (
                                        <button className="btn-update" disabled>Đã duyệt</button>
                                    )}
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr><td colSpan="6" style={{ textAlign: "center" }}>Chưa có dữ liệu.</td></tr>
                    )}
                </tbody>
            </table>

            {showCancelPopup && selectedAppointment && (
                <CancelBox
                    show={showCancelPopup}
                    onClose={() => setShowCancelPopup(false)}
                    appointmentId={selectedAppointment.id}
                    appointmentInfo={selectedAppointment}
                    onSuccess={handleCancelSuccess}
                />
            )}

            <ConfirmPopup
                show={confirmPopup.show}
                title={confirmPopup.title}
                message={confirmPopup.message}
                onClose={() => setConfirmPopup({ ...confirmPopup, show: false })}
                onConfirm={confirmPopup.onConfirm}
                showCancel={confirmPopup.showCancel}
            />
        </div>
    );
}
