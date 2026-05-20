import axios from 'axios';
import { LECTURER_STATISTICS_API } from 'utils/helper';

const lecturerStatisticsService = {
  /**
   * Get lecturer statistics
   * @param {Object} params - Query parameters (date_from, date_to, khoa_id, status)
   * @returns {Promise} API response
   */
  getStatistics: async (params = {}) => {
    try {
      const response = await axios.get(LECTURER_STATISTICS_API.GET_STATISTICS, {
        params
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching lecturer statistics:', error);
      throw error;
    }
  },

  /**
   * Xuất thống kê theo giảng viên ra PDF
   * @param {Object} filters - Filter parameters (date_from, date_to, khoa_id, status)
   * @returns {Promise} Blob response
   */
  exportStatisticsPdf: async (filters = {}) => {
    try {
      const response = await axios.post(LECTURER_STATISTICS_API.EXPORT_PDF, filters, {
        responseType: 'blob'
      });
      return response;
    } catch (error) {
      console.error('Error exporting lecturer statistics PDF:', error);
      throw error;
    }
  }
};

export default lecturerStatisticsService;
