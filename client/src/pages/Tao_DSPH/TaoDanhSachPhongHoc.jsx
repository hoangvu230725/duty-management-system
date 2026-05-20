// src/App.jsx
import React, { useEffect, useMemo, useState } from "react";

/* ==== API ==== */
const API_BASE_URL = "http://localhost:8000/api"; // đổi nếu khác
const apiUrl = (e) => `${API_BASE_URL}/${e}`;
const API = {
  ROOM: {
    GET_ALL: apiUrl("rooms"),
    CREATE: apiUrl("rooms"),
    GET_BY_ID: (id) => apiUrl(`rooms/${id}`),
    UPDATE: (id) => apiUrl(`rooms/${id}`),
    DELETE: (id) => apiUrl(`rooms/${id}`),
  },
};

/* ==== Helpers/UI ==== */
function naturalCompareCode(a = "", b = "") {
  const re = /(\d+)|(\D+)/g; const ax = a.match(re) || []; const bx = b.match(re) || [];
  for (let i = 0; i < Math.min(ax.length, bx.length); i++) {
    const an = ax[i], bn = bx[i]; if (an === bn) continue;
    const na = +an, nb = +bn; if (!isNaN(na) && !isNaN(nb)) return na - nb;
    return an.localeCompare(bn);
  }
  return ax.length - bx.length;
}
const LABEL_TYPE = { classroom: "Phòng học", hall: "Hội trường" };

function useToast() {
  const [toast, setToast] = useState(null);
  const show = (msg, type = "ok") => { setToast({ msg, type }); setTimeout(() => setToast(null), 2200); };
  return { toast, show };
}

function BackdropModal({ open, title, onClose, children, onSave }) {
  if (!open) return null;
  return (
    <div className="backdrop" role="dialog" aria-modal="true">
      <div className="modal">
        <header className="modal-hd">
          <strong>{title}</strong>
          <button className="icon-btn" onClick={onClose} aria-label="Đóng">×</button>
        </header>
        <div className="body">{children}</div>
        <footer className="modal-ft">
          <button className="btn ghost" onClick={onClose}>Hủy</button>
          <button className="btn primary" onClick={onSave}>Lưu</button>
        </footer>
      </div>
    </div>
  );
}

