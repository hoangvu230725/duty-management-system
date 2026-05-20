import axios from 'axios';
import { APPOINTMENT_SEARCH_API } from 'utils/helper';

const appointmentSearchService = {
    /**
     * Search appointments with filters
     * @param {Object} params - Filter parameters
     * @returns {Promise} API response
     */
    searchAppointments: async (params = {}) => {
        try {
            const response = await axios.get(APPOINTMENT_SEARCH_API.SEARCH, {
                params: {
                    date_from: params.date_from,
                    date_to: params.date_to,
                    khoa_ids: params.khoa_ids,
                    giang_vien_ids: params.giang_vien_ids,
                    sinh_vien_ids: params.sinh_vien_ids,
                    trang_thai: params.trang_thai,
                    hinh_thuc: params.hinh_thuc
                }
            });
            return response.data;
        } catch (error) {
            console.error('Error searching appointments:', error);
            throw error;
        }
    },

    /**
     * Search users (for autocomplete)
     * @param {string} keyword - Search keyword
     * @param {number} limit - Max results
     * @returns {Promise} API response
     */
    searchUsers: async (keyword, limit = 20) => {
        try {
            const response = await axios.get(APPOINTMENT_SEARCH_API.SEARCH_USERS, {
                params: { keyword, limit }
            });
            return response.data;
        } catch (error) {
            console.error('Error searching users:', error);
            throw error;
        }
    }
};

export default appointmentSearchService;
