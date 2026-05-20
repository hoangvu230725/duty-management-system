import axios from 'axios';
import { NOTIFICATION_API } from '../utils/helper';

/**
 * Service xử lý API thông báo
 */
const notificationService = {
    /**
     * Lấy danh sách thông báo
     */
    async getList(params = {}) {
        try {
            const response = await axios.get(NOTIFICATION_API.GET_ALL, { params });
            return response.data;
        } catch (error) {
            console.error('Error fetching notifications:', error);
            throw error;
        }
    },

    /**
     * Lấy chi tiết thông báo
     */
    async getDetail(id) {
        try {
            const response = await axios.get(NOTIFICATION_API.GET_BY_ID(id));
            return response.data;
        } catch (error) {
            console.error('Error fetching notification detail:', error);
            throw error;
        }
    },

    /**
     * Gửi thông báo toàn trường
     */
    async sendToAll(data) {
        try {
            const formData = new FormData();
            formData.append('tieu_de', data.title);
            formData.append('noi_dung', data.message);
            formData.append('nguoi_gui_id', 1); // TODO: Get from auth context

            // Map UI type to backend enum
            const typeMapping = {
                Chung: 'khac',
                'Lịch học': 'nhacnho',
                'Sự kiện': 'khac',
                'Học vụ': 'xac_nhan',
                Khẩn: 'nhacnho'
            };
            formData.append('loai', typeMapping[data.type] || 'khac');

            if (data.attachment) {
                formData.append('file_dinh_kem', data.attachment);
            }

            console.log('Sending notification to all with data:', {
                title: data.title,
                message: data.message,
                type: data.type,
                mappedType: typeMapping[data.type],
                hasAttachment: !!data.attachment
            });

            const response = await axios.post(NOTIFICATION_API.SEND_TO_ALL, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            return response.data;
        } catch (error) {
            console.error('Error sending notification to all:', error);
            console.error('Error response:', error.response?.data);
            throw error;
        }
    },

    /**
     * Gửi thông báo theo nhóm/cá nhân
     */
    async sendToGroup(data) {
        try {
            const formData = new FormData();
            formData.append('tieu_de', data.title);
            formData.append('noi_dung', data.message);
            formData.append('nguoi_gui_id', 1); // TODO: Get from auth context

            // Map UI type to backend enum
            const typeMapping = {
                Chung: 'khac',
                'Lịch học': 'nhacnho',
                'Sự kiện': 'khac',
                'Học vụ': 'xac_nhan',
                Khẩn: 'nhacnho'
            };
            formData.append('loai', typeMapping[data.type] || 'khac');
            formData.append('targetType', data.targetType);

            // Add target-specific data
            if (data.targetType === 'department' && data.departmentIds?.length > 0) {
                data.departmentIds.forEach((id) => {
                    formData.append('departmentIds[]', id);
                });
            } else if (data.targetType === 'role' && data.role) {
                formData.append('role', data.role);
            } else if (data.targetType === 'individual' && data.userIds?.length > 0) {
                data.userIds.forEach((id) => {
                    formData.append('userIds[]', id);
                });
            }

            if (data.attachment) {
                formData.append('file_dinh_kem', data.attachment);
            }

            console.log('Sending notification to group:', {
                title: data.title,
                targetType: data.targetType,
                departmentIds: data.departmentIds,
                role: data.role,
                userIds: data.userIds
            });

            const response = await axios.post(NOTIFICATION_API.SEND_TO_GROUP, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            return response.data;
        } catch (error) {
            console.error('Error sending notification to group:', error);
            throw error;
        }
    },

    /**
     * Tìm kiếm người dùng
     */
    async searchUsers(query) {
        try {
            const response = await axios.get(NOTIFICATION_API.SEARCH_USERS, {
                params: { q: query }
            });
            return response.data;
        } catch (error) {
            console.error('Error searching users:', error);
            throw error;
        }
    },

    /**
     * Lấy danh sách khoa
     */
    async getDepartments() {
        try {
            const response = await axios.get(NOTIFICATION_API.GET_DEPARTMENTS);
            return response.data;
        } catch (error) {
            console.error('Error fetching departments:', error);
            throw error;
        }
    },

    /**
     * Lấy thống kê thông báo
     */
    async getStatistics() {
        try {
            const response = await axios.get(NOTIFICATION_API.GET_STATISTICS);
            return response.data;
        } catch (error) {
            console.error('Error fetching statistics:', error);
            throw error;
        }
    }
};

export default notificationService;
