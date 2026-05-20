import React, { useState, useEffect, useRef } from "react";
import "./DateFilter.css";
import { formatDate } from "utils/dateUtils";

function formatISO(date) {
    return date.toISOString().split("T")[0];
}

export default function DateFilter({ onChange, allowAll = true }) {
    const [mode, setMode] = useState("Tất cả");
    const [showDropdown, setShowDropdown] = useState(false);
    const [showCustom, setShowCustom] = useState(false);

    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");

    const [displayFromDate, setDisplayFromDate] = useState("");
    const [displayToDate, setDisplayToDate] = useState("");

    const ref = useRef(null);

    // Gửi giá trị mặc định
    useEffect(() => {
        onChange?.({ type: "all", from: null, to: null });
    }, []);

    const applyFilter = (type, from, to) => {
        setFromDate(from || "");
        setToDate(to || "");

        setDisplayFromDate(from ? formatDate(from) : "");
        setDisplayToDate(to ? formatDate(to) : "");

        onChange?.({ type, from, to });
    };

    const handleSelect = (type) => {
        const today = new Date();

        if (type === "all") {
            setMode("Tất cả");
            applyFilter("all", null, null);
            setShowCustom(false);
        }

        else if (type === "week") {
            const end = formatISO(today);
            const start = formatISO(new Date(today.getFullYear(), today.getMonth(), today.getDate() - 7));
            setMode("1 tuần gần nhất");
            applyFilter("week", start, end);
            setShowCustom(false);
        }

        else if (type === "month") {
            const end = formatISO(today);
            const start = formatISO(new Date(today.getFullYear(), today.getMonth() - 1, today.getDate()));
            setMode("1 tháng gần nhất");
            applyFilter("month", start, end);
            setShowCustom(false);
        }

        else if (type === "custom") {
            setMode("Tùy chỉnh");
            setShowCustom(true);
        }

        setShowDropdown(false);
    };

    const handleConfirm = () => {
        setMode(`${displayFromDate} - ${displayToDate}`);
        setShowCustom(false);
        onChange?.({ type: "custom", from: fromDate, to: toDate });
    };

    return (
        <div className="date-filter" ref={ref}>
            <button className="dropdown-btn" onClick={() => setShowDropdown(!showDropdown)}>
                {mode} <span className="arrow">▼</span>
            </button>

            {showDropdown && (
                <div className="dropdown-menu">
                    <div onClick={() => handleSelect("all")}>Tất cả</div>
                    <div onClick={() => handleSelect("week")}>1 tuần gần nhất</div>
                    <div onClick={() => handleSelect("month")}>1 tháng gần nhất</div>
                    <div onClick={() => handleSelect("custom")}>Tùy chỉnh</div>
                </div>
            )}

            {showCustom && (
                <div className="custom-range">
                    <div className="date-picker">
                        <div className="date-start">
                            <label>Ngày bắt đầu</label>
                            <input
                                type="date"
                                value={fromDate}
                                onChange={(e) => {
                                    setFromDate(e.target.value);
                                    setDisplayFromDate(formatDate(e.target.value));
                                }}
                                max={toDate || undefined}
                            />
                            <div className="display-date">{displayFromDate}</div>
                        </div>

                        <div className="date-end">
                            <label>Ngày kết thúc</label>
                            <input
                                type="date"
                                value={toDate}
                                onChange={(e) => {
                                    setToDate(e.target.value);
                                    setDisplayToDate(formatDate(e.target.value));
                                }}
                                min={fromDate || undefined}
                            />
                            <div className="display-date">{displayToDate}</div>
                        </div>
                    </div>

                    <div className="actions">
                        <button className="cancel-btn" onClick={() => setShowCustom(false)}>
                            Hủy bỏ
                        </button>

                        <button
                            className="confirm-btn"
                            onClick={handleConfirm}
                            disabled={!fromDate || !toDate || fromDate > toDate}
                        >
                            Xác nhận
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
