import React, { useState, useEffect } from "react";
import { API } from "utils/helper";
import "./baocao_thongke.css";

export default function ThongKeCaNhan() {
    const [namHoc, setNamHoc] = useState("");
    const [namHocList, setNamHocList] = useState([]);
    const [data, setData] = useState({});
    const [loading, setLoading] = useState(false);

    const lecturerId = 10;

    useEffect(() => {
        const fetchNamHoc = async () => {
            try {
                const res = await fetch(`${API.GIANGVIEN.LIST_NAM_HOC}?giangvien_id=${lecturerId}`);
                const json = await res.json();
                if (json.data && json.data.length > 0) {
                    setNamHoc(json.data[0]); 
                    setNamHocList(json.data);
                }
            } catch (err) {
                console.error("❌ Lỗi khi lấy năm học:", err);
            }
        };
        fetchNamHoc();
    }, []);

    useEffect(() => {
        if (!namHoc) return; 

        const fetchThongKe = async () => {
            setLoading(true);
            try {
                const params = new URLSearchParams({
                    giangvien_id: lecturerId,
                    namhoc: namHoc,
                });

                const res = await fetch(API.GIANGVIEN.THONG_KE(params));
                if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

                const json = await res.json();
                setData(json ?? {});
            } catch (err) {
                console.error("❌ Lỗi khi lấy thống kê:", err);
                setData({});
            } finally {
                setLoading(false);
            }
        };

        fetchThongKe();
    }, [namHoc]);

    const kyLabels = { HK1: "Học kỳ 1", HK2: "Học kỳ 2", He: "Học kỳ Hè" };

    return (
        <div className="container">
            <div className="header">THỐNG KÊ CÁ NHÂN</div>

            <div className="section">
                <div className="info-bar">Thông tin giảng viên</div>

                <table>
                    <tbody>
                        <tr>
                            <td style={{ width: "160px" }}><b>Giảng viên</b></td>
                            <td>TS. Nguyễn Văn A</td>
                        </tr>
                        <tr>
                            <td><b>Khoa</b></td>
                            <td>Công nghệ thông tin</td>
                        </tr>
                        <tr>
                            <td><b>Năm học</b></td>
                            <td>
                                <select
                                    value={namHoc}
                                    onChange={(e) => setNamHoc(e.target.value)}
                                >
                                    {namHocList.map((nh) => (
                                        <option key={nh} value={nh}>
                                            {nh}
                                        </option>
                                    ))}
                                </select>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            {loading && <div style={{ padding: 20 }}>Đang tải dữ liệu...</div>}

            {!loading &&
                Object.keys(data).map((ky) => (
                    <div key={ky} className="section section-term">
                        <h3>{kyLabels[ky]} ({namHoc})</h3>

                        <table>
                            <thead>
                                <tr>
                                    <th>Chỉ số</th>
                                    <th>Giá trị</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td>Số buổi trực đã xử lý</td>
                                    <td className="center">{data[ky]?.soBuoi ?? 0}</td>
                                </tr>
                                <tr>
                                    <td>Tỉ lệ hủy</td>
                                    <td className="center">{data[ky]?.huy ?? "0%"}</td>
                                </tr>
                                <tr>
                                    <td>Số lịch hẹn hoàn thành</td>
                                    <td className="center">{data[ky]?.hoanthanh ?? 0}</td>
                                </tr>
                                <tr>
                                    <td>Feedback sinh viên (TB)</td>
                                    <td className="center">{data[ky]?.fb ?? "0.0 / 5.0"}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                ))}
        </div>
    );
}
