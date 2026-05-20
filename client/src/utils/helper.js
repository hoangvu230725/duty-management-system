// src/utils/helper.jsx

import axios from 'axios';

export const API_BASE_URL = 'http://localhost:8000/api';

export const apiUrl = (endpoint) => `${API_BASE_URL}/${endpoint}`;

// Các API khác (Góp ý, FAQ, v.v.)
export const API = {
  // ----- GÓP Ý -----
  GOPY: {
    CREATE: apiUrl('gopy'),
    GET_ALL: apiUrl('gopy/{user_id}'),
    GET_BY_ID: (id) => apiUrl(`gopy/${id}`),
    UPDATE: (id) => apiUrl(`gopy/${id}`),
    DELETE: (id) => apiUrl(`gopy/${id}`)
  },

  // ----- PHÒNG HỌC -----
  ROOM: {
    GET_ALL: apiUrl('rooms'),
    CREATE: apiUrl('rooms'),
    GET_BY_ID: (id) => apiUrl(`rooms/${id}`),
    UPDATE: (id) => apiUrl(`rooms/${id}`),
    DELETE: (id) => apiUrl(`rooms/${id}`),
    FILTER_BY_KHOA: (khoaId) => apiUrl(`rooms/filter?khoa_id=${khoaId}`)
  },

  // ----- LỊCH TRỰC -----
  LICHTRUC: {
    FILTER: (params) => apiUrl(`lichtruc?${new URLSearchParams(params)}`),
    CREATE: apiUrl('lichtruc'),
    GET_BY_LECTURER: (lecturerId) => apiUrl(`lichtruc/giangvien/${lecturerId}`),
    GET_BY_ID: (id) => apiUrl(`lichtruc/${id}`),
    GET_BY_ID_TO_COMPLETE: (id) => apiUrl(`lichtruc/${id}/to-complete`),
    CANCEL: (id) => apiUrl(`lichtruc/${id}/cancel`),
    COMPLETE: (id) => apiUrl(`lichtruc/hoanthanh/${id}`),
    GET_HISTORY: (lecturerId, params) =>
      apiUrl(`lichtruc/lichsu/${lecturerId}?${new URLSearchParams(params)}`),

  },
  LICHHEN: {
    APPROVE: (id) => apiUrl(`lichhen/duyet/${id}`),            // Duyệt lịch
    CANCEL: (id) => apiUrl(`lichhen/huy/${id}`),              // Hủy lịch có lý do
    UPDATE_CANCEL_REASON: (id) => apiUrl(`lichhen/capnhat/${id}`) // Cập nhật lý do hủy
  },
  //----- GIẢNG VIÊN -----
  GIANGVIEN: {
    GET_ALL: apiUrl('giangvien'),
    THONG_KE: (params) => apiUrl(`giangvien/thongke-canhan?${new URLSearchParams(params)}`),
    LIST_NAM_HOC: apiUrl(`giangvien/thongke-canhan/namhoc`)
  },
  // ----- KHUNG GIỜ -----
  KHUNGGIO: {
    GET_BY_DAY: (day) => apiUrl(`khung-gio/${day}`),
    GET_ALL: apiUrl("khung-gio"),
    CREATE: apiUrl("khung-gio"),
    UPDATE: (id) => apiUrl(`khung-gio/${id}`),
    DELETE: (id) => apiUrl(`khung-gio/${id}`)
  },
  // ----- KHOA -----
  KHOA: {
    GET_ALL: apiUrl('khoa'),
    GET_BY_ID: (id) => apiUrl(`khoa/${id}`)
  },

  // ----- FEEDBACK BUỔI HẸN -----
  FEEDBACK: {
    CREATE: apiUrl('feedback'),
    GET_ALL: apiUrl('feedback'),
    GET_BY_ID: (id) => apiUrl(`feedback/${id}`),
    UPDATE: (id) => apiUrl(`feedback/${id}`),
    DELETE: (id) => apiUrl(`feedback/${id}`)
  }
};

// FAQ
export const FAQ_API = {
  GET_ALL: `${API_BASE_URL}/faq`,
  CREATE: `${API_BASE_URL}/faq`,
  UPDATE: (id) => `${API_BASE_URL}/faq/${id}`,
  DELETE: (id) => `${API_BASE_URL}/faq/${id}`
};

