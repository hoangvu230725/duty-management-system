import React, { useEffect, useState } from "react";
import axios from "axios";
import "./crud_thongbaonew.css"; // file CSS bạn sẽ thêm ở bước 2

export default function ThongBaoAdmin() {
    const [list, setList] = useState([]);
    const [modal, setModal] = useState(false);
    const [editId, setEditId] = useState(null);
    const [noidung, setNoidung] = useState("");

    const loadData = async () => {
        const res = await axios.get("http://localhost:8000/api/thongbao");
        setList(res.data);
    };

    useEffect(() => {
        loadData();
    }, []);

    const openAdd = () => {
        setEditId(null);
        setNoidung("");
        setModal(true);
    };

    const openEdit = (item) => {
        setEditId(item.id);
        setNoidung(item.noidung);
        setModal(true);
    };

    const save = async () => {
        if (editId) {
            await axios.put(`http://localhost:8000/api/thongbao/${editId}`, { noidung });
        } else {
            await axios.post("http://localhost:8000/api/thongbao", { noidung });
        }
        setModal(false);
        loadData();
    };

    const del = async (id) => {
        if (window.confirm("Bạn có chắc muốn xóa?")) {
            await axios.delete(`http://localhost:8000/api/thongbao/${id}`);
            loadData();
        }
    };

    return (
        <div className="tb-container">
            <h2 className="tb-title">Quản lý Thông báo</h2>

            <button className="btn-add" onClick={openAdd}>+ Thêm thông báo</button>

            <table className="tb-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Nội dung</th>
                        <th>Hành động</th>
                    </tr>
                </thead>

                <tbody>
                    {list.map(item => (
                        <tr key={item.id}>
                            <td>{item.id}</td>
                            <td>{item.noidung}</td>
                            <td>
                                <button className="btn-edit" onClick={() => openEdit(item)}>Sửa</button>
                                <button className="btn-delete" onClick={() => del(item.id)}>Xóa</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {/* Modal */}
            {modal && (
                <div className="modal-bg">
                    <div className="modal-box">
                        <div className="modal-header">
                            <h3>{editId ? "Sửa thông báo" : "Thêm thông báo"}</h3>
                            <span className="modal-close" onClick={() => setModal(false)}>×</span>
                        </div>

                        <textarea
                            className="modal-input"
                            rows="5"
                            value={noidung}
                            onChange={(e) => setNoidung(e.target.value)}
                        />

                        <div className="modal-footer">
                            <button className="btn-cancel" onClick={() => setModal(false)}>Đóng</button>
                            <button className="btn-save" onClick={save}>Lưu</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
