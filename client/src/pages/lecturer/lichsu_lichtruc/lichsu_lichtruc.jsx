import React, { useState, useEffect } from "react";
import "./lichsu_lichtruc.css";
import DateFilter from "components/DateFilter/DateFilter";
import Pagination from "components/Pagination/Pagination";
import TrangThaiBadge from "components/common/TrangThaiBadge";
import { formatDate } from "utils/dateUtils";
import { API } from "utils/helper";
import { useNavigate } from "react-router-dom";
import { formatHM } from "utils/timeUtils"
export default function HistoryPage() {

    const [shifts, setShifts] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;
    const navigate = useNavigate();
    const [keywordInput, setKeywordInput] = useState("");
    const [khoaList, setKhoaList] = useState([]);
    const [filters, setFilters] = useState({
        start_date: "",
        end_date: "",
        status: "",
        khoa_id: "",
        keyword: ""
    });
    useEffect(() => {
        const fetchKhoa = async () => {
            try {
                const res = await fetch(API.KHOA.GET_ALL);
                const json = await res.json();
                if (json.data && Array.isArray(json.data)) setKhoaList(json.data);
            } catch (err) {
                console.error("❌ Lỗi khi lấy khoa:", err);
            }
        };
        fetchKhoa();
    }, []);
    const lecturerId = 10; // ⚠️ Tuỳ hệ thống, có thể đọc từ token hoặc user context
    const fetchHistory = () => {
        const params = {
            start_date: filters.start_date || "",
            end_date: filters.end_date || "",
            status: filters.status || "",
            khoa_id : filters.khoa_id||"",
            keyword: filters.keyword || "",
        };

        fetch(API.LICHTRUC.GET_HISTORY(lecturerId, params))
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    setShifts(data.data || []);
                } else {
                    console.log("Không có dữ liệu.");
                }
            })
            .catch(err => console.log("Lỗi API lịch sử:", err));
    };

    useEffect(() => {
        console.log(filters.keyword);
        fetchHistory();
    }, [filters]);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const currentSlots = shifts.slice(startIndex, startIndex + itemsPerPage);

    return (
        <div className="container">
            <div className="header">LỊCH SỬ BUỔI TRỰC</div>
            <div className="info-bar">
                <b>Giảng viên:</b> TS. Nguyễn Văn A &nbsp;|&nbsp;
                <b>Khoa:</b> Công nghệ thông tin
            </div>
            <div className="search-bar">
                <input
                    type="text"
                    placeholder="🔍 Tìm theo phòng hoặc nội dung lịch trực."
                    value={keywordInput}
                    onChange={(e) => setKeywordInput(e.target.value)}
                />
                <button onClick={() => setFilters({ ...filters, keyword: keywordInput })}>Lọc</button>
            </div>

            <div className="filters">
                <label>Ngày:</label>
                <DateFilter
                    allowAll={true}
                    onChange={(range) => {
                        setFilters({
                            ...filters,
                            start_date: range.from || "",
                            end_date: range.to || "",
                        });
                    }}
                />

                <label>Trạng thái:</label>
                <select
                    value={filters.status}
                    onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                >
                    <option value="">Tất cả</option>
                    <option value="hoan_thanh">Hoàn thành</option>
                    <option value="dang_truc">Đang trực</option>
                    <option value="huy">Đã hủy</option>
                </select>

                <label>Khoa:</label>
                <select
                    value={filters.khoa_id}
                    onChange={(e) => setFilters({ ...filters, khoa_id: e.target.value })}
                >
                    {khoaList.map((khoa) => (
                        <option key={khoa.id} value={khoa.id}>
                            {khoa.ten_khoa}
                        </option>
                    ))}
                </select>
            </div>

            {/* ================================
                2. Bảng dữ liệu lịch sử
            ================================= */}
            <table>
                <thead>
                    <tr>
                        <th>STT</th>
                        <th>Ngày</th>
                        <th>Khung giờ</th>
                        <th>Phòng</th>
                        <th>Số lịch hẹn</th>
                        <th>Trạng thái</th>
                        <th>Nội dung</th>
                        <th>Thao tác</th>
                    </tr>
                </thead>
                <tbody>
                    {currentSlots.length > 0 ? (
                        currentSlots.map((shift, index) => (
                            <tr key={shift.id}>
                                <td>{startIndex + index + 1}</td>
                                <td>{formatDate(shift.ngay)}</td>
                                <td>{formatHM(shift.start_time)} - {formatHM(shift.end_time)}</td>
                                <td>{shift.ten_phong}</td>
                                <td>{shift.so_lichhen}</td>
                                <td><TrangThaiBadge status={shift.trang_thai} /></td>
                                <td>{shift.noi_dung || "---"}</td>
                                <td>
                                    <button
                                        className="btn-detail"
                                        onClick={() => navigate(`/lichtruc/chi-tiet/${shift.id}`)}
                                    >
                                        👁 Xem
                                    </button>
                                </td>
                            </tr>
                        ))

                    ) : (
                        <tr><td colSpan="8" style={{
                            textAlign: "center",
                            background: "#fff7d6",
                            fontSize: "15px"
                        }}>Không có dữ liệu lịch trực.</td></tr>

                    )}
                </tbody>
            </table>

            <Pagination
                currentPage={currentPage}
                totalItems={shifts.length}
                itemsPerPage={itemsPerPage}
                onPageChange={setCurrentPage}
            />
        </div >
    );
}