// THÔNG BÁO (Admin)
export const NOTIFICATION_API = {
  GET_ALL: `${API_BASE_URL}/admin/notifications`,
  GET_STATISTICS: `${API_BASE_URL}/admin/notifications/statistics`,
  GET_BY_ID: (id) => `${API_BASE_URL}/admin/notifications/${id}`,
  SEND_TO_ALL: `${API_BASE_URL}/admin/notifications/send-all`,
  SEND_TO_GROUP: `${API_BASE_URL}/admin/notifications/send-group`,
  SEARCH_USERS: `${API_BASE_URL}/admin/users/search`,
  GET_DEPARTMENTS: `${API_BASE_URL}/admin/departments`
};

// DASHBOARD (Admin)
export const DASHBOARD_API = {
  GET_STATISTICS: `${API_BASE_URL}/admin/dashboard`
};

// 🧠 Gửi tin nhắn đến chatbot
export async function sendMessageToBot(message) {
  try {
    console.log('📤 Gửi tin nhắn đến chatbot:', message);

    const res = await axios.post('http://localhost:8000/api/chatbot', {
      message
    });

    console.log('📥 Phản hồi từ chatbot:', res.data);

    return res.data.reply || res.data;
  } catch (error) {
    console.error('❌ Chatbot API error:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status
    });
    throw error;
  }
}

// APPOINTMENT STATISTICS (Admin)
export const APPOINTMENT_STATISTICS_API = {
  BY_DEPARTMENT: `${API_BASE_URL}/admin/appointment-statistics`,
  EXPORT_PDF: `${API_BASE_URL}/admin/appointment-statistics/export-pdf`
};

// LECTURER STATISTICS (Admin)
export const LECTURER_STATISTICS_API = {
  GET_STATISTICS: `${API_BASE_URL}/admin/lecturer-statistics`,
  EXPORT_PDF: `${API_BASE_URL}/admin/lecturer-statistics/export-pdf`
};

// APPOINTMENT SEARCH (Admin)
export const APPOINTMENT_SEARCH_API = {
  SEARCH: `${API_BASE_URL}/admin/appointments/search`,
  SEARCH_USERS: `${API_BASE_URL}/admin/users/search`
};

// USER ROLE
export const USER_API = {
  CHECK_ROLE: `${API_BASE_URL}/user/check-role`
};

// STUDENT APPOINTMENTS
export const STUDENT_APPOINTMENT_API = {
  GET_MY_APPOINTMENTS: `${API_BASE_URL}/user/my-appointments`,
  GET_MY_STATS: `${API_BASE_URL}/user/my-appointments/stats`,
  EXPORT_PDF: `${API_BASE_URL}/user/my-appointments/export-pdf`
};
//Profile
export const PROFILE_API = {
  GET_PROFILE: `${API_BASE_URL}/profile`,
  GET_BY_ID: (id) => `${API_BASE_URL}/profile/${id}`
};
// LỊCH HẸN (Sinh viên)
export const LICH_HEN_API = {
  GET_ALL: `${API_BASE_URL}/lichhen`,               // Lấy lịch hẹn (cá nhân + nhóm)
  GET_BY_ID: (id) => `${API_BASE_URL}/lichhen/${id}`,
  CREATE: `${API_BASE_URL}/lichhen`,
  UPDATE: (id) => `${API_BASE_URL}/lichhen/${id}`,
  DELETE: (id) => `${API_BASE_URL}/lichhen/${id}`
};

//lich su buoi hen
export const LICH_SU_BUOI_HEN_API = {
  GET_HISTORY:(params)=> `${API_BASE_URL}/lichsubuoihen?${new URLSearchParams(params)}`
};

// ----- THÔNG BÁO ĐỔI / HỦY LỊCH TRỰC -----
export const NOTI_LICH_TRUC_API = {
  SEND: `${API_BASE_URL}/guithongbaodoihuylich`
};

export const NOTI_LICH_HEN_API = {
  GET: (id) => `${API_BASE_URL}/guithongbaodoihuylich-test/${id}`,
  SEND: (id) => `${API_BASE_URL}/guithongbaodoihuylich-test/${id}`, // POST
};

//home
export const HOME_API = {
  GET_SCHEDULE: `${API_BASE_URL}/get-lichtruc`
};

//lichhen danh sach
export const DANH_SACH_LICH_HEN_API = {
  GET_ALL: `${API_BASE_URL}/lichhen/all`
};
