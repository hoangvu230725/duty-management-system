import React, { useState, useEffect } from "react";
import "./duyet_lichtruc.css";
import ConfirmPopup from "components/ConfirmPopup/ConfirmPopup";
import { API } from "utils/helper";
import { formatDate } from "utils/dateUtils";
import { formatHM } from "utils/timeUtils";
import { useNavigate } from "react-router-dom";

export default function DuyetLichTruc() {
    const lecturerId = 10;

    const [scheduleList, setScheduleList] = useState([]);
    const [selectedId, setSelectedId] = useState("");
    const [scheduleInfo, setScheduleInfo] = useState(null);
    const [rows, setRows] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [confirmPopup, setConfirmPopup] = useState({
        show: false,
        title: "",
        message: "",
        onConfirm: null,
        showCancel: true
    });
    const navigate = useNavigate();

    // ------------------ LẤY DANH SÁCH LỊCH TRỰC ------------------
    useEffect(() => {
        fetch(API.LICHTRUC.GET_BY_LECTURER(lecturerId))
            .then(res => res.json())
            .then(res => {
                const list = res.data || [];
                setScheduleList(list);
                if (list.length > 0) {
                    setSelectedId(list[0].id);
                }
            })
            .catch(err => console.error("Fetch schedules error:", err));
    }, []);
    // ------------------ LẤY CHI TIẾT LỊCH TRỰC ------------------
    useEffect(() => {
        if (!selectedId) {
            setScheduleInfo(null);
            setRows([]);
            return;
        }

        fetch(API.LICHTRUC.GET_BY_ID_TO_COMPLETE(selectedId))
            .then(res => res.json())
            .then(res => {
                const lichTruc = res.data;

                setScheduleInfo({
                    date: formatDate(lichTruc.ngay),
                    time: `${formatHM(lichTruc.start_time)} - ${formatHM(lichTruc.end_time)}`,
                    room: lichTruc.ten_phong || "Không có dữ liệu",
                });

                setRows(
                    lichTruc.lichHen.map(item => ({
                        id: item.id,
                        mssv: item.username,
                        name: item.first_name + " " + item.last_name,
                        topic: item.noi_dung || "Không có",
                        status: item.trang_thai === "hoan_thanh" ? "Hoàn thành" : "",
                        note: item.ghi_chu || ""
                    }))
                );
            })
            .catch(err => console.error("Fetch schedule detail error:", err));
    }, [selectedId]);

    // ------------------ UPDATE TRẠNG THÁI 1 DÒNG ------------------
    const updateRow = (index, updates) => {
        setRows(prev =>
            prev.map((r, i) => {
                if (i !== index) return r;

                let newStatus = updates.status;

                // Nếu chọn hoàn thành → reset "Không đến"
                if (newStatus === "Hoàn thành") {
                    return { ...r, status: "Hoàn thành", note: r.note };
                }

                // Nếu chọn "Không đến"
                if (newStatus === "Không đến") {
                    return { ...r, status: "Không đến", note: r.note };
                }

                // Nếu bỏ chọn
                if (newStatus === "") {
                    return { ...r, status: "", note: r.note };
                }

                return { ...r, ...updates };
            })
        );
    };

    const markAllDone = () => {
        setRows(prev => prev.map(r => ({ ...r, status: "Hoàn thành" })));
    };

    // ------------------ MỞ POPUP XÁC NHẬN ------------------
    const openFinishConfirm = () => {
        setConfirmPopup({
            show: true,
            title: "Xác nhận kết thúc buổi trực",
            message: "Bạn có chắc muốn kết thúc buổi trực này không?",
            onConfirm: handleFinish,
            showCancel: true
        });
    };

    // ------------------ GỬI API HOÀN THÀNH BUỔI TRỰC ------------------
    const handleFinish = async () => {
        setConfirmPopup(prev => ({ ...prev, show: false }));
        setIsSubmitting(true);

        try {
            const payload = {
                appointments: rows.map(r => ({
                    id: r.id,
                    status: r.status,
                    note: r.note
                }))
            };

            const res = await fetch(API.LICHTRUC.COMPLETE(selectedId), {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            const data = await res.json();
            if (data.success) {
                setConfirmPopup({
                    show: true,
                    title: "Thành công",
                    message: "Kết thúc buổi trực thành công!",
                    onConfirm: () => {
                        setConfirmPopup({ ...confirmPopup, show: false });
                        navigate("/lichtruc/lich-su");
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
            };

        } catch (e) {
            setConfirmPopup({
                show: true,
                title: "Lỗi hệ thống",
                message: "Không thể kết thúc buổi trực!",
                onConfirm: () =>
                    setConfirmPopup(prev => ({ ...prev, show: false })),
                showCancel: false
            });
        }

        setIsSubmitting(false);
    };

    return (
        <div className="container">

            <div className="header">ĐÁNH DẤU BUỔI HẸN HOÀN THÀNH</div>

            {/* Chọn lịch trực */}
            <div className="info-bar">
                <label>Chọn lịch trực:</label><br />
                <select
                    value={selectedId}
                    onChange={(e) => setSelectedId(e.target.value)}
                >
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

            {!scheduleInfo ? (
                <div className="no-data">Bạn không có lịch trực để hoàn thành.</div>
            ) : (
                <>
                    {/* Thông tin lịch trực */}
                    <div className="info-box">
                        <div><b>Ngày:</b> {scheduleInfo.date}</div>
                        <div><b>Khung giờ:</b> {scheduleInfo.time}</div>
                        <div><b>Phòng:</b> {scheduleInfo.room}</div>
                        <div><b>Số buổi hẹn:</b> {rows.length}</div>
                    </div>

                    {/* Bảng dữ liệu */}
                    <table className="list-table">
                        <thead>
                            <tr>
                                <th colSpan="7" className="table-title">
                                    Xác nhận kết thúc buổi trực
                                </th>
                            </tr>
                            <tr>
                                <th>STT</th>
                                <th>MSSV</th>
                                <th>Họ tên</th>
                                <th>Nội dung</th>
                                <th>Hoàn thành</th>
                                <th>Không đến</th>
                                <th>Ghi chú</th>
                            </tr>
                        </thead>

                        <tbody>
                            {rows.length > 0 ? (
                                rows.map((r, i) => (
                                    <tr
                                        key={r.id}
                                        className={
                                            r.status === "Hoàn thành"
                                                ? "completed"
                                                : r.status === "Không đến"
                                                    ? "absent"
                                                    : ""
                                        }
                                    >
                                        <td>{i + 1}</td>
                                        <td>{r.mssv}</td>
                                        <td>{r.name}</td>
                                        <td>{r.topic}</td>

                                        <td>
                                            <input
                                                type="checkbox"
                                                checked={r.status === "Hoàn thành"}
                                                onChange={() =>
                                                    updateRow(i, {
                                                        status: r.status === "Hoàn thành" ? "" : "Hoàn thành"
                                                    })
                                                }
                                            />
                                        </td>

                                        <td>
                                            <input
                                                type="checkbox"
                                                checked={r.status === "Không đến"}
                                                onChange={() =>
                                                    updateRow(i, {
                                                        status: r.status === "Không đến" ? "" : "Không đến"
                                                    })
                                                }
                                            />
                                        </td>

                                        <td>
                                            <input
                                                type="text"
                                                value={r.note}
                                                placeholder="Nhập ghi chú..."
                                                onChange={(e) => updateRow(i, { note: e.target.value })}
                                            />
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td className="no-data" colSpan="7" style={{ textAlign: "center" }}>
                                        Không có buổi hẹn nào.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>

                    {/* Nút hành động */}
                    <div className="actions">
                        <div className="right">
                            <button id="markAll" onClick={markAllDone}>
                                ✅ Tất cả hoàn thành
                            </button>
                        </div>

                        <button
                            id="finishBtn"
                            disabled={isSubmitting}
                            onClick={openFinishConfirm}
                        >
                            💾 {isSubmitting ? "Đang xử lý..." : "Kết thúc buổi trực"}
                        </button>
                    </div>
                </>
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
