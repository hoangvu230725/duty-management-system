import React from "react";
import "./Popup.css";

export default function Popup({ show, children, onClose }) {
  return (
    <div className={`overlay ${show ? "active" : ""}`} onClick={onClose}>
      <div
        className="popup"
        onClick={(e) => e.stopPropagation()}
      >        {children}
      </div>
    </div>
  );
}
