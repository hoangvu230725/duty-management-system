import axios from 'axios';
import { APPOINTMENT_STATISTICS_API } from '../utils/helper';

/**
 * Service xử lý API Appointment Statistics
 */
const appointmentStatisticsService = {
    /**
     * Lấy thống kê lịch hẹn theo khoa
     * @param {Object} params - Filter parameters
     * @returns {Promise}
     */
    async getByDepartment(params = {}) {
        try {
            const response = await axios.get(APPOINTMENT_STATISTICS_API.BY_DEPARTMENT, { params });
            return response.data;
        } catch (error) {
            console.error('Error fetching appointment statistics:', error);
            throw error;
        }
    },

    /**
     * Xuất thống kê theo khoa ra PDF
     * @param {Object} filters - Filter parameters (date_from, date_to, status, format)
     * @returns {Promise} Blob response
     */
    async exportStatisticsPdf(filters = {}) {
        try {
            const response = await axios.post(
                APPOINTMENT_STATISTICS_API.EXPORT_PDF,
                filters,
                {
                    responseType: 'blob'
                }
            );
            return response;
        } catch (error) {
            console.error('Error exporting statistics PDF:', error);
            throw error;
        }
    }
};

export default appointmentStatisticsService;
