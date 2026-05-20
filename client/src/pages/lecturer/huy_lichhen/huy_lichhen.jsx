import React, { useState, useEffect } from "react";
import Popup from "components/Popup/Popup";
import ConfirmPopup from "components/ConfirmPopup/ConfirmPopup";
import { API } from "utils/helper";
import axios from "axios";

export default function CancelBox({
    show,
    onClose,
    appointmentId,
    appointmentInfo,
    onSuccess,
}) {

    const isUpdating = appointmentInfo?.trangThai === "huy"; // 🔥 xem có phải cập nhật lý do hủy?
    const [reason, setReason] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [confirmPopup, setConfirmPopup] = useState({
        show: false,
        title: "",
        message: "",
        onConfirm: null,
        showCancel: true
    });

    // Load lý do cũ nếu đang cập nhật
    useEffect(() => {
        if (show) {
            setReason(appointmentInfo?.ly_do_huy || "");
            setIsSubmitting(false);
        }
    }, [show, appointmentInfo]);

    const handleOpenConfirm = () => {
        if (!reason.trim()) {
            setConfirmPopup({
                show: true,
                title: "Thiếu thông tin",
                message: "Vui lòng nhập lý do!",
                onConfirm: () => setConfirmPopup({ show: false }),
                showCancel: false,
            });
            return;
        }

        setConfirmPopup({
            show: true,
            title: isUpdating ? "Cập nhật lý do" : "Hủy lịch hẹn",
            message: isUpdating
                ? "Bạn muốn cập nhật lý do hủy lịch này?"
                : "Bạn chắc chắn muốn hủy lịch hẹn này?",
            onConfirm: handleSubmit,
            showCancel: true
        });
    };

    const handleSubmit = async () => {
        if (isSubmitting) return;
        setIsSubmitting(true);
        setConfirmPopup({ show: false });

        try {
            const body = { ly_do_huy: reason };

            const apiUrl = isUpdating
                ? API.LICHHEN.UPDATE_CANCEL_REASON(appointmentId)
                : API.LICHHEN.CANCEL(appointmentId);

            const res = isUpdating
                ? await axios.put(apiUrl, body)   // PUT cho cập nhật lý do
                : await axios.post(apiUrl, body); // POST cho hủy mới
            const data = res.data;

            if (data.success) {
                setConfirmPopup({
                    show: true,
                    title: "Thành công",
                    message: isUpdating ? "Đã cập nhật lý do!" : "Đã hủy lịch hẹn!",
                    onConfirm: () => {
                        setConfirmPopup({ show: false });
                        onClose();
                        onSuccess?.(appointmentId, reason); // cập nhật 1 dòng ở UI
                    },
                    showCancel: false
                });
            } else {
                setConfirmPopup({
                    show: true,
                    title: "Lỗi",
                    message: data.message,
                    onConfirm: () => setConfirmPopup({ show: false }),
                    showCancel: false
                });
            }
        } catch (err) {
            setConfirmPopup({
                show: true,
                title: "Lỗi",
                message: "Không kết nối được server!",
                onConfirm: () => setConfirmPopup({ show: false }),
                showCancel: false
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <>
            <Popup show={show} onClose={onClose}>
                <div className="popup-header">
                    {isUpdating ? "CẬP NHẬT LÝ DO HỦY" : "HỦY LỊCH HẸN"}
                </div>

                <div className="popup-body">
                    <div className="info">
                        <b>Họ tên SV:</b> {appointmentInfo?.hoTen} <br />
                        <b>MSSV:</b> {appointmentInfo?.mssv} <br />
                        <b>Thời gian:</b> {appointmentInfo?.thoiGian}
                    </div>

                    <label><strong>Lý do {isUpdating ? "cập nhật" : "hủy"} (bắt buộc)</strong></label>
                    <textarea
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        placeholder="Nhập lý do..."
                    />
                </div>

                <div className="popup-footer">
                    <button className="btn-cancel" onClick={onClose}>↩ Thoát</button>

                    <button
                        className="btn-confirm"
                        onClick={handleOpenConfirm}
                        disabled={isSubmitting}
                    >
                        {isSubmitting
                            ? "⏳ Đang xử lý..."
                            : isUpdating ? "💾 Lưu thay đổi" : "❌ Hủy lịch"}
                    </button>
                </div>
            </Popup>

            <ConfirmPopup
                show={confirmPopup.show}
                title={confirmPopup.title}
                message={confirmPopup.message}
                onClose={() => setConfirmPopup({ ...confirmPopup, show: false })}
                onConfirm={confirmPopup.onConfirm}
                showCancel={confirmPopup.showCancel}
                isSubmitting={isSubmitting}
            />
        </>
    );
}