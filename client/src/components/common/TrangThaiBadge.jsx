import React from "react";
import { getTrangThaiInfo } from "utils/trangThaiLichTruc";

const TrangThaiBadge = ({ status }) => {
    const { label, color, icon } = getTrangThaiInfo(status);

    return (
        <span
            style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.4rem",
                fontSize: "0.75rem",
                fontWeight: 500,
                color: color,
            }}
        >
            <span>{icon}</span>
            <span>{label}</span>
        </span>
    );
};

export default TrangThaiBadge;
