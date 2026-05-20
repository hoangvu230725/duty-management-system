import axios from 'axios';
import qs from 'qs';
import { STUDENT_APPOINTMENT_API, USER_API, API, API_BASE_URL, APPOINTMENT_SEARCH_API } from '../utils/helper';

/**
 * Kiểm tra role của user hiện tại (giả lập)
 * @param {number} userId - ID của user
 * @returns {Promise} - {role: 1 (sinh viên) hoặc 2 (giảng viên)}
 */
export const checkUserRole = async (userId = 1) => {
  try {
    const response = await axios.get(USER_API.CHECK_ROLE, {
      params: { user_id: userId }
    });
    return response.data;
  } catch (error) {
    console.error('Error checking user role:', error);
    throw error;
  }
};

/**
 * Lấy danh sách lịch hẹn của sinh viên với filter
 * @param {object} params - Các tham số filter
 * @returns {Promise}
 */
export const getMyAppointments = async (params = {}) => {
  try {
    const response = await axios.get(STUDENT_APPOINTMENT_API.GET_MY_APPOINTMENTS, {
      params: {
        student_id: params.student_id || 7, // Giả lập student_id
        date_from: params.date_from,
        date_to: params.date_to,
        giang_vien_ids: params.giang_vien_ids || [],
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
    console.error('Error fetching my appointments:', error);
    throw error;
  }
};

/**
 * Xuất danh sách lịch hẹn ra file PDF
 * @param {object} params - Các tham số filter (giống getMyAppointments)
 * @returns {Promise<Blob>} - PDF file blob
 */
export const exportMyAppointmentsPdf = async (params = {}) => {
  try {
    const response = await axios.post(
      STUDENT_APPOINTMENT_API.EXPORT_PDF,
      {
        student_id: params.student_id || 7,
        date_from: params.date_from,
        date_to: params.date_to,
        giang_vien_ids: params.giang_vien_ids || [],
        trang_thai: params.trang_thai || [],
        hinh_thuc: params.hinh_thuc || []
      },
      {
        responseType: 'blob', // Important for file download
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );
    return response;
  } catch (error) {
    console.error('Error exporting PDF:', error);
    throw error;
  }
};

/**
 * Lấy thống kê lịch hẹn của sinh viên
 * @param {number} studentId - ID sinh viên
 * @returns {Promise}
 */
export const getMyAppointmentStats = async (studentId = 7) => {
  try {
    const response = await axios.get(STUDENT_APPOINTMENT_API.GET_MY_STATS, {
      params: { student_id: studentId }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching my appointment stats:', error);
    throw error;
  }
};

/**
 * Search users (giảng viên) - Sử dụng lại từ appointment search
 * @param {string} keyword - Từ khóa tìm kiếm
 * @param {number} limit - Số lượng kết quả
 * @returns {Promise}
 */
export const searchLecturers = async (keyword, limit = 20) => {
  try {
    const response = await axios.get(APPOINTMENT_SEARCH_API.SEARCH_USERS, {
      params: { keyword, limit }
    });
    return response.data;
  } catch (error) {
    console.error('Error searching lecturers:', error);
    throw error;
  }
};

/**
 * Lấy danh sách khoa
 * @returns {Promise}
 */
export const getKhoaList = async () => {
  try {
    const response = await axios.get(API.KHOA.GET_ALL);
    return response.data;
  } catch (error) {
    console.error('Error fetching khoa list:', error);
    throw error;
  }
};
