import axios from 'axios';
import { DASHBOARD_API } from '../utils/helper';

/**
 * Service xử lý API Dashboard
 */
const dashboardService = {
    /**
     * Lấy thống kê dashboard
     * @param {Object} params - Filter parameters
     * @returns {Promise}
     */
    async getStatistics(params = {}) {
        try {
            const response = await axios.get(DASHBOARD_API.GET_STATISTICS, { params });
            return response.data;
        } catch (error) {
            console.error('Error fetching dashboard statistics:', error);
            throw error;
        }
    }
};

export default dashboardService;
