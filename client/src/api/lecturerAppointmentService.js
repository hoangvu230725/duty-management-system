import axios from 'axios';
import qs from 'qs';
import { API_BASE_URL, APPOINTMENT_SEARCH_API } from '../utils/helper';

// API endpoints
const LECTURER_APPOINTMENT_API = {
  GET_MY_APPOINTMENTS: `${API_BASE_URL}/lecturer/my-appointments`,
  GET_MY_STATS: `${API_BASE_URL}/lecturer/my-appointments/stats`,
  EXPORT_PDF: `${API_BASE_URL}/lecturer/my-appointments/export-pdf`
};

/**
 * Lấy danh sách lịch hẹn của giảng viên với filter
 * @param {object} params - Các tham số filter
 * @returns {Promise}
 */
export const getLecturerAppointments = async (params = {}) => {
  try {
    const response = await axios.get(LECTURER_APPOINTMENT_API.GET_MY_APPOINTMENTS, {
      params: {
        lecturer_id: params.lecturer_id || 1, // Giả lập lecturer_id
        date_from: params.date_from,
        date_to: params.date_to,
        sinh_vien_ids: params.sinh_vien_ids || [],
        trang_thai: params.trang_thai || [],
        hinh_thuc: params.hinh_thuc || [],
        per_page: params.per_page || 15,
        page: params.page || 1
      },
      paramsSerializer: (params) => {
        return qs.stringify(params, { arrayFormat: 'brackets' });
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching lecturer appointments:', error);
    throw error;
  }
};

/**
 * Lấy thống kê lịch hẹn của giảng viên
 * @param {number} lecturerId - ID của giảng viên
 * @returns {Promise}
 */
export const getLecturerAppointmentStats = async (lecturerId = 1) => {
  try {
    const response = await axios.get(LECTURER_APPOINTMENT_API.GET_MY_STATS, {
      params: { lecturer_id: lecturerId }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching lecturer stats:', error);
    throw error;
  }
};

/**
 * Tìm kiếm sinh viên (debounced)
 * @param {string} keyword - Từ khóa tìm kiếm
 * @returns {Promise}
 */
export const searchStudents = async (keyword = '') => {
  try {
    if (!keyword || keyword.trim().length < 2) {
      return { success: true, data: [] };
    }

    const response = await axios.get(APPOINTMENT_SEARCH_API.SEARCH_USERS, {
      params: {
        keyword: keyword.trim(),
        role: 1 // 1 = sinh viên
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error searching students:', error);
    throw error;
  }
};

/**
 * Export lịch hẹn của giảng viên ra PDF
 * @param {object} filters - Các filter để export
 * @returns {Promise}
 */
export const exportLecturerAppointmentsPdf = async (filters = {}) => {
  try {
    const response = await axios.post(
      LECTURER_APPOINTMENT_API.EXPORT_PDF,
      {
        lecturer_id: filters.lecturer_id || 1,
        date_from: filters.date_from,
        date_to: filters.date_to,
        sinh_vien_ids: filters.sinh_vien_ids || [],
        trang_thai: filters.trang_thai || [],
        hinh_thuc: filters.hinh_thuc || []
      },
      {
        responseType: 'blob',
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );
    return response;
  } catch (error) {
    console.error('Error exporting lecturer appointments PDF:', error);
    throw error;
  }
};
