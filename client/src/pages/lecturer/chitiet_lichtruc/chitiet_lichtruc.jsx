import React, { useState, useEffect } from "react";
import "./chitiet_lichtruc.css";
import { useParams } from "react-router-dom";
import CancelShift from "../huy_lichtruc/huy_lichtruc";
import Pagination from "components/Pagination/Pagination";
import TrangThaiBadge from "components/common/TrangThaiBadge";
import { formatDate } from "utils/dateUtils";
import { API } from "utils/helper";
import { formatHM } from "utils/timeUtils";

export default function ScheduleDetail() {
    const [showPopup, setShowPopup] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [scheduleInfo, setScheduleInfo] = useState(null);
    const [danhSachLichHen, setDanhSachLichHen] = useState([]);

    const [loading, setLoading] = useState(true);     // ⬅️ loading
    const [error, setError] = useState(null);         // ⬅️ error

    const itemsPerPage = 2;
    const scheduleId = useParams().id;

    useEffect(() => {
        if (!scheduleId) return;

        setLoading(true);
        setError(null);

        fetch(API.LICHTRUC.GET_BY_ID(scheduleId))
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    setScheduleInfo(data.data || null);
                    setDanhSachLichHen(data.data.lichHen || []);
                } else {
                    setError(data.message || "Không thể tải dữ liệu.");
                }
                setLoading(false);
            })
            .catch(err => {
                console.log("Lỗi khi lấy lịch trực:", err);
                setError("Lỗi kết nối đến server.");
                setLoading(false);
            });
    }, [scheduleId]);

    const startIndex = (currentPage - 1) * itemsPerPage;
    const currentItems = danhSachLichHen.slice(startIndex, startIndex + itemsPerPage);

    const openCancelShift = () => setShowPopup(true);

    const getHinhThucText = (value) => {
        switch (value) {
            case "truc_tiep":
                return "Trực tiếp";
            case "online":
                return "Online";
            default:
                return "Không xác định";
        }
    };

    if (error) return <div className="error">{error}</div>;

    if (loading) return <div className="loading">Đang tải dữ liệu...</div>;
    return (
        <div className="container">
            <div className="header">Chi tiết lịch trực</div>

            <table className="info-table">
                <tbody>
                    <tr>
                        <td>Thời gian:</td>
                        <td>{formatDate(scheduleInfo.ngay)} - {formatHM(scheduleInfo.start_time)} → {formatHM(scheduleInfo.end_time)}</td>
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
                        <td>
                            <TrangThaiBadge status={scheduleInfo.trang_thai} /> &nbsp;
                            {scheduleInfo.trang_thai === "dang_truc" && (
                                <button className="btn-cancel" onClick={openCancelShift}>
                                    HỦY
                                </button>
                            )}
                        </td>
                    </tr>
                </tbody>
            </table>

            <CancelShift
                show={showPopup}
                onClose={() => setShowPopup(false)}
                scheduleId={scheduleId}
                scheduleInfo={scheduleInfo}
            />

            <table className="list-table">
                <thead>
                    <tr>
                        <th colSpan="6">DANH SÁCH LỊCH HẸN</th>
                    </tr>
                    <tr>
                        <th>STT</th>
                        <th>Họ tên</th>
                        <th>MSSV</th>
                        <th>Trạng thái</th>
                        <th>Hình thức</th>
                    </tr>
                </thead>
                <tbody>
                    {currentItems.length === 0 && (
                        <tr>
                            <td colSpan="6" style={{ textAlign: "center", padding: "20px" }}>
                                Không có lịch hẹn.
                            </td>
                        </tr>
                    )}

                    {currentItems.map((item, index) => (
                        <tr key={`${item.id}-${index}`}>
                            <td>{startIndex + index + 1}</td>
                            <td>{item.first_name} {item.last_name}</td>
                            <td>{item.mssv}</td>
                            <td><TrangThaiBadge status={item.trang_thai} /></td>
                            <td>{getHinhThucText(item.hinh_thuc)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <Pagination
                currentPage={currentPage}
                totalItems={danhSachLichHen.length}
                itemsPerPage={itemsPerPage}
                onPageChange={setCurrentPage}
            />
        </div>
    );
}
