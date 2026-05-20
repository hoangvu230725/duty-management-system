// src/utils/trangThaiLichTruc.js

export const TRANG_THAI_MAP = {
  dang_truc: { label: "Đang trực", color: "#22C55E", icon: "🟢" },
  hoan_thanh: { label: "Hoàn thành", color: "#3B82F6", icon: "✅" },
  huy: { label: "Hủy", color: "#EF4444", icon: "❌" },
  cho_duyet: { label: "Chờ duyệt", color: "#F59E0B", icon: "⏳" },
  da_duyet: { label: "Đã duyệt", color: "#10B981", icon: "✔️" },

};

/**
 * Hàm trả về thông tin trạng thái
 * @param {string} status - mã trạng thái ('dang_truc', 'hoan_thanh', 'huy')
 * @returns {object} { label, color, icon }
 */
export function getTrangThaiInfo(status) {
  return TRANG_THAI_MAP[status] || {
    label: "Không xác định",
    color: "secondary",
    icon: "⚪",
  };
}
