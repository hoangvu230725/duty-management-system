import React, { useState, useEffect } from "react";
import Popup from "components/Popup/Popup";
import ConfirmPopup from "components/ConfirmPopup/ConfirmPopup";
import { API } from "utils/helper";
import "./them_khunggio.css";

export default function AddEditTimeSlot({ show, onClose, onSaved, editData, existingSlots }) {
    const [startTime, setStartTime] = useState("");
    const [endTime, setEndTime] = useState("");
    const [thu2, setThu2] = useState(false);
    const [thu3, setThu3] = useState(false);
    const [thu4, setThu4] = useState(false);
    const [thu5, setThu5] = useState(false);
    const [thu6, setThu6] = useState(false);
    const [thu7, setThu7] = useState(false);
    const [chuNhat, setChuNhat] = useState(false);

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [confirm, setConfirm] = useState({ show: false, title: "", message: "", onConfirm: null, showCancel: true });
    useEffect(() => {
        if (editData) {
            setStartTime(editData.start_time);
            setEndTime(editData.end_time);
            setThu2(editData.thu_2);
            setThu3(editData.thu_3);
            setThu4(editData.thu_4);
            setThu5(editData.thu_5);
            setThu6(editData.thu_6);
            setThu7(editData.thu_7);
            setChuNhat(editData.chu_nhat);
        } else {
            resetForm();
        }
    }, [editData, show]);

    const resetForm = () => {
        setStartTime("");
        setEndTime("");
        setThu2(false);
        setThu3(false);
        setThu4(false);
        setThu5(false);
        setThu6(false);
        setThu7(false);
        setChuNhat(false);
    };
    const validateTimeSlot = () => {
        if (!startTime || !endTime) {
            return { valid: false, message: "Vui lòng nhập giờ bắt đầu và kết thúc" };
        }

        if (endTime <= startTime) {
            return { valid: false, message: "Giờ kết thúc phải sau giờ bắt đầu" };
        }

        if (![thu2, thu3, thu4, thu5, thu6, thu7, chuNhat].some(Boolean)) {
            return { valid: false, message: "Chọn ít nhất một ngày" };
        }

        return { valid: true };
    };

    const handleSave = async () => {
        if (isSubmitting) return;

        // ===== VALIDATION =====
        const validation = validateTimeSlot();
        if (!validation.valid) {
            return setConfirm({
                show: true,
                title: "Lỗi",
                message: validation.message,
                onConfirm: () => setConfirm(prev => ({ ...prev, show: false })),
                showCancel: false
            });
        }

        const payload = {
            start_time: startTime,
            end_time: endTime,
            thu_2: thu2,
            thu_3: thu3,
            thu_4: thu4,
            thu_5: thu5,
            thu_6: thu6,
            thu_7: thu7,
            chu_nhat: chuNhat,
            updated_at: editData?.updated_at
        };
        console.log("Payload to save:", payload);
        setIsSubmitting(true);

        try {
            // ===== CHECK TRÙNG GIỜ =====
            const slotsToCheck = editData
                ? existingSlots.filter(s => s.id !== editData.id)
                : existingSlots;

            for (const slot of slotsToCheck) {
                if (startTime < slot.end_time && slot.start_time < endTime) {
                    setIsSubmitting(false);
                    return setConfirm({
                        show: true,
                        title: "Lỗi",
                        message: `Khung giờ đang chọn đã bị trùng. Vui lòng chọn giờ khác.`,
                        onConfirm: () => setConfirm(prev => ({ ...prev, show: false })),
                        showCancel: false
                    });
                }
            }

            // ===== GỬI API =====
            const url = editData
                ? API.KHUNGGIO.UPDATE(editData.id)
                : API.KHUNGGIO.CREATE;

            const method = editData ? "PUT" : "POST";

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            const data = await res.json();


            // ===== XỬ LÝ LỖI TỪ API =====
            if (data.success === false) {
                setIsSubmitting(false);
                let errorMessage = "Đã xảy ra lỗi";

                if (data.message) {
                    errorMessage = data.message;
                } else if (data.errors) {
                    const allErrors = Object.values(data.errors).flat();
                    errorMessage = allErrors.join("\n");
                }

                return setConfirm({
                    show: true,
                    title: "Lỗi",
                    message: errorMessage,
                    onConfirm: () => setConfirm(prev => ({ ...prev, show: false })),
                    showCancel: false
                });
            }

            // ===== THÀNH CÔNG =====
            setConfirm({
                show: true,
                title: "Thành công",
                message: "Lưu khung giờ thành công",
                onConfirm: () => {
                    setConfirm(prev => ({ ...prev, show: false }));
                    onSaved();
                    onClose();
                },
                showCancel: false
            });

        } catch (err) {
            setConfirm({
                show: true,
                title: "Lỗi",
                message: "Có lỗi khi lưu khung giờ. Vui lòng thử lại.",
                onConfirm: () => setConfirm(prev => ({ ...prev, show: false })),
                showCancel: false
            });
        } finally {
            setIsSubmitting(false);
        }
    };



    return (
        <>
            <Popup show={show} onClose={onClose}>
                <div className="popup-header">{editData ? "✏ Sửa khung giờ" : "➕ Thêm khung giờ"}</div>
                <div className="popup-body">
                    <div className="time-inputs">
                        <label>🕒 Bắt đầu:</label>
                        <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
                        <label>⏰ Kết thúc:</label>
                        <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
                    </div>
                    <div className="days-select">
                        <label>📅 Chọn ngày:</label>
                        <div className="days-container">
                            <label><input type="checkbox" checked={thu2} onChange={() => setThu2(!thu2)} /> Thứ 2</label>
                            <label><input type="checkbox" checked={thu3} onChange={() => setThu3(!thu3)} /> Thứ 3</label>
                            <label><input type="checkbox" checked={thu4} onChange={() => setThu4(!thu4)} /> Thứ 4</label>
                            <label><input type="checkbox" checked={thu5} onChange={() => setThu5(!thu5)} /> Thứ 5</label>
                            <label><input type="checkbox" checked={thu6} onChange={() => setThu6(!thu6)} /> Thứ 6</label>
                            <label><input type="checkbox" checked={thu7} onChange={() => setThu7(!thu7)} /> Thứ 7</label>
                            <label><input type="checkbox" checked={chuNhat} onChange={() => setChuNhat(!chuNhat)} /> CN</label>
                        </div>
                    </div>
                </div>
                <div className="popup-footer">
                    <button style={{ background: "#bbb" }} onClick={onClose} disabled={isSubmitting}>Hủy</button>
                    <button onClick={resetForm} disabled={isSubmitting}>↺ Làm lại</button>
                    <button onClick={handleSave} disabled={isSubmitting}>💾 {isSubmitting ? "Đang lưu..." : "Lưu"}</button>
                </div>
            </Popup>

            <ConfirmPopup
                show={confirm.show}
                title={confirm.title}
                message={confirm.message}
                onClose={() => setConfirm(prev => ({ ...prev, show: false }))}
                onConfirm={confirm.onConfirm}
                showCancel={confirm.showCancel}
            />
        </>
    );
}
