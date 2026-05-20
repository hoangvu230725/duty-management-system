import React from "react";
import Popup from "components/Popup/Popup";

export default function ConfirmPopup({ show, title, message, onClose, onConfirm, showCancel = true }) {
    return (
        <Popup show={show} onClose={onClose}>
            <div className="popup-header">{title}</div>

            <div className="popup-body">
                <p>{message}</p>
            </div>

            <div className="popup-footer">
                {showCancel && (
                    <button onClick={onClose}>❌ Hủy</button>
                )}
                <button onClick={onConfirm}>✅ Xác nhận</button>
            </div>
        </Popup>
    );
}