/* ==== APP ==== */
export default function App() {
  // ✅ Không còn dữ liệu mẫu; chỉ lấy từ DB
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  // filters
  const [kw, setKw] = useState("");
  const [area, setArea] = useState("");
  const [type, setType] = useState("");
  const [sortBy, setSortBy] = useState("area_code");

  // dialog
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ code: "", name: "", area: "A", type: "classroom", cap: 30, note: "" });

  const { toast, show } = useToast();

  /* --- DB <-> FORM map --- */
  const dbToForm = (r) => ({
    code: r.ma_phong || "",
    name: r.ten_phong || "",
    area: r.khu_vuc || "A",
    type: r.loai || "classroom",
    cap: r.suc_chua ?? 30,
    note: r.ghi_chu || "",
  });
  const formToPayload = (f) => ({
    ma_phong: f.code,
    ten_phong: f.name,
    khu_vuc: f.area,
    loai: f.type,
    suc_chua: Number(f.cap),
    ghi_chu: f.note || null,
    // khoa_id: 1, // nếu bảng yêu cầu
  });

  /* --- LOAD LIST --- */
  async function fetchRooms() {
    try {
      setLoading(true);
      const res = await fetch(API.ROOM.GET_ALL);
      const data = await res.json(); // mong đợi: [{id, ma_phong, ten_phong, khu_vuc, loai, suc_chua, ghi_chu}]
      setRooms(Array.isArray(data) ? data : (data.data ?? []));
    } catch (e) {
      console.error(e); show("Không tải được danh sách phòng", "err");
    } finally { setLoading(false); }
  }
  useEffect(() => { fetchRooms(); }, []);

  /* --- CRUD --- */
  async function createRoom(f) {
    const res = await fetch(API.ROOM.CREATE, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formToPayload(f)),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.message || "Không thêm được phòng");
    await fetchRooms(); // đảm bảo đồng bộ DB
  }
  async function updateRoom(id, f) {
    const res = await fetch(API.ROOM.UPDATE(id), {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formToPayload(f)),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.message || "Không cập nhật được phòng");
    await fetchRooms();
  }
  async function deleteRoom(id) {
    const res = await fetch(API.ROOM.DELETE(id), { method: "DELETE" });
    if (!res.ok) {
      const json = await res.json().catch(() => ({}));
      throw new Error(json.message || "Không xóa được phòng");
    }
    setRooms((prev) => prev.filter((r) => r.id !== id));
  }

  /* --- UI actions --- */
  function openDialog(id = null) {
    setEditingId(id);
    if (id) {
      const r = rooms.find(x => x.id === id); if (!r) return;
      setForm(dbToForm(r));
    } else {
      setForm({ code: "", name: "", area: "A", type: "classroom", cap: 30, note: "" });
    }
    setOpen(true);
  }
  function closeDialog() { setOpen(false); }

  function validate() {
    const code = form.code.trim().toUpperCase();
    const name = form.name.trim();
    const cap = parseInt(form.cap || 0, 10);
    if (!code || !name) return { ok: false, msg: "Vui lòng nhập mã và tên phòng" };
    if (!/^[A-Z0-9-]{2,}$/.test(code)) return { ok: false, msg: "Mã phòng chỉ gồm chữ số/hoa và gạch nối" };
    if (!(cap >= 1 && cap <= 500)) return { ok: false, msg: "Sức chứa phải từ 1 đến 500" };
    const dup = rooms.some(r => (r.ma_phong || "").toUpperCase() === code && r.id !== editingId);
    if (dup) return { ok: false, msg: "Mã phòng đã tồn tại" };
    return { ok: true, data: { ...form, code, name, cap } };
  }

  async function save() {
    const v = validate(); if (!v.ok) { show(v.msg, "err"); return; }
    try {
      if (editingId) { await updateRoom(editingId, v.data); show("Đã cập nhật phòng"); }
      else { await createRoom(v.data); show("Đã thêm phòng"); }
      setOpen(false);
    } catch (e) { console.error(e); show(e.message || "Lỗi khi lưu", "err"); }
  }

  async function remove(id) {
    const r = rooms.find(x => x.id === id); if (!r) return;
    if (!confirm(`Xóa phòng ${r.ma_phong || ""}?`)) return;
    try { await deleteRoom(id); show("Đã xóa"); }
    catch (e) { console.error(e); show(e.message || "Lỗi khi xóa", "err"); }
  }

  function clearFilters() { setKw(""); setArea(""); setType(""); setSortBy("area_code"); }

  /* --- LIST cho UI --- */
  const list = useMemo(() => {
    let l = rooms.map(r => ({
      id: r.id,
      code: r.ma_phong,
      name: r.ten_phong,
      area: r.khu_vuc,
      type: r.loai,
      cap: r.suc_chua,
      note: r.ghi_chu,
    }));
    const q = kw.trim().toLowerCase();
    if (q) l = l.filter(r => ((r.code || "") + (r.name || "")).toLowerCase().includes(q));
    if (area) l = l.filter(r => r.area === area);
    if (type) l = l.filter(r => r.type === type);
    l.sort((a, b) => {
      if (sortBy === "name") return (a.name || "").localeCompare(b.name || "");
      if (sortBy === "cap") return (a.cap || 0) - (b.cap || 0);
      const areaCmp = (a.area || "").localeCompare(b.area || ""); if (areaCmp) return areaCmp;
      return naturalCompareCode(a.code || "", b.code || "");
    });
    return l;
  }, [rooms, kw, area, type, sortBy]);

  /* --- RENDER --- */
  return (
    <div className="wrap">
      <header className="hdr">
        <h1>Danh sách phòng học (CRUD)</h1>
        <span className="chip">{rooms.length} phòng</span>
      </header>

      <div className="card">
        <div className="toolbar">
          <button className="btn primary" onClick={() => openDialog()}>+ Thêm phòng</button>
          <input className="input" value={kw} onChange={e => setKw(e.target.value)} placeholder="Tìm theo mã/tên phòng…" style={{ minWidth: 240 }} />
          <select className="input" value={area} onChange={e => setArea(e.target.value)}>
            <option value="">Khu vực: Tất cả</option><option value="A">Khu A</option><option value="B">Khu B</option><option value="C">Khu C</option>
          </select>
          <select className="input" value={type} onChange={e => setType(e.target.value)}>
            <option value="">Loại: Tất cả</option><option value="classroom">Phòng học</option><option value="hall">Hội trường</option>
          </select>
          <select className="input" value={sortBy} onChange={e => setSortBy(e.target.value)}>
            <option value="area_code">Sắp xếp: Khu → Mã</option><option value="name">Tên phòng (A-Z)</option><option value="cap">Sức chứa (tăng)</option>
          </select>
          <button className="btn ghost" onClick={clearFilters}>Xóa lọc</button>
        </div>

        {loading ? (
          <p className="hint">Đang tải danh sách…</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th style={{ width: 120 }}>Mã</th>
                <th>Tên phòng</th>
                <th style={{ width: 90 }}>Khu</th>
                <th style={{ width: 130 }}>Loại</th>
                <th style={{ width: 120 }}>Sức chứa</th>
                <th>Ghi chú</th>
                <th style={{ width: 150 }}></th>
              </tr>
            </thead>
            <tbody>
              {list.length === 0 && (
                <tr><td colSpan={7}><p className="hint" style={{ margin: 6 }}>Không có phòng nào khớp bộ lọc.</p></td></tr>
              )}
              {list.map(r => (
                <tr key={r.id}>
                  <td><b>{r.code}</b></td>
                  <td>{r.name || "—"}</td>
                  <td>{r.area}</td>
                  <td>{LABEL_TYPE[r.type] || r.type}</td>
                  <td>{r.cap ?? "—"}</td>
                  <td>{r.note || "—"}</td>
                  <td style={{ textAlign: "right" }}>
                    <button className="btn secondary" onClick={() => openDialog(r.id)}>Sửa</button>
                    <button className="btn danger" onClick={() => remove(r.id)}>Xóa</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <BackdropModal open={open} title={editingId ? "Sửa phòng" : "Thêm phòng"} onClose={closeDialog} onSave={save}>
        <div className="row">
          <div>
            <label htmlFor="code">Mã phòng *</label>
            <input className="input" id="code" value={form.code}
              onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase().trimStart() }))} placeholder="A101" />
            <p className="hint">Bắt buộc, duy nhất, UPPERCASE, không khoảng trắng đầu/cuối.</p>
          </div>
          <div>
            <label htmlFor="name">Tên phòng *</label>
            <input className="input" id="name" value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Phòng A101" />
          </div>
        </div>
        <div className="row3">
          <div>
            <label htmlFor="area">Khu vực *</label>
            <select className="input" id="area" value={form.area}
              onChange={e => setForm(f => ({ ...f, area: e.target.value }))}>
              <option value="A">Khu A</option><option value="B">Khu B</option><option value="C">Khu C</option>
            </select>
          </div>
          <div>
            <label htmlFor="type">Loại phòng *</label>
            <select className="input" id="type" value={form.type}
              onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
              <option value="classroom">Phòng học</option><option value="hall">Hội trường</option>
            </select>
          </div>
          <div>
            <label htmlFor="cap">Sức chứa *</label>
            <input className="input" id="cap" type="number" min={1} max={500} value={form.cap}
              onChange={e => setForm(f => ({ ...f, cap: e.target.value }))} />
          </div>
        </div>
        <label htmlFor="note">Ghi chú</label>
        <input className="input" id="note" value={form.note}
          onChange={e => setForm(f => ({ ...f, note: e.target.value }))} placeholder="Máy chiếu / điều hòa…" />
      </BackdropModal>

      {toast && <div className={`toast ${toast.type === "ok" ? "ok" : "err"}`}>{toast.msg}</div>}

      <style>{`
        :root{--bg:#f6f7fb;--surface:#fff;--primary:#2563eb;--ok:#22c55e;--err:#ef4444;--text:#0f172a;--muted:#6b7280;--radius:16px;--shadow:0 10px 30px rgba(0,0,0,.06)}
        *{box-sizing:border-box} body{margin:0;background:var(--bg);font:15px/1.6 system-ui,Segoe UI,Roboto;color:var(--text)}
        .wrap{max-width:1100px;margin:24px auto;padding:0 16px}
        .hdr{display:flex;align-items:center;gap:12px;margin:6px 0 16px} h1{margin:0;font-size:22px}
        .chip{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border:1px solid #e5e7eb;border-radius:999px;background:#fff;font-size:13px}

        .card{background:var(--surface);border-radius:var(--radius);box-shadow:var(--shadow);padding:16px}
        .toolbar{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 12px}
        .input, select, textarea{width:100%;padding:10px 12px;border:1px solid #e5e7eb;border-radius:10px;background:#fff}
        .input:focus,select:focus,textarea:focus{outline:none;border-color:var(--primary);box-shadow:0 0 0 3px rgba(37,99,235,.15)}

        .btn{padding:10px 14px;border-radius:10px;border:1px solid #e5e7eb;background:#fff;cursor:pointer;transition:.15s}
        .btn:hover{transform:translateY(-1px)}
        .btn.primary{background:var(--primary);color:#fff;border-color:transparent}
        .btn.secondary{ background:#eff6ff; border-color:#bfdbfe; color:#1d4ed8; }
        .btn.secondary:hover{ background:#dbeafe; }
        .btn.danger{ background:#fee2e2; border-color:#fecaca; color:#b91c1c; }
        .btn.danger:hover{ background:#fecaca; color:#7f1d1d; }
        .btn.ghost{ background:#f9fafb; border-color:#e5e7eb; color:#111827; }
        .btn.ghost:hover{ background:#f3f4f6; }

        label{display:block;margin:8px 0 6px;font-weight:600}
        .row{display:grid;grid-template-columns:1fr 1fr;gap:12px}
        .row3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px}
        @media(max-width:860px){.row,.row3{grid-template-columns:1fr}}

        table{width:100%;border-collapse:separate;border-spacing:0 8px}
        thead th{font-size:12px;color:#6b7280;text-transform:uppercase;letter-spacing:.3px;text-align:left;padding:8px 10px}
        tbody td{background:#fff;padding:10px;border-top:1px solid #eee;border-bottom:1px solid #eee}
        tbody tr td:first-child{border-top-left-radius:12px;border-bottom-left-radius:12px}
        tbody tr td:last-child{border-top-right-radius:12px;border-bottom-right-radius:12px}

        .backdrop{position:fixed;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:20px;z-index:50}
        .modal{max-width:720px;width:100%;background:#fff;border-radius:18px;box-shadow:0 30px 80px rgba(0,0,0,.25);overflow:hidden}
        .modal-hd{padding:14px 16px;border-bottom:1px solid #eee;display:flex;align-items:center;justify-content:space-between}
        .modal-ft{padding:12px 16px;border-top:1px solid #eee;display:flex;gap:8px;justify-content:flex-end}
        .icon-btn{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border:1px solid #e5e7eb;border-radius:10px;background:#fff;cursor:pointer}
        .icon-btn:hover{background:#f9fafb}

        .toast{position:fixed;right:16px;bottom:16px;min-width:260px;max-width:360px;padding:12px 14px;border-radius:12px;color:#fff}
        .toast.ok{background:#22c55e} .toast.err{background:#ef4444}
        .hint{font-size:12px;color:var(--muted)}
      `}</style>
    </div>
  );
}
